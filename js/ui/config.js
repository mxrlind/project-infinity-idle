// ===== Aba Ajustes =====

Object.assign(UI, {

  // botão liga/desliga: `label()` lê o estado atual, `flip()` inverte
  cfgToggle(box, label, flip) {
    const b = this.el('button', 'cfg-btn', label());
    b.onclick = () => { flip(); b.innerHTML = label(); };
    box.appendChild(b);
  },

  renderConfig(c) {
    this.tabHeader(c, { title: 'Ajustes', line: 'Som, controles e a cópia do seu progresso.' });
    const box = this.el('div', 'config-box');

    this.cfgToggle(box, () => S.sound ? '🔊 Som: Ligado' : '🔇 Som: Desligado', () => {
      S.sound = !S.sound;
      Sound.ensure();
      if (!S.sound) Sound.stopMusic();
      else if (S.audio.music) Sound.startMusic();
    });

    // volume-mestre (efeitos + música)
    const volWrap = this.el('div', 'cfg-hand');
    volWrap.appendChild(this.el('div', 'cfg-hand-label', `🎚️ Volume <small>(efeitos e música)</small>`));
    const vol = this.el('input', 'cfg-vol');
    vol.type = 'range'; vol.min = 0; vol.max = 100; vol.value = Math.round((S.audio.vol || 0.7) * 100);
    vol.oninput = () => Sound.setVolume(vol.value / 100);
    vol.onchange = () => Sound.play('click');
    volWrap.appendChild(vol);
    box.appendChild(volWrap);

    this.cfgToggle(box, () => '🎵 Música ambiente: ' + (S.audio.music ? 'Ligada' : 'Desligada'), () => {
      S.audio.music = !S.audio.music;
      if (S.audio.music) Sound.startMusic(); else Sound.stopMusic();
    });
    if (Game.hasResearch('autocomprador')) {
      this.cfgToggle(box, () => '🤖 Autocomprador: ' + (S.research.autoBuy ? 'Ligado' : 'Desligado'),
        () => { S.research.autoBuy = !S.research.autoBuy; });
    }
    this.cfgToggle(box, () => '✨ Efeitos de tela cheia: ' + (S.flashFx ? 'Ligados' : 'Desligados'),
      () => { S.flashFx = !S.flashFx; });

    // Mão preferida (mobile): posição da moeda de clique na barra superior
    const handWrap = this.el('div', 'cfg-hand');
    handWrap.appendChild(this.el('div', 'cfg-hand-label', '🖐️ Mão preferida <small>(posição da moeda no celular)</small>'));
    const seg = this.el('div', 'cfg-seg');
    const mkHand = (val, label) => {
      const b = this.el('button', 'cfg-seg-btn' + (S.hand === val ? ' active' : ''), label);
      b.onclick = () => { S.hand = val; this.applyHand(); this.dirty.config = true; this.renderActive(); };
      return b;
    };
    seg.appendChild(mkHand('left', 'Canhoto (esquerda)'));
    seg.appendChild(mkHand('right', 'Destro (direita)'));
    handWrap.appendChild(seg);
    box.appendChild(handWrap);

    const saveBtn = this.el('button', 'cfg-btn', '💾 Salvar agora');
    saveBtn.onclick = () => { saveGame(); this.toast('💾 Jogo salvo!', '#5fbf6b'); };
    box.appendChild(saveBtn);

    const expBtn = this.el('button', 'cfg-btn', '📤 Exportar save');
    expBtn.onclick = () => {
      const m = this.showModal(`<h3>Exportar save</h3><textarea class="save-area" readonly>${exportSave()}</textarea><p><small>Guarde este código num lugar seu, como uma mensagem para você mesmo. Ele traz tudo de volta em qualquer aparelho.</small></p><button class="cfg-btn">Copiar código</button>`, true);
      m.querySelector('.cfg-btn').onclick = () => {
        m.querySelector('textarea').select();
        const ok = document.execCommand('copy');   // navigator.clipboard não existe em file://, onde o .exe roda
        if (ok) S.lastBackup = Date.now();
        this.toast(ok ? 'Código copiado!' : 'Não deu para copiar sozinho: use Ctrl+C.', ok ? '#5fbf6b' : '#ff6b5e');
      };
    };
    box.appendChild(expBtn);

    const impBtn = this.el('button', 'cfg-btn', '📥 Importar save');
    impBtn.onclick = () => {
      const m = this.showModal(`<h3>Importar save</h3><textarea class="save-area" placeholder="Cole o código do save aqui"></textarea><button class="cfg-btn" id="imp-go">Importar</button>`, true);
      m.querySelector('#imp-go').onclick = () => {
        const ok = importSave(m.querySelector('textarea').value);
        if (ok) location.reload();
        else this.toast('Esse código não é um save válido. Confira se copiou inteiro.', '#ff6b5e');
      };
    };
    box.appendChild(impBtn);

    const resetBtn = this.el('button', 'cfg-btn danger', '☠️ Apagar tudo e recomeçar');
    resetBtn.onclick = () => {
      this.confirmModal('Apagar <b>todo o progresso</b>, incluindo essência e conquistas?<br><small>Isso não é prestígio. É o fim.</small>', () => {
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
    return this.el('div', 'stats-box', `<h3 class="section-title">Sobre</h3>
      <div>Project Infinity Idle <b>${GAME_VERSION}</b></div>
      <div>Criado por <a href="https://mxrlind.github.io/" target="_blank" rel="noopener">Márcio Josué</a>.</div>
      <div>Achou um problema? <a href="https://github.com/mxrlind/project-infinity-idle/issues" target="_blank" rel="noopener">Conte aqui</a>.</div>
      <div>Seu progresso fica só neste aparelho: não há cadastro nem coleta de dados. Exporte o save de vez em quando.</div>`);
  },

  statsBox() {
    const st = this.el('div', 'stats-box');
    st.innerHTML = `<h3 class="section-title">Estatísticas</h3>
      <div>Ouro total (todas as jornadas): <b>${fmt(S.allEarned)}</b></div>
      <div>Cliques na moeda: <b>${fmt(S.clicks)}</b></div>
      <div>Monstros derrotados: <b>${fmt(S.combat.kills)}</b> · Chefes: <b>${fmt(S.combat.bossKills)}</b></div>
      <div>Maior onda: <b>${S.combat.maxWave}</b></div>
      <div>Moedas douradas coletadas: <b>${S.goldenClicks}</b></div>
      <div>Eventos testemunhados: <b>${S.eventsSeen}</b></div>
      <div>Prestígios: <b>${S.prestiges}</b> · Essência: <b>✦ ${fmt(S.essence)}</b></div>
      <div>Tempo de jogo: <b>${fmtTime(S.playTime)}</b></div>
      <div>Fase atual: <b>${Game.currentPhase().id} — ${Game.currentPhase().name}</b></div>`;
    return st;
  },
});
