// ===== Retorno visual: números flutuantes, avisos, flashes, moeda dourada e banners =====

Object.assign(UI, {

  shakeEnemy() {
    const enemy = this.R.combat && this.R.combat.enemy;
    if (!enemy) return;
    enemy.classList.remove('shake');
    void enemy.offsetWidth;
    enemy.classList.add('shake');
  },

  flashHpBar(hpFill) {
    hpFill.classList.remove('flash');
    void hpFill.offsetWidth;
    hpFill.classList.add('flash');
  },

  // `big` (#14): momentos rarísssimos (Lendário, Relíquia, Ascensão...) ganham tremor de tela +
  // rajada de partículas além do flash de cor já existente.
  legendaryFlash(color, big) {
    if (!S.flashFx) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const flash = this.el('div', 'screen-flash' + (big ? ' shake-body' : ''));
    flash.style.background = color;
    document.body.appendChild(flash);
    requestAnimationFrame(() => flash.classList.add('show'));
    setTimeout(() => { flash.classList.remove('show'); setTimeout(() => flash.remove(), 300); }, 250);
    if (big) this.particleBurst(color);
  },

  // rajada de partículas (✦) a partir do centro da tela — usado por drops lendários e outros
  // marcos raros. Sempre respeita S.flashFx/prefers-reduced-motion (mesma checagem do legendaryFlash).
  particleBurst(color) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const p = this.el('div', 'fx-particle', '✦');
      const angle = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const dist = 90 + Math.random() * 70;
      p.style.setProperty('--fx-x', Math.cos(angle) * dist + 'px');
      p.style.setProperty('--fx-y', Math.sin(angle) * dist + 'px');
      p.style.color = color;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 950);
    }
  },

  // explosão de confete — usado ao desbloquear uma conquista (#14)
  confettiBurst() {
    if (!S.flashFx) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#e8a33d', '#5fbf6b', '#4fa8d8', '#ff6b5e', '#b06fd8'];
    const n = 24;
    for (let i = 0; i < n; i++) {
      const c = this.el('div', 'fx-confetti');
      c.style.setProperty('--fx-left', Math.random() * 100 + 'vw');
      c.style.setProperty('--fx-color', colors[i % colors.length]);
      c.style.setProperty('--fx-dur', (0.9 + Math.random() * 0.6) + 's');
      c.style.setProperty('--fx-rot', (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360) + 'deg');
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1600);
    }
  },

  // ---------- Feedback visual ----------

  // Ponto de origem de um número flutuante. Um clique de TECLADO (segurar espaço/Enter com o botão
  // focado) dispara `click` com clientX/clientY = 0, o que mandava o número pro canto superior
  // esquerdo da tela — e, com a repetição automática da tecla, dezenas deles piscando lá. Quando o
  // evento não veio de um ponteiro (`ev.detail === 0`), usamos o centro do próprio botão.
  floatOrigin(ev, fallbackEl) {
    if (ev && ev.detail > 0 && (ev.clientX || ev.clientY)) return { x: ev.clientX, y: ev.clientY };
    const el = fallbackEl || (ev && ev.currentTarget) || null;
    if (el && el.getBoundingClientRect) {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height * 0.35 };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  },

  _floats: {},          // key -> acumulador ativo (ver floatAccum)

  FLOAT_MAX: 24,        // teto de números simultâneos na tela, qualquer que seja a origem

  floatText(x, y, text, color) {
    const layer = document.getElementById('float-layer');
    // Sem teto, uma rajada de cliques (autoclique, teclado repetindo) enche a camada de elementos
    // animando ao mesmo tempo — é o que fazia a tela "piscar".
    while (layer.children.length >= this.FLOAT_MAX) layer.firstChild.remove();
    const e = this.el('div', 'float-num', text);
    e.style.left = (x + (Math.random() * 40 - 20)) + 'px';
    e.style.top = (y - 10) + 'px';
    if (color) e.style.color = color;
    layer.appendChild(e);
    setTimeout(() => e.remove(), 1400);
    return e;
  },

  // Número flutuante que ACUMULA em vez de empilhar. Enquanto os cliques continuam chegando (janela
  // de FLOAT_ACCUM_MS), o mesmo elemento fica parado somando o total e dá um "bump"; quando o jogador
  // para, ele sobe e some. É o que torna o clique rápido legível: um "+412 Mi" crescendo, em vez de
  // vinte "+20 Mi" sobrepostos piscando no mesmo pixel.
  floatAccum(key, x, y, amount, color, fmtFn) {
    const FLOAT_ACCUM_MS = 350;
    const acc = this._floats[key];
    const format = fmtFn || ((v) => '+' + fmt(v));
    if (acc && document.body.contains(acc.el)) {
      acc.value += amount;
      acc.el.textContent = format(acc.value);
      acc.el.classList.remove('float-bump');
      void acc.el.offsetWidth;                 // reinicia a animação de bump
      acc.el.classList.add('float-bump');
      clearTimeout(acc.timer);
      acc.timer = setTimeout(() => this.floatRelease(key), FLOAT_ACCUM_MS);
      return;
    }
    const layer = document.getElementById('float-layer');
    while (layer.children.length >= this.FLOAT_MAX) layer.firstChild.remove();
    const el = this.el('div', 'float-num float-held', format(amount));
    el.style.left = x + 'px';
    el.style.top = (y - 10) + 'px';
    if (color) el.style.color = color;
    layer.appendChild(el);
    this._floats[key] = { el, value: amount, timer: setTimeout(() => this.floatRelease(key), FLOAT_ACCUM_MS) };
  },

  floatRelease(key) {
    const acc = this._floats[key];
    if (!acc) return;
    delete this._floats[key];
    acc.el.classList.remove('float-held', 'float-bump');
    acc.el.classList.add('float-num');        // (re)dispara a subida
    void acc.el.offsetWidth;
    acc.el.style.animation = 'floatUp 1.1s ease-out forwards';
    setTimeout(() => acc.el.remove(), 1100);
  },

  toast(msg, color, big) {
    const layer = document.getElementById('toast-layer');
    const t = this.el('div', 'toast' + (big ? ' toast-big' : ''), msg);
    if (color) { t.style.borderColor = color; if (big) t.style.boxShadow = `0 0 30px ${color}`; }
    layer.appendChild(t);
    setTimeout(() => t.classList.add('show'), 20);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3500);
    while (layer.children.length > 4) layer.firstChild.remove();
  },

  log(html) {
    const feed = document.getElementById('log-feed');
    const e = this.el('div', 'log-entry', html);
    feed.prepend(e);
    while (feed.children.length > 60) feed.lastChild.remove();
  },

  // ---------- Moeda dourada ----------

  spawnGoldenCoin() {
    if (document.querySelector('.golden-coin')) return;
    const coin = this.el('button', 'golden-coin', '🌟');
    coin.title = L('Uma moeda dourada! Rápido!', 'A golden coin! Quick!');
    const main = document.getElementById('main-panel').getBoundingClientRect();
    let left = main.left + 40 + Math.random() * Math.max(50, main.width - 120);
    let top = main.top + 60 + Math.random() * Math.max(50, main.height - 160);
    // AUDIT B13: no mobile, o painel esquerdo aberto (☰ Recursos) pode espremer #main-panel — o cálculo
    // acima usava o retângulo dele sem checar o resultado contra o viewport de verdade, então a moeda
    // podia nascer colada na borda inferior ou fora da área visível. Clampa contra a janela real.
    left = Math.min(left, window.innerWidth - 70);
    top = Math.min(top, window.innerHeight - 70);
    coin.style.left = left + 'px';
    coin.style.top = top + 'px';
    coin.onclick = (ev) => {
      const res = Game.clickGolden();
      const o = this.floatOrigin(ev, coin);
      if (res.kind === 'gold') this.floatText(o.x, o.y, '+' + fmt(res.amount), '#ffd700');
      else this.floatText(o.x, o.y, L('FRENESI ×7!', 'FRENZY ×7!'), '#ffd700');
      coin.remove();
    };
    document.body.appendChild(coin);
    const lifespan = 13000;
    for (let i = 1; i <= 3; i++) {
      setTimeout(() => {
        if (!document.body.contains(coin)) return;
        coin.classList.add('golden-urgent');
        if (S.sound) { Sound.ensure(); Sound.tone(700 - i * 90, 0.12, 'sine', 0.06); }
      }, lifespan - i * 1000);
    }
    setTimeout(() => coin.remove(), lifespan);
  },

  // ---------- Eventos / banner ----------

  // a barra de abas pode ocupar 1 ou 2 linhas (flex-wrap, varia com nº de abas desbloqueadas e viewport);
  // reposiciona o banner sempre logo abaixo dela em vez de usar um `top` fixo no CSS (que sobrepunha as abas).
  // +30px (não +10) pra sobrar folga durante a animação de entrada (bannerIn desliza -20px no início).
  positionEventBanner(b) {
    const tabs = document.getElementById('tabs');
    b.style.top = (tabs.getBoundingClientRect().bottom + 30) + 'px';
  },

  showEventBanner(ev, extra) {
    const b = document.getElementById('event-banner');
    b.className = '';
    this.positionEventBanner(b);
    b.innerHTML = `${this.iconImgHtml(`img/events/${ev.id}.jpg`, ev.icon, 'ev-icon')} <b>${ev.name}</b> — ${ev.desc} ${extra ? '<b>' + extra + '</b>' : ''}`;
    clearTimeout(this._bannerT);
    this._bannerT = setTimeout(() => b.classList.add('hidden'), 9000);
  },

  showMerchantOffer(price) {
    const b = document.getElementById('event-banner');
    b.className = '';
    this.positionEventBanner(b);
    b.innerHTML = L(`<span class="ev-icon">🧙</span> <b>Mercador Errante</b> — "Um pacto, viajante? Pode ser produção, poder... ou algo brilhante." `, `<span class="ev-icon">🧙</span> <b>Wandering Merchant</b> — "A pact, traveler? It can be production, power... or something shiny." `);
    const btn = this.el('button', 'merchant-btn', L(`Aceitar (${fmt(price)} ouro)`, `Accept (${fmt(price)} gold)`));
    btn.onclick = () => {
      if (Game.acceptMerchant(price)) b.classList.add('hidden');
      else this.toast(L('Ouro insuficiente!', 'Not enough gold!'), '#ff6b5e');
    };
    b.appendChild(btn);
    clearTimeout(this._bannerT);
    this._bannerT = setTimeout(() => b.classList.add('hidden'), 45000);
  },
});
