// ===== Interface: núcleo. Aqui nasce o objeto UI; cada arquivo de js/ui/ acrescenta uma tela a ele. =====

const COST_ICONS = { gold: L('ouro', 'gold'), madeira: '🪵', pedra: '🪨', ferro: '⛓️', cristal: '💠', conhecimento: '📘', energia: '⚡' };

const UI = {

  activeTab: 'prod',

  buyAmount: 1,           // 1 | 10 | 'max'

  baseSel: null,          // célula da grade da Base selecionada para mover (índice) | null

  baseDrag: null,         // índice da célula sendo arrastada (desktop) | null

  dirty: { tabs: true, left: true },   // + uma chave por aba, acrescentada em tabs.js

  R: {},                  // refs dinâmicos do tab ativo

  _seenIds: {},            // ids já renderizados por lista, pra animar só linhas novas

  dirtyAll() { for (const k in this.dirty) this.dirty[k] = true; },

  // true só na primeira vez que esse id aparece numa lista (usado pra não repetir a animação de entrada)
  isNewRow(listKey, id) {
    const set = this._seenIds[listKey] || (this._seenIds[listKey] = new Set());
    const isNew = !set.has(id);
    set.add(id);
    return isNew;
  },

  el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  },

  // AUDIT O3: seletor ×1/×10/Máx estava implementado 3× (Produção, Heróis, Árvore do Mundo) — a
  // versão da Árvore do Mundo tinha perdido `aria-pressed`/`aria-label` no meio do caminho (regressão
  // silenciosa da a11y do item ✅13 da Parte 9), exatamente o tipo de deriva que motiva juntar as 3.
  // `prop` é a propriedade de `this` que guarda a escolha atual (ex.: `buyAmount`); `dirtyKey` é a
  // chave de `this.dirty` marcada ao trocar; `ariaLabel(amt)` gera o rótulo específico da tela.
  buyAmountBar(label, prop, dirtyKey, ariaLabel, extraCls) {
    const bar = this.el('div', 'buy-bar' + (extraCls ? ' ' + extraCls : ''));
    bar.appendChild(this.el('span', 'buy-label', label));
    for (const amt of [1, 10, 'max']) {
      const b = this.el('button', 'buy-amt' + (this[prop] === amt ? ' active' : ''), amt === 'max' ? L('Máx', 'Max') : '×' + amt);
      b.setAttribute('aria-pressed', this[prop] === amt ? 'true' : 'false');
      b.setAttribute('aria-label', ariaLabel(amt));
      b.onclick = () => { this[prop] = amt; this.dirty[dirtyKey] = true; this.renderActive(); };
      bar.appendChild(b);
    }
    return bar;
  },

  // AUDIT O3: o widget "HTML de custo multi-recurso" (span por recurso, cinza se faltando, unidos por
  // " · ") tinha 4 implementações quase idênticas (Base, Forja, Pesquisa, Árvore do Mundo), cada uma
  // com seu próprio dicionário de nomes de ícone. `cost` é {chave: quantidade}; `haveFn(chave)` lê o
  // quanto o jogador já tem; `names` mapeia chave → rótulo exibido; `alwaysKeys` (opcional) força a
  // exibição mesmo com quantidade 0 (ex.: conhecimento na Pesquisa, sempre relevante mostrar).
  costHtml(cost, names = COST_ICONS, alwaysKeys) {
    const parts = [];
    for (const k in cost) {
      if (!cost[k] && !(alwaysKeys && alwaysKeys.has(k))) continue;
      const ok = Game.have(k) >= cost[k];
      parts.push(`<span class="cost${ok ? '' : ' cost-missing'}">${fmt(cost[k])} ${names[k] || k}</span>`);
    }
    return parts.join('<span class="cost-sep"> · </span>');
  },

  // AUDIT O3: padrão "botão com afford" (classe visual + disabled em função de poder pagar ou não)
  // repetido ~12× de forma idêntica pelas abas.
  setAfford(btn, ok) {
    btn.classList.toggle('afford', ok);
    btn.disabled = !ok;
  },

  // escapa strings vindas do save (buffs) antes de injetar em innerHTML
  esc(s) {
    return String(s).replace(/[&<>"']/g, ch =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  },

  // `src` ("img/talents/furia.jpg") tem arte de verdade no disco? Consulta o manifesto gerado
  // (js/data/art-manifest.js). Sem esta checagem, cada ícone de uma área ainda SEM arte — conquistas,
  // talentos, tiers da Forja, eventos, energia/conhecimento — disparava uma requisição 404: eram ~90
  // por carregamento, com o console cheio de erro vermelho escondendo qualquer erro real.
  hasArt(src) {
    const m = /^img\/([^/]+)\/([^/]+)\.[a-z]+$/i.exec(src);
    if (!m) return false;
    const group = ART[m[1]];
    return !!group && group.indexOf(m[2]) !== -1;
  },

  // ícone do herói: usa arte custom em img/hero-icons/{id}.jpg quando existe, senão cai no emoji (def.icon)
  heroIconHtml(def) {
    return this.iconImgHtml(`img/hero-icons/${def.id}.jpg`, def.icon, 'hero-icon', 'span', 'hero-icon-img');
  },

  // ícone genérico com arte custom + fallback pro emoji. Se a arte existe no manifesto, sai um <img>
  // (com onerror como rede de segurança, caso o arquivo suma sem o manifesto ser regerado); se não
  // existe, sai direto o <{tag}> com o emoji, sem requisição nenhuma. Assim uma área ganha arte item
  // a item sem que os itens ainda sem imagem custem um 404 cada.
  iconImgHtml(src, emoji, cls, tag = 'span', imgCls) {
    if (!this.hasArt(src)) return `<${tag} class="${cls}">${emoji}</${tag}>`;
    return `<img class="${imgCls || cls}" src="${src}" alt="" draggable="false"
      onerror="this.replaceWith(Object.assign(document.createElement('${tag}'),{className:'${cls}',textContent:'${emoji}'}))">`;
  },

  // ícone de um item de gear: arma equipada com tipo (wtype) usa a arte de img/weapons/{wtype}.jpg,
  // com fallback pro emoji da arma; amuletos (sem wtype) e tipos sem arte continuam no emoji.
  // AUDIT B4: item.icon normalmente vem de dados confiáveis gerados em jogo, mas cartas na Forja
  // sobrevivem a export/import — um save importado pode trazer um `icon` malicioso direto pro innerHTML.
  gearIconHtml(item) {
    if (item && item.wtype) return this.iconImgHtml(`img/weapons/${item.wtype}.jpg`, item.icon, 'gear-art');
    return item ? this.esc(item.icon) : '';
  },

  // só mexe no DOM quando o conteúdo muda (telas atualizadas 10×/s)
  put(el, html) {
    if (el._html !== html) { el._html = html; el.innerHTML = html; }
  },

  // ---------- Cabeçalho das abas ----------
  // Igual em todas: título, uma frase, e a explicação completa atrás do "?".
  tabHeader(c, o) {
    const head = this.el('header', 'tab-head', `<div class="tab-head-text">
        <h2>${o.title}${o.count ? ` <span class="bag-count">${o.count}</span>` : ''}</h2>
        <p>${o.line}</p></div>`);
    if (o.side) head.appendChild(o.side);
    c.appendChild(head);
    if (!o.more) return head;
    const more = this.el('div', 'tab-more hidden', o.more);
    const btn = this.el('button', 'tab-help', '?');
    btn.setAttribute('aria-label', L('Como funciona', 'How it works'));
    btn.setAttribute('aria-expanded', 'false');
    btn.title = L('Como funciona', 'How it works');
    btn.onclick = () => btn.setAttribute('aria-expanded', String(!more.classList.toggle('hidden')));
    head.querySelector('h2').appendChild(btn);
    c.appendChild(more);
    return head;
  },

  // ---------- Painéis ----------
  // Recebe uma caixa cheia de seções (UI.section) e mostra uma por vez, com os cabeçalhos lado a lado.
  // Começa na escolhida pelo jogador ou, sem escolha, na primeira que tem decisão pendente (`open`).
  _panel: {},

  sectionsAsPanels(box, key) {
    const secs = [...box.children], nav = this.el('div', 'panel-nav');
    const start = secs.find(s => s.dataset.sec === this._panel[key]) || secs.find(s => s.classList.contains('sec-open')) || secs[0];
    const show = (sec) => {
      for (const s of secs) {
        s.classList.toggle('sec-open', s === sec);
        s._head.setAttribute('aria-pressed', String(s === sec));
      }
    };
    for (const s of secs) {
      s._head = s.querySelector('.sec-head');
      s._head.onclick = () => { this._panel[key] = s.dataset.sec; show(s); Sound.play('click'); };
      nav.appendChild(s._head);
    }
    show(start);
    box.classList.add('panels');
    box.prepend(nav);
  },

  // ---------- Seções recolhíveis ----------
  // O princípio das telas densas (Heróis, Base, Forja): a tela abre mostrando o que o jogador FAZ,
  // e tudo que é referência/consulta vira um cabeçalho de uma linha com o número que importa à
  // direita. Nada é removido do jogo — só deixa de ocupar a tela até ser pedido. É isso que faz o
  // conteúdo parecer profundo (tem muito lá dentro) em vez de assustador (tem muito na cara).
  //
  // REGRA DO PADRÃO `open`: uma seção só nasce aberta quando tem uma DECISÃO pendente para o jogador
  // (há uma relíquia pra encaixar num slot vago, há um herói contratável agora, há uma carta na bolsa
  // melhor que a equipada). Seção que é só consulta — sinergia, conjuntos — nasce fechada. Isso é o
  // que faz a tela pedir atenção só quando merece, em vez de gritar tudo o tempo todo.
  //
  // section(parent, { id, title, summary, open }) devolve o CORPO da seção, onde se append o conteúdo.
  // `id` é a chave de persistência em S.ui.sections; `open` é só o padrão da primeira vez.
  section(parent, opts) {
    const id = opts.id;
    const saved = S.ui && S.ui.sections ? S.ui.sections[id] : undefined;
    const open = saved === undefined ? !!opts.open : saved;

    const wrap = this.el('div', 'sec' + (open ? ' sec-open' : ''));
    wrap.dataset.sec = id;
    const head = this.el('button', 'sec-head');
    head.innerHTML =
      `<span class="sec-caret">▸</span>` +
      `<span class="sec-title">${opts.title}</span>` +
      `<span class="sec-summary">${opts.summary || ''}</span>`;
    const body = this.el('div', 'sec-body');
    head.onclick = () => {
      const nowOpen = !wrap.classList.contains('sec-open');
      wrap.classList.toggle('sec-open', nowOpen);
      if (!S.ui) S.ui = { sections: {} };
      if (!S.ui.sections) S.ui.sections = {};
      S.ui.sections[id] = nowOpen;
      Sound.play('click');
    };
    wrap.appendChild(head);
    wrap.appendChild(body);
    parent.appendChild(wrap);
    // guardado para updateDynamic conseguir atualizar o resumo sem re-renderizar a seção inteira
    if (!this.R.sections) this.R.sections = {};
    this.R.sections[id] = { wrap, summaryEl: head.querySelector('.sec-summary') };
    return body;
  },

  // Atualiza o texto-resumo de uma seção já renderizada (chamado do updateDynamic).
  setSectionSummary(id, html) {
    const s = this.R.sections && this.R.sections[id];
    if (s && s.html !== html) { s.html = html; s.summaryEl.innerHTML = html; }
  },

  // ---------- Atualização dinâmica (todo tick) ----------

  // ---------- Inicialização ----------

  init() {
    this.initIcons();
    // Cache dos elementos fixos lidos em TODO tick (P9, AUDIT.md PARTE 12) — nunca são recriados
    // (ao contrário das listas de geradores/salas/heróis, que renderActive() reconstrói do zero),
    // então um único getElementById aqui substitui ~16 buscas repetidas por tick espalhadas por
    // updateDynamic/updateBuffs/updateClosestAch/ensureModalSanity/updateWorld.
    this.dyn = {
      goldAmount: document.getElementById('gold-amount'),
      goldRate: document.getElementById('gold-rate'),
      clickPowerLabel: document.getElementById('click-power-label'),
      coin: document.getElementById('click-coin'),
      phaseBadge: document.getElementById('phase-badge'),
      phaseProgressFill: document.getElementById('phase-progress-fill'),
      essBadge: document.getElementById('essence-badge'),
      essCount: document.getElementById('essence-count'),
      buffsBox: document.getElementById('buffs-box'),
      closestAchBox: document.getElementById('closest-ach-box'),
      modalLayer: document.getElementById('modal-layer'),
      dailyBox: document.getElementById('daily-box'),
      codexPct: document.getElementById('codex-pct'),
      worldBox: null,   // criado sob demanda (ui/world.js) — cacheado sob demanda também, ver updateWorld()
    };

    // clique principal
    const coin = this.dyn.coin;
    coin.onclick = (ev) => {
      Sound.ensure();
      const gain = Game.clickPower();
      Game.gainGold(gain);
      S.clicks++;
      Game.dailyEvent('click', 1);      // Metas do Dia
      S.lastClickAt = Date.now();
      Sound.play('click');
      const o = this.floatOrigin(ev, coin);
      this.floatAccum('coin', o.x, o.y, gain, '#ffd700');
      coin.classList.remove('pulse');
      void coin.offsetWidth;
      coin.classList.add('pulse');
      if (S.clicks === 1) this.log(`${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"${ADVISOR_TIPS.firstClick}"</i>`);
    };

    // colapsar painel esquerdo em telas estreitas
    document.getElementById('panel-toggle').onclick = () => {
      document.getElementById('left-panel').classList.toggle('open');
    };

    // segredo: cliques no título
    document.getElementById('game-title').onclick = () => {
      S.titleClicks++;
      if (S.titleClicks === 42) Game.checkAchievements();
    };

    document.getElementById('codex-btn').onclick = () => this.showCodex();

    // Esc fecha o modal aberto. Saída de emergência universal: nenhum modal deste jogo é obrigatório,
    // e ficar preso atrás de um é o pior estado possível numa tela que continua rodando por baixo.
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const layer = document.getElementById('modal-layer');
      if (layer.classList.contains('hidden')) return;
      if (layer.dataset.loreOpen === '1') this._closeLoreModal();
      else this.closeModal();
    });

    this.applyHand();
    this.initWorld();   // widget do mundo, segredos de tela, música
    this.renderTabs();
    this.renderLeft();
    this.renderActive();
  },

  // aplica a mão preferida (canhoto/destro) no <body>; o CSS reposiciona a moeda no mobile
  applyHand() {
    document.body.dataset.hand = (S.hand === 'left' ? 'left' : 'right');
  },
};
