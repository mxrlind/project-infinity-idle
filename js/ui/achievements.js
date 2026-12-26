// ===== Aba Conquistas =====

Object.assign(UI, {

  renderAch(c) {
    const total = ACHIEVEMENTS.length, got = Object.keys(S.ach).length;
    this.tabHeader(c, { title: 'Conquistas', count: `${got}/${total}`, line: `Cada uma dá +1% de produção. Bônus atual: <b class="sec-ok">+${got}%</b>.` });
    const cats = [...new Set(ACHIEVEMENTS.map(a => a.cat))];
    for (const cat of cats) {
      c.appendChild(this.el('h3', 'section-title', cat));
      const grid = this.el('div', 'ach-grid');
      for (const a of ACHIEVEMENTS.filter(x => x.cat === cat)) {
        const done = !!S.ach[a.id];
        const hidden = a.secret && !done;
        const card = this.el('div', 'ach-card' + (done ? ' done' : '') + (hidden ? ' secret' : ''));
        card.innerHTML = hidden
          ? `<div class="ach-icon">❓</div><div class="ach-name">???</div><div class="ach-desc">Segredo...</div>`
          : `${this.iconImgHtml(`img/achievements/${a.id}.jpg`, a.icon, 'ach-icon', 'div')}<div class="ach-name">${a.name}</div><div class="ach-desc">${a.desc}</div>`;
        card.title = hidden ? 'Uma conquista secreta aguarda...' : a.desc;
        grid.appendChild(card);
      }
      c.appendChild(grid);
    }
  },
});
