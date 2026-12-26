// ===== Forja de Armas e Bolsa =====

Object.assign(Game, {

  forgeUnlocked() {
    // disponível assim que houver ao menos um herói contratado
    for (const _ in S.heroes) return true;
    return false;
  },

  forgeCost(tierId) {
    const t = FORGE_TIERS_BY_ID[tierId];
    // ouro escala com o progresso (reusa a curva já balanceada de recompensa da maior onda)
    const gold = Math.ceil(this.enemyGold(S.combat.maxWave, false) * t.goldMult);
    return { gold, ferro: t.ferro, cristal: t.cristal };
  },

  forgeTierUnlocked(tier) {
    return !tier.unlockAt || this.npcLevel(tier.unlockAt.npc) >= tier.unlockAt.lvl;
  },

  canForge(tierId) {
    if (S.forge.inventory.length >= FORGE_INVENTORY_CAP) return false;   // bolsa cheia
    const t = FORGE_TIERS_BY_ID[tierId];
    if (!this.forgeTierUnlocked(t)) return false;
    const c = this.forgeCost(tierId);
    return this.canAfford(c);
  },

  rollForgeRarity(tier) {
    let total = 0;
    for (const w of tier.weights) total += w;
    let roll = Math.random() * total;
    for (let i = 0; i < tier.weights.length; i++) { roll -= tier.weights[i]; if (roll <= 0) return i; }
    return 0;
  },

  rollAffixes(rarityIdx, tier, elementId, perfect) {
    // quantidade: Raro+ ganham 2, Lendário ganha 3 (só a Forja Lendária tem affixMax pra isso), senão 1
    const want = Math.min(tier.affixMax, rarityIdx >= 4 ? 3 : (rarityIdx >= 2 ? 2 : 1));
    let pool = FORGE_AFFIXES.slice();
    // Equipamentos 2.0 (#3): se o item saiu com elemento, o afixo de DPS vira a versão elemental
    // (mesmo teto de afixos — só muda a cor/flavor, sem inflar o poder)
    if (elementId) {
      const elemAff = FORGE_ELEMENT_AFFIXES.find(a => a.element === elementId);
      if (elemAff) pool = pool.map(a => a.type === 'dps' ? elemAff : a);
    }
    const out = [];
    const rarMult = 1 + rarityIdx * 0.55;              // afixo melhor em raridades altas
    for (let i = 0; i < want && pool.length; i++) {
      const pick = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; // sem tipo repetido
      const base = perfect ? pick.max : pick.min + Math.random() * (pick.max - pick.min);   // Encantamento (#9): rolagem sempre no topo
      let val = base * rarMult;
      if (pick.type === 'crit') val = Math.min(FORGE_CRIT_CAP, val);
      out.push({ type: pick.type, val: Math.round(val * 1000) / 1000, element: pick.element || null });
    }
    return out;
  },

  forgeItem(tierId) {
    if (!this.canForge(tierId)) return false;
    const tier = FORGE_TIERS_BY_ID[tierId];
    const cost = this.forgeCost(tierId);
    this.pay(cost);

    const rarityIdx = this.rollForgeRarity(tier);
    const rar = RARITIES[rarityIdx];
    const slot = GEAR_SLOTS[Math.floor(Math.random() * GEAR_SLOTS.length)];  // arma ou amuleto
    const mult = rar.power * (1 + S.combat.maxWave / 40) * (0.85 + Math.random() * 0.30);
    // Equipamentos 2.0 (#3): a forja também pode revelar set/elemento (sem preferência de chefe)
    const se = this.rollItemSetElement(null);
    const affixes = this.rollAffixes(rarityIdx, tier, se.element);

    const uid = S.forge.nextUid++;
    const item = { uid, slot: slot.id, rarity: rarityIdx, mult, affixes, forged: true, set: se.set, element: se.element };
    this.assignWeaponLook(item, slot);         // forja: tipo de arma 100% aleatório (a "aposta")
    S.forge.inventory.push(item);
    S.forge.forged++;
    this.missionEvent('forge', 1);              // missão diária da Ferreira

    const isRare = rarityIdx >= 3;
    Sound.play('drop');
    if (isRare) UI.legendaryFlash(rar.color, rarityIdx === 4);   // partículas extra (#14) só no Lendário
    UI.log(L(`${tier.icon} Forja (${tier.name}) revelou <span style="color:${rar.color}">${rar.name}</span> ${item.icon}! (na Bolsa)`, `${tier.icon} Forge (${tier.name}) revealed <span style="color:${rar.color}">${rar.name}</span> ${item.icon}! (in the Bag)`));
    UI.toast(`${item.icon} ${rar.name}!`, rar.color, isRare);
    UI.showForgeReveal(S.forge.inventory[S.forge.inventory.length - 1]);
    UI.dirty.heroes = true;    // a bolsa vive na aba Heróis — atualiza quando o jogador for até lá
    return true;
  },

  findForgeItem(uid) {
    return S.forge.inventory.find(x => x.uid === uid) || null;
  },

  // "força" de uma carta específica pra um herói, comparada ao item atual naquele slot
  itemDeltaForHero(uid, heroId) {
    const item = this.findForgeItem(uid);
    const h = S.heroes[heroId];
    if (!item || !h) return 0;
    return this.itemScore(item) - this.itemScore(h.gear[item.slot]);
  },

  equipItem(uid, heroId) {
    const idx = S.forge.inventory.findIndex(x => x.uid === uid);
    if (idx === -1) return false;
    const h = S.heroes[heroId];
    if (!h) return false;
    const item = S.forge.inventory[idx];
    const def = HEROES_BY_ID[heroId];
    const rar = RARITIES[item.rarity];
    const old = h.gear[item.slot];
    h.gear[item.slot] = item;
    S.forge.inventory.splice(idx, 1);
    if (old) S.forge.inventory.push(old);   // item antigo volta pra bolsa
    this._gearDirty = true; this._fieldDirty = true;
    const slotName = GEAR_SLOTS_BY_ID[item.slot].name;
    UI.log(L(`${item.icon} <b>${def.name}</b> equipou ${slotName} <span style="color:${rar.color}">${rar.name}</span>!`, `${item.icon} <b>${def.name}</b> equipped ${slotName} <span style="color:${rar.color}">${rar.name}</span>!`));
    UI.toast(`${item.icon} ${rar.name} → ${def.name}`, rar.color, item.rarity >= 3);
    Sound.play('hire');
    UI.dirty.heroes = true;
    return true;
  },

  unequipItem(heroId, slotId) {
    const h = S.heroes[heroId];
    if (!h || !h.gear[slotId]) return false;
    if (S.forge.inventory.length >= FORGE_INVENTORY_CAP) return false;   // bolsa cheia — evita perder o item
    S.forge.inventory.push(h.gear[slotId]);
    h.gear[slotId] = null;
    this._gearDirty = true; this._fieldDirty = true;
    UI.dirty.heroes = true;
    return true;
  },

  scrapItem(uid) {
    const idx = S.forge.inventory.findIndex(x => x.uid === uid);
    if (idx === -1) return false;
    const item = S.forge.inventory[idx];
    if (item.rarity >= 4) S.secrets.scrapLegend = true;   // segredo "Coração de Pedra"
    // devolve parte do ferro (proporcional à raridade) + um pouco de ouro; amizade com a Ferreira melhora o retorno
    const ferroBack = Math.ceil((1 + item.rarity) * 4 * FORGE_SCRAP_FERRO * (1 + 0.10 * this.npcLevel('ferreiro')));
    const goldBack = Math.ceil(this.enemyGold(S.combat.maxWave, false) * 3);
    S.res.ferro += ferroBack;
    this.refundGold(goldBack);   // devolução do item, não geração — ver Game.refundGold
    S.forge.inventory.splice(idx, 1);
    UI.log(L(`♻️ Carta desmanchada: <b>+${fmt(ferroBack)}</b> ⛓️ ferro e <b>+${fmt(goldBack)}</b> ouro.`, `♻️ Card dismantled: <b>+${fmt(ferroBack)}</b> ⛓️ iron and <b>+${fmt(goldBack)}</b> gold.`));
    Sound.play('buy');
    UI.dirty.heroes = true;
    return true;
  },
});
