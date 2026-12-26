// ===== Áudio (Web Audio, sintetizado — sem arquivos) =====

// efeito → notas [frequência, duração, onda, volume, atraso]
const SFX = {
  buy:         [[440, 0.08, 'triangle'], [660, 0.1, 'triangle', 0.06, 0.06]],
  upgrade:     [[523, 0.1, 'square', 0.05], [784, 0.15, 'square', 0.05, 0.08]],
  hire:        [[392, 0.12, 'sawtooth', 0.04], [523, 0.12, 'sawtooth', 0.04, 0.1], [659, 0.2, 'sawtooth', 0.04, 0.2]],
  achievement: [[659, 0.1, 'sine', 0.09], [880, 0.1, 'sine', 0.09, 0.1], [1108, 0.25, 'sine', 0.09, 0.2]],
  drop:        [[880, 0.08, 'triangle', 0.07], [1174, 0.15, 'triangle', 0.07, 0.07]],
  golden:      [[784, 0.08, 'sine', 0.09], [988, 0.08, 'sine', 0.09, 0.07], [1318, 0.2, 'sine', 0.09, 0.14]],
  unlock:      [[330, 0.15, 'sine', 0.08], [494, 0.15, 'sine', 0.08, 0.12], [659, 0.3, 'sine', 0.08, 0.24]],
  event:       [[220, 0.3, 'sawtooth', 0.05], [277, 0.3, 'sawtooth', 0.05, 0.15]],
  prestige:    [523, 659, 784, 1046, 1318].map((f, i) => [f, 0.4, 'sine', 0.08, i * 0.12]),
  build:       [[196, 0.12, 'square', 0.05], [294, 0.15, 'square', 0.05, 0.1]],
  research:    [[587, 0.1, 'sine', 0.08], [740, 0.1, 'sine', 0.08, 0.09], [880, 0.12, 'sine', 0.08, 0.18], [1174, 0.3, 'sine', 0.08, 0.27]],
  petlvl:      [[660, 0.08, 'triangle', 0.08], [830, 0.1, 'triangle', 0.08, 0.07], [990, 0.18, 'triangle', 0.08, 0.14]],
  evolve:      [440, 554, 659, 880, 1108].map((f, i) => [f, 0.35, 'sine', 0.07, i * 0.09]),
  npc:         [[392, 0.09, 'triangle', 0.06], [494, 0.12, 'triangle', 0.06, 0.08]],
  sell:        [[700, 0.06, 'triangle', 0.06], [560, 0.1, 'triangle', 0.06, 0.05]],
  error:       [[180, 0.15, 'sawtooth', 0.05], [140, 0.2, 'sawtooth', 0.05, 0.1]],
  lore:        [[494, 0.2, 'sine', 0.07], [587, 0.25, 'sine', 0.07, 0.15], [392, 0.4, 'sine', 0.05, 0.3]],
  weather:     [[311, 0.25, 'sine', 0.05], [370, 0.3, 'sine', 0.05, 0.18]],
  portal:      [220, 330, 440, 660, 880].map((f, i) => [f, 0.3, 'sine', 0.05, i * 0.06]),
};
const SFX_MIN_GAP_MS = 60;   // o mesmo efeito não se sobrepõe a si mesmo

const Sound = {
  ctx: null,
  master: null,        // ganho-mestre (volume): tudo passa por ele
  musicGain: null,
  _lastPlay: {},
  _musicTimer: null,
  _musicCtx: 'combat',

  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } // sem Web Audio: o jogo segue mudo
      this.master = this.ctx.createGain();
      this.master.gain.value = typeof S.audio.vol === 'number' ? S.audio.vol : 0.7;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0;
      this.musicGain.connect(this.master);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },

  setVolume(v) {
    S.audio.vol = v;
    this.ensure();
    if (this.master) this.master.gain.value = v;
  },

  // uma nota com decaimento, a partir do instante `t`
  _note(freq, t, dur, type, vol, out) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + dur);
  },

  tone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
    if (!S.sound || !this.ctx) return;
    this._note(freq, this.ctx.currentTime + delay, dur, type, vol, this.master);
  },

  play(kind) {
    if (!S.sound) return;
    this.ensure();
    if (!this.ctx) return;
    const now = performance.now();
    if (this._lastPlay[kind] && now - this._lastPlay[kind] < SFX_MIN_GAP_MS) return;
    this._lastPlay[kind] = now;
    if (kind === 'click') this.tone(520 + Math.random() * 80, 0.06, 'triangle', 0.04);
    else for (const note of SFX[kind] || []) this.tone(...note);
  },

  // ---- Música ambiente gerativa ----
  // O contexto (combat/boss/city/prestige) troca escala, timbre e tempo. Cada nota agenda a próxima
  // lendo o contexto atual, então a transição acontece sozinha, sem parar a música.

  setMusicContext(ctx) { this._musicCtx = MUSIC_CONTEXTS[ctx] ? ctx : 'combat'; },

  _fadeMusic(from, to, seconds) {
    const g = this.musicGain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(from, t);
    g.exponentialRampToValueAtTime(to, t + seconds);
  },

  startMusic() {
    this.ensure();
    if (!this.ctx || this._musicTimer) return;
    this._fadeMusic(0.001, 0.5, 2);
    let step = 0;
    const scheduleNext = () => {
      const cfg = MUSIC_CONTEXTS[this._musicCtx];
      this._musicTimer = setTimeout(() => {
        if (S.audio.music && S.sound && !document.hidden) {
          const t = this.ctx.currentTime;
          const freq = cfg.scale[Math.floor(Math.random() * cfg.scale.length)] * (Math.random() < 0.2 ? 0.5 : 1);
          this._note(freq, t, cfg.decay, cfg.wave, cfg.vol, this.musicGain);
          if (step % cfg.padEvery === 0) this._note(cfg.padFreq, t, cfg.padDecay, cfg.padWave, cfg.padVol, this.musicGain);
          step++;
        }
        scheduleNext();
      }, cfg.interval);
    };
    scheduleNext();
  },

  stopMusic() {
    if (this.ctx) this._fadeMusic(this.musicGain.gain.value || 0.001, 0.001, 1.5);
    clearTimeout(this._musicTimer);
    this._musicTimer = null;
  },
};
