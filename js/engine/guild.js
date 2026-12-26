// ===== Guilda: estandarte, renome e expedições =====

Object.assign(Game, {

  guildUnlocked() { return S.unlocked.phase7; },

  guildBonus() { return S.guild.banner ? GUILD_BONUS_BASE + GUILD_BONUS_PER_LVL * (S.guild.lvl - 1) : 0; },

  // multiplicador do estandarte para 'gold' | 'dps' | 'knowledge' | 'research'
  guildMult(kind) {
    const b = KINGDOMS_BY_ID[S.guild.banner];
    return b && b.bonus.includes(kind) ? 1 + this.guildBonus() : 1;
  },

  guildXpNeed(lvl = S.guild.lvl) { return Math.ceil(25 * Math.pow(lvl, 1.7)); },

  // a fundação é de graça; trocar de estandarte depois custa 30 min de energia
  bannerCost() { return S.guild.banner ? { energia: this.energyFor(30, 1) } : {}; },

  setBanner(id) {
    const b = KINGDOMS_BY_ID[id];
    if (!this.guildUnlocked() || !b || S.guild.banner === id) return false;
    const founding = !S.guild.banner;
    if (!this.pay(this.bannerCost())) return false;
    S.guild.banner = id;
    UI.log(founding
      ? L(`🚩 <b>A Guilda está fundada</b> sob o estandarte do <b>${b.name}</b> ${b.icon}!`, `🚩 <b>The Guild is founded</b> under the banner of the <b>${b.name}</b> ${b.icon}!`)
      : L(`🚩 A Guilda agora marcha sob o <b>${b.name}</b> ${b.icon}.`, `🚩 The Guild now marches under the <b>${b.name}</b> ${b.icon}.`));
    Sound.play('unlock');
    UI.dirty.guild = true;
    return true;
  },

  addRenown(xp) {
    const g = S.guild;
    g.xp += xp;
    while (g.xp >= this.guildXpNeed()) {
      g.xp -= this.guildXpNeed();
      g.lvl++;
      UI.log(L(`🚩 A Guilda alcançou o nível <b>${g.lvl}</b>!`, `🚩 The Guild reached level <b>${g.lvl}</b>!`));
      UI.toast(L(`🚩 Guilda nível ${g.lvl}!`, `🚩 Guild level ${g.lvl}!`), '#e8a33d', true);
    }
  },

  // ---------- Expedições ----------

  expSlots() { return GUILD_SLOT_LEVELS.filter(l => S.guild.lvl >= l).length; },

  heroAway(heroId) { return S.guild.exps.some(e => e.heroes.includes(heroId)); },

  // quem pode partir: contratado, fora do campo e em casa
  expCandidates() { return this.benchHeroes().filter(id => !this.heroAway(id)); },

  energyFor(minutes, share) {
    return Math.ceil(Math.max(GUILD_ENERGY_FLOOR * minutes, this.matPerSec().energia * minutes * 60 * share));
  },

  expCost(def) { return { energia: this.energyFor(def.min, GUILD_ENERGY_SHARE) }; },

  // 1 = espólio cheio; cada herói soma a sua parte
  expQuality(def, heroes) {
    let q = 0;
    for (const id of heroes) {
      const h = HEROES_BY_ID[id];
      q += GUILD_HERO_BASE + (def.roles.includes(h.role) ? GUILD_HERO_ROLE : 0)
        + (h.kingdom === S.guild.banner ? GUILD_HERO_KINGDOM : 0);
    }
    return q;
  },

  expLoot(def, q) {
    const rates = Object.assign(this.matPerSec(), { conhecimento: this.knowledgePerSec() });
    const loot = {};
    for (const k in def.loot) {
      const [share, perMin] = def.loot[k];
      loot[k] = Math.ceil(q * Math.max(perMin * def.min, rates[k] * def.min * 60 * share));
    }
    return loot;
  },

  canStartExpedition(expId, heroes) {
    const def = EXPEDITIONS_BY_ID[expId];
    if (!def || !S.guild.banner || S.guild.lvl < def.lvl) return false;
    if (S.guild.exps.length >= this.expSlots() || S.guild.exps.some(e => e.id === expId)) return false;
    if (!heroes.length || heroes.length > def.party || new Set(heroes).size !== heroes.length) return false;
    const home = this.expCandidates();
    return heroes.every(id => home.includes(id)) && this.canAfford(this.expCost(def));
  },

  startExpedition(expId, heroes) {
    if (!this.canStartExpedition(expId, heroes)) return false;
    const def = EXPEDITIONS_BY_ID[expId];
    const q = this.expQuality(def, heroes);
    const exp = {
      id: expId, heroes: [...heroes], until: Date.now() + def.min * 60000, told: false,
      loot: this.expLoot(def, q),
      renown: Math.ceil(def.renown * q),
      relic: def.relic ? def.relic * q : 0,
    };
    this.pay(this.expCost(def));
    S.guild.exps.push(exp);
    UI.log(L(`${def.icon} <b>${heroes.map(id => HEROES_BY_ID[id].name).join(', ')}</b> partiu para <b>${def.name}</b> (${fmtTime(def.min * 60)}).`, `${def.icon} <b>${heroes.map(id => HEROES_BY_ID[id].name).join(', ')}</b> left for <b>${def.name}</b> (${fmtTime(def.min * 60)}).`));
    Sound.play('upgrade');
    UI.dirty.guild = UI.dirty.heroes = true;
    return true;
  },

  expDone(e) { return Date.now() >= e.until; },

  claimExpedition(index) {
    const e = S.guild.exps[index];
    if (!e || !this.expDone(e)) return false;
    const def = EXPEDITIONS_BY_ID[e.id];
    S.guild.exps.splice(index, 1);
    S.guild.done++;
    for (const k in e.loot) S.res[k] += e.loot[k];
    if (def.buff) this.addBuff('guilda_' + def.id, def.buff.name, def.icon, def.buff.dur, { prod: def.buff.prod });
    UI.log(L(`${def.icon} <b>${def.name}</b> concluída: ${UI.lootHtml(e.loot)} · <b>+${fmt(e.renown)}</b> renome.`, `${def.icon} <b>${def.name}</b> complete: ${UI.lootHtml(e.loot)} · <b>+${fmt(e.renown)}</b> renown.`));
    Sound.play('golden');
    if (Math.random() < e.relic) this.grantRelic();
    this.addRenown(e.renown);
    UI.dirty.guild = UI.dirty.heroes = true;
    return true;
  },

  // traz o grupo de volta antes da hora: sem espólio e sem devolver a energia
  recallExpedition(index) {
    const e = S.guild.exps[index];
    if (!e || this.expDone(e)) return false;
    S.guild.exps.splice(index, 1);
    UI.dirty.guild = UI.dirty.heroes = true;
    return true;
  },

  // no prestígio os heróis são dispensados, mas a caravana já está na estrada e volta com o espólio
  releaseExpeditionHeroes() { for (const e of S.guild.exps) e.heroes = []; },

  // avisa uma única vez quando um grupo volta; devolve quantos acabaram de voltar
  tickGuild() {
    let back = 0;
    for (const e of S.guild.exps) {
      if (e.told || !this.expDone(e)) continue;
      e.told = true;
      back++;
      const def = EXPEDITIONS_BY_ID[e.id];
      UI.toast(L(`${def.icon} ${def.name}: o grupo voltou!`, `${def.icon} ${def.name}: the party is back!`), '#5fbf6b', true);
      UI.dirty.guild = true;
    }
    return back;
  },

  // save é entrada externa (import): descarta o que não bate com os dados do jogo
  sanitizeGuild(raw) {
    const g = raw || {};
    const num = (v, min, max) => Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
    const exps = (Array.isArray(g.exps) ? g.exps : []).filter(e => e && EXPEDITIONS_BY_ID[e.id]).slice(0, GUILD_SLOT_LEVELS.length);
    return {
      banner: KINGDOMS_BY_ID[g.banner] ? g.banner : null,
      lvl: Math.floor(num(g.lvl, 1, 999)),
      xp: num(g.xp, 0, 1e9),
      done: Math.floor(num(g.done, 0, 1e9)),
      exps: exps.map(e => {
        const def = EXPEDITIONS_BY_ID[e.id];
        const loot = {};
        for (const k in def.loot) loot[k] = num((e.loot || {})[k], 0, 1e300);
        return {
          id: def.id, loot, told: !!e.told,
          heroes: (Array.isArray(e.heroes) ? e.heroes : []).filter(id => S.heroes[id]),
          until: num(e.until, 0, Date.now() + def.min * 60000),
          renown: num(e.renown, 0, def.renown * def.party),
          relic: num(e.relic, 0, 1),
        };
      }),
    };
  },
});
