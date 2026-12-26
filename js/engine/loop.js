// ===== Laço do jogo: tick e ganhos offline =====

const OFFLINE_CAP_SEC = 12 * 3600;
const AUTOBUY_EVERY_SEC = 10;

Object.assign(Game, {

  // Chamado 10×/s por main.js. A ordem importa: produção paga antes do combate, e as fases são
  // conferidas por último, já com o ouro do tick somado.
  tick(dt) {
    this.produce(dt, 1);
    S.playTime += dt;
    this.tickCombat(dt);
    this.tickEvents(dt);

    Sound.setMusicContext(this.musicContext());
    this.tickWorld(dt);
    this.advanceResearch(dt);
    this.tickMarket();
    this.ensureNpcDay();
    this.checkPetGrants();
    this.tickGuild();
    this.tickAutomation(dt);

    this.ensureDaily();   // vira à meia-noite local (compara duas strings, é barato)
    this.updatePhases();
  },

  // ouro + materiais + conhecimento de `seconds` segundos (tick e offline usam a mesma conta)
  produce(seconds, mult) {
    const know = this.knowledgePerSec() * seconds * mult;
    const mats = this.matPerSec();
    const gold = this.goldPerSec() * seconds * mult;
    this.gainGold(gold);
    for (const k in mats) S.res[k] += mats[k] * seconds * mult;
    S.res.conhecimento += know;
    return { gold, know };
  },

  _autoBuyT: 0,

  tickAutomation(dt) {
    // Autocomprador: o gerador mais barato que couber no bolso
    if (this.hasResearch('autocomprador') && S.research.autoBuy) {
      this._autoBuyT += dt;
      if (this._autoBuyT >= AUTOBUY_EVERY_SEC) {
        this._autoBuyT = 0;
        let best = null, bestCost = Infinity;
        for (const g of GENERATORS) {
          if (!this.genVisible(g)) continue;
          const c = this.genCost(g.id, 1);
          if (c <= S.gold && c < bestCost) { bestCost = c; best = g.id; }
        }
        if (best) this.buyGen(best, 1);
      }
    }
    // Mão Fantasma: meio clique por segundo, contínuo
    if (this.hasResearch('autoclique')) this.gainGold(this.clickPower() * 0.5 * dt);
  },

  // contexto da música ambiente, por prioridade: chefe > prestígio > cidade > combate
  musicContext() {
    if (S.combat.boss) return 'boss';
    if (UI.activeTab === 'prestige' || UI.activeTab === 'worldtree') return 'prestige';
    if (UI.activeTab === 'city') return 'city';
    return 'combat';
  },

  computeOffline() {
    const away = (Date.now() - S.last) / 1000;
    if (away < 60) return null;
    const seconds = Math.min(away, OFFLINE_CAP_SEC);
    const { gold, know } = this.produce(seconds, 0.5 * (1 + 0.10 * this.talentLvl('sonho')));

    // o mundo gira, a pesquisa continua e o mercado se move enquanto você dorme
    S.world.min += seconds * WORLD_MIN_PER_SEC;
    if (S.world.weather && S.world.weather.until <= S.world.min) S.world.weather = null;
    if (S.world.nextAt < S.world.min) S.world.nextAt = S.world.min + (1 + Math.random() * 5) * 60;
    const research = this.advanceResearch(seconds);
    this.tickMarket();
    this.ensureNpcDay();
    return { seconds, gold, know, research, expeditions: this.tickGuild() };
  },
});
