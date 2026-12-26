// ===== Dados: música ambiente =====


// ---- Música Dinâmica (roadmap #15) ----
// Cada contexto troca a escala/timbre/tempo da música ambiente gerativa (Sound.startMusic).
// `scale` em Hz (pentatônica-like), `interval` = ms entre notas, `decay`/`padDecay` = duração do
// envelope (s). Prioridade quando mais de um se aplica: boss > prestige > city > combat (padrão).
const MUSIC_CONTEXTS = {
  combat:   { scale: [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], interval: 1900,
              wave: 'sine', vol: 0.055, decay: 1.8,
              padWave: 'triangle', padFreq: 110, padVol: 0.03, padDecay: 3.6, padEvery: 4 },
  boss:     { scale: [196, 233.1, 277.2, 311.1, 349.2, 415.3, 466.2], interval: 1100,
              wave: 'sawtooth', vol: 0.05, decay: 1.0,
              padWave: 'sawtooth', padFreq: 98, padVol: 0.045, padDecay: 2.2, padEvery: 2 },
  city:     { scale: [261.6, 329.6, 392, 440, 523.3, 587.3, 659.3], interval: 2600,
              wave: 'triangle', vol: 0.05, decay: 2.6,
              padWave: 'sine', padFreq: 130.8, padVol: 0.025, padDecay: 4.5, padEvery: 3 },
  prestige: { scale: [220, 277.2, 329.6, 415.3, 440, 554.4], interval: 3400,
              wave: 'sine', vol: 0.045, decay: 3.8,
              padWave: 'sine', padFreq: 110, padVol: 0.02, padDecay: 6, padEvery: 2 },
};
