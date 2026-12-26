// ===== Mundo Vivo: calendário, estações e clima =====

Object.assign(Game, {

  // estado derivado do calendário: dia, hora, estação, noite, clima ativo
  worldInfo() {
    const min = S.world.min;
    const day = Math.floor(min / 1440);
    const hour = Math.floor(min / 60) % 24;
    const season = SEASONS[Math.floor(day / SEASON_DAYS) % SEASONS.length];
    const isNight = hour >= WORLD_NIGHT_START || hour < WORLD_DAY_START;
    let weather = null;
    if (S.world.weather && S.world.weather.until > min) {
      weather = WEATHERS_BY_ID[S.world.weather.id] || null;
    }
    return { min, day, hour, season, isNight, weather };
  },

  // sorteia um clima válido para a estação/hora atual (ou céu limpo)
  rollWeather() {
    const w = this.worldInfo();
    const pool = WEATHERS.filter(def =>
      (!def.only || def.only.includes(w.season.id)) &&
      (!def.not || !def.not.includes(w.season.id)) &&
      (!def.night || w.isNight));
    let total = 0;
    for (const d of pool) total += d.weight;
    // ~45% de chance de céu limpo (clima não é constante)
    if (Math.random() < 0.45 || total === 0) return null;
    let roll = Math.random() * total;
    for (const d of pool) { roll -= d.weight; if (roll <= 0) return d; }
    return null;
  },

  tickWorld(dt) {
    const w0 = this.worldInfo();
    S.world.min += dt * WORLD_MIN_PER_SEC;
    const w1 = this.worldInfo();

    // registra estações vistas (conquista/consciência do mundo) e anuncia a troca uma vez por virada
    if (!S.world.seenSeasons[w1.season.id]) S.world.seenSeasons[w1.season.id] = true;
    if (w0.season.id !== w1.season.id) {
      UI.log(L(`${w1.season.icon} A estação mudou: <b>${w1.season.name}</b> — ${w1.season.desc}.`, `${w1.season.icon} The season changed: <b>${w1.season.name}</b> — ${w1.season.desc}.`));
      UI.toast(L(`${w1.season.icon} ${w1.season.name} chegou!`, `${w1.season.icon} ${w1.season.name} has arrived!`), '#e8a33d');
    }

    // clima expirou?
    if (S.world.weather && S.world.weather.until <= S.world.min) {
      const old = WEATHERS_BY_ID[S.world.weather.id];
      if (old) UI.log(L(`${old.icon} ${old.name} passou. O céu limpa.`, `${old.icon} ${old.name} has passed. The sky clears.`));
      S.world.weather = null;
    }

    // hora do próximo sorteio de clima
    if (S.world.min >= S.world.nextAt) {
      const def = this.rollWeather();
      if (def) {
        const hours = def.hours[0] + Math.random() * (def.hours[1] - def.hours[0]);
        S.world.weather = { id: def.id, until: S.world.min + hours * 60 };
        S.world.seenWeathers[def.id] = true;
        UI.log(`${def.icon} <b>${def.name}!</b> ${def.desc}.`);
        UI.toast(`${def.icon} ${def.name}`, def.id === 'eclipse' ? '#b06fd8' : '#4fa8d8', def.id === 'eclipse');
        Sound.play(def.id === 'eclipse' ? 'event' : 'weather');
      }
      S.world.nextAt = S.world.min + (4 + Math.random() * 6) * 60;   // 4–10 horas de jogo
    }
  },

  // multiplicadores agregados do mundo (estação + clima + dia/noite)
  worldMults() {
    const w = this.worldInfo();
    const out = { gold: 1, dps: 1, knowledge: 1, material: 1 };
    const apply = (m) => { if (m) for (const k in m) out[k] = (out[k] || 1) * m[k]; };
    apply(w.season.mults);
    if (w.weather) apply(w.weather.mults);
    if (w.isNight) { out.knowledge *= 1.15; out.gold *= 0.95; }   // a noite favorece o estudo
    return out;
  },
});
