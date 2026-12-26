// ===== Aba Heróis: arena, time, ficha do herói, reserva e recrutamento =====

Object.assign(UI, {

  // De cima para baixo: a luta, o seu time, e um painel por vez (reserva, bolsa, relíquias, sinergia).
  renderHeroes(c) {
    this.renderArena(c);
    this.R.heroMinis = [];
    this.R.recruit = [];
    this.R.heroesVisible = HEROES.filter(d => Game.heroVisible(d)).length;
    // sem ninguém contratado, a única coisa a fazer é contratar
    if (!Object.keys(S.heroes).length) {
      this.renderRecruit(c, HEROES.filter(d => Game.heroVisible(d)), L('Contrate seu primeiro herói', 'Hire your first hero'));
      return;
    }
    this.renderFieldGrid(c);
    this.renderSelection(c);
    const box = this.el('div', '');
    this.renderBench(box);
    this.renderBag(box);
    this.renderRelics(box);       // relics.js
    this.renderSynergyBar(box);   // synergy.js
    this.sectionsAsPanels(box, 'heroes');
    c.appendChild(box);
  },

  renderArena(c) {
    const a = this.el('section', 'arena', L(`
      <div class="arena-who"><div class="arena-horde"></div><div class="arena-name"></div><div class="arena-note"></div></div>
      <button class="enemy-box" aria-label="Atacar o inimigo"><img class="enemy-img" alt="" draggable="false"></button>
      <dl class="arena-stats">
        <div><dt>Dano do time</dt><dd class="as-dps"></dd></div>
        <div><dt class="as-time-label"></dt><dd class="as-time"></dd></div>
        <div><dt>Recompensa</dt><dd class="as-gold"></dd></div>
      </dl>
      <div class="hp-bar"><div class="hp-fill"></div><span class="hp-text"></span></div>
      <div class="horde-track" aria-hidden="true">${'<i></i>'.repeat(9)}<i class="ht-boss">💀</i></div>
      <div class="arena-boss"></div>`, `
<div class="arena-who"><div class="arena-horde"></div><div class="arena-name"></div><div class="arena-note"></div></div>
<button class="enemy-box" aria-label="Attack the enemy"><img class="enemy-img" alt="" draggable="false"></button>
<dl class="arena-stats">
<div><dt>Team damage</dt><dd class="as-dps"></dd></div>
<div><dt class="as-time-label"></dt><dd class="as-time"></dd></div>
<div><dt>Reward</dt><dd class="as-gold"></dd></div>
</dl>
<div class="hp-bar"><div class="hp-fill"></div><span class="hp-text"></span></div>
<div class="horde-track" aria-hidden="true">${'<i></i>'.repeat(9)}<i class="ht-boss">💀</i></div>
<div class="arena-boss"></div>`));
    const q = (sel) => a.querySelector(sel), enemy = q('.enemy-box');
    enemy.title = L('Toque para atacar', 'Tap to attack');
    enemy.onclick = (ev) => {
      const r = Game.clickAttack();
      Sound.play('click');
      const o = this.floatOrigin(ev, enemy);
      // Crítico e ataque duplo merecem um número próprio (são o evento raro); o dano comum acumula,
      // pelo mesmo motivo do clique na moeda.
      if (r.crit) this.floatText(o.x, o.y, L('★ CRÍTICO! -', '★ CRITICAL! -') + fmt(r.dmg), '#ffd700');
      else if (r.dbl) this.floatText(o.x, o.y, '⚔️×2 -' + fmt(r.dmg), '#ff9d5e');
      else this.floatAccum('atk', o.x, o.y, r.dmg, '#ff6b5e', (v) => '-' + fmt(v));
      this.shakeEnemy();
    };
    c.appendChild(a);
    this.R.combat = { box: a, enemy, img: q('.enemy-img'), horde: q('.arena-horde'), name: q('.arena-name'), note: q('.arena-note'),
      dps: q('.as-dps'), timeLabel: q('.as-time-label'), time: q('.as-time'), gold: q('.as-gold'),
      hpFill: q('.hp-fill'), hpText: q('.hp-text'), steps: [...q('.horde-track').children], boss: q('.arena-boss') };
  },

  // vagas do campo (só heróis aqui lutam)
  renderFieldGrid(c) {
    const n = Game.fieldHeroes().length;
    const head = this.el('div', 'field-head', L(`<h2>Seu time <span class="bag-count">${n}/${Game.fieldSlots()}</span></h2>`, `<h2>Your team <span class="bag-count">${n}/${Game.fieldSlots()}</span></h2>`));
    head.appendChild(this.buyAmountBar(L('Níveis:', 'Levels:'), 'buyAmount', 'heroes',
      amt => amt === 'max' ? L('Subir o máximo de níveis possível', 'Gain as many levels as possible') : L(`Subir ${amt} ${amt > 1 ? L('níveis', 'levels') : L('nível', 'level')} por vez`, `Gain ${amt} ${amt > 1 ? L('níveis', 'levels') : L('nível', 'level')} at a time`)));
    c.appendChild(head);
    const grid = this.el('div', 'field-grid');
    const bySlot = {};
    for (const id of Game.fieldHeroes()) bySlot[S.heroes[id].fieldSlot] = id;
    for (let i = 0; i < Game.fieldSlots(); i++) {
      const slot = this.el('div', 'field-slot');
      slot.dataset.slotIndex = i;
      const occ = bySlot[i];
      if (occ !== undefined) {
        slot.classList.add('filled');
        slot.appendChild(this.heroMini(occ));
      } else {
        const b = this.el('button', 'fs-empty', L('<b>+</b><span>Vaga livre</span>', '<b>+</b><span>Free slot</span>'));
        // sem herói escolhido, a vaga leva para onde se escolhe um
        b.onclick = () => {
          const picked = this._selected && this._selected.type === 'hero';
          if (!picked) this._panel.heroes = 'heroes.bench';
          this.slotClicked(i);
          if (!picked) document.querySelector('.panels').scrollIntoView({ behavior: 'smooth' });
        };
        slot.appendChild(b);
      }
      this.attachSlotDrop(slot, i);
      grid.appendChild(slot);
    }
    this.R.fieldGrid = grid;
    c.appendChild(grid);
  },

  // o que está selecionado: ficha do herói, ou o aviso de que falta escolher quem recebe a carta
  renderSelection(c) {
    const sel = this._selected;
    if (!sel) return;
    if (sel.type === 'card') {
      const item = Game.findForgeItem(sel.id);
      if (!item) return;
      this.R.fieldGrid.before(this.el('div', 'pick-hint', L(`${this.gearIconHtml(item)} <span>Toque no herói que vai receber: <b>${RARITIES[item.rarity].name}, +${Math.round(item.mult * 100)}% de dano</b></span>`, `${this.gearIconHtml(item)} <span>Tap the hero who gets it: <b>${RARITIES[item.rarity].name}, +${Math.round(item.mult * 100)}% damage</b></span>`)));
      return;
    }
    const id = sel.id, h = S.heroes[id];
    if (!h) return;
    const def = HEROES_BY_ID[id], cd = HERO_CLASSES[def.class], role = Game.heroRole(id), arch = Game.heroArchetype(id);
    const inField = h.fieldSlot !== null && h.fieldSlot !== undefined;
    const list = (perks) => `<ul>${perks.map(p => `<li>${p}</li>`).join('')}</ul>`;
    const box = this.el('section', 'hero-detail', L(`
      <header><h3>${def.name}</h3><span class="hero-title">${def.title}</span>${role && role.name === cd.name ? '' : `<span style="color:${cd.color}">${cd.icon} ${cd.name}</span>`}</header>
      ${role ? `<div class="hd-col"><h4 style="color:${role.color}">${role.icon} ${role.name}</h4><p>${role.tagline}</p>${list(role.perks)}</div>` : ''}
      ${arch ? `<div class="hd-col"><h4>${arch.icon} ${arch.name}</h4>
        <p>${Game.heroMatched(id) ? L('<b class="sec-ok">Arma ideal equipada.</b> Bônus ativos:', '<b class="sec-ok">Ideal weapon equipped.</b> Active bonuses:') : L(`Com ${WEAPON_TYPES_BY_ID[arch.weapon].icon} <b>${WEAPON_TYPES_BY_ID[arch.weapon].name}</b>, ganha:`, `With ${WEAPON_TYPES_BY_ID[arch.weapon].icon} <b>${WEAPON_TYPES_BY_ID[arch.weapon].name}</b>, gains:`)}</p>${list(arch.perks)}</div>` : ''}
      <div class="hd-col hd-gear"><h4>Equipamento</h4></div>`, `
<header><h3>${def.name}</h3><span class="hero-title">${def.title}</span>${role && role.name === cd.name ? '' : `<span style="color:${cd.color}">${cd.icon} ${cd.name}</span>`}</header>
${role ? `<div class="hd-col"><h4 style="color:${role.color}">${role.icon} ${role.name}</h4><p>${role.tagline}</p>${list(role.perks)}</div>` : ''}
${arch ? `<div class="hd-col"><h4>${arch.icon} ${arch.name}</h4>
        <p>${Game.heroMatched(id) ? L('<b class="sec-ok">Arma ideal equipada.</b> Bônus ativos:', '<b class="sec-ok">Ideal weapon equipped.</b> Active bonuses:') : L(`Com ${WEAPON_TYPES_BY_ID[arch.weapon].icon} <b>${WEAPON_TYPES_BY_ID[arch.weapon].name}</b>, ganha:`, `With ${WEAPON_TYPES_BY_ID[arch.weapon].icon} <b>${WEAPON_TYPES_BY_ID[arch.weapon].name}</b>, gains:`)}</p>${list(arch.perks)}</div>` : ''}
<div class="hd-col hd-gear"><h4>Equipment</h4></div>`));
    const gear = box.querySelector('.hd-gear');
    for (const slot of GEAR_SLOTS) {
      const item = h.gear[slot.id];
      const row = this.el('div', 'hd-item', item
        ? `<span style="color:${RARITIES[item.rarity].color}">${this.gearIconHtml(item)} <b>${RARITIES[item.rarity].name} +${Math.round(item.mult * 100)}%</b></span><small>${(item.affixes || []).map(x => this.affixLabel(x)).join('<br>')}</small>`
        : `<span class="dim">${slot.name}: ${L('vazio', 'empty')}</span>`);
      if (item) {
        const off = this.el('button', 'cfg-btn', L('Tirar', 'Remove'));
        off.onclick = () => {
          if (!Game.unequipItem(id, slot.id)) { this.toast(L('🎒 Bolsa cheia!', '🎒 Bag full!'), '#ff6b5e'); return; }
          this.dirty.heroes = true;
          this.renderActive();
        };
        row.appendChild(off);
      }
      gear.appendChild(row);
    }
    const foot = this.el('footer', '', L(`<span>Para trocar de lugar, toque em outro herói.</span>`, `<span>To swap places, tap another hero.</span>`));
    const move = this.el('button', 'cfg-btn', inField ? L('Mandar para a reserva', 'Send to reserve') : L('Colocar em campo', 'Put on the field'));
    const free = Game.firstFreeFieldSlot();
    move.disabled = !inField && (free === null || Game.heroAway(id));
    move.onclick = () => {
      if (inField) Game.benchHero(id); else Game.setFieldSlot(id, free);
      this._selected = null;
      this.dirty.heroes = true;
      this.renderActive();
    };
    foot.appendChild(move);
    box.appendChild(foot);
    const x = this.el('button', 'modal-close', '✕');
    x.setAttribute('aria-label', L('Fechar', 'Close'));
    x.onclick = () => this.selectableClicked('hero', id);
    box.appendChild(x);
    c.appendChild(box);
  },

  // reserva: heróis contratados fora do campo (não contribuem DPS)
  renderBench(c) {
    const bench = Game.benchHeroes();
    const hire = HEROES.filter(d => !S.heroes[d.id] && Game.heroVisible(d));
    const affordable = hire.filter(d => S.gold >= d.baseCost).length;
    // Decisão pendente = vaga livre com alguém para ocupar, ou alguém que já dá para contratar.
    const canPlace = Game.expCandidates().length > 0 && Game.firstFreeFieldSlot() !== null;
    const body = this.section(c, {
      id: 'heroes.bench',
      title: L('Reserva', 'Reserve'),
      summary: canPlace ? L('<b class="sec-strong sec-ok">há vaga</b>', '<b class="sec-strong sec-ok">slot open</b>')
        : affordable ? `<b class="sec-strong sec-ok">${L('contratar', 'hire')} ${affordable}</b>`
        : `${bench.length} ${bench.length === 1 ? L('herói', 'hero') : L('heróis', 'heroes')}`,
      open: canPlace || affordable > 0,
    });
    const grid = this.el('div', 'bench-grid');
    this.attachBenchDrop(grid);
    for (const id of bench) grid.appendChild(this.heroMini(id));
    if (!bench.length) grid.appendChild(this.el('div', 'empty-hint', L('Todos os heróis contratados estão em campo.', 'All hired heroes are on the field.')));
    body.appendChild(grid);
    if (hire.length) this.renderRecruit(body, hire);
  },

  // heróis ainda não contratados
  renderRecruit(body, hire, title = L('Para contratar', 'To hire')) {
    body.appendChild(this.el('h3', 'section-title', `${title} <span class="bag-count">${Object.keys(S.heroes).length}/${HEROES.length}</span>`));
    const list = this.el('div', 'hero-list');
    for (const def of hire) {
      const rd = Game.heroRole(def.id);
      const row = this.el('div', 'hero-row' + (this.isNewRow('recruit', def.id) ? ' row-enter' : ''), `
        <div class="hero-portrait" style="background-image:url('img/heroes/${def.id}.jpg')"></div>
        <div class="hero-info">
          <div class="hero-name"><b>${def.name}</b> <span class="hero-title">${def.title}</span></div>
          ${rd ? `<div class="hero-role"><b style="color:${rd.color}">${rd.icon} ${rd.name}</b> ${rd.tagline}</div>` : ''}
        </div>`);
      row.title = def.story;
      const btn = this.el('button', 'buy-btn hire-btn', L(`Contratar<br><span class="btn-cost">${fmt(def.baseCost)} ouro</span>`, `Hire<br><span class="btn-cost">${fmt(def.baseCost)} gold</span>`));
      btn.onclick = () => { if (Game.hireHero(def.id)) { this.dirty.heroes = true; this.renderActive(); } };
      row.appendChild(btn);
      this.R.recruit.push({ id: def.id, btn, cost: def.baseCost });
      list.appendChild(row);
    }
    body.appendChild(list);
  },

  // carta de herói (campo ou reserva): arrastável e selecionável; o resto dos detalhes fica na ficha
  heroMini(heroId) {
    const def = HEROES_BY_ID[heroId], role = Game.heroRole(heroId);
    const sel = this._selected, cardSel = sel && sel.type === 'card';
    const delta = cardSel ? Game.itemDeltaForHero(sel.id, heroId) : 0;
    const card = this.el('div', 'hero-mini' + (this.isNewRow('heroMini', heroId) ? ' row-enter-sm' : ''), `
      <button class="hm-art" style="background-image:url('img/heroes/${heroId}.jpg')" aria-label="${def.name}: ver ficha">
        <span class="hm-lvl"></span>${cardSel ? `<span class="hm-delta">${this.fmtScore(delta)}</span>` : ''}
        <span class="hm-plate"><b>${def.name}</b>${role ? `<span style="color:${role.color}">${role.icon} ${role.name}</span>` : ''}</span>
      </button>
      ${Game.heroAway(heroId) ? L('<div class="hm-away">🧭 Em expedição</div>', '<div class="hm-away">🧭 On expedition</div>') : ''}
      <div class="hm-stats"></div>
      <div class="hm-gear"></div>
      <button class="buy-btn hm-level"></button>`);
    card.dataset.heroId = heroId;
    card.draggable = true;
    if (sel && sel.type === 'hero' && sel.id === heroId) card.classList.add('selected');
    if (cardSel) card.classList.add(delta > 0 ? 'eligible-up' : delta < 0 ? 'eligible-down' : 'eligible-eq');
    const q = (s) => card.querySelector(s), levelBtn = q('.hm-level');
    this.renderMiniGear(q('.hm-gear'), heroId);
    levelBtn.onclick = (e) => { e.stopPropagation(); if (Game.levelHero(heroId, this.buyAmount)) this.updateDynamic(); };
    card.onclick = () => this.selectableClicked('hero', heroId);
    card.ondragstart = (e) => this.startDrag(e, 'hero', heroId, card);
    card.ondragend = () => { card.classList.remove('dragging'); this._dragData = null; };
    this.attachMiniDrop(card, heroId);
    this.R.heroMinis.push({ id: heroId, statsEl: q('.hm-stats'), lvlEl: q('.hm-lvl'), levelBtn });
    return card;
  },

  // arma e amuleto na carta: ícone e bônus. ✦ = arma ideal. Conjunto, afixos e "Tirar" estão na ficha.
  renderMiniGear(gearEl, heroId) {
    const sel = this._selected, cardItem = sel && sel.type === 'card' ? Game.findForgeItem(sel.id) : null;
    const arch = Game.heroArchetype(heroId), matched = Game.heroMatched(heroId);
    for (const slot of GEAR_SLOTS) {
      const item = S.heroes[heroId].gear[slot.id], weapon = slot.id === 'arma';
      const chip = this.el('span', 'gear-chip' + (item ? '' : ' gear-empty'));
      if (item) {
        const r = RARITIES[item.rarity];
        chip.style.borderColor = chip.style.color = r.color;
        chip.innerHTML = `${this.gearIconHtml(item)} +${Math.round(item.mult * 100)}%${weapon && matched ? ' ✦' : ''}`;
        chip.title = `${slot.name} ${r.name}` + (weapon && matched ? L(' (arma ideal)', ' (ideal weapon)') : '');
      } else {
        const wt = weapon && arch ? WEAPON_TYPES_BY_ID[arch.weapon] : null;
        chip.innerHTML = wt ? wt.icon : weapon ? '🗡️' : '📿';
        chip.title = `${slot.name}: ${L('vazio', 'empty')}` + (wt ? `. Ideal: ${wt.name}` : '');
      }
      if (cardItem && cardItem.slot === slot.id) chip.classList.add('droptarget');
      gearEl.appendChild(chip);
    }
  },

  updateHeroes() {
    this.updateCombat();
    this.updateSynergyPanel();
    this.updateHeroMinis();
    for (const ref of this.R.recruit) this.setAfford(ref.btn, S.gold >= ref.cost);

    // novos heróis visíveis?
    if (this._lastHeroCheck === undefined || Date.now() - this._lastHeroCheck > 3000) {
      this._lastHeroCheck = Date.now();
      const visible = HEROES.filter(d => Game.heroVisible(d)).length;
      if (visible !== this.R.heroesVisible) { this.dirty.heroes = true; this.renderActive(); }
    }
  },

  updateCombat() {
    const cb = S.combat, R = this.R.combat;
    const special = cb.special ? SPECIAL_ENEMIES[cb.special] : null;
    const mech = cb.bossMech ? BOSS_MECHANICS_BY_ID[cb.bossMech] : null;
    const horde = Math.ceil(cb.wave / 10), step = (cb.wave - 1) % 10;

    this.put(R.horde, L(`Horda ${horde}, onda ${cb.wave}`, `Horde ${horde}, wave ${cb.wave}`));
    this.put(R.name, cb.boss ? (mech ? mech.name : cb.secretBoss ? L('Chefe Secreto', 'Secret Boss') : L(`Chefe da Horda ${horde}`, `Horde ${horde} Boss`))
      : special ? special.name : ENEMY_NAMES[cb.wave % 8]);
    this.put(R.note, cb.boss && mech ? (mech.shifting ? L(`Vulnerável a dano <b>${cb.bossShiftPhys ? L('mágico', 'magic') : L('físico', 'physical')}</b> agora`, `Vulnerable to <b>${cb.bossShiftPhys ? L('mágico', 'magic') : L('físico', 'physical')}</b> damage now`) : mech.desc)
      : special ? special.desc
      : cb.bossCooldown > 0 ? L(`O chefe resistiu. Vença mais <b>${cb.bossCooldown}</b> para tentar de novo.`, `The boss held out. Win <b>${cb.bossCooldown}</b> more to try again.`)
      : cb.maxWave < 12 ? L('Toque no inimigo para ajudar seu time.', 'Tap the enemy to help your team.') : '');

    const file = `img/enemies/${cb.boss ? 'boss' : 'e' + (cb.wave % 8 + 1)}.webp`;
    if (R.file !== file) { R.file = file; R.img.src = file; }
    R.box.classList.toggle('is-boss', cb.boss);
    if (R.hordeN !== horde) { R.hordeN = horde; R.box.style.setProperty('--hue', 260 + horde * 47); }
    if (R.step !== step) {
      R.step = step;
      R.steps.forEach((el, i) => { el.classList.toggle('done', i < step); el.classList.toggle('now', i === step); });
    }

    if (this._lastHp !== undefined && cb.maxHp > 0 && this._lastHp > cb.hp) {
      const drop = (this._lastHp - cb.hp) / cb.maxHp;
      if (drop > 0.08 || (cb.boss && drop > 0.02)) this.flashHpBar(R.hpFill);
    }
    this._lastHp = cb.hp;
    R.hpFill.style.width = (cb.maxHp > 0 ? Math.max(0, cb.hp / cb.maxHp) * 100 : 0) + '%';
    R.hpText.textContent = fmt(Math.max(0, cb.hp)) + ' / ' + fmt(cb.maxHp);

    const dps = Game._teamDpsCache;
    this.put(R.dps, fmt(dps) + L('<small>/s</small>', '<small>/s</small>'));
    this.put(R.timeLabel, cb.boss ? L('Tempo restante', 'Time left') : L('Cai em', 'Falls in'));
    this.put(R.time, cb.boss ? fmtTime(cb.bossT) : dps <= 0 ? '—' : cb.maxHp / dps < 1 ? L('menos de 1s', 'less than 1s') : fmtTime(cb.maxHp / dps));
    this.put(R.gold, fmt(Game.enemyGold(cb.wave, cb.boss)) + L('<small> ouro</small>', '<small> gold</small>'));
    this.put(R.boss, this.bossLine());
  },

  // uma linha sobre o chefe: vou passar? preciso de quê?
  bossLine() {
    const cb = S.combat;
    if (cb.boss) return L('Derrube o chefe antes de o tempo acabar.', 'Bring down the boss before time runs out.');
    if (!Game.fieldHeroes().length) return L('A luta começa quando houver um herói em campo.', 'The fight starts when there\'s a hero on the field.');
    const f = Game.bossForecast(), next = cb.upcomingBossMech ? BOSS_MECHANICS_BY_ID[cb.upcomingBossMech] : null;
    const role = next && next.req && next.req.role ? HERO_ROLES[next.req.role] : null;
    return L(`Chefe na onda ${f.wave}${next ? `, <b>${next.name}</b>` : ''}: `, `Boss on wave ${f.wave}${next ? `, <b>${next.name}</b>` : ''}: `)
      + (role ? L(`leve um <b>${role.name}</b>. `, `bring a <b>${role.name}</b>. `) : next && next.armor ? L('leve dano <b>mágico</b>. ', 'takes <b>magic</b> damage. ') : '')
      + (f.need <= 1 ? L('<b class="sec-ok">seu dano dá conta</b>', '<b class="sec-ok">your damage is enough</b>') : L(`<b class="need">precisa de ${fmtMult(Math.max(1.1, f.need))} o dano atual</b>`, `<b class="need">needs ${fmtMult(Math.max(1.1, f.need))} your current damage</b>`));
  },

  // mini-cards em campo e na reserva: botão de nível, nível e DPS
  updateHeroMinis() {
    for (const ref of this.R.heroMinis) {
      const h = S.heroes[ref.id];
      if (!h) continue;
      const n = this.buyAmount === 'max' ? Game.heroMaxLevels(ref.id) : this.buyAmount;
      const cost = Game.heroLvlCost(ref.id, Math.max(1, n));
      this.put(ref.levelBtn, L(`Subir ${n > 1 ? n + L(' níveis', ' levels') : L('nível', 'level')}<br><span class="btn-cost">${fmt(cost)} ouro</span>`, `Level up ${n > 1 ? n + L(' níveis', ' levels') : L('nível', 'level')}<br><span class="btn-cost">${fmt(cost)} gold</span>`));
      const afford = n > 0 && S.gold >= cost;
      this.setAfford(ref.levelBtn, afford);
      this.put(ref.lvlEl, L(`Nv ${h.lvl}`, `Lv ${h.lvl}`));
      this.put(ref.statsEl, `<b>${fmt(Game.heroDps(ref.id))}</b> ${L('de dano', 'damage')}`);
    }
  },
});
