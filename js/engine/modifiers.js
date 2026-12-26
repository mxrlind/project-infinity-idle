// ===== Agregadores: tudo que multiplica produção, DPS, custos e drops num lugar só =====

Object.assign(Game, {

  extGoldMult()     { return this.worldMults().gold * (1 + this.petBonus('gold')) * this.researchMult('gold') * this.relicEffect('gold') * this.guildMult('gold') * this.ascMult() * this.worldTreeMult(); },

  extDpsMult()      { return this.worldMults().dps * (1 + this.petBonus('dps')) * this.researchMult('dps') * this.relicEffect('dps') * this.guildMult('dps') * this.ascMult() * this.worldTreeMult(); },

  extKnowMult()     { return this.worldMults().knowledge * (1 + this.petBonus('knowledge')) * this.guildMult('knowledge') * this.buffMult('know'); },

  extMaterialMult() { return this.worldMults().material * this.relicEffect('material'); },

  extCritBonus()    { return this.petBonus('crit'); },

  extEssenceMult()  { return this.researchFactor('essence') * (1 + this.petBonus('essence')) * this.relicEffect('essence') * this.ascMult() * this.worldTreeMult(); },

  extGenCostMult()  { return this.researchFactor('genCost') * this.relicEffect('genCost'); },

  extHeroCostMult() { return this.researchFactor('heroCost') * this.relicEffect('heroCost'); },

  extRoomCostMult() { return this.researchFactor('roomCost') * this.relicEffect('roomCost'); },

  extSynergyMult()  { return this.researchFactor('synergy'); },

  extBossHpMult()   { return this.relicEffect('bossHp'); },       // Relíquias (#6): chefes com HP inflado

  extEventFreqMult(){ return this.relicEffect('eventFreq'); },    // Relíquias (#6): eventos mais/menos raros

  extKillGoldMult() {
    let m = this.researchFactor('killGold') * this.relicEffect('killGold');
    const w = this.worldInfo();
    if (w.weather && w.weather.killGold) m *= w.weather.killGold;
    return m;
  },

  extDropBonus() {
    let b = this.petBonus('drop') + this.researchDropBonus() + this.relicDropBonus();
    const w = this.worldInfo();
    if (w.weather && w.weather.drop) b += w.weather.drop;
    const now = Date.now();
    for (const buff of S.buffs) if (buff.until > now && buff.drop) b += buff.drop;   // Poção da Sorte
    return b;
  },

  extEnergyMult() {
    const w = this.worldInfo();
    return (w.weather && w.weather.energy) ? w.weather.energy : 1;
  },

  extPetXpBuff() {
    const now = Date.now();
    let m = 1;
    for (const b of S.buffs) if (b.until > now && b.petxp) m *= b.petxp;   // Poção de Vigor
    return m;
  },
});
