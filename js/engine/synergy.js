// ===== Sinergia do time em campo (medidor 0–100% + composição) =====

Object.assign(Game, {
  // Recalculado só quando a composição do campo muda (contratar/escalar/desescalar/prestígio),
  // via flag _fieldDirty. teamDps() lê o cache em O(1) por tick.
  _fieldDirty: true,

  _lastSynergy: { counts: { tank: 0, dps: 0, support: 0 }, pct: 0, n: 0, matched: 0, slots: FIELD_SLOTS },

  ensureSynergy() {
    if (this._fieldDirty) { this.recomputeSynergy(); this._fieldDirty = false; }
  },

  // A sinergia agora é um MEDIDOR 0–100%, somando três frentes claras que o jogador controla:
  //   composição (proporção 🛡️1:⚔️2:✨1)  +  campo cheio  +  heróis com a ARMA IDEAL equipada.
  // efeitos agregados dos PAPÉIS em campo (auras/bônus estáticos). Recalculado com _fieldDirty,
  // no mesmo laço da sinergia. Efeitos que dependem do estado vivo (fúria, exército, área) ficam
  // em roleDpsMult/teamDps, não aqui.
  _roleEff: { teamDps: 0, crit: 0, gold: 0, research: 0, bossTime: 0, execute: 0, summon: false, counts: {} },

  teamRoleEffects() { this.ensureSynergy(); return this._roleEff; },

  recomputeSynergy() {
    const counts = { tank: 0, dps: 0, support: 0 };
    // P7 (AUDIT.md PARTE 12): fieldHeroes() faz Object.keys+filter+sort a cada chamada, e é chamado
    // 5-8×/tick (teamDps, summonDps, fieldSpecial, heroMini...). Calculado aqui uma vez por ciclo de
    // _fieldDirty e cacheado em `_fieldList` — fieldHeroes() vira leitura O(1) do cache.
    const field = this._fieldList = this._computeFieldHeroes();
    const re = { teamDps: 0, crit: 0, gold: 0, research: 0, bossTime: 0, execute: 0, summon: false, counts: {} };
    const compCounts = { kingdom: {}, element: {}, weapon: {} };
    let n = 0, matched = 0;
    for (const id of field) {
      const def = HEROES_BY_ID[id];
      counts[def.class]++;
      n++;
      if (this.heroMatched(id)) matched++;
      const role = def.role ? HERO_ROLES[def.role] : null;
      if (role) {
        const p = role.combat || {};
        re.teamDps  += p.teamDps  || 0;
        re.crit     += p.crit     || 0;
        re.gold     += p.gold     || 0;
        re.research += p.research || 0;
        re.bossTime += p.bossTime || 0;
        re.execute   = Math.max(re.execute, p.execute || 0);
        if (p.summon) re.summon = true;
        re.counts[def.role] = (re.counts[def.role] || 0) + 1;
      }
      if (def.kingdom) compCounts.kingdom[def.kingdom] = (compCounts.kingdom[def.kingdom] || 0) + 1;
      if (def.element) compCounts.element[def.element] = (compCounts.element[def.element] || 0) + 1;
      const arch = ARCHETYPES[def.archetype];
      if (arch) compCounts.weapon[arch.weapon] = (compCounts.weapon[arch.weapon] || 0) + 1;
    }
    // Sinergia de Composição (#2): reino/elemento/arma/diversidade de papéis dos heróis EM CAMPO.
    // Some direto no mesmo acumulador `re` (teamDps/gold/research/crit) — já consumido por
    // teamDps()/enemyGold()/researchSpeed() sem precisar de hooks novos.
    const teamSynergies = [];
    for (const ts of TEAM_SYNERGIES) {
      const w = ts.when;
      const cat = w.kingdom ? 'kingdom' : w.element ? 'element' : w.weapon ? 'weapon' : 'roles';
      const have = cat === 'roles' ? Object.keys(re.counts).length : (compCounts[cat][w[cat]] || 0);
      const active = have >= w.count;
      if (active) {
        re.teamDps  += ts.bonus.dps || 0;
        re.gold     += ts.bonus.gold || 0;
        re.research += ts.bonus.research || 0;
        re.crit     += ts.bonus.crit || 0;
      }
      teamSynergies.push({ id: ts.id, name: ts.name, icon: ts.icon, desc: ts.desc, need: w.count, have, active });
    }
    this._roleEff = re;
    const slots = this.fieldSlots();
    let compScore = 0;
    if (n > 0) {
      let dev = 0;
      for (const cls in SYNERGY_TARGET) dev += Math.abs(counts[cls] / n - SYNERGY_TARGET[cls]);
      compScore = Math.max(0, 1 - dev / 2);
    }
    const fillScore = slots > 0 ? Math.min(1, n / slots) : 0;
    const specScore = n > 0 ? matched / n : 0;
    const pct = n === 0 ? 0 : Math.round(Math.min(100,
      compScore * SYNERGY_WEIGHTS.comp + fillScore * SYNERGY_WEIGHTS.fill + specScore * SYNERGY_WEIGHTS.spec));
    this._lastSynergy = { counts, n, matched, slots, pct, compScore, fillScore, specScore, teamSynergies };
  },

  // bônus agregados por faixa (usados nas fórmulas do motor). A faixa 100% ativa o Estado Perfeito (+50% tudo).
  teamSynergy() {
    this.ensureSynergy();
    const pct = this._lastSynergy.pct;
    const out = { pct, atk: 0, gold: 0, prod: 0, know: 0, mega: false };
    if (pct >= 20)  out.atk  += SYNERGY_TIER_VAL.atk;
    if (pct >= 40)  out.gold += SYNERGY_TIER_VAL.gold;
    if (pct >= 60)  out.prod += SYNERGY_TIER_VAL.prod;
    if (pct >= 80)  out.know += SYNERGY_TIER_VAL.know;
    if (pct >= 100) { out.mega = true; out.atk += SYNERGY_MEGA.atk; out.gold += SYNERGY_MEGA.gold; out.prod += SYNERGY_MEGA.prod; out.know += SYNERGY_MEGA.know; }
    return out;
  },
});
