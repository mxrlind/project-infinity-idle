// ===== Prestígio e reset da run =====

Object.assign(Game, {

  essenceGain() {
    if (S.earned < 1e8) return 0;
    let g = Math.pow(S.earned / 1e8, 0.45);
    if (g > ESSENCE_GAIN_KNEE) g = Math.sqrt(g * ESSENCE_GAIN_KNEE);
    g = Math.floor(g);
    g = Math.floor(g * (1 + 0.05 * this.talentLvl('transcend')) * this.extEssenceMult());  // + Fênix + pesquisa
    return g;
  },

  essenceMult() { return 1 + ESSENCE_BONUS * S.essence; },

  // reseta a run — mantém: essência, prestígios, conquistas, talentos, fases desbloqueadas.
  // Compartilhado por doPrestige e Game.doAscend (layers.js, roadmap #13), que resetam também
  // essência/prestígios por cima disto — mantém mascotes, pesquisas, mercado, NPCs, mundo, códex
  // e camadas, todos PERMANENTES. A bolsa de equipamentos (S.forge.inventory) NÃO é permanente:
  // é esvaziada aqui (os heróis também são resetados acima, então os itens equipados já se perdem).
  resetRunState() {
    S.gold = 0;
    S.earned = 0;
    S.gens = {};
    S.upgrades = {};
    S.heroes = {};
    this.releaseExpeditionHeroes();
    S.combat = { wave: 1, maxWave: 1, hp: 0, maxHp: 0, boss: false, bossT: 0, bossCooldown: 0, bossTries: 0, fightT: 0,
      bossMech: null, bossShiftPhys: false, bossShiftT: 0, special: null, secretBoss: false,
      kills: S.combat.kills, bossKills: S.combat.bossKills };
    S.rooms = {};
    S.res = { madeira: 0, pedra: 0, ferro: 0, energia: 0, cristal: 0, conhecimento: S.res.conhecimento };
    S.forge.inventory = [];
    S.buffs = [];
    S.invasion = 0;
    this._baseDirty = true;   // S.rooms zerado: as 3 varreduras da grade (P1) precisam recalcular
  },

  doPrestige() {
    const gain = this.essenceGain();
    if (gain < 1) return false;
    const prevEarned = S.earned;               // para o "ninho de ouro" da Fênix
    S.essence += gain;
    S.prestiges++;
    this.resetRunState();
    this._gearDirty = true; this._fieldDirty = true;   // gear zerado + heróis resetados → recalcula ambos os caches
    this.onPrestigeExt(prevEarned);            // Fênix (ninho de ouro) + Memória Persistente
    this.spawnEnemy();
    UI.log(L(`🌅 <b>PRESTÍGIO ${S.prestiges}!</b> Você renasce com <b>+${gain} ✦ Essência</b> (agora ${S.essence} — produção global ×${dec(this.essenceMult(), 2)})`, `🌅 <b>PRESTIGE ${S.prestiges}!</b> You are reborn with <b>+${gain} ✦ Essence</b> (now ${S.essence} — global production ×${dec(this.essenceMult(), 2)})`));
    UI.toast(L(`✦ +${gain} Essência!`, `✦ +${gain} Essence!`), '#e8a33d');
    Sound.play('prestige');
    UI.dirtyAll();
    return true;
  },

  // após o reset do prestígio (Fênix devolve o ninho; Memória Persistente devolve geradores)
  onPrestigeExt(prevEarned) {
    if (S.pets.active.includes('fenix') && S.pets.owned.fenix) {
      const p = S.pets.owned.fenix;
      const def = PETS.find(x => x.id === 'fenix');
      const frac = Math.min(PET_KEEP_CAP, def.bonus.keep * p.lvl * PET_EVO_MULTS[this.petStage(p.lvl)]);
      const nest = prevEarned * frac;
      if (nest >= 1) {
        this.gainGold(nest);
        UI.log(L(`🔥 A Fênix protegeu um <b>ninho de ouro</b>: +${fmt(nest)} (${Math.round(frac * 100)}% da jornada anterior)!`, `🔥 The Phoenix protected a <b>golden nest</b>: +${fmt(nest)} (${Math.round(frac * 100)}% of the previous journey)!`));
      }
    }
    if (this.hasResearch('memoria')) {
      S.gens.aprendiz = Math.max(S.gens.aprendiz || 0, 10);
      S.gens.mina = Math.max(S.gens.mina || 0, 10);
      S.gens.mercado = Math.max(S.gens.mercado || 0, 10);
      UI.log(L(`🧬 <b>Memória Persistente:</b> 10 Aprendizes, Minas e Mercados lembraram de você.`, `🧬 <b>Persistent Memory:</b> 10 Apprentices, Mines and Markets remembered you.`));
    }
  },
});
