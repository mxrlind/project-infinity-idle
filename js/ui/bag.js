// ===== Bolsa de equipamentos + seleção e arrastar/soltar =====

Object.assign(UI, {

  // bolsa: cartas forjadas acumuladas
  renderBag(c) {
    const n = S.forge.inventory.length;
    // Decisão pendente = alguma carta na bolsa é MELHOR que o que ALGUM herói em campo já usa
    // naquele slot. Cartas forjadas (Game.forgeItem) não pertencem a um herói específico — só
    // drops de combate (Game.rollGear) têm `heroId`, e esses nunca ficam na bolsa (são
    // auto-equipados ou vendidos direto em awardGear) — então filtrar por `item.heroId` aqui
    // nunca achava nada (AUDIT.md, PARTE 12, item B3). Reusa `itemDeltaForHero`, a mesma
    // comparação que já alimenta o selo eligible-up/down dos mini-cards de herói.
    const fielders = Game.fieldHeroes();
    const upgrades = S.forge.inventory.filter(item =>
      fielders.some(heroId => Game.itemDeltaForHero(item.uid, heroId) > 0)
    ).length;
    const body = this.section(c, {
      id: 'heroes.bag',
      title: L('Bolsa', 'Bag'),
      summary: !n ? L('vazia', 'empty')
        : upgrades
          ? `<b class="sec-strong sec-ok">${upgrades} ${L(`melhor${upgrades > 1 ? 'es' : ''}`, 'better')}</b>`
          : `${n}/${FORGE_INVENTORY_CAP}`,
      open: upgrades > 0,
    });
    if (!n) {
      body.appendChild(this.el('div', 'empty-hint', L('Vazia. As cartas feitas na aba Forja aparecem aqui para você equipar.', 'Empty. Cards made in the Forge tab show up here for you to equip.')));
      this.renderGearSets(body);   // gearsets.js
      return;
    }
    // AUDIT B8: ao contrário dos outros listKeys de isNewRow (ids de conteúdo fixo, finito), o uid da
    // Bolsa cresce sem limite pela sessão inteira — sem podar, o Set guardava todo item que já passou
    // pela bolsa, mesmo vendido/equipado/desmanchado há muito tempo. A bolsa em si é sempre pequena
    // (FORGE_INVENTORY_CAP), então basta manter só os uids ainda presentes.
    if (this._seenIds.bag) {
      const present = new Set(S.forge.inventory.map(i => i.uid));
      for (const uid of this._seenIds.bag) if (!present.has(uid)) this._seenIds.bag.delete(uid);
    }
    const grid = this.el('div', 'bag-grid');
    for (const item of S.forge.inventory) grid.appendChild(this.bagCard(item));
    body.appendChild(this.el('p', 'panel-line', L('Toque em uma carta e depois em um herói.', 'Tap a card and then a hero.')));
    body.appendChild(grid);
    this.renderGearSets(body);   // gearsets.js
  },

  // carta da bolsa: arrastável, selecionável, com botão de desmanchar
  bagCard(item) {
    const r = RARITIES[item.rarity];
    const slotName = GEAR_SLOTS_BY_ID[item.slot].name;
    const card = this.el('div', 'bag-card' + (this.isNewRow('bag', item.uid) ? ' row-enter-sm' : ''));
    card.dataset.uid = item.uid;
    card.draggable = true;
    card.style.borderColor = r.color;
    if (this._selected && this._selected.type === 'card' && this._selected.id === item.uid) card.classList.add('selected');
    const affIcons = (item.affixes || []).map(a => this.affixDef(a).icon).join(' ');
    // Equipamentos 2.0 (#3): conjunto (badge) + elemento (glow colorido)
    const setDef = Game.itemSetDef ? Game.itemSetDef(item) : null;
    const elDef = Game.itemElementDef ? Game.itemElementDef(item) : null;
    if (elDef) card.style.boxShadow = `0 0 10px ${elDef.color}`;
    card.innerHTML = L(`
      <div class="bc-icon" style="color:${r.color}">${this.gearIconHtml(item)}${setDef ? ` <span class="chip-set">${setDef.icon}</span>` : ''}</div>
      <div class="bc-rar" style="color:${r.color}">${r.name}</div>
      <div class="bc-slot">${item.slot === 'arma' ? this.weaponTypeName(item) : slotName}</div>
      <div class="bc-mult">+${Math.round(item.mult * 100)}% de dano</div>
      <div class="bc-aff">${affIcons || '—'}</div>
      <button class="bc-scrap" title="Desmanchar por materiais">♻️</button>`, `
<div class="bc-icon" style="color:${r.color}">${this.gearIconHtml(item)}${setDef ? ` <span class="chip-set">${setDef.icon}</span>` : ''}</div>
<div class="bc-rar" style="color:${r.color}">${r.name}</div>
<div class="bc-slot">${item.slot === 'arma' ? this.weaponTypeName(item) : slotName}</div>
<div class="bc-mult">+${Math.round(item.mult * 100)}% damage</div>
<div class="bc-aff">${affIcons || '—'}</div>
<button class="bc-scrap" title="Dismantle for materials">♻️</button>`);
    card.title = L(`${r.name} ${slotName}: +${Math.round(item.mult * 100)}% de dano`, `${r.name} ${slotName}: +${Math.round(item.mult * 100)}% damage`)
      + ((item.affixes && item.affixes.length) ? '\n' + item.affixes.map(a => this.affixLabel(a)).join('\n') : '')
      + (setDef ? L(`\n${setDef.icon} Conjunto: ${setDef.name}`, `
${setDef.icon} Set: ${setDef.name}`) : '')
      + (elDef ? L(`\n${elDef.icon} Elemento: ${elDef.name}`, `
${elDef.icon} Element: ${elDef.name}`) : '')
      + L('\nClique para selecionar · arraste até um herói para equipar', '\nClick to select · drag onto a hero to equip');
    card.onclick = () => this.selectableClicked('card', item.uid);
    card.querySelector('.bc-scrap').onclick = (e) => {
      e.stopPropagation();
      if (Game.scrapItem(item.uid)) {
        if (this._selected && this._selected.type === 'card' && this._selected.id === item.uid) this._selected = null;
        this.dirty.heroes = true;
        this.renderActive();
      }
    };
    card.ondragstart = (e) => this.startDrag(e, 'card', item.uid, card);
    card.ondragend = () => { card.classList.remove('dragging'); this._dragData = null; };
    return card;
  },

  // ----- Seleção + arrastar/soltar (um só caminho de lógica para clique e drop) -----
  _selected: null,

  _dragData: null,

  selectableClicked(type, id) {
    const sel = this._selected;
    if (sel && sel.type === type && sel.id === id) this._selected = null;      // clicar de novo = desselecionar
    else if (!sel) this._selected = { type, id };                              // primeira seleção
    else if (sel.type === 'hero' && type === 'hero') { this.resolveHeroSwap(sel.id, id); this._selected = null; }
    else if (sel.type === 'card' && type === 'hero') { Game.equipItem(sel.id, id); this._selected = null; }
    else this._selected = { type, id };                                        // troca a seleção
    this.dirty.heroes = true;
    this.renderActive();
    // carta escolhida: sobe até o time. Herói escolhido: mostra a ficha.
    const now = this._selected && document.querySelector(type === 'card' ? '.field-head' : '.hero-detail');
    if (now) now.scrollIntoView({ block: type === 'card' ? 'start' : 'nearest', behavior: 'smooth' });
  },

  slotClicked(i) {
    const sel = this._selected;
    if (sel && sel.type === 'hero') Game.setFieldSlot(sel.id, i);
    this._selected = null;
    this.dirty.heroes = true;
    this.renderActive();
  },

  // troca posições de dois heróis (campo↔campo, campo↔reserva); setFieldSlot desloca o ocupante
  resolveHeroSwap(selId, targetId) {
    if (selId === targetId) return;
    const sel = S.heroes[selId], tgt = S.heroes[targetId];
    if (!sel || !tgt) return;
    const selSlot = (sel.fieldSlot === undefined ? null : sel.fieldSlot);
    const tgtSlot = (tgt.fieldSlot === undefined ? null : tgt.fieldSlot);
    if (tgtSlot !== null) Game.setFieldSlot(selId, tgtSlot);
    else if (selSlot !== null) Game.setFieldSlot(targetId, selSlot);
    // ambos na reserva: sem troca de posição
  },

  startDrag(e, type, id, card) {
    this._dragData = { type, id };
    try { e.dataTransfer.setData('text/plain', type + ':' + id); e.dataTransfer.effectAllowed = 'move'; } catch (_) {}
    setTimeout(() => card.classList.add('dragging'), 0);
  },

  attachSlotDrop(slot, i) {
    slot.ondragover = (e) => { if (this._dragData) { e.preventDefault(); slot.classList.add('dragover'); } };
    slot.ondragleave = () => slot.classList.remove('dragover');
    slot.ondrop = (e) => {
      e.preventDefault();
      slot.classList.remove('dragover');
      const d = this._dragData;
      this._dragData = null;
      if (!d) return;
      if (d.type === 'hero') Game.setFieldSlot(d.id, i);
      else if (d.type === 'card') {
        const occ = Game.fieldHeroes().find(id => S.heroes[id].fieldSlot === i);
        if (occ) Game.equipItem(d.id, occ);
      }
      this._selected = null;
      this.dirty.heroes = true;
      this.renderActive();
    };
  },

  attachMiniDrop(card, heroId) {
    card.ondragover = (e) => { if (this._dragData) { e.preventDefault(); e.stopPropagation(); card.classList.add('dragover'); } };
    card.ondragleave = () => card.classList.remove('dragover');
    card.ondrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      card.classList.remove('dragover');
      const d = this._dragData;
      this._dragData = null;
      if (!d) return;
      if (d.type === 'hero') this.resolveHeroSwap(d.id, heroId);
      else if (d.type === 'card') Game.equipItem(d.id, heroId);
      this._selected = null;
      this.dirty.heroes = true;
      this.renderActive();
    };
  },

  attachBenchDrop(grid) {
    grid.ondragover = (e) => { if (this._dragData && this._dragData.type === 'hero') { e.preventDefault(); grid.classList.add('dragover'); } };
    grid.ondragleave = () => grid.classList.remove('dragover');
    grid.ondrop = (e) => {
      e.preventDefault();
      grid.classList.remove('dragover');
      const d = this._dragData;
      this._dragData = null;
      if (!d || d.type !== 'hero') return;
      Game.benchHero(d.id);
      this._selected = null;
      this.dirty.heroes = true;
      this.renderActive();
    };
  },

  // um afixo pode ser genérico (FORGE_AFFIXES) ou elemental (FORGE_ELEMENT_AFFIXES, quando a.element existe)
  affixDef(a) {
    if (a.element) {
      const e = FORGE_ELEMENT_AFFIXES.find(x => x.type === a.type && x.element === a.element);
      if (e) return e;
    }
    return FORGE_AFFIXES.find(x => x.type === a.type);
  },

  affixLabel(a) {
    const def = this.affixDef(a);
    return `${def.icon} +${Math.round(a.val * 100)}% ${def.tip}`;
  },

  // nome legível do tipo de arma de um item (ou '' se não for arma)
  weaponTypeName(item) {
    const wt = Game.weaponType(item);
    const def = WEAPON_TYPES_BY_ID[wt];
    return def ? `${def.icon} ${def.name}` : '';
  },
});
