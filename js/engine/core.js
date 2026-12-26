// ===== Motor: núcleo. Aqui nasce o objeto Game; cada arquivo de js/engine/ acrescenta um sistema a ele. =====

const Game = {

  achCount() { return Object.keys(S.ach).length; },

  talentLvl(id) { return S.talents[id] || 0; },

  roomLvl(id) { return S.rooms[id] || 0; },

  // Multiplicador geral da Base (Castelo): amplifica sinergias de vizinhança e os edifícios avançados.
  baseMult() { return 1 + ROOMS_BY_ID.castelo.perLevel.allPct * this.roomLvl('castelo'); },

  buffMult(kind) {
    let m = 1;
    const now = Date.now();
    for (const b of S.buffs) if (b.until > now && b[kind]) m *= b[kind];
    return m;
  },

  globalProdMult() {
    let m = 1;
    m *= 1 + 0.01 * this.achCount();                       // conquistas
    m *= 1 + 0.02 * S.essence;                             // essência
    m *= 1 + 0.05 * this.talentLvl('ganancia');            // talento
    m *= 1 + 0.03 * this.talentLvl('harmonia') * S.prestiges;
    m *= 1 + ROOMS_BY_ID.cofre.perLevel.goldPct * this.roomLvl('cofre');
    m *= 1 + ROOMS_BY_ID.templo.perLevel.globalPct * this.roomLvl('templo') * this.baseMult(); // Templo: buff de produção global (×Castelo)
    m *= 1 + this.synergyBonuses().gold;                   // sinergia de vizinhança na Base
    m *= 1 + this.teamSynergy().prod;                      // sinergia de time (faixa 60%)
    for (const u of UPGRADES_BY_TYPE.global) if (S.upgrades[u.id]) m *= u.mult;
    m *= this.extGoldMult();                               // expansão: mundo + mascotes + pesquisa
    m *= this.buffMult('prod');
    return m;
  },

  // ---------- Custos ----------
  // Um custo é sempre { chave: quantidade }, com 'gold', 'essence' ou um recurso de S.res.

  have(k) { return k === 'gold' ? S.gold : k === 'essence' ? S.essence : (S.res[k] || 0); },

  canAfford(cost) {
    for (const k in cost) if (this.have(k) < cost[k]) return false;
    return true;
  },

  // cobra o custo inteiro, ou nada; devolve se cobrou
  pay(cost) {
    if (!this.canAfford(cost)) return false;
    for (const k in cost) {
      if (k === 'gold') S.gold -= cost[k];
      else if (k === 'essence') S.essence -= cost[k];
      else S.res[k] -= cost[k];
    }
    return true;
  },
};
