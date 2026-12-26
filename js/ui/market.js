// ===== Aba Mercado =====

Object.assign(UI, {

  marketSpark(goodId) {
    const h = S.market.hist[goodId] || [];
    if (h.length < 2) return '';
    const min = Math.min(...h), max = Math.max(...h);
    const span = Math.max(0.001, max - min);
    const pts = h.map((v, i) => `${(i / (h.length - 1)) * 120},${30 - ((v - min) / span) * 28}`).join(' ');
    const up = h[h.length - 1] >= h[0];
    return `<svg class="spark" viewBox="0 0 120 32" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="${up ? '#5fbf6b' : '#ff6b5e'}" stroke-width="1.5"/></svg>`;
  },

  renderMarket(c) {
    Game.ensureMarket();
    const fee = Game.marketFee();
    // seletor de quantidade
    const bar = this.el('div', 'buy-bar');
    bar.appendChild(this.el('span', 'buy-label', L('Quantidade:', 'Amount:')));
    for (const amt of [10, 100, 'max']) {
      const b = this.el('button', 'buy-amt' + (this._mktAmt === amt || (!this._mktAmt && amt === 10) ? ' active' : ''), amt === 'max' ? L('Máx', 'Max') : '×' + amt);
      b.onclick = () => { this._mktAmt = amt; this.dirty.market = true; this.renderActive(); };
      bar.appendChild(b);
    }
    this.tabHeader(c, {
      title: L('Mercado', 'Market'), line: L('Compre na baixa, venda na alta. Os preços mudam a cada hora do mundo.', 'Buy low, sell high. Prices change every world hour.'), side: bar,
      more: L(`Estação e clima mexem na procura. Índice acima de 1 é caro, abaixo é barato. Taxa por negócio: <b>${dec(fee * 100, 1)}%</b>`, `Season and weather sway demand. An index above 1 is expensive, below is cheap. Fee per trade: <b>${dec(fee * 100, 1)}%</b>`) +
        (Game.npcLevel('mercador') > 0 ? L(', já com o desconto da amizade de Dorian.', ', already with Dorian\'s friendship discount.') : '.'),
    });

    const w = Game.worldInfo();
    const list = this.el('div', 'market-list');
    this.R.market = [];
    for (const g of MARKET_GOODS) {
      const idx = S.market.idx[g.id];
      const h = S.market.hist[g.id] || [];
      const prev = h.length > 1 ? h[h.length - 2] : idx;
      const delta = ((idx - prev) / prev) * 100;
      const badges = [];
      if (idx >= MARKET_SCARCITY) badges.push(L('<span class="mkt-badge mkt-scarce">ESCASSEZ</span>', '<span class="mkt-badge mkt-scarce">SHORTAGE</span>'));
      if (idx <= MARKET_PROMO) badges.push(L('<span class="mkt-badge mkt-promo">PROMOÇÃO</span>', '<span class="mkt-badge mkt-promo">SALE</span>'));
      if (g.season && g.season[w.season.id]) badges.push(`<span class="mkt-badge mkt-season">${w.season.icon} demanda alta</span>`);
      if (g.weather && w.weather && g.weather[w.weather.id]) badges.push(`<span class="mkt-badge mkt-season">${w.weather.icon} demanda alta</span>`);

      const row = this.el('div', 'market-row');
      row.innerHTML = L(`
        <div class="mkt-good">${this.iconImgHtml(`img/materials/${g.id}.jpg`, g.icon, 'mkt-icon', 'span', 'mkt-thumb')}<div><b>${g.name}</b><div class="mkt-owned">você tem <b class="mo-num">${fmt(S.res[g.id] || 0)}</b></div></div></div>
        <div class="mkt-chart">${this.marketSpark(g.id)}
          <div class="mkt-idx">índice <b>${dec(idx, 2)}</b> <span class="${delta >= 0 ? 'mkt-up' : 'mkt-down'}">${delta >= 0 ? '▲' : '▼'} ${dec(Math.abs(delta), 1)}%</span></div>
          <div class="mkt-badges">${badges.join(' ')}</div>
        </div>
        <div class="mkt-actions">
          <button class="buy-btn mkt-buy"></button>
          <button class="buy-btn mkt-sell"></button>
        </div>`, `
<div class="mkt-good">${this.iconImgHtml(`img/materials/${g.id}.jpg`, g.icon, 'mkt-icon', 'span', 'mkt-thumb')}<div><b>${g.name}</b><div class="mkt-owned">you have <b class="mo-num">${fmt(S.res[g.id] || 0)}</b></div></div></div>
<div class="mkt-chart">${this.marketSpark(g.id)}
<div class="mkt-idx">index <b>${dec(idx, 2)}</b> <span class="${delta >= 0 ? 'mkt-up' : 'mkt-down'}">${delta >= 0 ? '▲' : '▼'} ${dec(Math.abs(delta), 1)}%</span></div>
<div class="mkt-badges">${badges.join(' ')}</div>
</div>
<div class="mkt-actions">
<button class="buy-btn mkt-buy"></button>
<button class="buy-btn mkt-sell"></button>
</div>`);
      const amt = this._mktAmt || 10;
      row.querySelector('.mkt-buy').onclick = () => { if (Game.marketBuy(g.id, amt)) this.updateDynamic(); else Sound.play('error'); };
      row.querySelector('.mkt-sell').onclick = () => { if (Game.marketSell(g.id, amt)) this.updateDynamic(); else Sound.play('error'); };
      list.appendChild(row);
      this.R.market.push({ id: g.id, buyBtn: row.querySelector('.mkt-buy'), sellBtn: row.querySelector('.mkt-sell'), ownedEl: row.querySelector('.mo-num') });
    }
    c.appendChild(list);
    if (S.market.stats.trades) c.appendChild(this.el('div', 'forge-stat', L(`Transações: <b>${fmt(S.market.stats.trades)}</b> · unidades vendidas: <b>${fmt(S.market.stats.sold)}</b> · compradas: <b>${fmt(S.market.stats.bought)}</b>`, `Trades: <b>${fmt(S.market.stats.trades)}</b> · units sold: <b>${fmt(S.market.stats.sold)}</b> · bought: <b>${fmt(S.market.stats.bought)}</b>`)));
  },

  updateMarket() {
    const amt = this._mktAmt || 10;
    for (const ref of this.R.market) {
      const owned = Math.floor(S.res[ref.id] || 0);
      ref.ownedEl.textContent = fmt(owned);
      const buyN = amt === 'max' ? Math.floor(S.gold / Game.marketBuyPrice(ref.id)) : amt;
      const sellN = amt === 'max' ? owned : amt;
      const buyCost = Game.marketBuyPrice(ref.id) * Math.max(1, buyN);
      const sellGain = Game.marketSellPrice(ref.id) * Math.max(1, sellN);
      ref.buyBtn.innerHTML = L(`Comprar ×${fmt(Math.max(0, buyN))}<br><span class="btn-cost">${fmt(buyCost)} ouro</span>`, `Buy ×${fmt(Math.max(0, buyN))}<br><span class="btn-cost">${fmt(buyCost)} gold</span>`);
      ref.sellBtn.innerHTML = L(`Vender ×${fmt(Math.max(0, sellN))}<br><span class="btn-cost">+${fmt(sellGain)} ouro</span>`, `Sell ×${fmt(Math.max(0, sellN))}<br><span class="btn-cost">+${fmt(sellGain)} gold</span>`);
      const canBuy = buyN > 0 && S.gold >= Game.marketBuyPrice(ref.id) * buyN;
      const canSell = sellN > 0 && owned >= sellN;
      this.setAfford(ref.buyBtn, canBuy);
      this.setAfford(ref.sellBtn, canSell);
    }
  },
});
