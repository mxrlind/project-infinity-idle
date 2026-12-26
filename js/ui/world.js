// ===== Widget do Mundo e segredos de tela =====

Object.assign(UI, {

  _worldKey: '',

  updateWorld() {
    // world-box é criado sob demanda em initWorld() — cacheado (P9) só depois de existir, ao contrário
    // dos outros elementos fixos já presentes no index.html desde o boot.
    if (!this.dyn.worldBox) this.dyn.worldBox = document.getElementById('world-box');
    const box = this.dyn.worldBox;
    if (!box) return;
    const w = Game.worldInfo();
    const weatherKey = w.weather ? w.weather.id : '-';
    const key = `${w.hour}|${w.day}|${w.season.id}|${weatherKey}`;
    if (key === this._worldKey) return;
    this._worldKey = key;
    const sky = w.isNight ? '🌙' : (w.hour < 10 ? '🌅' : '☀️');
    let html = `<div class="world-line">
      <span class="world-sky">${sky}</span> <b>${String(w.hour).padStart(2, '0')}h</b>
      <span class="world-season">${w.season.icon} ${w.season.name}</span>
      <span class="world-day">dia ${w.day}</span>
    </div>`;
    if (w.weather) html += `<div class="world-weather" title="${w.weather.desc}">${w.weather.icon} <b>${w.weather.name}</b> — ${w.weather.desc}</div>`;
    if (Game.hasResearch('astronomia')) {
      const hLeft = Math.max(0, (S.world.nextAt - S.world.min) / 60);
      html += `<div class="world-forecast">🔭 próximo evento climático em ~${Math.ceil(hLeft)}h do mundo</div>`;
    }
    box.innerHTML = html;
    box.onclick = () => this.showWorldModal();
  },

  showWorldModal() {
    const w = Game.worldInfo();
    const seasonRows = SEASONS.map(s =>
      `<div class="cal-row${s.id === w.season.id ? ' cal-now' : ''}">${s.icon} <b>${s.name}</b> — ${s.desc}${s.id === w.season.id ? ' <span class="mkt-up">← agora</span>' : ''}</div>`).join('');
    const weatherRows = WEATHERS.map(d => {
      const seen = S.world.seenWeathers[d.id];
      return `<div class="cal-row">${seen ? `${d.icon} <b>${d.name}</b> — ${d.desc}` : '❔ <i>clima ainda não testemunhado</i>'}</div>`;
    }).join('');
    this.showModal(`<h3>🗓️ Calendário do Mundo</h3>
      <div class="modal-text">
        Dia <b>${w.day}</b>, <b>${String(w.hour).padStart(2, '0')}h</b> (${w.isNight ? '🌙 noite: +15% conhecimento, −5% ouro' : '☀️ dia'})<br>
        Estação: <b>${w.season.icon} ${w.season.name}</b> (${SEASON_DAYS} dias do mundo cada; 1 dia = 20 min reais)
      </div>
      <h3 class="codex-sec">Estações</h3><div class="cal-list">${seasonRows}</div>
      <h3 class="codex-sec">Climas</h3><div class="cal-list">${weatherRows}</div>`, true);
  },

  // ---------- Atualização por tick das abas da expansão ----------

  // ---------- Inicialização da expansão ----------

  initWorld() {
    // widget do mundo no painel esquerdo (antes dos recursos)
    const extra = document.getElementById('left-extra');
    if (extra && !document.getElementById('world-box')) {
      const box = this.el('div', '');
      box.id = 'world-box';
      box.title = 'Calendário do mundo — clique para detalhes';
      extra.insertBefore(box, extra.firstChild);
    }

    // segredo "Palavra Mágica": digitar o nome do conselheiro em qualquer lugar
    let typed = '';
    document.addEventListener('keydown', (e) => {
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-6);
      if (typed === 'aldric' && !S.secrets.aldric) {
        S.secrets.aldric = true;
        UI.log(`${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"...você me chamou? Impressionante. Poucos lembram do meu nome."</i>`);
        UI.toast('🔤 Algo respondeu...', '#b06fd8', true);
        Sound.play('lore');
        Game.checkAchievements();
      }
    });

    // segredo "Poeira nos Cantos": um pontinho quase invisível no canto da tela
    if (!document.getElementById('void-dot')) {
      const dot = this.el('button', '');
      dot.id = 'void-dot';
      dot.setAttribute('aria-label', '');
      dot.onclick = () => {
        if (S.secrets.dot) return;
        S.secrets.dot = true;
        UI.log('🕸️ Você tocou algo que não deveria existir. Ele gostou.');
        UI.toast('🕸️ ...o quê?', '#b06fd8', true);
        Sound.play('portal');
        Game.checkAchievements();
      };
      document.body.appendChild(dot);
    }

    // retoma a música ambiente se estava ligada (o AudioContext destrava no 1º clique)
    if (S.audio.music && S.sound) Sound.startMusic();
  },
});
