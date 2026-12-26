// ===== Eventos mundiais, buffs, Mercador e moeda dourada =====

Object.assign(Game, {

  eventTimer: 0,

  goldenTimer: 0,

  scheduleEvent() {
    const freq = (1 + 0.10 * this.talentLvl('fortuna')) * this.extEventFreqMult();
    this.eventTimer = (160 + Math.random() * 180) / freq;
  },

  scheduleGolden() {
    const freq = (1 + 0.10 * this.talentLvl('fortuna')) * this.extEventFreqMult();
    this.goldenTimer = (70 + Math.random() * 150) / freq;
  },

  addBuff(id, name, icon, dur, mults) {
    // renova se já existir
    S.buffs = S.buffs.filter(b => b.id !== id);
    S.buffs.push(Object.assign({ id, name, icon, until: Date.now() + dur * 1000 }, mults));
    UI.dirty.left = true;
  },

  fireWorldEvent() {
    const ev = WORLD_EVENTS[Math.floor(Math.random() * WORLD_EVENTS.length)];
    S.eventsSeen++;
    S.codex.events[ev.id] = true;   // Roadmap #11: Códex de Eventos
    Sound.play('event');
    switch (ev.type) {
      case 'instant': { // meteorito
        const stone = 50 + Math.ceil(S.combat.maxWave * 2);
        const iron = 20 + Math.ceil(S.combat.maxWave);
        S.res.pedra += stone;
        S.res.ferro += iron;
        UI.showEventBanner(ev, L(`+${fmt(stone)} pedra, +${fmt(iron)} ferro!`, `+${fmt(stone)} stone, +${fmt(iron)} iron!`));
        break;
      }
      case 'buff': {
        const mults = {};
        if (ev.prod) mults.prod = ev.prod;
        if (ev.dps) mults.dps = ev.dps;
        this.addBuff(ev.id, ev.name, ev.icon, ev.dur, mults);
        UI.showEventBanner(ev, '');
        break;
      }
      case 'invasion': {
        S.invasion = ev.count;
        UI.showEventBanner(ev, '');
        break;
      }
      case 'offer': { // mercador
        const price = Math.max(100, S.gold * 0.15);
        UI.showMerchantOffer(price);
        break;
      }
    }
    UI.log(L(`${ev.icon} <b>Evento:</b> ${ev.desc}`, `${ev.icon} <b>Event:</b> ${ev.desc}`));
  },

  acceptMerchant(price) {
    if (S.gold < price) return false;
    S.gold -= price;
    const roll = Math.random();
    if (roll < 0.45) {
      this.addBuff('pactoProd', L('Pacto do Mercador', 'Merchant\'s Pact'), '🧙', 240, { prod: 3 });
      UI.log(L('🧙 O pacto foi selado: <b>produção ×3 por 4 minutos</b>!', '🧙 The pact is sealed: <b>production ×3 for 4 minutes</b>!'));
    } else if (roll < 0.8) {
      this.addBuff('pactoDps', L('Lâmina do Mercador', 'Merchant\'s Blade'), '🧙', 240, { dps: 4 });
      UI.log(L('🧙 O pacto foi selado: <b>dano ×4 por 4 minutos</b>!', '🧙 The pact is sealed: <b>damage ×4 for 4 minutes</b>!'));
    } else {
      this.awardGear();
      UI.log(L('🧙 O mercador entregou um <b>equipamento misterioso</b>!', '🧙 The merchant delivered a <b>mysterious item</b>!'));
    }
    Sound.play('upgrade');
    return true;
  },

  clickGolden() {
    S.goldenClicks++;
    Sound.play('golden');
    const roll = Math.random();
    if (roll < 0.5) {
      const gain = Math.max(this.clickPower() * 150, this.goldPerSec() * 90);
      this.gainGold(gain);
      UI.log(L(`🌟 Moeda dourada! <b>+${fmt(gain)}</b> ouro instantâneo!`, `🌟 Golden coin! <b>+${fmt(gain)}</b> instant gold!`));
      return { kind: 'gold', amount: gain };
    } else {
      this.addBuff('frenesi', L('Frenesi Dourado', 'Golden Frenzy'), '🌟', 30, { prod: 7 });
      UI.log(L('🌟 Moeda dourada! <b>FRENESI: produção ×7 por 30s!</b>', '🌟 Golden coin! <b>FRENZY: production ×7 for 30s!</b>'));
      return { kind: 'frenzy' };
    }
  },

  tickEvents(dt) {
    const now = Date.now();
    const before = S.buffs.length;
    S.buffs = S.buffs.filter(b => b.until > now);
    if (S.buffs.length !== before) UI.dirty.left = true;

    if (S.unlocked.events) {
      this.eventTimer -= dt;
      if (this.eventTimer <= 0) { this.fireWorldEvent(); this.scheduleEvent(); }
    }

    // moeda dourada: desde o início do jogo
    this.goldenTimer -= dt;
    if (this.goldenTimer <= 0) { UI.spawnGoldenCoin(); this.scheduleGolden(); }
  },
});
