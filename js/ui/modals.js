// ===== Janelas e Códex (as cenas de história ficam em story.js) =====

Object.assign(UI, {

  showModal(html, closable) {
    const layer = document.getElementById('modal-layer');
    layer.className = '';
    layer.innerHTML = '';
    // Este modal substitui o que estivesse aberto — inclusive um modal de lore. Sem zerar a marca, a
    // fila de lore continuaria achando que há uma história aberta e passaria a ENFILEIRAR as próximas
    // em vez de mostrá-las.
    layer.dataset.loreOpen = '';
    const box = this.el('div', 'modal-box', html);
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.tabIndex = -1;
    if (closable) {
      const x = this.el('button', 'modal-close', '✕');
      x.setAttribute('aria-label', L('Fechar', 'Close'));
      x.onclick = () => this.closeModal();
      box.appendChild(x);
    }
    layer.appendChild(box);
    // teclado e leitor de tela entram na janela, e voltam para onde estavam ao fechar
    if (!this._focusBack) this._focusBack = document.activeElement;
    box.focus({ preventScroll: true });
    layer.onclick = (e) => { if (e.target === layer && closable) this.closeModal(); };
    this._modalClosable = !!closable;
    return box;
  },

  // Fechamento centralizado: esconde a camada E limpa o conteúdo. Deixar conteúdo para trás numa
  // camada só "escondida" é o que criava estados intermediários difíceis de depurar.
  closeModal() {
    const layer = document.getElementById('modal-layer');
    layer.classList.add('hidden');
    layer.dataset.loreOpen = '';
    layer.innerHTML = '';
    if (this._focusBack && this._focusBack.isConnected) this._focusBack.focus({ preventScroll: true });
    this._focusBack = null;
  },

  // REDE DE SEGURANÇA (chamada a cada tick por updateDynamic).
  // `#modal-layer` é um elemento fixo, em tela cheia, com z-index 400 e pointer-events auto: a ÚNICA
  // coisa que impede ele de engolir todos os cliques do jogo é a classe `hidden`. Qualquer caminho que
  // esvazie o conteúdo sem repor a classe (ou que reponha a classe sem esvaziar) deixa uma placa de
  // vidro invisível sobre a tela — o jogo continua rodando, os números continuam subindo, e NADA é
  // clicável. Era exatamente o sintoma relatado como "o botão de compra fica congelado": não é o
  // botão, é a tela inteira, e o botão de compra é só onde se percebe primeiro.
  // Em vez de caçar cada caminho possível, a camada se conserta sozinha: sem caixa de modal dentro,
  // ela não tem motivo para estar visível.
  ensureModalSanity() {
    const layer = this.dyn.modalLayer;
    if (layer.classList.contains('hidden')) return;
    if (!layer.querySelector('.modal-box')) {
      layer.classList.add('hidden');
      layer.dataset.loreOpen = '';
    }
  },

  confirmModal(html, onYes) {
    const box = this.showModal(`<div class="modal-text">${html}</div>`, true);
    const row = this.el('div', 'modal-row');
    const yes = this.el('button', 'cfg-btn danger', L('Confirmar', 'Confirm'));
    yes.onclick = () => { this.closeModal(); onYes(); };
    const no = this.el('button', 'cfg-btn', L('Cancelar', 'Cancel'));
    no.onclick = () => this.closeModal();
    row.appendChild(yes); row.appendChild(no);
    box.appendChild(row);
  },

  // Códex: histórias das fases + Descobertas (lore oculta encontrada pelo mundo)
  showCodex() {
    const order = ['phase1', 'heroes', 'base', 'talents', 'prestige', 'events', 'phase7'];
    const seen = order.filter(k => k === 'phase1' || S.unlocked[k]);
    const rows = seen.map(k => `<button class="cfg-btn codex-entry" data-key="${k}">${ADVISOR.icon} <b>${PHASE_LORE[k].title}</b></button>`).join('');

    // descobertas: registradas automaticamente ao explorar o mundo; as não achadas ficam ocultas
    const found = LORE_ITEMS.filter(l => S.codex.lore[l.id]);
    const loreRows = found.map(l =>
      `<button class="cfg-btn codex-entry lore-found" data-lore="${l.id}">${l.icon} <b>${l.title}</b> <span class="codex-kind">${l.kind}</span></button>`).join('');
    const missing = LORE_ITEMS.length - found.length;

    // Roadmap #11: completude por categoria
    const comp = Game.codexCompletion();
    const compRows = Object.values(comp.cats).map(c => {
      const pct = c.total > 0 ? Math.round((c.have / c.total) * 100) : 100;
      return `<div class="codex-cat-row">
        <span class="codex-cat-icon">${c.icon}</span>
        <span class="codex-cat-name">${c.name}</span>
        <div class="codex-cat-bar"><div class="codex-cat-fill" style="width:${pct}%"></div></div>
        <span class="codex-cat-n">${c.have}/${c.total}</span>
      </div>`;
    }).join('');

    const box = this.showModal(L(`<h3>📖 Códex de ${ADVISOR.name}</h3>
      <div class="modal-text">Releia as histórias já vividas nesta jornada.</div>
      <div class="codex-list">${rows}</div>
      <h3 class="codex-sec">🗂️ Completude <span class="bag-count">${Math.round(comp.pct * 100)}%</span></h3>
      <div class="codex-cats">${compRows}</div>
      <h3 class="codex-sec">🏺 Descobertas <span class="bag-count">${found.length}/${LORE_ITEMS.length}</span></h3>
      <div class="codex-list">${loreRows || L('<div class="modal-text"><i>Nada descoberto ainda. O mundo guarda segredos para quem explora...</i></div>', '<div class="modal-text"><i>Nothing discovered yet. The world keeps secrets for those who explore...</i></div>')}</div>
      ${missing > 0 && found.length > 0 ? L(`<div class="modal-text codex-missing"><i>${missing} fragmento(s) ainda perdidos por aí.</i></div>`, `<div class="modal-text codex-missing"><i>${missing} fragment(s) still lost out there.</i></div>`) : ''}`, `<h3>📖 ${ADVISOR.name}'s Codex</h3>
<div class="modal-text">Reread the stories already lived on this journey.</div>
<div class="codex-list">${rows}</div>
<h3 class="codex-sec">🗂️ Completion <span class="bag-count">${Math.round(comp.pct * 100)}%</span></h3>
<div class="codex-cats">${compRows}</div>
<h3 class="codex-sec">🏺 Discoveries <span class="bag-count">${found.length}/${LORE_ITEMS.length}</span></h3>
<div class="codex-list">${loreRows || L('<div class="modal-text"><i>Nada descoberto ainda. O mundo guarda segredos para quem explora...</i></div>', '<div class="modal-text"><i>Nothing discovered yet. The world keeps secrets for those who explore...</i></div>')}</div>
${missing > 0 && found.length > 0 ? L(`<div class="modal-text codex-missing"><i>${missing} fragmento(s) ainda perdidos por aí.</i></div>`, `<div class="modal-text codex-missing"><i>${missing} fragment(s) still lost out there.</i></div>`) : ''}`), true);

    box.querySelectorAll('.codex-entry[data-key]').forEach(btn => {
      btn.onclick = () => this.showLoreModal(btn.dataset.key);
    });
    box.querySelectorAll('.codex-entry[data-lore]').forEach(btn => {
      btn.onclick = () => {
        const l = LORE_ITEMS.find(x => x.id === btn.dataset.lore);
        this.showScene({ kicker: l.kind, title: l.title, lines: [l.text], icon: l.icon, cta: L('Voltar', 'Back'), onCta: () => this.showCodex() });
      };
    });
  },
});
