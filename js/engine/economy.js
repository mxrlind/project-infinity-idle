// ===== Economia: geradores, upgrades, clique e entrada de ouro =====

Object.assign(Game, {

  // Renda passiva do Mercado: escala com a maior onda, mas nunca passa do que os geradores rendem
  // (no máximo dobra a produção). O teto existe porque enemyGold cresce ×1,42 por onda: sem ele, mais
  // ouro → mais DPS → mais ondas → mais Mercado virava um laço que levava a run a 1e180+ de ouro.
  // Devolve o valor BASE; goldPerSec() aplica globalProdMult() sobre geradores + Mercado juntos.
  mercadoGoldPerSec(gensProd = this.gensProd()) {
    const lvl = this.roomLvl('mercado');
    if (lvl <= 0) return 0;
    return Math.min(gensProd, lvl * this.enemyGold(S.combat.maxWave, false) * 0.4);
  },

  genMult(genId) {
    let m = 1;
    for (const u of (UPGRADES_BY_GEN[genId] || [])) if (S.upgrades[u.id]) m *= u.mult;
    const owned = S.gens[genId] || 0;
    m *= Math.pow(2, Math.floor(owned / GEN_MILESTONE));   // marcos de quantidade
    return m;
  },

  genProd(genId) {
    const g = GENERATORS_BY_ID[genId];
    const owned = S.gens[genId] || 0;
    return g.prod * owned * this.genMult(genId);
  },

  gensProd() {
    let total = 0;
    for (const g of GENERATORS) total += this.genProd(g.id);
    return total;
  },

  goldPerSec() {
    const gens = this.gensProd();
    return (gens + this.mercadoGoldPerSec(gens)) * this.globalProdMult();
  },

  genCost(genId, count = 1) {
    const g = GENERATORS_BY_ID[genId];
    const owned = S.gens[genId] || 0;
    const disc = Math.max(0.5, 1 - 0.015 * this.talentLvl('barganha'));
    // trade-off de talento (AUDIT item 8): Expansão Agressiva barateia geradores, Tesouro Conservador encarece
    const buildMult = 1 - 0.25 * this.talentLvl('expansao_agressiva') + 0.10 * this.talentLvl('tesouro_conservador');
    // soma geométrica fechada: base·r^owned·(r^count − 1)/(r − 1)
    const r = GEN_COST_MULT;
    return g.baseCost * Math.pow(r, owned) * (Math.pow(r, count) - 1) / (r - 1) * disc * buildMult * this.extGenCostMult();
  },

  genMaxBuy(genId) {
    const first = this.genCost(genId, 1);
    if (S.gold < first) return 0;
    // inversão da soma geométrica: maior n com custo(n) ≤ ouro
    const r = GEN_COST_MULT;
    let n = Math.floor(Math.log(1 + (S.gold / first) * (r - 1)) / Math.log(r));
    while (n > 1 && this.genCost(genId, n) > S.gold) n--;
    while (this.genCost(genId, n + 1) <= S.gold) n++;
    return n;
  },

  clickPower() {
    let base = 1;
    for (const u of UPGRADES_BY_TYPE.click) if (S.upgrades[u.id]) base *= u.mult;
    base *= 1 + 0.25 * this.talentLvl('maos');
    base *= this.essenceMult();
    let pct = 0;
    for (const u of UPGRADES_BY_TYPE.clickProd) if (S.upgrades[u.id]) pct += u.pct;
    base += this.goldPerSec() * pct;
    return base * this.buffMult('click');
  },

  // ---------- Economia ----------

  // Ouro GERADO (clique, produção, abates, recompensas): conta em `earned`/`allEarned`, que medem a
  // progressão da run — são o gatilho de desbloqueio de fase e a base de essenceGain().
  gainGold(amount) {
    S.gold += amount;
    S.earned += amount;
    S.allEarned += amount;
  },

  // Ouro DEVOLVIDO (venda no mercado, reembolso de pesquisa, desmanche de carta): entra no bolso mas
  // NÃO conta como progressão. Usar gainGold aqui contava o mesmo ouro duas vezes — como comprar não
  // desconta `earned`, um ciclo comprar/vender no mercado inflava `earned` ~8x o ouro em caixa
  // (só com os botões da UI, sem console), destravando fases e essência de graça.
  refundGold(amount) {
    S.gold += amount;
  },

  // AUDIT O2: a regra "quando um gerador/herói fica visível na lista" estava reimplementada 3×
  // idênticas (renderProd/updateDynamic, renderRecruit/updateDynamic) com um comentário admitindo
  // que precisavam ficar em sincronia manual — agora vive só aqui.
  genVisible(g) {
    return (!g.reqPrestige || S.prestiges >= g.reqPrestige) &&
      ((S.gens[g.id] || 0) > 0 || S.earned >= g.baseCost * 0.4);
  },

  // os 9 upgrades mais baratos que já fazem sentido mostrar
  visibleUpgrades() {
    return UPGRADES.filter(u => !S.upgrades[u.id] && S.earned >= u.cost * 0.25 &&
      (!u.gen || (S.gens[u.gen] || 0) > 0 || S.earned >= u.cost))
      .sort((a, b) => a.cost - b.cost).slice(0, 9);
  },

  buyGen(genId, count) {
    const g = GENERATORS_BY_ID[genId];
    if (!g) return false;
    // regra de desbloqueio vive no motor, não só na UI
    if (g.reqPrestige && S.prestiges < g.reqPrestige) return false;
    if (count === 'max') count = this.genMaxBuy(genId);
    if (count <= 0) return false;
    const cost = this.genCost(genId, count);
    if (S.gold < cost) return false;
    const totalOwnedBefore = Object.values(S.gens).reduce((a, b) => a + b, 0);
    S.gold -= cost;
    const before = S.gens[genId] || 0;
    S.gens[genId] = before + count;
    if (before < 77 && before + count >= 77) S.luckyNumberSeen = true;
    this.dailyEvent('gen', count);              // Metas do Dia
    // primeiro gerador da run: o gancho narrativo real do "Aprendiz Coletor" (AUDIT item 4 — antes
    // disparava no 1º CLIQUE, texto errado pro momento; ver ui/feedback.js pro flavor certo do 1º clique)
    if (totalOwnedBefore === 0) UI.log(`${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"${ADVISOR_TIPS.firstGen}"</i>`);
    // marco de quantidade cruzado?
    if (Math.floor((before + count) / GEN_MILESTONE) > Math.floor(before / GEN_MILESTONE)) {
      UI.log(L(`${g.icon} <b>${g.name}</b> atingiu ${Math.floor((before + count) / GEN_MILESTONE) * GEN_MILESTONE} unidades — produção <b>×2</b>!`, `${g.icon} <b>${g.name}</b> reached ${Math.floor((before + count) / GEN_MILESTONE) * GEN_MILESTONE} units — production <b>×2</b>!`));
      UI.toast(`${g.icon} ${g.name} ×2!`, '#e8a33d');
    }
    Sound.play('buy');
    // NÃO marca dirty.prod: um dirty aqui faria `renderActive` apagar (`innerHTML = ''`) e reconstruir
    // a aba inteira A CADA COMPRA — o botão que está sob o cursor é destruído no meio do clique, o
    // :active morre, e um segundo clique rápido cai no vazio do rebuild. É exatamente a sensação de
    // "o botão de compra fica congelado". `updateDynamic` já atualiza custo, quantidade, produção e
    // afford de cada linha a cada tick; só a APARIÇÃO de um gerador novo precisa de re-render, e disso
    // cuida a checagem de visibilidade da UI (que este aviso força a rodar agora, sem esperar 3s).
    UI.invalidateProdVisibility();
    return true;
  },

  buyUpgrade(upId) {
    const u = UPGRADES_BY_ID[upId];
    if (!u || S.upgrades[upId] || S.gold < u.cost) return false;
    S.gold -= u.cost;
    S.upgrades[upId] = true;
    UI.log(L(`${u.icon} Melhoria: <b>${u.name}</b> — ${u.desc}`, `${u.icon} Upgrade: <b>${u.name}</b> — ${u.desc}`));
    Sound.play('upgrade');
    UI.dirty.prod = true;
    return true;
  },
});
