// ===== Aba Guilda =====

Object.assign(UI, {

  guildParty: [],   // heróis marcados para a próxima expedição

  lootHtml(loot) {
    return Object.keys(loot).map(k => `<b>+${fmt(loot[k])}</b> ${COST_ICONS[k]}`).join(' ');
  },

  // renderiza de novo depois de uma ação que muda a estrutura da aba
  guildAct(ok) {
    if (!ok) { Sound.play('error'); return; }
    this.dirty.guild = true;
    this.renderActive();
  },

  renderGuild(c) {
    c.appendChild(this.el('h3', 'section-title', '🚩 Guilda'));
    if (!S.guild.banner) {
      c.appendChild(this.el('p', 'tab-intro',
        'Escolha o <b>estandarte</b> da sua guilda. Ele dá um bônus permanente, que cresce com o nível dela, ' +
        'e heróis do mesmo reino rendem mais nas expedições.'));
      this.renderBanners(c);
      return;
    }
    c.appendChild(this.el('p', 'tab-intro',
      'Mande heróis da <b>Reserva</b> em expedições pagas com <b>⚡ Energia</b>. O tempo é real e corre com o jogo fechado. ' +
      'Quem está fora não luta; se você prestigiar, a expedição continua e o espólio chega do mesmo jeito.'));
    this.renderGuildHead(c);
    this.renderTrips(c);
    this.renderParty(c);
    this.renderExpeditions(c);
    const body = this.section(c, { id: 'guild.banner', title: '🚩 Trocar estandarte', summary: this.costHtml(Game.bannerCost()), open: false });
    this.renderBanners(body);
  },

  renderBanners(parent) {
    const grid = this.el('div', 'guild-grid');
    this.R.banners = [];
    for (const k of KINGDOMS) {
      const current = S.guild.banner === k.id;
      const card = this.el('div', 'guild-card' + (current ? ' guild-current' : ''));
      card.style.setProperty('--kingdom', k.color);
      const names = HEROES.filter(h => h.kingdom === k.id).map(h => h.name).join(', ');
      card.innerHTML = `<div class="guild-name">${k.icon} ${k.name}</div>
        <div class="guild-text"><b>+${Math.round((Game.guildBonus() || GUILD_BONUS_BASE) * 100)}%</b> de ${k.bonusText}</div>
        <div class="guild-text dim">${names}</div>`;
      const btn = this.el('button', 'buy-btn', current ? 'Estandarte atual' : 'Erguer');
      btn.onclick = () => this.guildAct(Game.setBanner(k.id));
      card.appendChild(btn);
      this.R.banners.push({ id: k.id, btn });
      grid.appendChild(card);
    }
    parent.appendChild(grid);
  },

  renderGuildHead(c) {
    const g = S.guild, k = KINGDOMS_BY_ID[g.banner], need = Game.guildXpNeed();
    const nextSlot = GUILD_SLOT_LEVELS.find(l => l > g.lvl);
    const head = this.el('div', 'guild-card guild-current guild-head');
    head.style.setProperty('--kingdom', k.color);
    head.innerHTML = `<div class="guild-name">${k.icon} ${k.name} <span class="bag-count">nível ${g.lvl}</span></div>
      <div class="guild-text"><b>+${Math.round(Game.guildBonus() * 100)}%</b> de ${k.bonusText}</div>
      <div class="guild-bar"><div style="width:${g.xp / need * 100}%"></div></div>
      <div class="guild-text dim">Renome ${fmt(g.xp)}/${fmt(need)}${nextSlot ? ` · nível ${nextSlot} abre mais uma expedição ao mesmo tempo` : ''}</div>`;
    c.appendChild(head);
  },

  // grupos na estrada
  renderTrips(c) {
    c.appendChild(this.el('h3', 'section-title', `🧭 Na estrada <span class="bag-count">${S.guild.exps.length}/${Game.expSlots()}</span>`));
    this.R.trips = [];
    if (!S.guild.exps.length) c.appendChild(this.el('div', 'empty-hint', 'Ninguém na estrada. Escolha o grupo e o destino abaixo.'));
    S.guild.exps.forEach((e, i) => {
      const def = EXPEDITIONS_BY_ID[e.id], done = Game.expDone(e);
      const row = this.el('div', 'guild-card guild-trip' + (done ? ' guild-done' : ''));
      row.innerHTML = `<div class="guild-trip-info">
          <div class="guild-name">${def.icon} ${def.name}</div>
          <div class="guild-text">${this.lootHtml(e.loot)} · +${fmt(e.renown)} renome</div>
          <div class="guild-text dim">${e.heroes.map(id => HEROES_BY_ID[id].name).join(', ') || 'Veteranos da jornada anterior'}</div>
          <div class="guild-bar"><div></div></div>
        </div>`;
      const btn = this.el('button', done ? 'buy-btn afford' : 'cfg-btn', done ? 'Coletar' : 'Chamar de volta');
      btn.onclick = () => {
        if (done) this.guildAct(Game.claimExpedition(i));
        else this.confirmModal(`Chamar o grupo de volta de <b>${def.name}</b>? O espólio e a energia gasta se perdem.`, () => this.guildAct(Game.recallExpedition(i)));
      };
      const time = this.el('div', 'guild-time');
      const side = this.el('div', 'guild-side');
      side.append(time, btn);
      row.appendChild(side);
      this.R.trips.push({ e, def, done, time, fill: row.querySelector('.guild-bar div') });
      c.appendChild(row);
    });
  },

  renderParty(c) {
    const home = Game.expCandidates();
    this.guildParty = this.guildParty.filter(id => home.includes(id));
    c.appendChild(this.el('h3', 'section-title', '🎒 Montar o grupo'));
    if (!home.length) {
      c.appendChild(this.el('div', 'empty-hint', 'Ninguém livre na Reserva. Contrate mais heróis ou tire alguém do campo na aba Heróis.'));
      return;
    }
    const row = this.el('div', 'guild-party');
    for (const id of home) {
      const def = HEROES_BY_ID[id], role = Game.heroRole(id), on = this.guildParty.includes(id);
      const b = this.el('button', 'cfg-btn guild-chip' + (on ? ' on' : ''),
        `${def.icon} <b>${def.name}</b> <span style="color:${role.color}">${role.icon} ${role.name}</span> ${KINGDOMS_BY_ID[def.kingdom].icon}`);
      b.setAttribute('aria-pressed', on);
      b.onclick = () => {
        this.guildParty = on ? this.guildParty.filter(x => x !== id) : [...this.guildParty, id];
        this.guildAct(true);
      };
      row.appendChild(b);
    }
    c.appendChild(row);
  },

  renderExpeditions(c) {
    c.appendChild(this.el('h3', 'section-title', '🗺️ Destinos'));
    const grid = this.el('div', 'guild-grid');
    this.R.exps = [];
    for (const def of EXPEDITIONS) {
      const locked = S.guild.lvl < def.lvl;
      const card = this.el('div', 'guild-card' + (locked ? ' guild-locked' : ''));
      if (locked) {
        card.innerHTML = `<div class="guild-name">🔒 ${def.name}</div><div class="guild-text dim">Guilda nível ${def.lvl}</div>`;
        grid.appendChild(card);
        continue;
      }
      const q = Game.expQuality(def, this.guildParty) || 1;   // sem grupo, mostra o espólio cheio
      const roles = def.roles.map(r => `${HERO_ROLES[r].icon} ${HERO_ROLES[r].name}`).join(', ');
      card.innerHTML = `<div class="guild-name">${def.icon} ${def.name} <span class="bag-count">${fmtTime(def.min * 60)}</span></div>
        <div class="guild-text dim">${def.desc}</div>
        <div class="guild-text">Até <b>${def.party}</b> herói${def.party > 1 ? 's' : ''} · melhor com ${roles}</div>
        <div class="guild-text guild-loot"></div>
        ${def.buff ? `<div class="guild-text">${def.icon} ${def.buff.name}: produção ${fmtMult(def.buff.prod)} por ${fmtTime(def.buff.dur)}</div>` : ''}
        ${def.relic ? `<div class="guild-text">🏺 <b>${Math.round(def.relic * q * 100)}%</b> de chance de relíquia</div>` : ''}`;
      const btn = this.el('button', 'buy-btn');
      btn.onclick = () => {
        const ok = Game.startExpedition(def.id, this.guildParty);
        if (ok) this.guildParty = [];
        this.guildAct(ok);
      };
      card.appendChild(btn);
      this.R.exps.push({ def, btn, q, loot: card.querySelector('.guild-loot') });
      grid.appendChild(card);
    }
    c.appendChild(grid);
  },

  // por que o botão está travado (ou null, se dá para partir ou só falta energia)
  expBlocker(def) {
    if (S.guild.exps.some(e => e.id === def.id)) return 'Já na estrada';
    if (S.guild.exps.length >= Game.expSlots()) return 'Sem vaga livre';
    if (!this.guildParty.length) return 'Escolha o grupo';
    if (this.guildParty.length > def.party) return `Máximo de ${def.party}`;
    return null;
  },

  updateGuild() {
    for (const ref of this.R.banners) this.setAfford(ref.btn, ref.id !== S.guild.banner && Game.canAfford(Game.bannerCost()));
    if (!this.R.trips) return;   // ainda sem estandarte
    this.setSectionSummary('guild.banner', this.costHtml(Game.bannerCost()));
    const now = Date.now();
    for (const t of this.R.trips) {
      const left = Math.max(0, (t.e.until - now) / 1000);
      t.time.textContent = left > 0 ? '⏱️ ' + fmtTime(left) : '✓ Voltaram';
      t.fill.style.width = (1 - left / (t.def.min * 60)) * 100 + '%';
      if (!t.done && left <= 0) this.dirty.guild = true;
    }
    for (const ref of this.R.exps) {
      const block = this.expBlocker(ref.def);
      ref.btn.innerHTML = block || `Partir<br><span class="btn-cost">${this.costHtml(Game.expCost(ref.def))}</span>`;
      this.setAfford(ref.btn, !block && Game.canStartExpedition(ref.def.id, this.guildParty));
      ref.loot.innerHTML = this.lootHtml(Game.expLoot(ref.def, ref.q)) + ` · +${fmt(Math.ceil(ref.def.renown * ref.q))} renome`;
    }
  },
});
