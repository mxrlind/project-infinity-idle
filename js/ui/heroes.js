// ===== Aba Heróis: combate, campo, reserva e recrutamento =====

Object.assign(UI, {

  renderHeroes(c) {
    // painel de combate
    const combat = this.el('div', 'combat-panel');
    const waveEl = this.el('div', 'combat-wave', '');
    combat.appendChild(waveEl);

    const enemy = this.el('button', 'enemy-box', '<img class="enemy-img" alt="">');
    enemy.title = 'Clique para atacar!';
    enemy.onclick = (ev) => {
      const r = Game.clickAttack();
      Sound.play('click');
      const o = this.floatOrigin(ev, enemy);
      // Crítico e ataque duplo merecem um número próprio (são o evento raro); o dano comum acumula,
      // pelo mesmo motivo do clique na moeda.
      if (r.crit) this.floatText(o.x, o.y, '★ CRÍTICO! -' + fmt(r.dmg), '#ffd700');
      else if (r.dbl) this.floatText(o.x, o.y, '⚔️×2 -' + fmt(r.dmg), '#ff9d5e');
      else this.floatAccum('atk', o.x, o.y, r.dmg, '#ff6b5e', (v) => '-' + fmt(v));
      this.shakeEnemy();
    };
    combat.appendChild(enemy);

    const bossMechEl = this.el('div', 'boss-mech hidden', '');   // Chefes Inteligentes (#7)
    combat.appendChild(bossMechEl);
    // AUDIT D4: aviso do PRÓXIMO chefe (previsível, múltiplo de 10) já durante o inimigo anterior —
    // dá tempo real de reagir (trocar herói de papel certo em campo) antes da mecânica valer.
    const upcomingMechEl = this.el('div', 'upcoming-boss-mech hidden', '');
    combat.appendChild(upcomingMechEl);

    const hpBar = this.el('div', 'hp-bar');
    const hpFill = this.el('div', 'hp-fill');
    hpBar.appendChild(hpFill);
    combat.appendChild(hpBar);
    const hpText = this.el('div', 'hp-text', '');
    combat.appendChild(hpText);
    const bossTimer = this.el('div', 'boss-timer', '');
    combat.appendChild(bossTimer);
    const dpsEl = this.el('div', 'team-dps', '');
    combat.appendChild(dpsEl);
    c.appendChild(combat);
    this.R.combat = { waveEl, enemy, hpFill, hpText, bossTimer, dpsEl, bossMechEl, upcomingMechEl, lastMech: undefined, lastUpcoming: undefined };

    // seletor de quantidade (vale para subir níveis nos mini-cards)
    c.appendChild(this.buyAmountBar('Níveis por compra:', 'buyAmount', 'heroes',
      amt => amt === 'max' ? 'Subir o máximo de níveis possível' : `Subir ${amt} ${amt > 1 ? 'níveis' : 'nível'} por vez`));

    this.R.heroMinis = [];
    this.R.recruit = [];
    this.R.heroesVisible = HEROES.filter(d => Game.heroVisible(d)).length;

    // ORDEM E DENSIDADE: primeiro o que o jogador FAZ (o campo de batalha, onde ele posiciona e sobe
    // heróis), depois tudo que é consulta, recolhido atrás de um cabeçalho com o número que importa.
    // Antes desta reorganização a aba tinha 1841px de altura numa tela de 800 — e os 452px logo acima
    // dos heróis eram o painel de Sinergia, quase todo composto de linhas inativas.
    this.renderFieldGrid(c);
    this.renderSynergyBar(c);
    this.renderBench(c);
    this.renderRecruit(c);
    this.renderBag(c);
    this.renderGearSets(c); // gearsets.js
    this.renderRelics(c);     // relics.js
  },

  // grade de slots do campo (só heróis aqui lutam)
  renderFieldGrid(c) {
    c.appendChild(this.el('h3', 'section-title', '⚔️ Campo de Batalha'));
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
        slot.appendChild(this.el('div', 'fs-empty', `<span>Vaga ${i + 1}</span>`));
        slot.onclick = () => this.slotClicked(i);
      }
      this.attachSlotDrop(slot, i);
      grid.appendChild(slot);
    }
    this.R.fieldGrid = grid;
    c.appendChild(grid);
  },

  // reserva: heróis contratados fora do campo (não contribuem DPS)
  renderBench(c) {
    const bench = Game.benchHeroes();
    const totalHired = Object.keys(S.heroes).length;
    // Decisão pendente = existe slot de campo vago E alguém no banco pra ocupá-lo.
    const canPlace = Game.expCandidates().length > 0 && Game.firstFreeFieldSlot() !== null;
    const body = this.section(c, {
      id: 'heroes.bench',
      title: '🏕️ Reserva',
      summary: canPlace
        ? `<b class="sec-strong sec-ok">há vaga!</b><span class="sec-next">${bench.length} no banco</span>`
        : `<b class="sec-strong">${bench.length}</b> no banco<span class="sec-next">${totalHired}/${HEROES.length} contratados</span>`,
      open: canPlace,
    });
    if (!bench.length) {
      body.appendChild(this.el('div', 'empty-hint', `${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"Todo herói contratado está em campo agora. Contrate mais para formar uma reserva."</i>`));
      return;
    }
    const grid = this.el('div', 'bench-grid');
    this.attachBenchDrop(grid);
    for (const id of bench) grid.appendChild(this.heroMini(id));
    body.appendChild(grid);
  },

  // heróis ainda não contratados
  renderRecruit(c) {
    const list = this.el('div', 'hero-list');
    let any = false, affordable = 0, count = 0;
    for (const def of HEROES) {
      if (S.heroes[def.id]) continue;
      if (!Game.heroVisible(def)) continue;
      any = true; count++;
      if (S.gold >= def.baseCost) affordable++;
      const row = this.el('div', 'hero-row hero-locked' + (this.isNewRow('recruit', def.id) ? ' row-enter' : ''));
      const portrait = this.el('div', 'hero-portrait');
      portrait.style.backgroundImage = `url("img/heroes/${def.id}.jpg")`;
      row.appendChild(portrait);
      const info = this.el('div', 'hero-info');
      const cd = HERO_CLASSES[def.class];
      const rd = Game.heroRole(def.id);
      const roleTag = rd ? ` <span class="hero-class-tag" style="color:${rd.color}" title="${this.esc(rd.tagline)}">${rd.icon} ${rd.name}</span>` : '';
      info.appendChild(this.el('div', 'hero-name', `${this.heroIconHtml(def)} <b>${def.name}</b> <span class="hero-title">${def.title}</span>${roleTag} <span class="hero-class-tag" style="color:${cd.color}">${cd.icon} ${cd.name}</span>`));
      info.appendChild(this.el('div', 'hero-story', def.story + (rd ? ` — ${rd.tagline}` : '')));
      row.appendChild(info);
      const btn = this.el('button', 'buy-btn hire-btn');
      btn.innerHTML = `Contratar<br><span class="btn-cost">${fmt(def.baseCost)} ouro</span>`;
      btn.onclick = () => { if (Game.hireHero(def.id)) { this.dirty.heroes = true; this.renderActive(); } };
      row.appendChild(btn);
      this.R.recruit.push({ id: def.id, btn, cost: def.baseCost });
      list.appendChild(row);
    }
    if (!any) return;
    // Aberta só quando dá pra contratar alguém AGORA — que é quando ela é uma ação, e não um catálogo.
    const body = this.section(c, {
      id: 'heroes.recruit',
      title: '🤝 Recrutar',
      summary: affordable
        ? `<b class="sec-strong sec-ok">${affordable}</b> disponível${affordable > 1 ? 'is' : ''} agora`
        : `${count} no horizonte`,
      open: affordable > 0,
    });
    body.appendChild(list);
    this.R.recruitSummary = { count };
  },

  // mini-card de herói (campo ou reserva): arrastável, selecionável, com nível e gear
  heroMini(heroId) {
    const def = HEROES_BY_ID[heroId];
    const cd = HERO_CLASSES[def.class];
    const arch = Game.heroArchetype(heroId);
    const wt = arch ? WEAPON_TYPES_BY_ID[arch.weapon] : null;
    const matched = Game.heroMatched(heroId);
    const role = Game.heroRole(heroId);
    const cardSel = this._selected && this._selected.type === 'card';
    const delta = cardSel ? Game.itemDeltaForHero(this._selected.id, heroId) : 0;
    const card = this.el('div', 'hero-mini' + (matched ? ' spec-on' : '') + (this.isNewRow('heroMini', heroId) ? ' row-enter-sm' : ''));
    card.dataset.heroId = heroId;
    card.draggable = true;
    if (this._selected && this._selected.type === 'hero' && this._selected.id === heroId) card.classList.add('selected');
    if (cardSel) card.classList.add(delta > 0 ? 'eligible-up' : delta < 0 ? 'eligible-down' : 'eligible-eq');
    // Papel e arquétipo dividiam DUAS linhas do card cada um, empilhadas — cinco linhas de texto por
    // herói, num card de 130px. Viraram uma faixa só de etiquetas: o papel (que muda o combate) e o
    // arquétipo (que diz qual arma forjar). O detalhe completo continua no tooltip (specTip).
    const archTag = arch
      ? `<span class="hm-tag hm-arch${matched ? ' matched' : ''}" title="${this.specTip(heroId)}">${arch.icon} ${arch.name}`
        + (matched ? ` <span class="hm-spec-on">✦</span>` : ` <span class="hm-ideal">→${wt.icon}</span>`)
        + `</span>`
      : '';
    card.innerHTML = `
      <div class="hm-head">
        <div class="hero-portrait hm-portrait" style="background-image:url('img/heroes/${heroId}.jpg')"></div>
        <span class="hm-class" style="color:${cd.color}" title="${cd.name}">${cd.icon}</span>
        ${cardSel ? `<span class="hm-delta">${this.fmtScore(delta)}</span>` : ''}
      </div>
      <div class="hm-name">${this.heroIconHtml(def)} <b>${def.name}</b></div>
      <div class="hm-tags">
        ${role ? `<span class="hm-tag hm-role" style="border-color:${role.color};color:${role.color}" title="${this.esc(role.tagline)}">${role.icon} ${role.name}</span>` : ''}
        ${archTag}
      </div>
      ${Game.heroAway(heroId) ? '<div class="hm-away">🧭 Em expedição</div>' : ''}
      <div class="hm-stats"></div>
      <div class="hero-gear hm-gear"></div>
      <button class="buy-btn hm-level"></button>`;
    const statsEl = card.querySelector('.hm-stats');
    const levelBtn = card.querySelector('.hm-level');
    this.renderMiniGear(card.querySelector('.hm-gear'), heroId);
    levelBtn.onclick = (e) => { e.stopPropagation(); if (Game.levelHero(heroId, this.buyAmount)) this.updateDynamic(); };
    card.onclick = () => this.selectableClicked('hero', heroId);
    card.ondragstart = (e) => this.startDrag(e, 'hero', heroId, card);
    card.ondragend = () => { card.classList.remove('dragging'); this._dragData = null; };
    this.attachMiniDrop(card, heroId);
    this.R.heroMinis.push({ id: heroId, statsEl, levelBtn });
    return card;
  },

  // chips de gear dentro do mini-card, clicáveis (equipar carta selecionada / desequipar)
  renderMiniGear(gearEl, heroId) {
    const h = S.heroes[heroId];
    const cardItem = this._selected && this._selected.type === 'card' ? Game.findForgeItem(this._selected.id) : null;
    gearEl.innerHTML = '';
    for (const slot of GEAR_SLOTS) {
      const item = h.gear[slot.id];
      const chip = this.el('span', 'gear-chip mini-chip');
      chip.dataset.slot = slot.id;
      if (item) {
        const r = RARITIES[item.rarity];
        chip.style.borderColor = r.color;
        chip.style.color = r.color;
        const affIcons = (item.affixes || []).map(a => this.affixDef(a).icon).join('');
        // marca de arma ideal (✦) quando o tipo da arma casa com o arquétipo do herói
        const arch = slot.id === 'arma' ? Game.heroArchetype(heroId) : null;
        const ideal = arch && Game.weaponType(item) === arch.weapon;
        if (slot.id === 'arma') chip.classList.add(ideal ? 'wt-match' : 'wt-mismatch');
        // Equipamentos 2.0 (#3): conjunto (badge) + elemento (glow colorido)
        const setDef = Game.itemSetDef ? Game.itemSetDef(item) : null;
        const elDef = Game.itemElementDef ? Game.itemElementDef(item) : null;
        if (elDef) chip.style.boxShadow = `0 0 6px ${elDef.color}`;
        chip.innerHTML = `${this.gearIconHtml(item)} +${Math.round(item.mult * 100)}%${ideal ? ' <span class="chip-ideal">✦</span>' : ''}${affIcons ? ' <span class="chip-aff">' + affIcons + '</span>' : ''}${setDef ? ` <span class="chip-set">${setDef.icon}</span>` : ''}`;
        chip.title = `${slot.name} ${r.name}: +${Math.round(item.mult * 100)}% de dano`
          + (slot.id === 'arma' ? `\nTipo: ${this.weaponTypeName(item)}${ideal ? ' ✦ (ideal — especialização ativa!)' : ` (ideal deste herói: ${(WEAPON_TYPES_BY_ID[arch.weapon] || {}).name})`}` : '')
          + ((item.affixes && item.affixes.length) ? '\n' + item.affixes.map(a => this.affixLabel(a)).join('\n') : '')
          + (setDef ? `\n${setDef.icon} Conjunto: ${setDef.name}` : '')
          + (elDef ? `\n${elDef.icon} Elemento: ${elDef.name}` : '')
          + '\nClique para desequipar (→ Bolsa)';
      } else {
        chip.classList.add('gear-empty');
        const arch = slot.id === 'arma' ? Game.heroArchetype(heroId) : null;
        const wt = arch ? WEAPON_TYPES_BY_ID[arch.weapon] : null;
        chip.innerHTML = `${slot.id === 'arma' ? (wt ? wt.icon : '🗡️') : '📿'} —`;
        chip.title = arch ? `${slot.name}: vazio — arma ideal: ${wt.icon} ${wt.name}` : `${slot.name}: vazio`;
      }
      if (cardItem && cardItem.slot === slot.id) {
        const delta = Game.itemDeltaForHero(this._selected.id, heroId);
        chip.classList.add('droptarget', delta > 0 ? 'eligible-up' : delta < 0 ? 'eligible-down' : 'eligible-eq');
      }
      chip.onclick = (e) => { e.stopPropagation(); this.gearChipClicked(heroId, slot.id); };
      gearEl.appendChild(chip);
    }
  },

  // tooltip de especialização do herói (arquétipo, arma ideal, perks e status)
  specTip(heroId) {
    const role = Game.heroRole(heroId);
    let t = '';
    if (role) {
      t += `${role.icon} PAPEL: ${role.name} — ${role.tagline}\n`;
      t += role.perks.map(p => '• ' + p).join('\n');
      t += '\n\n';
    }
    const arch = Game.heroArchetype(heroId);
    if (!arch) return t.trim();
    const wt = WEAPON_TYPES_BY_ID[arch.weapon];
    const matched = Game.heroMatched(heroId);
    t += `${arch.icon} ${arch.name} — arma ideal: ${wt.icon} ${wt.name}\n`;
    t += arch.perks.map(p => '• ' + p).join('\n');
    t += matched
      ? `\n✦ ESPECIALIZAÇÃO ATIVA (força ×${dec(Game.specScale(S.heroes[heroId].gear.arma), 1)} pela raridade da arma)`
      : `\n⚠️ Equipe a arma ideal (${wt.name}) para ativar estes bônus.`;
    return t;
  },

  updateHeroes() {
    this.updateCombat();
    this.updateBossWarnings();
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
    const cb = S.combat;
    const rc = this.R.combat;
    const special = cb.special ? SPECIAL_ENEMIES[cb.special] : null;
    rc.waveEl.innerHTML = `Onda <b>${cb.wave}</b>${special ? ` <span class="special-tag" title="${this.esc(special.desc)}">${special.icon} ${this.esc(special.name)}</span>` : ''}${cb.boss ? ` — <span class="boss-tag">${cb.secretBoss ? 'CHEFE SECRETO' : 'CHEFE'}</span>` : ''}${cb.bossCooldown > 0 ? ` <span class="cd-tag">(reagrupando: ${cb.bossCooldown})</span>` : ''}`;
    const enemyFile = cb.boss ? 'boss' : 'e' + (cb.wave % 8 + 1);
    const enemyImg = rc.enemy.querySelector('.enemy-img');
    if (enemyImg.dataset.file !== enemyFile) {
      enemyImg.src = `img/enemies/${enemyFile}.webp`;
      enemyImg.dataset.file = enemyFile;
    }
    rc.enemy.classList.toggle('is-boss', cb.boss);
    rc.hpFill.parentElement.classList.toggle('hp-bar-boss', cb.boss);   // barra "gigante" (#14)
    const pct = cb.maxHp > 0 ? Math.max(0, cb.hp / cb.maxHp) : 0;
    if (this._lastHp !== undefined && cb.maxHp > 0 && this._lastHp > cb.hp) {
      const drop = (this._lastHp - cb.hp) / cb.maxHp;
      if (drop > 0.08 || (cb.boss && drop > 0.02)) this.flashHpBar(rc.hpFill);
    }
    this._lastHp = cb.hp;
    rc.hpFill.style.width = (pct * 100) + '%';
    rc.hpText.textContent = fmt(Math.max(0, cb.hp)) + ' / ' + fmt(cb.maxHp);
    rc.bossTimer.textContent = cb.boss ? '⏳ ' + fmtTime(cb.bossT) : '';
    rc.dpsEl.innerHTML = `Dano do time: <b>${fmt(Game._teamDpsCache)}</b> · recompensa: <b>${fmt(Game.enemyGold(cb.wave, cb.boss))}</b> ouro`;
  },

  updateBossWarnings() {
    const cb = S.combat;
    const rc = this.R.combat;
    // Chefes Inteligentes (#7): badge com a mecânica ativa + resistência atual (Rei Demônio)
    if (rc.lastMech !== cb.bossMech || (cb.bossMech === 'rei_demonio' && rc._lastShift !== cb.bossShiftPhys)) {
      rc.lastMech = cb.bossMech;
      rc._lastShift = cb.bossShiftPhys;
      const mech = cb.bossMech ? BOSS_MECHANICS_BY_ID[cb.bossMech] : null;
      if (mech) {
        let extra = '';
        if (mech.shifting) extra = ` — vulnerável a dano <b>${cb.bossShiftPhys ? 'MÁGICO' : 'FÍSICO'}</b> agora`;
        rc.bossMechEl.innerHTML = `${mech.icon} <b>${mech.name}</b>${extra}`;
        rc.bossMechEl.title = mech.desc;
        rc.bossMechEl.classList.remove('hidden');
      } else {
        rc.bossMechEl.classList.add('hidden');
      }
    }

    // AUDIT D4: aviso do próximo chefe previsível (Game.spawnEnemy pré-rola a mecânica 1 inimigo
    // antes) — só aparece enquanto o combate atual NÃO é contra um chefe (rc.bossMechEl já cobre
    // esse caso), e some sozinho quando o chefe efetivamente spawna (upcomingBossMech vira undefined).
    const upcoming = S.combat.upcomingBossMech;
    if (rc.lastUpcoming !== upcoming) {
      rc.lastUpcoming = upcoming;
      const mech = upcoming ? BOSS_MECHANICS_BY_ID[upcoming] : null;
      if (mech && !cb.boss) {
        const roleName = mech.req && mech.req.role ? (HERO_ROLES[mech.req.role] && HERO_ROLES[mech.req.role].name) : null;
        rc.upcomingMechEl.innerHTML = `⚠️ Próximo chefe: ${mech.icon} <b>${mech.name}</b>${roleName ? ` — precisa de <b>${roleName}</b> em campo` : ''}`;
        rc.upcomingMechEl.title = mech.desc;
        rc.upcomingMechEl.classList.remove('hidden');
      } else {
        rc.upcomingMechEl.classList.add('hidden');
      }
    }
  },

  // mini-cards em campo e na reserva: botão de nível, nível e DPS
  updateHeroMinis() {
    for (const ref of this.R.heroMinis) {
      const h = S.heroes[ref.id];
      if (!h) continue;
      const n = this.buyAmount === 'max' ? Game.heroMaxLevels(ref.id) : this.buyAmount;
      const cost = Game.heroLvlCost(ref.id, Math.max(1, n));
      ref.levelBtn.innerHTML = `Nv ×${n}<br><span class="btn-cost">${fmt(cost)}</span>`;
      const afford = n > 0 && S.gold >= cost;
      this.setAfford(ref.levelBtn, afford);
      ref.statsEl.innerHTML = `Nv <b>${h.lvl}</b> · Dano <b>${fmt(Game.heroDps(ref.id))}</b>`;
    }
  },
});
