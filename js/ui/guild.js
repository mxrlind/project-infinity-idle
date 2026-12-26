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
    if (!S.guild.banner) {
      this.tabHeader(c, { title: 'Guilda', line: 'Escolha um estandarte. O bônus é permanente e cresce com a guilda.',
        more: 'Heróis do mesmo reino do estandarte rendem mais nas expedições. Dá para trocar depois, pagando.' });
      this.renderBanners(c);
      return;
    }
    this.tabHeader(c, { title: 'Guilda', line: 'Mande heróis da Reserva em expedições. Elas seguem com o jogo fechado.',
      more: 'Cada expedição custa <b>⚡ Energia</b>, produzida pelo Gerador da Base. Quem está fora não luta. Se você renascer, a expedição continua e o espólio chega do mesmo jeito.' });
    this.renderGuildHead(c);
    this.renderTrips(c);
    this.renderParty(c);
    this.renderExpeditions(c);
    const body = this.section(c, { id: 'guild.banner', title: 'Trocar estandarte', summary: this.costHtml(Game.bannerCost()), open: false });
    this.renderBanners(body);
  },

  facesHtml(ids) {
    return `<div class="faces">${ids.map(id => `<img src="img/heroes/${id}.jpg" alt="${HEROES_BY_ID[id].name}" title="${HEROES_BY_ID[id].name}" draggable="false">`).join('')}</div>`;
  },

  renderBanners(parent) {
    const grid = this.el('div', 'guild-grid');
    this.R.banners = [];
    for (const k of KINGDOMS) {
      const current = S.guild.banner === k.id;
      const card = this.el('article', 'tile banner-card' + (current ? ' tile-on' : ''));
      card.style.setProperty('--kingdom', k.color);
      card.innerHTML = `${this.facesHtml(HEROES.filter(h => h.kingdom === k.id).map(h => h.id))}
        <h3>${k.icon} ${k.name}</h3>
        <p><b>+${Math.round((Game.guildBonus() || GUILD_BONUS_BASE) * 100)}%</b> de ${k.bonusText}</p>`;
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
    const head = this.el('div', 'tile guild-head', `<div class="tile-ico">${k.icon}</div>
      <div class="rq-info"><h3>${k.name} <span class="bag-count">nível ${g.lvl}</span></h3>
        <p><b>+${Math.round(Game.guildBonus() * 100)}%</b> de ${k.bonusText}</p>
        <div class="bar"><div style="width:${g.xp / need * 100}%"></div></div>
        <p>Renome ${fmt(g.xp)}/${fmt(need)}${nextSlot ? `. O nível ${nextSlot} libera mais uma expedição ao mesmo tempo.` : ''}</p></div>`);
    head.style.setProperty('--kingdom', k.color);
    c.appendChild(head);
  },

  // grupos na estrada
  renderTrips(c) {
    c.appendChild(this.el('h3', 'section-title', `Na estrada <span class="bag-count">${S.guild.exps.length}/${Game.expSlots()}</span>`));
    this.R.trips = [];
    if (!S.guild.exps.length) c.appendChild(this.el('div', 'empty-hint', 'Ninguém na estrada. Escolha o grupo e o destino abaixo.'));
    S.guild.exps.forEach((e, i) => {
      const def = EXPEDITIONS_BY_ID[e.id], done = Game.expDone(e);
      const row = this.el('div', 'tile rq-row' + (done ? ' tile-on' : ''), `<div class="tile-ico">${def.icon}</div>
        <div class="rq-info"><h3>${def.name}</h3>
          <p class="loot">${this.lootHtml(e.loot)} <span>+${fmt(e.renown)} renome</span></p>
          <div class="bar"><div></div></div></div>
        ${e.heroes.length ? this.facesHtml(e.heroes) : ''}`);
      const btn = this.el('button', done ? 'buy-btn afford' : 'cfg-btn', done ? 'Coletar' : 'Chamar de volta');
      btn.onclick = () => {
        if (done) this.guildAct(Game.claimExpedition(i));
        else this.confirmModal(`Chamar o grupo de volta de <b>${def.name}</b>? O espólio e a energia gasta se perdem.`, () => this.guildAct(Game.recallExpedition(i)));
      };
      const time = this.el('span', 'rq-time');
      row.append(time, btn);
      this.R.trips.push({ e, def, done, time, fill: row.querySelector('.bar div') });
      c.appendChild(row);
    });
  },

  renderParty(c) {
    const home = Game.expCandidates();
    this.guildParty = this.guildParty.filter(id => home.includes(id));
    c.appendChild(this.el('h3', 'section-title', `Montar o grupo <span class="bag-count">${this.guildParty.length || ''}</span>`));
    if (!home.length) {
      c.appendChild(this.el('div', 'empty-hint', 'Ninguém livre na Reserva. Contrate mais heróis ou tire alguém do campo na aba Heróis.'));
      return;
    }
    const row = this.el('div', 'party');
    for (const id of home) {
      const def = HEROES_BY_ID[id], role = Game.heroRole(id), on = this.guildParty.includes(id);
      const b = this.el('button', 'tile party-card' + (on ? ' tile-on' : ''), `<img src="img/heroes/${id}.jpg" alt="" draggable="false">
        <b>${def.name}</b><span style="color:${role.color}">${role.icon} ${role.name}</span>
        ${def.kingdom === S.guild.banner ? '<small>do seu reino</small>' : ''}`);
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
    c.appendChild(this.el('h3', 'section-title', 'Destinos'));
    const grid = this.el('div', 'guild-grid');
    this.R.exps = [];
    for (const def of EXPEDITIONS) {
      const locked = S.guild.lvl < def.lvl;
      const card = this.el('article', 'tile dest-card' + (locked ? ' dest-locked' : ''));
      card.innerHTML = `<header><div class="tile-ico">${def.icon}</div><div><h3>${def.name}</h3><p></p></div></header>`;
      const line = card.querySelector('p');
      if (locked) {
        line.textContent = `Abre no nível ${def.lvl} da guilda`;
        grid.appendChild(card);
        continue;
      }
      card.title = def.desc;
      line.textContent = `${fmtTime(def.min * 60)}, até ${def.party} ${def.party > 1 ? 'heróis' : 'herói'}`;
      const q = Game.expQuality(def, this.guildParty) || 1;   // sem grupo, mostra o espólio cheio
      const inParty = (r) => this.guildParty.some(id => HEROES_BY_ID[id].role === r);
      card.insertAdjacentHTML('beforeend', `<p class="roles">Rende mais com ${def.roles.map(r => `<span class="${inParty(r) ? 'on' : ''}">${HERO_ROLES[r].icon} ${HERO_ROLES[r].name}</span>`).join(' ')}</p>
        <p class="loot"></p>
        ${def.buff ? `<p>Produção <b>${fmtMult(def.buff.prod)}</b> por ${fmtTime(def.buff.dur)}</p>` : ''}
        ${def.relic ? `<p>🏺 <b>${Math.round(def.relic * q * 100)}%</b> de chance de relíquia</p>` : ''}`);
      const btn = this.el('button', 'buy-btn');
      btn.onclick = () => {
        const ok = Game.startExpedition(def.id, this.guildParty);
        if (ok) this.guildParty = [];
        this.guildAct(ok);
      };
      card.appendChild(btn);
      this.R.exps.push({ def, btn, q, loot: card.querySelector('.loot') });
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
      this.put(t.time, left > 0 ? fmtTime(left) : 'Voltaram');
      t.fill.style.width = (1 - left / (t.def.min * 60)) * 100 + '%';
      if (!t.done && left <= 0) this.dirty.guild = true;
    }
    for (const ref of this.R.exps) {
      const block = this.expBlocker(ref.def);
      this.put(ref.btn, block || `Partir<br><span class="btn-cost">${this.costHtml(Game.expCost(ref.def))}</span>`);
      this.setAfford(ref.btn, !block && Game.canStartExpedition(ref.def.id, this.guildParty));
      this.put(ref.loot, `${this.lootHtml(Game.expLoot(ref.def, ref.q))} <span>+${fmt(Math.ceil(ref.def.renown * ref.q))} renome</span>`);
    }
  },
});
