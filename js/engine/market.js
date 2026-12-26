// ===== Mercado =====

Object.assign(Game, {

  marketUnlocked() { return this.hasResearch('comercio'); },

  ensureMarket() {
    for (const g of MARKET_GOODS) {
      if (typeof S.market.idx[g.id] !== 'number') {
        S.market.idx[g.id] = 0.85 + Math.random() * 0.4;
        S.market.hist[g.id] = [S.market.idx[g.id]];
      }
    }
  },

  marketUnitVal(goodId) {
    const g = MARKET_GOODS_BY_ID[goodId];
    return Math.max(0.1, this.enemyGold(Math.max(1, S.combat.maxWave), false) * g.k);
  },

  // um passo de preço por hora de jogo: pressão de demanda (estação/clima) + ruído
  stepMarket() {
    const w = this.worldInfo();
    for (const g of MARKET_GOODS) {
      let demand = 1;
      if (g.season && g.season[w.season.id]) demand *= g.season[w.season.id];
      if (g.weather && w.weather && g.weather[w.weather.id]) demand *= g.weather[w.weather.id];
      let idx = S.market.idx[g.id];
      idx += (demand - idx) * 0.12 + (Math.random() - 0.5) * 0.14;
      idx = Math.max(MARKET_IDX_MIN, Math.min(MARKET_IDX_MAX, idx));
      S.market.idx[g.id] = idx;
      const h = S.market.hist[g.id] || (S.market.hist[g.id] = []);
      h.push(Math.round(idx * 1000) / 1000);
      while (h.length > MARKET_HIST) h.shift();
    }
    if (UI.activeTab === 'market') UI.dirty.market = true;
  },

  tickMarket() {
    this.ensureMarket();
    const hour = Math.floor(S.world.min / 60);
    if (S.market.lastHour < 0) S.market.lastHour = hour;
    let steps = Math.min(hour - S.market.lastHour, MARKET_HIST);
    while (steps-- > 0) this.stepMarket();
    S.market.lastHour = hour;
  },

  marketFee() {
    const rep = this.npcLevel('mercador');
    return Math.max(0, MARKET_FEE * this.researchFactor('fee') * (1 - 0.03 * rep));
  },

  marketBuyPrice(goodId)  { return this.marketUnitVal(goodId) * S.market.idx[goodId] * (1 + this.marketFee()); },

  marketSellPrice(goodId) { return this.marketUnitVal(goodId) * S.market.idx[goodId] * (1 - this.marketFee()); },

  marketBuy(goodId, n) {
    this.ensureMarket();
    if (n === 'max') n = Math.floor(S.gold / this.marketBuyPrice(goodId));
    n = Math.floor(n);
    if (n <= 0) return false;
    const cost = this.marketBuyPrice(goodId) * n;
    if (S.gold < cost) return false;
    S.gold -= cost;
    S.res[goodId] = (S.res[goodId] || 0) + n;
    S.market.stats.trades++;
    S.market.stats.bought += n;
    this.dailyEvent('marketbuy', n);   // Metas do Dia (AUDIT D7)
    Sound.play('buy');
    UI.dirty.market = true;
    return true;
  },

  marketSell(goodId, n) {
    this.ensureMarket();
    if (n === 'max') n = Math.floor(S.res[goodId] || 0);
    n = Math.floor(n);
    if (n <= 0 || (S.res[goodId] || 0) < n) return false;
    S.res[goodId] -= n;
    this.refundGold(this.marketSellPrice(goodId) * n);  // troca recurso por ouro, não gera progressão — ver Game.refundGold
    S.market.stats.trades++;
    S.market.stats.sold += n;
    if (S.market.idx[goodId] >= 2.2) S.secrets.highSell = true;   // segredo "Timing Perfeito"
    this.missionEvent('sell', n);
    Sound.play('sell');
    UI.dirty.market = true;
    return true;
  },
});
