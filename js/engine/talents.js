// ===== Talentos =====

Object.assign(Game, {

  talentCost(talId) {
    const t = TALENTS_BY_ID[talId];
    return Math.ceil(t.baseCost * Math.pow(TALENT_COST_MULT, this.talentLvl(talId)));
  },

  // trade-offs reais (AUDIT item 8): investir em um lado de um par `exclusiveWith` tranca o outro
  // pra sempre nesta run — mesmo mecanismo do roadmap #5 (Pesquisa), aplicado aos Talentos.
  // Retorna o id do talento já investido que bloqueia `talId`, ou null se ainda está livre.
  talentExclusionBlocker(talId) {
    const t = TALENTS_BY_ID[talId];
    if (!t || !t.exclusiveWith) return null;
    return t.exclusiveWith.find(id => this.talentLvl(id) > 0) || null;
  },

  canBuyTalent(talId) {
    return this.talentLvl(talId) < TALENTS_BY_ID[talId].max && !this.talentExclusionBlocker(talId)
      && S.res.conhecimento >= this.talentCost(talId);
  },

  buyTalent(talId) {
    if (!this.canBuyTalent(talId)) return false;
    const t = TALENTS_BY_ID[talId];
    const lvl = this.talentLvl(talId);
    S.res.conhecimento -= this.talentCost(talId);
    S.talents[talId] = lvl + 1;
    UI.log(L(`${t.icon} Talento <b>${t.name}</b> nível ${lvl + 1}!`, `${t.icon} Talent <b>${t.name}</b> level ${lvl + 1}!`));
    Sound.play('upgrade');
    UI.dirty.talents = true;
    return true;
  },
});
