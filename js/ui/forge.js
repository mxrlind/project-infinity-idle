// ===== Aba Forja =====

Object.assign(UI, {

  // Δ força de gear em pontos percentuais (itemScore está em unidades de multiplicador de DPS)
  fmtScore(delta) {
    const pct = Math.round(delta * 100);
    if (pct === 0) return '=';
    return (pct > 0 ? '▲ +' : '▼ ') + pct + '%';
  },

  // Chances de raridade de um tier da Forja.
  // Antes isto era uma fileira de porcentagens cruas e sem rótulo ("58% 32% 9% 1%") — o jogador via
  // quatro números sem saber do que eram nem qual tier era melhor. Agora é uma BARRA empilhada com a
  // cor de cada raridade (lê-se de relance qual tier empurra a distribuição pra direita) mais a linha
  // que carrega a decisão de verdade: a chance da melhor raridade possível ali. Os números exatos de
  // todas as faixas continuam disponíveis no tooltip.
  forgeOddsHtml(tier) {
    let sum = 0;
    for (const w of tier.weights) sum += w;
    const segs = tier.weights.map((w, i) =>
      w > 0 ? `<span class="ft-seg" style="width:${(w / sum) * 100}%;background:${RARITIES[i].color}" title="${RARITIES[i].name}: ${Math.round((w / sum) * 100)}%"></span>` : ''
    ).join('');
    // melhor raridade alcançável neste tier + a chance dela
    let bestIdx = -1;
    tier.weights.forEach((w, i) => { if (w > 0) bestIdx = i; });
    const bestPct = (tier.weights[bestIdx] / sum) * 100;
    const best = RARITIES[bestIdx];
    return `<div class="ft-bar">${segs}</div>` +
      L(`<div class="ft-best">até <b style="color:${best.color}">${best.name}</b>`, `<div class="ft-best">up to <b style="color:${best.color}">${best.name}</b>`) +
      `<span class="ft-best-pct">${bestPct < 1 ? dec(bestPct, 1) : Math.round(bestPct)}%</span></div>`;
  },

  // Tooltip do tier: a tabela completa de chances, que é referência e não precisa estar na tela.
  forgeOddsTip(tier) {
    let sum = 0;
    for (const w of tier.weights) sum += w;
    const lines = tier.weights.map((w, i) =>
      w > 0 ? `${RARITIES[i].name}: ${Math.round((w / sum) * 100)}%` : null).filter(Boolean);
    return L(`Chances de ${tier.name}\n`, `${tier.name} odds
`) + lines.join('\n') +
      (tier.affixMax ? L(`\nAté ${tier.affixMax} afixo(s) por carta.`, `
Up to ${tier.affixMax} affix(es) per card.`) : '');
  },

  renderForge(c) {
    if (!Game.forgeUnlocked()) return;

    const bag = this.el('button', 'cfg-btn', '');
    bag.onclick = () => { this._panel.heroes = 'heroes.bag'; this.openTab('heroes'); };
    this.tabHeader(c, {
      title: L('Forja', 'Forge'), line: L('Troque recursos por uma carta de arma ou amuleto.', 'Trade resources for a weapon or amulet card.'), side: bag,
      more: L('A cor da barra mostra a chance de cada raridade: quanto mais à direita, mais rara. As cartas vão para a <b>Bolsa</b>, na aba Heróis, onde você equipa ou desmancha.', 'The bar color shows the chance of each rarity: the further right, the rarer. Cards go to the <b>Bag</b>, in the Heroes tab, where you equip or dismantle them.'),
    });
    const panel = this.el('div', 'forge-panel');
    this.R.forge = { tiers: [], panel, bag };

    const tiers = this.el('div', 'forge-tiers');
    for (const t of FORGE_TIERS) {
      const unlocked = Game.forgeTierUnlocked(t);
      const btn = this.el('button', 'forge-tier' + (unlocked ? '' : ' locked'));
      const npcName = t.unlockAt ? NPCS_BY_ID[t.unlockAt.npc].name : '';
      btn.innerHTML = `<div class="ft-head">${this.iconImgHtml(`img/forge-tiers/${t.id}.jpg`, t.icon, 'ft-ico')} ${t.name}</div>
        <div class="ft-odds">${unlocked ? this.forgeOddsHtml(t) : L(`<span class="ft-lock">🔒 amizade nv ${t.unlockAt.lvl} com ${npcName}</span>`, `<span class="ft-lock">🔒 friendship lv ${t.unlockAt.lvl} with ${npcName}</span>`)}</div>
        <div class="ft-cost"></div>${unlocked ? L('<span class="ft-go">Forjar</span>', '<span class="ft-go">Forge</span>') : ''}`;
      if (unlocked) btn.title = this.forgeOddsTip(t);
      btn.onclick = () => { if (Game.forgeItem(t.id)) this.updateDynamic(); };
      tiers.appendChild(btn);
      this.R.forge.tiers.push({ id: t.id, btn, costEl: btn.querySelector('.ft-cost') });
    }
    panel.appendChild(tiers);

    const stat = this.el('div', 'forge-stat', '');
    panel.appendChild(stat);
    this.R.forge.stat = stat;

    const cardArea = this.el('div', 'forge-card-area');
    panel.appendChild(cardArea);
    this.R.forge.cardArea = cardArea;

    c.appendChild(panel);
  },

  // painel de revelação: mostra a carta recém-forjada com animação (Forja de Armas)
  showForgeReveal(item) {
    if (!this.R.forge || !this.R.forge.cardArea) return;
    const r = RARITIES[item.rarity];
    const slotName = GEAR_SLOTS_BY_ID[item.slot].name;
    const affHtml = (item.affixes || []).map(a => this.affixLabel(a)).join('<br>');
    this.R.forge.cardArea.innerHTML = L(`<div class="forge-card">
      <div class="bc-icon" style="color:${r.color};font-size:34px">${this.gearIconHtml(item)}</div>
      <div>
        <div class="bc-rar" style="color:${r.color}">${r.name} · ${item.slot === 'arma' ? this.weaponTypeName(item) : slotName}</div>
        <div class="bc-mult">+${Math.round(item.mult * 100)}% de dano</div>
        <div class="bc-aff">${affHtml}</div>
      </div>
    </div>`, `<div class="forge-card">
<div class="bc-icon" style="color:${r.color};font-size:34px">${this.gearIconHtml(item)}</div>
<div>
<div class="bc-rar" style="color:${r.color}">${r.name} · ${item.slot === 'arma' ? this.weaponTypeName(item) : slotName}</div>
<div class="bc-mult">+${Math.round(item.mult * 100)}% damage</div>
<div class="bc-aff">${affHtml}</div>
</div>
</div>`);
    this.R.forge.cardArea.querySelector('.forge-card').classList.add('reveal');
  },

  // Atualização por tick da forja (custos/afford + estatística + teto da bolsa)
  updateForge() {
    const full = S.forge.inventory.length >= FORGE_INVENTORY_CAP;
    for (const ref of this.R.forge.tiers) {
      const t = FORGE_TIERS_BY_ID[ref.id];
      if (!Game.forgeTierUnlocked(t)) { ref.btn.disabled = true; continue; }
      const cost = Game.forgeCost(ref.id);
      // P4: o custo de um tier só muda quando algum recurso cruza o limiar de "cost-missing" (classe
      // ok/faltando) ou os valores mudam — reescrever todo tick reparseia HTML por nada na maioria deles.
      const costHtml = this.costHtml(cost);
      if (costHtml !== ref._costHtml) { ref._costHtml = costHtml; ref.costEl.innerHTML = costHtml; }
      const ok = Game.canForge(ref.id);
      this.setAfford(ref.btn, ok);
      ref.btn.title = full ? L('Bolsa cheia — equipe ou desmanche cartas na aba Heróis', 'Bag full — equip or dismantle cards in the Heroes tab') : '';
    }
    this.put(this.R.forge.bag, L(`Abrir a Bolsa <b>${S.forge.inventory.length}/${FORGE_INVENTORY_CAP}</b>`, `Open the Bag <b>${S.forge.inventory.length}/${FORGE_INVENTORY_CAP}</b>`));
    const statHtml = L(`<span>Forjados: <b>${S.forge.forged}</b></span>`, `<span>Forged: <b>${S.forge.forged}</b></span>`) +
      (full ? L('<span class="forge-wait">⚠️ bolsa cheia — equipe ou desmanche na aba Heróis</span>', '<span class="forge-wait">⚠️ bag full — equip or dismantle in the Heroes tab</span>') : '');
    if (statHtml !== this.R.forge._statHtml) { this.R.forge._statHtml = statHtml; this.R.forge.stat.innerHTML = statHtml; }
  },
});
