// ===== Aba Base =====

Object.assign(UI, {

  // A aba é uma coluna dupla: cena + sinergias no topo, grade à esquerda e leitura (ligações da sala
  // selecionada + manual) à direita. Abaixo de 1100px vira uma coluna só (.base-layout no CSS).
  // A regra visual: limpa por padrão, e as ligações de uma sala só aparecem quando ela é selecionada.
  renderBase(c) {
    const syns = Game.activeSynergies();
    const complexes = Game.activeComplexes();
    const conn = this.baseSel !== null ? Game.roomConnections(this.baseSel) : null;

    this.renderBaseScene(c);
    c.appendChild(this.baseSynergyBar(syns, complexes));

    const layout = this.el('div', 'base-layout');
    const mainCol = this.el('div', 'base-main');
    const sideCol = this.el('aside', 'base-side');
    mainCol.appendChild(this.baseGrid(conn));
    this.renderBaseConnections(sideCol, conn);
    layout.appendChild(mainCol);
    layout.appendChild(sideCol);
    c.appendChild(layout);
    // o SVG precisa da grade já no layout pra medir os centros das células
    requestAnimationFrame(() => this.drawBaseLinks());

    this.baseManual(sideCol, syns, complexes);
  },

  // contagem por NÍVEL à esquerda (o que você montou) e o efeito somado à direita (o que isso dá)
  baseSynergyBar(syns, complexes) {
    const bonus = Game.synergyBonuses();
    const anyBonus = Object.values(bonus).some(v => v > 0);
    const sbar = this.el('div', 'syn-bar');
    if (anyBonus) {
      const nViz = Game.adjacencyPairs().length;
      const counts = `<span class="syn-count sd-v" title="Pares de salas vizinhas">🟢 ${nViz}</span>` +
        `<span class="syn-count sd-c" title="Combinações específicas ativas">🔵 ${syns.length}</span>` +
        `<span class="syn-count sd-x" title="Complexos completos">🟣 ${complexes.length}</span>`;
      const tags = [];
      for (const k in bonus) if (bonus[k] > 0) tags.push(`<span class="syn-tag syn-${k}">+${Math.round(bonus[k] * 100)}% ${SYNERGY_LABELS[k]}</span>`);
      sbar.innerHTML = `${counts}<span class="syn-sep"></span>${tags.join('')}`;
    } else {
      sbar.innerHTML = `<span class="syn-bar-title">⚡ Sinergias</span> <span class="syn-empty">Construa salas e deixe-as vizinhas — toque numa sala para ver com quem ela se conecta.</span>`;
    }
    return sbar;
  },

  // célula → níveis de sinergia em que participa: 'v' vizinhança, 'c' combinação, 'x' complexo
  baseCellTiers() {
    const tiers = {};
    const add = (idx, t) => { if (!(tiers[idx] || '').includes(t)) tiers[idx] = (tiers[idx] || '') + t; };
    for (const p of Game.adjacencyPairs()) { add(p.i, 'v'); add(p.j, 'v'); }
    for (const s of Game.activeSynergies()) { add(s.i, 'c'); add(s.j, 'c'); }
    for (const cx of Game.activeComplexes()) for (const idx of cx.cells) add(idx, 'x');
    return tiers;
  },

  // célula → nível mais forte que a liga à sala selecionada
  baseLinkedCells(conn) {
    const linked = {};
    if (!conn) return linked;
    for (const v of conn.vizinhanca) linked[v.other] = 'v';
    for (const cb of conn.combinacoes) linked[cb.other] = 'c';
    for (const cx of conn.complexos) for (const idx of cx.cells) if (idx !== this.baseSel) linked[idx] = 'x';
    return linked;
  },

  // a grade vive num wrapper posicionado porque um <svg> por cima dela desenha as ligações
  baseGrid(conn) {
    const gridWrap = this.el('div', 'base-grid-wrap');
    const links = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    links.setAttribute('class', 'base-links');
    gridWrap.appendChild(links);
    this.R.baseLinks = links;

    const cells = Game.ensureBaseGrid();
    const tiers = this.baseCellTiers();
    const linked = this.baseLinkedCells(conn);
    const grid = this.el('div', 'base-grid');
    grid.style.gridTemplateColumns = `repeat(${BASE_GRID_COLS}, 1fr)`;
    this.R.rooms = [];
    cells.forEach((id, i) => grid.appendChild(this.baseTile(id, i, tiers[i] || '', linked[i])));
    gridWrap.appendChild(grid);
    return gridWrap;
  },

  baseTile(id, i, tiers, link) {
    const tile = this.el('div', 'base-cell' + (id ? '' : ' empty') + (this.baseSel === i ? ' selected' : ''));
    tile.dataset.index = i;
    // realce das peças ligadas à selecionada (a própria seleção já tem .selected)
    if (this.baseSel !== null && i !== this.baseSel) tile.classList.add(...(link ? ['linked', 'link-' + link] : ['dimmed']));

    // drag & drop (desktop) — no mobile o toque cuida do movimento
    tile.draggable = !!id;
    tile.addEventListener('dragstart', (e) => { this.baseDrag = i; e.dataTransfer.effectAllowed = 'move'; tile.classList.add('dragging'); });
    tile.addEventListener('dragend', () => { tile.classList.remove('dragging'); });
    tile.addEventListener('dragover', (e) => { e.preventDefault(); tile.classList.add('drop-hint'); });
    tile.addEventListener('dragleave', () => tile.classList.remove('drop-hint'));
    tile.addEventListener('drop', (e) => {
      e.preventDefault();
      tile.classList.remove('drop-hint');
      if (this.baseDrag !== null && this.baseDrag !== i) {
        Game.swapCells(this.baseDrag, i);
        this.baseSel = null; this.baseDrag = null;
        Sound.play('build');
        this.dirty.base = true; this.renderActive();
      }
    });
    // toque/clique: selecionar para mover / trocar (universal, funciona no mobile)
    tile.onclick = (e) => {
      if (e.target.closest('.base-build')) return; // botão de construir tem ação própria
      this.baseTileTap(i);
    };

    if (id) {
      const r = ROOMS_BY_ID[id];
      const lvl = Game.roomLvl(id);
      const tier = this.roomTier(lvl);
      if (lvl > 0) tile.classList.add('built', 'rt-' + tier);
      // Marcador discreto: um ponto por NÍVEL de sinergia em que a sala participa (verde/azul/roxo),
      // sem número e sem texto. Diz "tem algo aqui" sem virar informação na tela — o detalhe só
      // aparece ao selecionar. Substituiu o antigo selo "⚡3", que exibia contagem permanentemente.
      const badge = tiers
        ? `<span class="syn-dots" title="Clique para ver as ligações desta sala">` +
          tiers.split('').map(t => `<i class="syn-dot sd-${t}"></i>`).join('') + `</span>`
        : '';
      const decor = this.roomDecor(tier);
      tile.innerHTML =
        badge + this.iconImgHtml(`img/rooms/${id}.jpg`, r.icon, 'base-icon', 'span', 'base-art') +
        decor +
        `<span class="base-name">${r.name}</span>` +
        `<span class="room-lvl">Nv ${lvl}</span>`;
      tile.title = r.desc;
      const btn = this.el('button', 'buy-btn base-build');
      btn.onclick = (e) => {
        e.stopPropagation();                 // não deixa o clique virar "selecionar célula"
        if (Game.buildRoom(id)) { this.dirty.base = true; this.renderActive(); }
      };
      tile.appendChild(btn);
      this.R.rooms.push({ id, btn, lvlEl: tile.querySelector('.room-lvl'), tile });
    } else {
      tile.innerHTML = `<span class="base-empty-mark">＋</span>`;
    }
    return tile;
  },

  // referência: fica fechada, e o resumo já diz quanto do sistema foi descoberto
  baseManual(sideCol, syns, complexes) {
    const activeKeys = new Set(syns.map(s => s.def.name));
    const activeCx = new Set(complexes.map(cx => cx.def.id));
    // o manual mora na coluna lateral, junto do painel de ligações: é a área de LEITURA da aba
    const legendBody = this.section(sideCol, {
      id: 'base.affinities',
      title: '🧭 Manual de Adjacência',
      summary: `<b class="sec-strong${activeCx.size ? ' sec-ok' : ''}">${activeCx.size}</b>/${ROOM_COMPLEXES.length} complexos` +
        `<span class="sec-next">${activeKeys.size}/${ROOM_SYNERGIES.length} combinações</span>`,
      open: false,
    });
    legendBody.appendChild(this.el('p', 'tab-intro',
      'Só contam salas <b>construídas</b> e <b>ortogonalmente vizinhas</b> (lado a lado, nunca na diagonal). ' +
      'Todo bônus escala com o <b>MENOR nível</b> entre as salas envolvidas — subir só uma não adianta. ' +
      'Arraste (ou use <b>⇄ Mover</b>) para reposicionar.'));

    // 🟣 Complexos primeiro: são o topo do sistema e o que dá o objetivo de arranjo.
    legendBody.appendChild(this.el('div', 'syn-legend-title', '🟣 Complexos — 3 salas conectadas entre si'));
    const cxList = this.el('div', 'syn-legend');
    for (const d of ROOM_COMPLEXES) {
      const on = activeCx.has(d.id);
      const rooms = d.rooms.map(rid => { const r = ROOMS_BY_ID[rid]; return `${r.icon} ${r.name}`; }).join(' + ');
      const effs = Object.keys(d.per).map(k => `+${Math.round(d.per[k] * 100)}%/nv ${SYNERGY_LABELS[k]}`).join(' · ');
      const row = this.el('div', 'syn-legend-row cx-row' + (on ? ' on' : ''));
      row.innerHTML = `<b>${d.icon} ${d.name}</b><span class="syn-legend-rooms">${rooms}</span>` +
        `<span class="syn-legend-eff">${effs}</span><span class="cx-desc">${d.desc}</span>`;
      cxList.appendChild(row);
    }
    legendBody.appendChild(cxList);

    // 🔵 Combinações
    legendBody.appendChild(this.el('div', 'syn-legend-title', '🔵 Combinações — 2 salas específicas lado a lado'));
    const legend = this.el('div', 'syn-legend');
    for (const d of ROOM_SYNERGIES) {
      const ra = ROOMS_BY_ID[d.a], rb = ROOMS_BY_ID[d.b];
      const on = activeKeys.has(d.name);
      const row = this.el('div', 'syn-legend-row' + (on ? ' on' : ''));
      row.innerHTML = `<span class="syn-legend-pair">${ra.icon}${rb.icon}</span> <b>${d.icon} ${d.name}</b> <span class="syn-legend-eff">${d.short}</span>`;
      legend.appendChild(row);
    }
    legendBody.appendChild(legend);

    // 🟢 Vizinhança
    legendBody.appendChild(this.el('div', 'syn-legend-title', '🟢 Vizinhança — qualquer par de salas construídas'));
    legendBody.appendChild(this.el('div', 'syn-legend-row on',
      `<span class="syn-legend-pair">▪️▪️</span> <b>Adjacência</b> ` +
      `<span class="syn-legend-eff">+${(ADJACENCY_BONUS * 100).toFixed(1)}%/nv de ouro por par — vale a pena não deixar buracos na grade</span>`));
  },

  // faixa visual de um edifício pelo nível (1..4) — dirige tamanho/decorações
  roomTier(lvl) { return lvl <= 0 ? 0 : lvl < 5 ? 1 : lvl < 10 ? 2 : lvl < 20 ? 3 : 4; },

  // decorações que surgem sobre o tile conforme o nível cresce (bandeiras, tochas, brilho)
  roomDecor(tier) {
    if (tier <= 1) return '';
    const bits = [];
    if (tier >= 2) bits.push('<span class="rd rd-flag">🚩</span>');
    if (tier >= 3) bits.push('<span class="rd rd-fire">🔥</span>');
    if (tier >= 4) bits.push('<span class="rd rd-star">✨</span>');
    return `<span class="room-decor">${bits.join('')}</span>`;
  },

  // ----- Cena viva da Base: horizonte que cresce, NPCs andando, fogueira, partículas -----
  renderBaseScene(c) {
    const totalLvl = ROOMS.reduce((s, r) => s + Game.roomLvl(r.id), 0);
    const devTier = totalLvl <= 0 ? 0 : totalLvl < 8 ? 1 : totalLvl < 20 ? 2 : totalLvl < 40 ? 3 : 4;
    const scene = this.el('div', 'base-scene');
    scene.dataset.tier = devTier;

    // horizonte: um "prédio" por sala construída, com altura pelo nível (sensação de crescimento)
    const skyline = this.el('div', 'bs-skyline');
    const built = ROOMS.filter(r => Game.roomLvl(r.id) > 0);
    if (!built.length) {
      skyline.appendChild(this.el('div', 'bs-empty', '🏕️ Terreno vazio — construa salas para erguer sua sede.'));
    } else {
      for (const r of built) {
        const lvl = Game.roomLvl(r.id);
        const h = Math.min(100, 30 + lvl * 7);
        const b = this.el('div', 'bs-building');
        b.style.height = h + '%';
        b.title = `${r.name} — Nv ${lvl}`;
        b.innerHTML = `${this.iconImgHtml(`img/rooms/${r.id}.jpg`, r.icon, 'bsb-ico')}<span class="bsb-lvl">${lvl}</span>`;
        skyline.appendChild(b);
      }
    }
    scene.appendChild(skyline);

    // chão + vida: NPCs caminhando (nº cresce com Quartel/Mercado), fogueira, bandeira do Castelo
    const ground = this.el('div', 'bs-ground');
    const npcCount = Math.min(9, 1 + Game.roomLvl('quartel') + Game.roomLvl('mercado') + Math.floor(totalLvl / 6));
    const walkers = ['🚶', '🧙', '🧝', '👷', '🛡️', '🐕', '🐎', '🧑‍🌾', '💂'];
    for (let i = 0; i < npcCount; i++) {
      const npc = this.el('div', 'bs-npc');
      npc.textContent = walkers[i % walkers.length];
      npc.style.animationDuration = (7 + (i % 5) * 2.5) + 's';
      npc.style.animationDelay = (-i * 1.7) + 's';
      npc.style.bottom = (2 + (i % 3) * 6) + 'px';
      ground.appendChild(npc);
    }
    if (Game.roomLvl('templo') > 0 || totalLvl > 5) ground.appendChild(this.el('div', 'bs-fire', '🔥'));
    if (Game.roomLvl('castelo') > 0) {
      const banners = this.el('div', 'bs-banners');
      banners.innerHTML = '🚩🏯🚩';
      ground.appendChild(banners);
    }
    scene.appendChild(ground);

    // partículas ambientais (brasas/pólen subindo) — intensidade pela fase de desenvolvimento
    const parts = this.el('div', 'bs-particles');
    const pn = Math.min(14, 3 + devTier * 3);
    for (let i = 0; i < pn; i++) {
      const p = this.el('div', 'bs-mote');
      p.style.left = (5 + (i * 97) % 90) + '%';
      p.style.animationDuration = (5 + (i % 6)) + 's';
      p.style.animationDelay = (-i * 0.9) + 's';
      parts.appendChild(p);
    }
    scene.appendChild(parts);

    // rótulo de crescimento
    const stages = ['Terreno', 'Acampamento', 'Vilarejo', 'Fortaleza', 'Cidadela Real'];
    scene.appendChild(this.el('div', 'bs-stage', `${['🏕️','🏕️','🏘️','🏰','🏯'][devTier]} ${stages[devTier]} · ${totalLvl} níveis`));

    c.appendChild(scene);
  },

  // Cores dos três níveis de sinergia da Base (usadas no SVG, nos pontos e no painel).
  SYN_TIER: {
    v: { key: 'v', icon: '🟢', name: 'Vizinhança', color: '#5fbf6b' },
    c: { key: 'c', icon: '🔵', name: 'Combinação', color: '#4fa8d8' },
    x: { key: 'x', icon: '🟣', name: 'Complexo',   color: '#a97ce8' },
  },

  // Desenha as ligações da sala selecionada por cima da grade. Só a selecionada — a Base fica limpa
  // enquanto nada estiver selecionado, que é a diferença entre "entender a relação entre estruturas"
  // e "olhar para todos os vínculos de todos os prédios ao mesmo tempo".
  drawBaseLinks() {
    const svg = this.R.baseLinks;
    if (!svg || !svg.isConnected) return;
    svg.innerHTML = '';
    if (this.baseSel === null) return;

    const wrap = svg.parentElement;
    const wr = wrap.getBoundingClientRect();
    if (!wr.width) return;
    svg.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
    // P10 (AUDIT.md PARTE 12): a mesma célula (em especial a selecionada) aparece em vários segmentos
    // — sem memo, cada aparição refazia `getBoundingClientRect()` (layout thrashing). Um Map local por
    // desenho basta, já que a grade não muda de layout no meio de uma única chamada.
    const centerCache = new Map();
    const center = (idx) => {
      if (centerCache.has(idx)) return centerCache.get(idx);
      const el = wrap.querySelector(`.base-cell[data-index="${idx}"]`);
      const c = el ? (() => {
        const r = el.getBoundingClientRect();
        return { x: r.left - wr.left + r.width / 2, y: r.top - wr.top + r.height / 2 };
      })() : null;
      centerCache.set(idx, c);
      return c;
    };

    const conn = Game.roomConnections(this.baseSel);
    const from = center(this.baseSel);
    if (!from) return;

    // Um mesmo par de salas pode aparecer em mais de um nível ao mesmo tempo (vizinhas E numa
    // combinação E dentro de um complexo). Os BÔNUS acumulam — e o painel os lista todos —, mas
    // desenhar três traços sobrepostos entre as mesmas duas peças é ruído. Aqui fica só o traço do
    // nível mais forte por par.
    const RANK = { v: 0, c: 1, x: 2 };
    const seg = new Map();
    const add = (a, b, tier) => {
      const key = Math.min(a, b) + ':' + Math.max(a, b);
      const cur = seg.get(key);
      if (!cur || RANK[tier] > RANK[cur]) seg.set(key, tier);
    };

    for (const v of conn.vizinhanca) add(this.baseSel, v.other, 'v');
    for (const cb of conn.combinacoes) add(this.baseSel, cb.other, 'c');
    for (const cx of conn.complexos) {
      // um complexo é um grupo, não um par: liga cada membro aos membros VIZINHOS dele no grupo,
      // desenhando o contorno real da peça em vez de um leque saindo da selecionada.
      for (const a of cx.cells) for (const b of Game.cellAllNeighbors(a)) {
        if (b > a && cx.cells.includes(b)) add(a, b, 'x');
      }
    }

    // ordem de desenho: do nível mais fraco pro mais forte, pra linha roxa ficar por cima
    for (const tier of ['v', 'c', 'x']) {
      for (const [key, t] of seg) {
        if (t !== tier) continue;
        const [a, b] = key.split(':').map(Number);
        const pa = center(a), pb = center(b);
        if (!pa || !pb) continue;
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        el.setAttribute('x1', pa.x); el.setAttribute('y1', pa.y);
        el.setAttribute('x2', pb.x); el.setAttribute('y2', pb.y);
        el.setAttribute('class', 'bl-line bl-' + tier);
        if (tier === 'v') el.setAttribute('stroke-dasharray', '4 5');
        svg.appendChild(el);
      }
    }
  },

  // Painel abaixo da grade: o que a sala selecionada ganha, nível a nível. É o "Selecionando o
  // Quartel → ⚔️─🛡️ Sinergia Militar +20% Dano" do pedido, em forma de lista legível.
  renderBaseConnections(c, conn) {
    if (!conn) {
      c.appendChild(this.el('div', 'base-conn base-conn-empty',
        '👆 Toque numa sala para ver <b>com quem ela se conecta</b> — e toque em outra célula para trocá-las de lugar.'));
      return;
    }
    const g = Game.ensureBaseGrid();
    const selDef = ROOMS_BY_ID[g[this.baseSel]];
    const panel = this.el('div', 'base-conn');
    const roomName = (idx) => { const r = ROOMS_BY_ID[g[idx]]; return r ? `${r.icon} ${r.name}` : '—'; };

    let html = `<div class="bc-head">${selDef.icon} <b>${selDef.name}</b> <span class="bc-lvl">Nv ${Game.roomLvl(selDef.id)}</span>` +
      `<button class="bc-move${this.baseMove ? ' armed' : ''}">${this.baseMove ? '⇄ toque no destino…' : '⇄ Mover'}</button></div>`;

    if (conn.complexos.length) {
      html += conn.complexos.map(cx => {
        const effs = Object.keys(cx.def.per)
          .map(k => `<span class="bc-eff">+${Math.round(cx.def.per[k] * cx.lvl * cx.mul * 100)}% ${SYNERGY_LABELS[k]}</span>`).join('');
        return `<div class="bc-row bc-x"><span class="bc-tier">🟣 Complexo</span>` +
          `<span class="bc-name">${cx.def.icon} ${cx.def.name}</span>` +
          `<span class="bc-with">${cx.cells.map(roomName).join(' ─ ')}</span>${effs}</div>`;
      }).join('');
    }
    if (conn.combinacoes.length) {
      html += conn.combinacoes.map(cb =>
        `<div class="bc-row bc-c"><span class="bc-tier">🔵 Combinação</span>` +
        `<span class="bc-name">${cb.def.icon} ${cb.def.name}</span>` +
        `<span class="bc-with">${roomName(cb.other)}</span>` +
        `<span class="bc-eff">+${Math.round(cb.value * 100)}% ${SYNERGY_LABELS[cb.def.type]}</span></div>`).join('');
    }
    if (conn.vizinhanca.length) {
      const total = conn.vizinhanca.reduce((a, v) => a + v.value, 0);
      html += `<div class="bc-row bc-v"><span class="bc-tier">🟢 Vizinhança</span>` +
        `<span class="bc-name">${conn.vizinhanca.length} sala${conn.vizinhanca.length > 1 ? 's' : ''} ao lado</span>` +
        `<span class="bc-with">${conn.vizinhanca.map(v => roomName(v.other)).join(' · ')}</span>` +
        `<span class="bc-eff">+${(total * 100).toFixed(1)}% ouro</span></div>`;
    }
    if (!conn.complexos.length && !conn.combinacoes.length && !conn.vizinhanca.length) {
      html += `<div class="bc-row bc-none">Nenhuma ligação — esta sala está isolada. Arraste-a para junto de outra.</div>`;
    }
    // o que FALTA: o gancho de puzzle. Diz quais complexos esta sala poderia formar e com quem.
    const potential = ROOM_COMPLEXES.filter(d => d.rooms.includes(selDef.id) && !conn.complexos.some(cx => cx.def.id === d.id));
    if (potential.length) {
      html += potential.map(d => {
        const faltam = d.rooms.filter(rid => rid !== selDef.id).map(rid => { const r = ROOMS_BY_ID[rid]; return `${r.icon} ${r.name}`; });
        return `<div class="bc-row bc-todo"><span class="bc-tier">🟣 Possível</span>` +
          `<span class="bc-name">${d.icon} ${d.name}</span>` +
          `<span class="bc-with">junte com ${faltam.join(' + ')}</span></div>`;
      }).join('');
    }
    panel.innerHTML = html;
    panel.querySelector('.bc-move').onclick = () => {
      this.baseMove = !this.baseMove;
      this.dirty.base = true;
      this.renderActive();
    };
    c.appendChild(panel);
  },

  // toque numa célula da grade: seleciona / troca / cancela
  // Selecionar passou a significar INSPECIONAR (ver as ligações da sala), então o toque seguinte não
  // pode mais trocar as salas de lugar por padrão: o jogador explorando as conexões destruiria o
  // próprio arranjo sem querer. Mover virou modo explícito, armado pelo botão "⇄ Mover" do painel.
  // No desktop o arrastar continua funcionando direto, sem armar nada.
  baseTileTap(index) {
    const g = Game.ensureBaseGrid();
    if (this.baseSel !== null && this.baseMove && this.baseSel !== index) {
      Game.swapCells(this.baseSel, index);
      this.baseSel = null; this.baseMove = false;
      Sound.play('build');
      this.dirty.base = true; this.renderActive();
      return;
    }
    if (this.baseSel === index) { this.baseSel = null; this.baseMove = false; }
    else if (g[index]) { this.baseSel = index; this.baseMove = false; }
    else { this.baseSel = null; this.baseMove = false; }
    this.dirty.base = true;
    this.renderActive();
  },

  roomCostHtml(roomId) {
    const cost = Game.roomCost(roomId);
    const names = { gold: 'ouro', madeira: '🪵', pedra: '🪨', ferro: '⛓️' };
    return this.costHtml(cost, names, new Set(Object.keys(cost)));
  },

  updateBase() {
    for (const ref of this.R.rooms) {
      // P4: o custo de uma sala só muda quando ela sobe de nível (full re-render já cobre isso) ou
      // quando extRoomCostMult() muda (pesquisa rara) — reescrever o innerHTML todo tick era puro
      // desperdício de reparsing.
      const costHtml = this.roomCostHtml(ref.id);
      if (costHtml !== ref._costHtml) {
        ref._costHtml = costHtml;
        ref.btn.innerHTML = `Construir<br><span class="btn-cost">${costHtml}</span>`;
      }
      this.setAfford(ref.btn, Game.canAffordRoom(ref.id));
      if (ref.lvlEl) ref.lvlEl.textContent = 'Nv ' + Game.roomLvl(ref.id);
    }
  },
});
