// ===== Mascotes =====

Object.assign(Game, {

  petsUnlocked() {
    for (const _ in S.pets.owned) return true;
    return false;
  },

  petSlots() { return 1 + (this.hasResearch('vinculo') ? 1 : 0); },

  petStage(lvl) {
    let s = 0;
    for (const at of PET_EVO_LEVELS) if (lvl >= at) s++;
    return s;
  },

  petXpNeed(petId) {
    const def = PETS_BY_ID[petId];
    const lvl = S.pets.owned[petId].lvl;
    return Math.ceil(30 * Math.pow(lvl, 1.55) * (1 + def.rarity * 0.15));
  },

  // soma o bônus de um tipo entre os mascotes ATIVOS (fração; ex.: 0.15 = +15%)
  petBonus(type) {
    let total = 0;
    for (const id of S.pets.active) {
      const p = S.pets.owned[id];
      const def = PETS_BY_ID[id];
      if (!p || !def || !def.bonus[type]) continue;
      total += def.bonus[type] * p.lvl * PET_EVO_MULTS[this.petStage(p.lvl)];
    }
    return total;
  },

  grantPet(petId, silent) {
    if (S.pets.owned[petId]) return false;
    const def = PETS_BY_ID[petId];
    S.pets.owned[petId] = { lvl: 1, xp: 0 };
    if (S.pets.active.length < this.petSlots()) S.pets.active.push(petId);
    if (!silent) {
      UI.log(L(`${def.icon} <b>${def.name}</b> se juntou a você! <i>${def.desc}</i>`, `${def.icon} <b>${def.name}</b> joined you! <i>${def.desc}</i>`));
      UI.toast(L(`${def.icon} Novo mascote: ${def.name}!`, `${def.icon} New pet: ${def.name}!`), RARITIES[def.rarity].color, true);
      Sound.play('petlvl');
    }
    UI.dirty.pets = true;
    UI.dirty.tabs = true;
    return true;
  },

  addPetXp(petId, xp) {
    const p = S.pets.owned[petId];
    if (!p || p.lvl >= PET_MAX_LVL) return;
    const w = this.worldInfo();
    if (w.weather && w.weather.petXp) xp *= w.weather.petXp;   // eclipse acelera mascotes
    p.xp += xp;
    while (p.lvl < PET_MAX_LVL && p.xp >= this.petXpNeed(petId)) {
      p.xp -= this.petXpNeed(petId);
      p.lvl++;
      const def = PETS_BY_ID[petId];
      if (PET_EVO_LEVELS.includes(p.lvl)) {
        const stage = this.petStage(p.lvl);
        UI.log(L(`${def.icon} <b>${def.evo[stage]}</b>! Seu mascote evoluiu (bônus ${fmtMult(PET_EVO_MULTS[stage])})!`, `${def.icon} <b>${def.evo[stage]}</b>! Your pet evolved (bonus ${fmtMult(PET_EVO_MULTS[stage])})!`));
        UI.toast(L(`${def.icon} Evoluiu: ${def.evo[stage]}!`, `${def.icon} Evolved: ${def.evo[stage]}!`), '#b06fd8', true);
        UI.legendaryFlash('#b06fd8', true);
        Sound.play('evolve');
      } else if (p.lvl % 10 === 0) {
        UI.log(L(`${def.icon} ${def.name} alcançou o nível <b>${p.lvl}</b>!`, `${def.icon} ${def.name} reached level <b>${p.lvl}</b>!`));
        Sound.play('petlvl');
      }
      UI.dirty.pets = true;
    }
    if (p.lvl >= PET_MAX_LVL) p.xp = 0;
  },

  petFeedCost(petId) {
    const def = PETS_BY_ID[petId];
    const lvl = S.pets.owned[petId].lvl;
    return { res: def.food, amount: Math.ceil(def.foodBase * Math.pow(1.18, Math.floor(lvl / 3))) };
  },

  feedPet(petId) {
    const p = S.pets.owned[petId];
    if (!p || p.lvl >= PET_MAX_LVL) return false;
    const cost = this.petFeedCost(petId);
    if ((S.res[cost.res] || 0) < cost.amount) return false;
    S.res[cost.res] -= cost.amount;
    S.pets.fed++;
    this.addPetXp(petId, this.petXpNeed(petId) * 0.25);   // 4 refeições ≈ 1 nível
    this.missionEvent('feed', 1);
    Sound.play('buy');
    UI.dirty.pets = true;
    return true;
  },

  togglePetActive(petId) {
    if (!S.pets.owned[petId]) return false;
    const i = S.pets.active.indexOf(petId);
    if (i >= 0) S.pets.active.splice(i, 1);
    else {
      if (S.pets.active.length >= this.petSlots()) S.pets.active.shift();  // troca o mais antigo
      S.pets.active.push(petId);
    }
    UI.dirty.pets = true;
    return true;
  },

  // concessões automáticas (cobrem saves antigos e novos gatilhos)
  checkPetGrants() {
    if (!S.pets.owned.lobo) { for (const _ in S.heroes) { this.grantPet('lobo'); break; } }
    if (!S.pets.owned.coruja && this.hasResearch('domesticacao')) this.grantPet('coruja');
    if (!S.pets.owned.fenix && S.prestiges >= 1) this.grantPet('fenix');
    if (!S.pets.owned.dragao && S.npcs.relics >= NPC_RELICS_FOR_DRAGON) this.grantPet('dragao');
  },
});
