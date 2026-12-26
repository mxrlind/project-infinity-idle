// ===== Aba Conquistas =====

Object.assign(UI, {

  renderAch(c) {
    const total = ACHIEVEMENTS.length, got = Object.keys(S.ach).length;
    this.tabHeader(c, { title: L('Conquistas', 'Achievements'), count: `${got}/${total}`, line: L(`Cada uma dá +1% de produção. Bônus atual: <b class="sec-ok">+${got}%</b>.`, `Each one gives +1% production. Current bonus: <b class="sec-ok">+${got}%</b>.`) });
    // duas listas, uma por vez: o que falta (com o quanto falta) e a parede de medalhas
    const box = this.el('div');
    const lists = [
      ['todo', L('Faltam', 'Remaining'), total - got, a => !S.ach[a.id]],
      ['done', L('Conquistadas', 'Earned'), got, a => S.ach[a.id]],
    ];
    const D = Game.derived(), pct = {};
    for (const a of ACHIEVEMENTS) {
      if (S.ach[a.id] || !a.progress) continue;
      try { const [now, goal] = a.progress(S, D); if (goal > 1) pct[a.id] = Math.max(0, Math.min(99, Math.floor(now / goal * 100))); } catch (e) { /* sem barra */ }
    }
    for (const [id, title, n, has] of lists) {
      const body = this.section(box, { id: 'ach.' + id, title, summary: String(n), open: id === 'todo' });
      if (!n) body.appendChild(this.el('div', 'empty-hint', id === 'done' ? L('Nenhuma ainda.', 'None yet.') : L('Você conquistou tudo.', 'You earned everything.')));
      for (const cat of new Set(ACHIEVEMENTS.map(a => a.cat))) {
        const list = ACHIEVEMENTS.filter(a => a.cat === cat && has(a)).sort((a, b) => (pct[b.id] || 0) - (pct[a.id] || 0));   // a mais perto primeiro
        if (!list.length) continue;
        body.appendChild(this.el('h3', 'section-title', cat));
        const grid = this.el('div', 'ach-grid');
        for (const a of list.filter(x => id === 'done' || !x.secret)) grid.appendChild(this.achCard(a, id === 'done', pct[a.id]));
        const hidden = id === 'todo' ? list.filter(a => a.secret).length : 0;
        if (hidden) grid.appendChild(this.el('article', 'tile ach-card', L(`<div class="ach-icon">❓</div><div><h4>${hidden === 1 ? L('1 secreta', '1 secret') : L(`${hidden} secretas`, `${hidden} secrets`)}</h4><p>Continue explorando.</p></div>`, `<div class="ach-icon">❓</div><div><h4>${hidden === 1 ? L('1 secreta', '1 secret') : L(`${hidden} secretas`, `${hidden} secrets`)}</h4><p>Keep exploring.</p></div>`)));
        body.appendChild(grid);
      }
    }
    this.sectionsAsPanels(box, 'ach');
    c.appendChild(box);
  },

  achCard(a, done, pct) {
    return this.el('article', 'tile ach-card' + (done ? ' done' : ''), `<div class="ach-icon">${a.icon}</div>
      <div><h4>${a.name}</h4><p>${a.desc}</p>
      ${pct === undefined ? '' : `<div class="ach-prog"><div class="bar"><div style="width:${pct}%"></div></div>${pct}%</div>`}</div>`);
  },
});
