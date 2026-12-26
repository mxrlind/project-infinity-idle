// ===== Heróis: papéis, DPS, campo de batalha, contratação e níveis =====

Object.assign(Game, {
  heroArchetype(heroId) {
    const def = HEROES_BY_ID[heroId];
    return def && def.archetype ? ARCHETYPES[def.archetype] : null;
  },

  // ----- Papel de combate (ROLE) -----
  heroRole(heroId) {
    const def = HEROES_BY_ID[heroId];
    return def && def.role ? HERO_ROLES[def.role] : null;
  },

  // modificador do DPS PRÓPRIO do herói pelo seu papel (self-dps, fúria do berserker, área do mago).
  // Depende do estado do combate (fightT / chefe), então NÃO é cacheável — mas é O(1).
  roleDpsMult(heroId) {
    const def = HEROES_BY_ID[heroId];
    const role = def && def.role ? HERO_ROLES[def.role] : null;
    if (!role) return 1;
    const p = role.combat || {};
    const c = S.combat;
    let m = 1 + (p.selfDps || 0);
    if (p.rage)  m *= 1 + p.rage * Math.min(c.fightT || 0, p.rageMax || 0);  // berserker: fúria por tempo de luta
    if (p.aoe && c.maxHp > 0 && !c.boss) m *= 1 + p.aoe;                     // mago: dano em área nas ondas comuns
    return Math.max(0.05, m);
  },

  // tipo da arma de um item (usa wtype; cai no ícone para itens antigos, sem perder especialização)
  weaponType(item) {
    if (!item) return null;
    return item.wtype || WEAPON_ICON_TO_TYPE[item.icon] || null;
  },

  // true se a arma equipada do herói casa com a arma ideal do arquétipo
  heroMatched(heroId) {
    const arch = this.heroArchetype(heroId);
    const h = S.heroes[heroId];
    if (!arch || !h) return false;
    const w = h.gear.arma;
    return !!w && this.weaponType(w) === arch.weapon;
  },

  // força da especialização pela raridade da arma: Comum×1 … Lendário×3
  specScale(item) { return 0.5 + 0.5 * ((item && item.rarity || 0) + 1); },

  // pacote de especialização efetivo do herói (ou null se a arma for incompatível/ausente)
  heroSpec(heroId) {
    if (!this.heroMatched(heroId)) return null;
    const arch = this.heroArchetype(heroId);
    const s = arch.spec, k = this.specScale(S.heroes[heroId].gear.arma);
    return {
      dps: (s.dps || 0) * k, team: (s.team || 0) * k, gold: (s.gold || 0) * k,
      crit: (s.crit || 0) * k, mat: (s.mat || 0) * k, speed: (s.speed || 0) * k, boss: (s.boss || 0) * k,
      special: arch.special, arch, scale: k,
    };
  },

  // primeira mecânica especial de um dado tipo presente ENTRE OS HERÓIS EM CAMPO (ou null)
  fieldSpecial(kind) {
    for (const id of this.fieldHeroes()) {
      const sp = this.heroSpec(id);
      if (sp && sp.special === kind) return sp;
    }
    return null;
  },

  heroGearMult(heroId) {
    const h = S.heroes[heroId];
    if (!h) return 1;
    let m = 1;
    const power = 1 + ROOMS_BY_ID.oficina.perLevel.gearPct * this.roomLvl('oficina') + this.synergyBonuses().equip;
    for (const slot of GEAR_SLOTS) {
      const item = h.gear[slot.id];
      if (!item) continue;
      m *= 1 + item.mult * power;              // poder-base do item (escalado pela Oficina, como antes)
      m *= 1 + this.itemDpsAffix(item);        // afixos de DPS deste item (independentes da Oficina)
    }
    const spec = this.heroSpec(heroId);        // especialização: DPS + velocidade + "área"
    if (spec) m *= 1 + spec.dps + spec.speed + spec.boss;
    return m;
  },

  heroDps(heroId) {
    const def = HEROES_BY_ID[heroId];
    const h = S.heroes[heroId];
    if (!h || h.lvl <= 0) return 0;
    return def.baseDps * h.lvl * Math.pow(2, Math.floor(h.lvl / HERO_MILESTONE)) * this.heroGearMult(heroId) * this.roleDpsMult(heroId);
  },

  // DPS extra das INVOCAÇÕES do necromante (pool separado). Cresce com o total de abates da run.
  summonDps() {
    if (!this.teamRoleEffects().summon) return 0;
    const army = 1 + Math.min(1.5, S.combat.kills / 1000);   // exército cresce até +150%
    let s = 0;
    for (const id of this.fieldHeroes()) {
      const def = HEROES_BY_ID[id];
      const role = def.role ? HERO_ROLES[def.role] : null;
      if (role && role.combat && role.combat.summon) s += this.heroDps(id) * role.combat.summon * army;
    }
    return s;
  },

  // ----- Campo de batalha / reserva -----
  // Só heróis com fieldSlot definido (0..FIELD_SLOTS-1) lutam; o resto fica na reserva.
  // Cache em `_fieldList` (P7) — a lista só é recalculada de verdade dentro de recomputeSynergy().
  _fieldList: [],

  fieldHeroes() { this.ensureSynergy(); return this._fieldList; },

  _computeFieldHeroes() {
    return Object.keys(S.heroes)
      .filter(id => S.heroes[id].fieldSlot !== null && S.heroes[id].fieldSlot !== undefined)
      .sort((a, b) => S.heroes[a].fieldSlot - S.heroes[b].fieldSlot);
  },

  benchHeroes() {
    return Object.keys(S.heroes).filter(id => S.heroes[id].fieldSlot === null || S.heroes[id].fieldSlot === undefined);
  },

  // nº de slots do campo (a pesquisa "Formação Estendida" concede um 5º)
  fieldSlots() {
    return FIELD_SLOTS + (S.research && S.research.done && S.research.done.quinto_slot ? 1 : 0);
  },

  firstFreeFieldSlot() {
    const used = new Set(this.fieldHeroes().map(id => S.heroes[id].fieldSlot));
    for (let i = 0; i < this.fieldSlots(); i++) if (!used.has(i)) return i;
    return null;
  },

  // move heroId pro slotIndex (ou null = reserva). Se outro herói já ocupa o slot, troca de posição.
  setFieldSlot(heroId, slotIndex) {
    const h = S.heroes[heroId];
    if (!h || this.heroAway(heroId)) return false;   // em expedição da Guilda
    if (slotIndex !== null && (slotIndex < 0 || slotIndex >= this.fieldSlots())) return false;
    if (slotIndex !== null) {
      const occupantId = this.fieldHeroes().find(id => S.heroes[id].fieldSlot === slotIndex && id !== heroId);
      if (occupantId) S.heroes[occupantId].fieldSlot = (h.fieldSlot !== undefined ? h.fieldSlot : null);
    }
    h.fieldSlot = slotIndex;
    this._fieldDirty = true;
    // AUDIT.md B5: mover um herói pra dentro/fora do campo muda quais peças de equipamento contam
    // pros bônus globais e pros Conjuntos (agora restritos a fieldHeroes()) — sem isso o cache de
    // gear ficava com o valor de ANTES da troca até algo mais alheio marcar _gearDirty.
    this._gearDirty = true;
    UI.dirty.heroes = true;
    return true;
  },

  benchHero(heroId) {
    return this.setFieldSlot(heroId, null);
  },

  // true se o DPS deste herói conta como MÁGICO (ignora armadura de chefes blindados) — papel Mago
  // (ver HERO_ROLES.mago.combat.armorPen) ou, globalmente, o bônus 4pç do Conjunto Golem (gearsets.js)
  heroIsMagic(heroId) {
    const role = this.heroRole(heroId);
    return !!(role && role.combat && role.combat.armorPen);
  },

  teamDps() {
    this.ensureGearBonus();
    this.ensureSynergy();
    // Chefes Inteligentes (#7): armadura do chefe atual reduz DPS físico (mágico ignora)
    const armorM = this.bossArmorMults();
    let total = 0;
    for (const id of this.fieldHeroes()) {
      total += this.heroDps(id) * (this.heroIsMagic(id) ? armorM.magic : armorM.phys);
    }
    total += this.summonDps();                  // exército do necromante (pool separado)
    const re = this._roleEff;
    total *= 1 + re.teamDps;                    // auras de papel (Tanque provoca, Bardo inspira)
    // crítico esperado: duelista/assassino/afixo Letal/Lobo valem também no DPS ocioso, não só no clique
    const critCh = Math.min(FORGE_CRIT_CAP, this.gearBonus.crit + this.extCritBonus() + re.crit);
    total *= 1 + critCh * (FORGE_CRIT_MULT - 1);
    total *= 1 + this.teamSynergy().atk;        // sinergia de time (faixas 20% + Estado Perfeito 100%)
    total *= 1 + ROOMS_BY_ID.quartel.perLevel.dpsPct * this.roomLvl('quartel');
    total *= 1 + ROOMS_BY_ID.torre.perLevel.magicDpsPct * this.roomLvl('torre') * this.baseMult();  // Torre Arcana (×Castelo)
    total *= 1 + this.synergyBonuses().dps;     // sinergia de vizinhança (ex.: Quartel + Oficina)
    total *= 1 + 0.10 * this.talentLvl('furia');
    // trade-off de talento (AUDIT item 8): Assalto Total vs Guarda Calculada
    total *= 1 + 0.20 * this.talentLvl('assalto_total') - 0.08 * this.talentLvl('guarda_calculada');
    total *= 1 + 0.01 * this.achCount();
    total *= 1 + this.gearBonus.team;          // afixo "Estandarte" (soma dos itens equipados)
    total *= this.extDpsMult();                // expansão: mundo + mascotes + pesquisa
    total *= this.bossRolePenaltyMult();  // Chefes Inteligentes (#7): chefe exige papel em campo
    total *= this.bossStudyMult();             // tentativas falhas neste chefe viram DPS contra ele
    total *= this.buffMult('dps');
    return total;
  },

  heroHireCost(heroId) {
    return HEROES_BY_ID[heroId].baseCost;
  },

  heroLvlCost(heroId, count = 1) {
    const def = HEROES_BY_ID[heroId];
    const h = S.heroes[heroId];
    const lvl = h ? h.lvl : 0;
    // trade-off de talento (AUDIT item 8): Expansão Agressiva encarece heróis, Tesouro Conservador barateia
    const buildMult = 1 + 0.15 * this.talentLvl('expansao_agressiva') - 0.15 * this.talentLvl('tesouro_conservador');
    // soma geométrica fechada: base·0.2·r^lvl·(r^count − 1)/(r − 1)
    const r = HERO_LVL_COST_MULT;
    return def.baseCost * 0.2 * Math.pow(r, lvl) * (Math.pow(r, count) - 1) / (r - 1) * buildMult * this.extHeroCostMult();
  },

  heroMaxLevels(heroId) {
    const first = this.heroLvlCost(heroId, 1);
    if (S.gold < first) return 0;
    // inversão da soma geométrica: maior n com custo(n) ≤ ouro
    const r = HERO_LVL_COST_MULT;
    let n = Math.floor(Math.log(1 + (S.gold / first) * (r - 1)) / Math.log(r));
    while (n > 1 && this.heroLvlCost(heroId, n) > S.gold) n--;
    while (this.heroLvlCost(heroId, n + 1) <= S.gold) n++;
    return n;
  },

  heroChatter() {
    // heróis conversam em marcos (personalidade!)
    if (Math.random() > 0.25) return;
    const owned = Object.keys(S.heroes);
    if (!owned.length) return;
    const id = owned[Math.floor(Math.random() * owned.length)];
    const def = HEROES_BY_ID[id];
    const line = def.lines[Math.floor(Math.random() * def.lines.length)];
    UI.log(`${def.icon} <b>${def.name}:</b> <i>"${line}"</i>`);
  },

  heroVisible(def) {
    return (!def.reqPrestige || S.prestiges >= def.reqPrestige) &&
      (S.heroes[def.id] || S.earned >= def.baseCost * 0.3);
  },

  hireHero(heroId) {
    const def = HEROES_BY_ID[heroId];
    if (!def) return false;
    // regra de desbloqueio vive no motor, não só na UI
    if (def.reqPrestige && S.prestiges < def.reqPrestige) return false;
    if (S.heroes[heroId] || S.gold < def.baseCost) return false;
    S.gold -= def.baseCost;
    S.heroes[heroId] = { lvl: 1, gear: { arma: null, amuleto: null }, fieldSlot: this.firstFreeFieldSlot() };
    this._fieldDirty = true;
    UI.log(L(`${def.icon} <b>${def.name}</b>, ${def.title}, entrou para o time!`, `${def.icon} <b>${def.name}</b>, ${def.title}, joined the team!`));
    UI.log(`${def.icon} <b>${def.name}:</b> <i>"${def.lines[0]}"</i>`);
    Sound.play('hire');
    UI.dirty.heroes = true;
    UI.dirty.tabs = true;
    return true;
  },

  levelHero(heroId, count) {
    const h = S.heroes[heroId];
    if (!h) return false;
    if (count === 'max') count = this.heroMaxLevels(heroId);
    if (count <= 0) return false;
    const cost = this.heroLvlCost(heroId, count);
    if (S.gold < cost) return false;
    S.gold -= cost;
    const before = h.lvl;
    h.lvl += count;
    if (Math.floor(h.lvl / HERO_MILESTONE) > Math.floor(before / HERO_MILESTONE)) {
      const def = HEROES_BY_ID[heroId];
      UI.log(L(`${def.icon} <b>${def.name}</b> nível ${h.lvl} — dano <b>×2</b>!`, `${def.icon} <b>${def.name}</b> level ${h.lvl} — damage <b>×2</b>!`));
      const line = def.lines[Math.floor(Math.random() * def.lines.length)];
      UI.log(`${def.icon} <b>${def.name}:</b> <i>"${line}"</i>`);
    }
    Sound.play('buy');
    // Mesmo motivo do buyGen: subir nível é o botão mais clicado da aba Heróis, e marcar dirty aqui
    // reconstruía a aba inteira (painel de combate, campo, todas as seções) a cada clique — o botão
    // sumia debaixo do cursor. `updateDynamic` já mantém nível, DPS, custo e afford dos mini-cards.
    return true;
  },
});
