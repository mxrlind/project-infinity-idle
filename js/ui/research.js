// ===== Aba Pesquisa =====

Object.assign(UI, {

  renderResearch(c) {
    const speed = Game.researchSpeed();
    this.tabHeader(c, {
      title: L('Pesquisa', 'Research'), line: L('Leva tempo real e continua com o jogo fechado.', 'Takes real time and carries on with the game closed.') + (speed > 1 ? L(` Velocidade: <b>×${dec(speed, 2)}</b>.`, ` Speed: <b>×${dec(speed, 2)}</b>.`) : ''),
      more: L(`Dá para deixar até ${RESEARCH_QUEUE_MAX} na fila. Cancelar devolve metade do custo.`, `You can queue up to ${RESEARCH_QUEUE_MAX}. Cancelling refunds half the cost.`),
    });

    this.R.research = { queue: [], cards: [] };
    S.research.queue.forEach((q, i) => {
      const def = Game.researchDef(q.id);
      const row = this.el('div', 'tile rq-row' + (i === 0 ? ' tile-on' : ''), `<div class="tile-ico">${def.icon}</div>
        <div class="rq-info"><h3>${def.name}</h3><p>${def.desc}</p>
          ${i === 0 ? '<div class="bar"><div></div></div>' : ''}</div>
        <span class="rq-time"></span>`);
      const cancel = this.el('button', 'cfg-btn', L('Cancelar', 'Cancel'));
      cancel.title = L('Devolve metade do custo', 'Refunds half the cost');
      cancel.onclick = () => { Game.cancelResearch(i); this.dirty.research = true; this.renderActive(); };
      row.appendChild(cancel);
      c.appendChild(row);
      this.R.research.queue.push({ def, q, first: i === 0, fillEl: row.querySelector('.bar div'), timeEl: row.querySelector('.rq-time') });
    });

    // o que dá para começar: as que cabem no bolso primeiro, depois as mais rápidas
    const can = (d) => Game.canStartResearch(d.id) ? 0 : 1;
    const avail = Game.researchAvailable().filter(d => !Game.researchExclusionBlocker(d)).sort((a, b) => can(a) - can(b) || a.time - b.time);
    if (avail.length) {
      c.appendChild(this.el('h3', 'section-title', L(`Para pesquisar <span class="bag-count">${avail.length}</span>`, `To research <span class="bag-count">${avail.length}</span>`)));
      const grid = this.el('div', 'tech-grid');
      for (const def of avail) grid.appendChild(this.researchCard(def));
      c.appendChild(grid);
    }

    c.appendChild(this.el('h3', 'section-title', L(`Caminhos <span class="bag-count">${Object.keys(S.research.done).length}/${RESEARCH.length}</span>`, `Paths <span class="bag-count">${Object.keys(S.research.done).length}/${RESEARCH.length}</span>`)));
    const wrap = this.el('div', 'path-grid');
    for (const catId in RESEARCH_CATS) wrap.appendChild(this.researchPath(catId));
    c.appendChild(wrap);
  },

  researchCard(def) {
    const rival = def.exclusiveWith && Game.researchDef(def.exclusiveWith[0]);
    const card = this.el('article', 'tile tech-card' + (this.isNewRow('research', def.id) ? ' row-enter' : ''), `<div class="tile-ico">${def.icon}</div>
      <div class="tech-text"><h3>${def.name}</h3><p>${def.desc}</p>
        ${rival ? L(`<p class="rc-branch-tag">Escolher esta fecha ${rival.name}</p>`, `<p class="rc-branch-tag">Choosing this closes ${rival.name}</p>`) : ''}</div>
      <div class="tech-cost"><span>⏱️ ${fmtTime(def.time / Game.researchSpeed())}</span><span class="rc-cost"></span></div>`);
    const btn = this.el('button', 'buy-btn', L('Pesquisar', 'Research'));
    btn.onclick = () => { if (Game.startResearch(def.id)) { this.dirty.research = true; this.renderActive(); } else Sound.play('error'); };
    card.appendChild(btn);
    this.R.research.cards.push({ def, btn, costEl: card.querySelector('.rc-cost') });
    return card;
  },

  _pathNode: {},   // tecnologia escolhida em cada caminho

  // Um ramo inteiro em uma trilha. Tocar numa tecnologia mostra o que ela faz e o que falta para ela.
  researchPath(catId) {
    const cat = RESEARCH_CATS[catId], all = RESEARCH.filter(r => r.cat === catId);
    const isDone = (d) => !!S.research.done[d.id];
    const box = this.el('section', 'tile path', `<header><h3>${cat.icon} ${cat.name}</h3><span class="bag-count">${all.filter(isDone).length}/${all.length}</span></header>
      <div class="path-line"></div><div class="path-text" aria-live="polite"></div>`);
    const line = box.querySelector('.path-line'), text = box.querySelector('.path-text');
    const status = (d) => {
      const blocker = Game.researchExclusionBlocker(d);
      if (isDone(d)) return ['done', L('Concluída', 'Complete')];
      if (S.research.queue.some(q => q.id === d.id)) return ['queue', L('Em pesquisa', 'Researching')];
      if (blocker) return ['locked', L(`Fechada: você escolheu ${Game.researchDef(blocker).name}`, `Closed: you chose ${Game.researchDef(blocker).name}`)];
      if (Game.researchReqMet(d)) return ['open', L('Disponível agora', 'Available now')];
      return ['locked', L('Depois de ', 'After ') + d.req.filter(id => !S.research.done[id]).map(id => Game.researchDef(id).name).join(L(' e ', ' and '))];
    };
    const show = (d) => {
      for (const b of line.children) b.setAttribute('aria-pressed', String(b.dataset.id === d.id));
      text.innerHTML = `<b>${d.name}</b><p>${d.desc}</p><small>${status(d)[1]}</small>`;
    };
    for (const d of all) {
      const b = this.el('button', 'path-node path-' + status(d)[0], d.icon);
      b.dataset.id = d.id;
      b.setAttribute('aria-label', d.name);
      b.onclick = () => { this._pathNode[catId] = d.id; show(d); };
      line.appendChild(b);
    }
    show(all.find(d => d.id === this._pathNode[catId]) || all.find(d => !isDone(d)) || all[0]);
    return box;
  },

  updateResearch() {
    // fila terminou um item? re-renderiza
    if (this.R.research.queue.length !== S.research.queue.length) { this.dirty.research = true; this.renderActive(); return; }
    for (const { def, q, first, fillEl, timeEl } of this.R.research.queue) {
      if (fillEl) fillEl.style.width = Math.max(0, Math.min(100, (1 - q.left / def.time) * 100)) + '%';
      this.put(timeEl, `${first ? '' : L('na fila, ', 'queued, ')}${fmtTime(q.left / Game.researchSpeed())}`);
    }
    const full = S.research.queue.length >= RESEARCH_QUEUE_MAX;
    for (const { def, btn, costEl } of this.R.research.cards) {
      this.put(costEl, this.costHtml(Game.researchCost(def), COST_ICONS, new Set(['conhecimento'])));
      this.put(btn, full ? L('Fila cheia', 'Queue full') : L('Pesquisar', 'Research'));
      this.setAfford(btn, Game.canStartResearch(def.id));
    }
  },
});
