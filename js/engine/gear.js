// ===== Equipamento: bônus agregados, força do item e drops =====

Object.assign(Game, {

  // ----- Cache de bônus de equipamento (afixos globais) -----
  // Recalculado só quando o gear muda (equipar/desmanchar/drop/contratar/prestígio),
  // via flag _gearDirty. teamDps/enemyGold/clickAttack leem o cache em O(1) por tick.
  _gearDirty: true,

  gearBonus: { team: 0, gold: 0, crit: 0, mat: 0 },

  ensureGearBonus() {
    if (this._gearDirty) { this.recomputeGearBonuses(); this._gearDirty = false; }
  },

  recomputeGearBonuses() {
    const b = { team: 0, gold: 0, crit: 0, mat: 0 };
    // AUDIT.md B5: bônus GLOBAIS de equipamento (afixo "Estandarte" etc.) contavam heróis na RESERVA,
    // enquanto teamDps/recomputeSynergy/_roleEff só usam fieldHeroes() — guardar uma arma de time no
    // banco dava o bônus de graça. Restrito aos heróis em campo, mesma regra do resto do sistema.
    for (const id of this.fieldHeroes()) {
      const gear = S.heroes[id].gear;
      for (const slot of GEAR_SLOTS) {
        const item = gear[slot.id];
        if (!item || !item.affixes) continue;
        for (const a of item.affixes) {
          if (a.type === 'team') b.team += a.val;
          else if (a.type === 'gold') b.gold += a.val;
          else if (a.type === 'crit') b.crit += a.val;
          else if (a.type === 'mat')  b.mat  += a.val;
        }
      }
      // especialização de classe: aura/ouro/crít/material entram no cache global (afetam o time)
      const spec = this.heroSpec(id);
      if (spec) { b.team += spec.team; b.gold += spec.gold; b.crit += spec.crit; b.mat += spec.mat; }
    }
    // Equipamentos 2.0 (#3): bônus de Conjunto (2pç/4pç) — mesmo cache, recalculado junto do gear
    const setB = this.activeSetBonuses();
    b.team += setB.team;
    b.crit += setB.crit;
    b.crit = Math.min(FORGE_CRIT_CAP, b.crit);
    this.gearBonus = b;
  },

  // soma dos afixos de DPS (scope 'hero') de um item — aplicado só ao herói que o porta
  itemDpsAffix(item) {
    if (!item || !item.affixes) return 0;
    let s = 0;
    for (const a of item.affixes) if (a.type === 'dps') s += a.val;
    return s;
  },

  // "força" comparável de um item (fonte única para auto-equip, comparação e venda).
  // Converte cada afixo para um equivalente em multiplicador de DPS para comparar maçãs com maçãs.
  itemScore(item) {
    if (!item) return 0;
    let s = item.mult || 0;
    if (item.affixes) for (const a of item.affixes) {
      if (a.type === 'dps' || a.type === 'team') s += a.val;   // DPS direto
      else s += a.val * 0.5;                                    // utilitário (ouro/crit/mat) vale menos em "força"
    }
    return s;
  },

  dropChance() {
    let ch = 0.35;
    ch += ROOMS_BY_ID.oficina.perLevel.dropPct * this.roomLvl('oficina');
    ch += this.synergyBonuses().equip;          // sinergia de vizinhança (ex.: Oficina + Mina)
    ch += 0.04 * this.talentLvl('pilhagem');
    // trade-off de talento (AUDIT item 8): Assalto Total vs Guarda Calculada
    ch += 0.15 * this.talentLvl('guarda_calculada') - 0.10 * this.talentLvl('assalto_total');
    ch += this.extDropBonus();                  // expansão: Dragão + Neve + pesquisa + poções
    return Math.min(0.95, ch);
  },

  rollGear(preferSetId) {
    // sorteia herói contratado, slot e raridade (ondas altas puxam raridades maiores)
    const owned = Object.keys(S.heroes);
    if (owned.length === 0) return null;
    const heroId = owned[Math.floor(Math.random() * owned.length)];
    const slot = GEAR_SLOTS[Math.floor(Math.random() * GEAR_SLOTS.length)];
    const waveBonus = Math.min(3, 1 + S.combat.wave / 100);
    let totalW = 0;
    const weights = RARITIES.map((r, i) => {
      const w = r.weight * (i >= 3 ? waveBonus : 1);
      totalW += w;
      return w;
    });
    let roll = Math.random() * totalW, idx = 0;
    for (let i = 0; i < weights.length; i++) { roll -= weights[i]; if (roll <= 0) { idx = i; break; } }
    const rar = RARITIES[idx];
    const mult = rar.power * (1 + S.combat.wave / 40) * (0.85 + Math.random() * 0.30);
    const item = { heroId, slot: slot.id, rarity: idx, mult };
    this.assignWeaponLook(item, slot);
    // Equipamentos 2.0 (#3): loot temático — chefes com dropSet (bosses.js) puxam pro set deles
    const se = this.rollItemSetElement(preferSetId);
    item.set = se.set; item.element = se.element;
    return item;
  },

  // define ícone e (para armas) o tipo de arma (wtype). Armas favorecem levemente a arma ideal
  // do herói dono/aleatório para que drops com especialização apareçam com frequência decente.
  assignWeaponLook(item, slot, preferHeroId) {
    if (slot.id !== 'arma') { item.icon = slot.icons[Math.floor(Math.random() * slot.icons.length)]; return; }
    let wt = null;
    const arch = preferHeroId ? this.heroArchetype(preferHeroId) : (item.heroId ? this.heroArchetype(item.heroId) : null);
    if (arch && Math.random() < 0.5) wt = WEAPON_TYPES_BY_ID[arch.weapon];
    if (!wt) wt = WEAPON_TYPES[Math.floor(Math.random() * WEAPON_TYPES.length)];
    item.wtype = wt.id;
    item.icon = wt.icon;
  },

  awardGear(preferSetId) {
    const item = this.rollGear(preferSetId);
    if (!item) return;
    item.affixes = [];                       // drops não têm afixos (uniformiza a forma do item)
    const h = S.heroes[item.heroId];
    const def = HEROES_BY_ID[item.heroId];
    const rar = RARITIES[item.rarity];
    const current = h.gear[item.slot];
    if (!current || this.itemScore(item) > this.itemScore(current)) {  // compara por "força", não só mult
      h.gear[item.slot] = item;
      this._gearDirty = true; this._fieldDirty = true;
      const isRare = item.rarity >= 3; // Épico ou Lendário
      UI.log(L(`${item.icon} <b>${def.name}</b> equipou <span style="color:${rar.color}">${rar.name}</span> (+${Math.round(item.mult * 100)}% de dano)!`, `${item.icon} <b>${def.name}</b> equipped <span style="color:${rar.color}">${rar.name}</span> (+${Math.round(item.mult * 100)}% damage)!`));
      UI.toast(L(`${item.icon} ${rar.name} para ${def.name}!`, `${item.icon} ${rar.name} to ${def.name}!`), rar.color, isRare);
      if (isRare) UI.legendaryFlash(rar.color, item.rarity === 4);   // partículas extra (#14) só no Lendário
      Sound.play('drop');
      UI.dirty.heroes = true;
    } else {
      UI.log(L(`${item.icon} Item <span style="color:${rar.color}">${rar.name}</span> vendido (inferior ao atual). +${fmt(this.enemyGold(S.combat.wave, false) * 5)} ouro`, `${item.icon} Item <span style="color:${rar.color}">${rar.name}</span> sold (weaker than current). +${fmt(this.enemyGold(S.combat.wave, false) * 5)} gold`));
      this.gainGold(this.enemyGold(S.combat.wave, false) * 5);
    }
  },
});
