// ===== Aba Produção =====

Object.assign(UI, {

  // Chamado pelo motor após uma compra de gerador: força a checagem de "apareceu alguém novo na
  // lista?" no próximo tick, em vez de esperar o intervalo de 3s. Existe para que comprar NÃO precise
  // marcar a aba como suja (o que reconstruiria o DOM inteiro debaixo do clique do jogador).
  invalidateProdVisibility() {
    this._lastProdCheck = undefined;
  },

  // ---------- Aba: Produção ----------

  renderProd(c) {
    this.tabHeader(c, {
      title: L('Produção', 'Production'), line: L('Quem junta ouro por você, mesmo com o jogo fechado.', 'Those who gather gold for you, even with the game closed.'),
      more: L(`A cada <b>${GEN_MILESTONE}</b> unidades do mesmo gerador, a produção dele dobra. As melhorias aparecem no fim da lista.`, `Every <b>${GEN_MILESTONE}</b> units of the same generator, its production doubles. Upgrades appear at the end of the list.`),
      side: this.buyAmountBar(L('Comprar:', 'Buy:'), 'buyAmount', 'prod', amt => amt === 'max' ? L('Comprar o máximo possível', 'Buy as many as possible') : L(`Comprar ${amt} por vez`, `Buy ${amt} at a time`)),
    });

    // geradores
    const list = this.el('div', 'gen-list');
    this.R.gens = [];
    for (const g of GENERATORS) {
      if (!Game.genVisible(g)) continue;
      const owned = S.gens[g.id] || 0;

      const row = this.el('div', 'gen-row' + (this.isNewRow('gens', g.id) ? ' row-enter' : ''));
      row.title = g.flavor; // descrição vira tooltip (padrão Cookie Clicker) — linha a menos por gerador na lista

      if (this.hasArt(`img/gens/${g.id}.jpg`)) {
        const thumb = this.el('img', 'gen-thumb');
        thumb.src = `img/gens/${g.id}.jpg`;
        thumb.alt = '';
        thumb.onerror = () => thumb.replaceWith(Object.assign(document.createElement('span'), { className: 'gen-icon', textContent: g.icon }));
        row.appendChild(thumb);
      } else {
        row.appendChild(this.el('span', 'gen-icon', g.icon));
      }

      const info = this.el('div', 'gen-info');
      info.appendChild(this.el('div', 'gen-name', `${g.name} <span class="gen-owned">×${owned}</span>`));
      const prodEl = this.el('div', 'gen-prod', '');
      info.appendChild(prodEl);
      row.appendChild(info);

      const btn = this.el('button', 'buy-btn');
      btn.onclick = () => { if (Game.buyGen(g.id, this.buyAmount)) this.updateDynamic(); };
      row.appendChild(btn);
      list.appendChild(row);
      this.R.gens.push({ id: g.id, btn, prodEl, ownedEl: info.querySelector('.gen-owned') });
    }
    if (!this.R.gens.length) {
      list.appendChild(this.el('div', 'empty-hint', L('Toque na moeda para juntar seus primeiros 15 de ouro.', 'Tap the coin to gather your first 15 gold.')));
    }
    // silhueta do próximo gerador: mostra que há mais por vir, e quanto falta
    const next = this.R.gens.length && GENERATORS.find(g => !Game.genVisible(g) && !(g.reqPrestige > S.prestiges));
    if (next) {
      list.appendChild(this.el('div', 'gen-row gen-next',
        L(`<span class="gen-icon">🔒</span><div class="gen-info"><div class="gen-name">???</div>
         <div class="gen-next-hint">Aparece quando você juntar ${fmt(next.baseCost * 0.4)} de ouro</div></div>`, `<span class="gen-icon">🔒</span><div class="gen-info"><div class="gen-name">???</div>
<div class="gen-next-hint">Appears once you gather ${fmt(next.baseCost * 0.4)} gold</div></div>`)));
    }
    c.appendChild(list);

    // upgrades
    const ups = Game.visibleUpgrades();
    this.R.ups = [];
    if (ups.length) {
      c.appendChild(this.el('h3', 'section-title', L('Melhorias', 'Upgrades')));
      const grid = this.el('div', 'up-grid');
      for (const u of ups) {
        const b = this.el('button', 'up-card');
        b.innerHTML = L(`${this.iconImgHtml(`img/upgrades/${u.id}.jpg`, u.icon, 'up-icon')}<div class="up-name">${u.name}</div><div class="up-desc">${u.desc}</div><div class="up-cost">${fmt(u.cost)} ouro</div>`, `${this.iconImgHtml(`img/upgrades/${u.id}.jpg`, u.icon, 'up-icon')}<div class="up-name">${u.name}</div><div class="up-desc">${u.desc}</div><div class="up-cost">${fmt(u.cost)} gold</div>`);
        b.onclick = () => { if (Game.buyUpgrade(u.id)) { this.dirty.prod = true; this.renderActive(); } };
        grid.appendChild(b);
        this.R.ups.push({ cost: u.cost, btn: b });
      }
      c.appendChild(grid);
    }
  },

  updateProd() {
    for (const ref of this.R.gens) {
      // P5: genMaxBuy() era chamado 2× por linha por tick com "Máx" selecionado — calcula `n` uma
      // vez e deriva o custo dele.
      const n = this.buyAmount === 'max' ? Game.genMaxBuy(ref.id) : this.buyAmount;
      const cost = Game.genCost(ref.id, Math.max(1, n));
      const afford = this.buyAmount === 'max' ? n > 0 : S.gold >= cost;
      // P4: só reescreve o innerHTML do botão quando o rótulo realmente muda (evita reparsing por
      // tick num valor que só varia quando o ouro cruza um limiar de compra ou o modo ×1/×10/Máx muda).
      const sig = this.buyAmount + ':' + n + ':' + cost;
      if (sig !== ref._sig) {
        ref._sig = sig;
        ref.btn.innerHTML = L(`Comprar ${this.buyAmount === 'max' ? (n > 0 ? '×' + n : '×0') : '×' + this.buyAmount}<br><span class="btn-cost">${fmt(cost)} ouro</span>`, `Buy ${this.buyAmount === 'max' ? (n > 0 ? '×' + n : '×0') : '×' + this.buyAmount}<br><span class="btn-cost">${fmt(cost)} gold</span>`);
      }
      this.setAfford(ref.btn, afford);
      ref.ownedEl.textContent = '×' + (S.gens[ref.id] || 0);
      const g = GENERATORS_BY_ID[ref.id], owned = S.gens[ref.id] || 0, mult = Game.genMult(ref.id) * Game.globalProdMult();
      ref.prodEl.textContent = owned ? fmtRate(g.prod * owned * mult) : L(`rende ${fmtRate(g.prod * mult)} cada`, `yields ${fmtRate(g.prod * mult)} each`);
    }
    for (const ref of this.R.ups) {
      this.setAfford(ref.btn, S.gold >= ref.cost);
    }
    // novos geradores/upgrades podem ter ficado visíveis
    if (this._lastProdCheck === undefined || Date.now() - this._lastProdCheck > 3000) {
      this._lastProdCheck = Date.now();
      const visible = GENERATORS.filter(g => Game.genVisible(g)).length;
      if (visible !== this.R.gens.length || Game.visibleUpgrades().length !== this.R.ups.length) {
        this.dirty.prod = true;
        this.renderActive();
      }
    }
  },
});
