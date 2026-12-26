// ===== Ícones: troca emoji por arte pintada =====
// Um ponto só para o jogo inteiro. O observador roda antes de a tela ser pintada, então o emoji nunca
// chega a aparecer, e vale para qualquer texto: abas, avisos, janelas, histórico.

Object.assign(UI, {

  iconHtml(emoji) {
    const key = iconKey(emoji);
    if (ICON_DOTS[key]) return `<i class="dot ${ICON_DOTS[key]}" aria-hidden="true"></i>`;
    const i = ICON_ATLAS.indexOf(ICON_BY_EMOJI[key]);
    if (i < 0) return this.esc(emoji);
    const x = (i % ICON_COLS) / (ICON_COLS - 1) * 100, y = Math.floor(i / ICON_COLS) / (ICON_ROWS - 1) * 100;
    return `<i class="ico" style="background-position:${x.toFixed(3)}% ${y.toFixed(3)}%" aria-hidden="true"></i>`;
  },

  paintIcons(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.nodeValue;
      if (text.search(EMOJI_RE) < 0 || !node.parentNode || /^(SCRIPT|STYLE|TEXTAREA)$/.test(node.parentNode.nodeName)) return;
      const html = this.esc(text).replace(EMOJI_RE, (e) => GLYPHS.has(e) ? e : this.iconHtml(e));
      if (html === this.esc(text)) return;
      node.replaceWith(document.createRange().createContextualFragment(html));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    this.cleanTitle(node);
    for (const el of node.querySelectorAll('[title]')) this.cleanTitle(el);
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), texts = [];
    while (walk.nextNode()) texts.push(walk.currentNode);
    for (const t of texts) this.paintIcons(t);
  },

  // a dica do mouse só aceita texto: ali o ícone simplesmente sai
  cleanTitle(el) {
    if (el.title && el.title.search(EMOJI_RE) >= 0) {
      el.title = el.title.replace(EMOJI_RE, '').replace(/ {2,}/g, ' ').replace(/^ +| +$/gm, '');
    }
  },

  initIcons() {
    this.paintIcons(document.body);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') this.paintIcons(m.target);
        else if (m.type === 'attributes') this.cleanTitle(m.target);
        else for (const n of m.addedNodes) if (n.isConnected) this.paintIcons(n);
      }
    }).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['title'] });
  },
});
