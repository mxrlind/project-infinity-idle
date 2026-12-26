// ===== Aba Ajustes =====

Object.assign(UI, {

  // botão liga/desliga: `label()` lê o estado atual, `flip()` inverte
  cfgToggle(box, label, flip) {
    const b = this.el('button', 'cfg-btn', label());
    b.onclick = () => { flip(); b.innerHTML = label(); };
    box.appendChild(b);
  },

  renderConfig(c) {
    this.tabHeader(c, { title: L('Ajustes', 'Settings'), line: L('Som, controles e a cópia do seu progresso.', 'Sound, controls and the backup of your progress.') });
    const box = this.el('div', 'config-box');

    this.cfgToggle(box, () => S.sound ? L('🔊 Som: Ligado', '🔊 Sound: On') : L('🔇 Som: Desligado', '🔇 Sound: Off'), () => {
      S.sound = !S.sound;
      Sound.ensure();
      if (!S.sound) Sound.stopMusic();
      else if (S.audio.music) Sound.startMusic();
    });

    const langBtn = this.el('button', 'cfg-btn', L('Idioma: Português', 'Language: English'));
    langBtn.onclick = () => { saveGame(); setLang(L('en', 'pt')); };
    box.appendChild(langBtn);

    // volume-mestre (efeitos + música)
    const volWrap = this.el('div', 'cfg-hand');
    volWrap.appendChild(this.el('div', 'cfg-hand-label', L(`🎚️ Volume <small>(efeitos e música)</small>`, `🎚️ Volume <small>(effects and music)</small>`)));
    const vol = this.el('input', 'cfg-vol');
    vol.type = 'range'; vol.min = 0; vol.max = 100; vol.value = Math.round((S.audio.vol || 0.7) * 100);
    vol.oninput = () => Sound.setVolume(vol.value / 100);
    vol.onchange = () => Sound.play('click');
    volWrap.appendChild(vol);
    box.appendChild(volWrap);

    this.cfgToggle(box, () => L('🎵 Música ambiente: ', '🎵 Ambient music: ') + (S.audio.music ? L('Ligada', 'On') : L('Desligada', 'Off')), () => {
      S.audio.music = !S.audio.music;
      if (S.audio.music) Sound.startMusic(); else Sound.stopMusic();
    });
    if (Game.hasResearch('autocomprador')) {
      this.cfgToggle(box, () => L('🤖 Autocomprador: ', '🤖 Auto-buyer: ') + (S.research.autoBuy ? L('Ligado', 'On') : L('Desligado', 'Off')),
        () => { S.research.autoBuy = !S.research.autoBuy; });
    }
    this.cfgToggle(box, () => L('✨ Efeitos de tela cheia: ', '✨ Full-screen effects: ') + (S.flashFx ? L('Ligados', 'On') : L('Desligados', 'Off')),
      () => { S.flashFx = !S.flashFx; });

    // Mão preferida (mobile): posição da moeda de clique na barra superior
    const handWrap = this.el('div', 'cfg-hand');
    handWrap.appendChild(this.el('div', 'cfg-hand-label', L('🖐️ Mão preferida <small>(posição da moeda no celular)</small>', '🖐️ Preferred hand <small>(coin position on phones)</small>')));
    const seg = this.el('div', 'cfg-seg');
    const mkHand = (val, label) => {
      const b = this.el('button', 'cfg-seg-btn' + (S.hand === val ? ' active' : ''), label);
      b.onclick = () => { S.hand = val; this.applyHand(); this.dirty.config = true; this.renderActive(); };
      return b;
    };
    seg.appendChild(mkHand('left', L('Canhoto (esquerda)', 'Left-handed')));
    seg.appendChild(mkHand('right', L('Destro (direita)', 'Right-handed')));
    handWrap.appendChild(seg);
    box.appendChild(handWrap);

    const saveBtn = this.el('button', 'cfg-btn', L('💾 Salvar agora', '💾 Save now'));
    saveBtn.onclick = () => { saveGame(); this.toast(L('💾 Jogo salvo!', '💾 Game saved!'), '#5fbf6b'); };
    box.appendChild(saveBtn);

    const expBtn = this.el('button', 'cfg-btn', L('📤 Exportar save', '📤 Export save'));
    expBtn.onclick = () => {
      const m = this.showModal(L(`<h3>Exportar save</h3><textarea class="save-area" readonly>${exportSave()}</textarea><p><small>Guarde este código num lugar seu, como uma mensagem para você mesmo. Ele traz tudo de volta em qualquer aparelho.</small></p><button class="cfg-btn">Copiar código</button>`, `<h3>Export save</h3><textarea class="save-area" readonly>${exportSave()}</textarea><p><small>Keep this code somewhere of yours, like a message to yourself. It brings everything back on any device.</small></p><button class="cfg-btn">Copy code</button>`), true);
      m.querySelector('.cfg-btn').onclick = () => {
        m.querySelector('textarea').select();
        const ok = document.execCommand('copy');   // navigator.clipboard não existe em file://, onde o .exe roda
        if (ok) S.lastBackup = Date.now();
        this.toast(ok ? L('Código copiado!', 'Code copied!') : L('Não deu para copiar sozinho: use Ctrl+C.', 'Couldn\'t copy automatically: use Ctrl+C.'), ok ? '#5fbf6b' : '#ff6b5e');
      };
    };
    box.appendChild(expBtn);

    const impBtn = this.el('button', 'cfg-btn', L('📥 Importar save', '📥 Import save'));
    impBtn.onclick = () => {
      const m = this.showModal(L(`<h3>Importar save</h3><textarea class="save-area" placeholder="Cole o código do save aqui"></textarea><button class="cfg-btn" id="imp-go">Importar</button>`, `<h3>Import save</h3><textarea class="save-area" placeholder="Paste the save code here"></textarea><button class="cfg-btn" id="imp-go">Import</button>`), true);
      m.querySelector('#imp-go').onclick = () => {
        const ok = importSave(m.querySelector('textarea').value);
        if (ok) location.reload();
        else this.toast(L('Esse código não é um save válido. Confira se copiou inteiro.', 'That code is not a valid save. Check that you copied all of it.'), '#ff6b5e');
      };
    };
    box.appendChild(impBtn);

    const resetBtn = this.el('button', 'cfg-btn danger', L('☠️ Apagar tudo e recomeçar', '☠️ Delete everything and start over'));
    resetBtn.onclick = () => {
      this.confirmModal(L('Apagar <b>todo o progresso</b>, incluindo essência e conquistas?<br><small>Isso não é prestígio. É o fim.</small>', 'Delete <b>all progress</b>, including essence and achievements?<br><small>This is not prestige. It\'s the end.</small>'), () => {
        hardReset();
        location.reload();
      });
    };
    box.appendChild(resetBtn);

    box.appendChild(this.statsBox());
    box.appendChild(this.aboutBox());
    c.appendChild(box);
  },

  aboutBox() {
    return this.el('div', 'stats-box', L(`<h3 class="section-title">Sobre</h3>
      <div>Reino Sem Fim <b>${GAME_VERSION}</b></div>
      <div>Criado por <a href="https://mxrlind.github.io/" target="_blank" rel="noopener">Márcio Josué</a>.</div>
      <div>Achou um problema? <a href="https://github.com/mxrlind/project-infinity-idle/issues" target="_blank" rel="noopener">Conte aqui</a>.</div>
      <div>Seu progresso fica só neste aparelho: não há cadastro nem coleta de dados. Exporte o save de vez em quando.</div>`, `<h3 class="section-title">About</h3>
<div>Reino Sem Fim <b>${GAME_VERSION}</b></div>
<div>Made by <a href="https://mxrlind.github.io/" target="_blank" rel="noopener">Márcio Josué</a>.</div>
<div>Found a problem? <a href="https://github.com/mxrlind/project-infinity-idle/issues" target="_blank" rel="noopener">Report it here</a>.</div>
<div>Your progress stays only on this device: no sign-up, no data collection. Export your save from time to time.</div>`));
  },

  statsBox() {
    const st = this.el('div', 'stats-box');
    st.innerHTML = L(`<h3 class="section-title">Estatísticas</h3>
      <div>Ouro total (todas as jornadas): <b>${fmt(S.allEarned)}</b></div>
      <div>Cliques na moeda: <b>${fmt(S.clicks)}</b></div>
      <div>Monstros derrotados: <b>${fmt(S.combat.kills)}</b> · Chefes: <b>${fmt(S.combat.bossKills)}</b></div>
      <div>Maior onda: <b>${S.combat.maxWave}</b></div>
      <div>Moedas douradas coletadas: <b>${S.goldenClicks}</b></div>
      <div>Eventos testemunhados: <b>${S.eventsSeen}</b></div>
      <div>Prestígios: <b>${S.prestiges}</b> · Essência: <b>✦ ${fmt(S.essence)}</b></div>
      <div>Tempo de jogo: <b>${fmtTime(S.playTime)}</b></div>
      <div>Fase atual: <b>${Game.currentPhase().id} — ${Game.currentPhase().name}</b></div>`, `<h3 class="section-title">Statistics</h3>
<div>Total gold (all journeys): <b>${fmt(S.allEarned)}</b></div>
<div>Coin clicks: <b>${fmt(S.clicks)}</b></div>
<div>Monsters defeated: <b>${fmt(S.combat.kills)}</b> · Bosses: <b>${fmt(S.combat.bossKills)}</b></div>
<div>Highest wave: <b>${S.combat.maxWave}</b></div>
<div>Golden coins collected: <b>${S.goldenClicks}</b></div>
<div>Events witnessed: <b>${S.eventsSeen}</b></div>
<div>Prestiges: <b>${S.prestiges}</b> · Essence: <b>✦ ${fmt(S.essence)}</b></div>
<div>Play time: <b>${fmtTime(S.playTime)}</b></div>
<div>Current phase: <b>${Game.currentPhase().id} — ${Game.currentPhase().name}</b></div>`);
    return st;
  },
});
