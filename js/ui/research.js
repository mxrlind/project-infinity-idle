// ===== Aba Pesquisa =====

Object.assign(UI, {

  renderResearch(c) {
    const speed = Game.researchSpeed();
    c.appendChild(this.el('h3', 'section-title', '🔬 Pesquisa'));
    c.appendChild(this.el('p', 'tab-intro',
      'Tecnologias levam <b>tempo real</b> para concluir (e continuam com o <b>jogo fechado</b>). Fila de até ' +
      `${RESEARCH_QUEUE_MAX}; cancelar devolve 50% do custo.` +
      (speed > 1 ? ` Velocidade atual: <b>×${dec(speed, 2)}</b> (Coruja 🦉).` : '')));

    // fila
    const queueBox = this.el('div', 'rq-box');
    this.R.research = { queue: [], cards: [] };
    if (!S.research.queue.length) {
      queueBox.appendChild(this.el('div', 'empty-hint', `${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"O laboratório está ocioso. Escolha uma tecnologia abaixo!"</i>`));
    }
    S.research.queue.forEach((q, i) => {
      const def = Game.researchDef(q.id);
      const row = this.el('div', 'rq-row' + (i === 0 ? ' rq-current' : ''));
      row.innerHTML = `${this.iconImgHtml(`img/research/${def.id}.jpg`, def.icon, 'rq-icon')}
        <div class="rq-info">
          <div class="rq-name"><b>${def.name}</b> ${i > 0 ? '<span class="rq-wait">na fila</span>' : ''}</div>
          <div class="rq-bar"><div class="rq-fill"></div></div>
          <div class="rq-time"></div>
        </div>`;
      const cancel = this.el('button', 'bc-scrap', '✕');
      cancel.title = 'Cancelar (devolve 50%)';
      cancel.onclick = () => { Game.cancelResearch(i); this.dirty.research = true; this.renderActive(); };
      row.appendChild(cancel);
      queueBox.appendChild(row);
      this.R.research.queue.push({ def, q, fillEl: row.querySelector('.rq-fill'), timeEl: row.querySelector('.rq-time') });
    });
    c.appendChild(queueBox);

    // ----- as categorias, lado a lado -----
    // A aba SEMPRE foi separada por categoria, e isso é bom: um jogador novo precisa ver que existem
    // nove ramos de pesquisa e o que cada um faz. O que estava errado era a DISTRIBUIÇÃO — nove
    // cabeçalhos `<h3>` empilhados na vertical, cada um seguido de uma grade que quase sempre continha
    // um card só (porque só aparece a tecnologia cujos pré-requisitos já foram cumpridos). Dava 1710px
    // de rolagem para mostrar 8 cartas numa coluna estreita, com a tela larga vazia à direita.
    // Agora cada categoria é um PAINEL, e os painéis fluem numa grade que ocupa a largura toda: a
    // separação continua (mais forte, inclusive — cada ramo tem moldura própria), mas você vê vários
    // ramos de uma vez em vez de rolar por eles.
    const wrap = this.el('div', 'research-cats');
    const queuedIds = new Set(S.research.queue.map(q => q.id));

    for (const catId in RESEARCH_CATS) {
      const cat = RESEARCH_CATS[catId];
      const all = RESEARCH.filter(r => r.cat === catId);
      const done = all.filter(r => S.research.done[r.id]);
      const avail = all.filter(r => !S.research.done[r.id] && !queuedIds.has(r.id) && Game.researchReqMet(r));
      const locked = all.filter(r => !S.research.done[r.id] && !queuedIds.has(r.id) && !Game.researchReqMet(r));
      const inQueue = all.filter(r => queuedIds.has(r.id));

      const panel = this.el('section', 'rcat' + (done.length === all.length ? ' rcat-full' : ''));
      const head = this.el('header', 'rcat-head');
      head.innerHTML = `<span class="rcat-ico">${cat.icon}</span><span class="rcat-name">${cat.name}</span>` +
        `<span class="rcat-prog"><b>${done.length}</b>/${all.length}</span>`;
      panel.appendChild(head);

      const body = this.el('div', 'rcat-body');

      // 1) o que dá pra começar agora — card completo, com botão
      for (const def of avail) body.appendChild(this.researchCard(def));

      // 2) o que está na fila
      for (const def of inQueue) {
        body.appendChild(this.el('div', 'rrow rrow-queue',
          `<span class="rrow-ico">⏳</span><span class="rrow-name">${def.name}</span><span class="rrow-tag">na fila</span>`));
      }

      // 3) o que ainda vem — fica VISÍVEL de propósito: é o que mostra ao jogador novo que o ramo
      //    continua, e o que cada passo exige. Compacto, para informar sem competir com o que é ação.
      for (const def of locked) {
        const faltam = (def.req || []).filter(id => !S.research.done[id]).map(id => Game.researchDef(id).name).join(' + ');
        const row = this.el('div', 'rrow rrow-locked',
          `<span class="rrow-ico">🔒</span><span class="rrow-name">${def.name}</span>` +
          `<span class="rrow-tag">após ${this.esc(faltam || '—')}</span>`);
        row.title = `${def.name} — ${def.desc}
⏱️ ${fmtTime(def.time)}`;
        body.appendChild(row);
      }

      // 4) o que já foi feito
      for (const def of done) {
        const row = this.el('div', 'rrow rrow-done',
          `<span class="rrow-ico">✓</span><span class="rrow-name">${def.name}</span>`);
        row.title = def.desc;
        body.appendChild(row);
      }

      panel.appendChild(body);
      wrap.appendChild(panel);
    }
    c.appendChild(wrap);
  },

  // Card completo de uma tecnologia disponível: é o único item da aba que tem AÇÃO, então é o único
  // que ganha peso visual. Bloqueadas e concluídas são linhas de uma altura só.
  researchCard(def) {
    // Pesquisa 2.0 (#5): ramo exclusivo — mostra o galho travado em vez de escondê-lo
    const blocker = Game.researchExclusionBlocker(def);
    const card = this.el('div', 'research-card' + (blocker ? ' rc-locked' : '') + (def.exclusiveWith ? ' rc-branch' : '') + (this.isNewRow('research', def.id) ? ' row-enter' : ''));
    card.innerHTML = `
      ${def.exclusiveWith ? `<div class="rc-branch-tag">⚔️ Ramo exclusivo — só um dos dois</div>` : ''}
      <div class="rc-head"><b>${def.name}</b> <span class="rc-time">⏱️ ${fmtTime(def.time)}</span></div>
      <div class="rc-desc">${def.desc}</div>
      ${blocker ? `<div class="rc-lock-note">🔒 Bloqueado — você já escolheu <b>${this.esc(Game.researchDef(blocker).name)}</b> neste ramo.</div>` : ''}
      <div class="rc-cost"></div>`;
    const btn = this.el('button', 'buy-btn rc-start', blocker ? 'Bloqueado' : 'Pesquisar');
    if (blocker) btn.disabled = true;
    btn.onclick = () => { if (Game.startResearch(def.id)) { this.dirty.research = true; this.renderActive(); } else Sound.play('error'); };
    card.appendChild(btn);
    this.R.research.cards.push({ def, btn, costEl: card.querySelector('.rc-cost') });
    return card;
  },

  researchCostHtml(def) {
    return this.costHtml(Game.researchCost(def), COST_ICONS, new Set(['conhecimento']));
  },

  updateResearch() {
    for (const ref of this.R.research.queue) {
      const pct = ref.q === S.research.queue[0] ? (1 - ref.q.left / ref.def.time) * 100 : 0;
      ref.fillEl.style.width = Math.max(0, Math.min(100, pct)) + '%';
      ref.timeEl.textContent = '⏱️ ' + fmtTime(ref.q.left / Game.researchSpeed());
    }
    // fila terminou um item? re-renderiza
    if (this.R.research.queue.length !== S.research.queue.length) { this.dirty.research = true; this.renderActive(); return; }
    for (const ref of this.R.research.cards) {
      ref.costEl.innerHTML = this.researchCostHtml(ref.def);
      this.setAfford(ref.btn, Game.canStartResearch(ref.def.id));
    }
  },
});
