// ===== Base: salas, materiais, grade e sinergias de vizinhança =====

Object.assign(Game, {

  roomCost(roomId) {
    const r = ROOMS_BY_ID[roomId];
    const lvl = this.roomLvl(roomId);
    const cost = {};
    const disc = this.extRoomCostMult();   // pesquisa "Engenharia Anã"
    for (const k in r.baseCost) cost[k] = r.baseCost[k] * Math.pow(r.costMult, lvl) * disc;
    return cost;
  },

  canAffordRoom(roomId) { return this.canAfford(this.roomCost(roomId)); },

  buildRoom(roomId) {
    if (!this.pay(this.roomCost(roomId))) return false;
    S.rooms[roomId] = this.roomLvl(roomId) + 1;
    const r = ROOMS_BY_ID[roomId];
    UI.log(L(`${r.icon} <b>${r.name}</b> agora é nível ${S.rooms[roomId]}!`, `${r.icon} <b>${r.name}</b> is now level ${S.rooms[roomId]}!`));
    Sound.play('build');
    UI.dirty.base = true;
    this._baseDirty = true;
    this.dailyEvent('build', 1);   // Metas do Dia (AUDIT D7)
    return true;
  },

  energyBoost() { return 1 + ROOMS_BY_ID.gerador.perLevel.prodPct * this.roomLvl('gerador'); },

  // Rendimento efetivo de uma sala produtora: nível × marco de extração.
  // MARCO DE EXTRAÇÃO (ROOM_MILESTONE): a cada 10 níveis a sala DOBRA o que rende, no mesmo espírito
  // dos marcos de gerador e de herói. Sem isso a Base travava de vez — o custo de uma sala cresce
  // ×1,7–2,0 por nível (exponencial) enquanto a produção crescia só LINEARMENTE com o nível, então a
  // partir de ~nível 10 nenhuma quantidade de tempo alcançava o próximo nível de Castelo/Torre/Arena.
  roomYield(roomId) {
    const lvl = this.roomLvl(roomId);
    return lvl * Math.pow(2, Math.floor(lvl / ROOM_MILESTONE));
  },

  // Materiais por segundo, num lugar só. tick() e offlineGains() liam a mesma fórmula duplicada —
  // qualquer ajuste precisava ser feito nos dois (e a energia já havia divergido: o tick aplicava
  // extEnergyMult, o offline não).
  matPerSec() {
    const eb = this.energyBoost();
    const mat = (1 + this.synergyBonuses().material) * this.extMaterialMult();   // sinergia + estação/clima
    const mina = this.roomYield('mina_r');
    return {
      madeira: ROOMS_BY_ID.serraria.perLevel.madeira * this.roomYield('serraria') * eb * mat,
      pedra: ROOMS_BY_ID.mina_r.perLevel.pedra * mina * eb * mat,
      ferro: ROOMS_BY_ID.mina_r.perLevel.ferro * mina * eb * mat,
      // Cristal tinha UMA fonte só no jogo inteiro (40% de chance ao abater um chefe de onda ≥ 30 —
      // justamente o ponto onde o jogador mais empacava) contra cinco consumidores: Forja, Árvore do
      // Mundo, salas avançadas, poções e ofertas de NPC. A Mina Profunda passa a render cristal a
      // partir do nível 5, transformando o recurso de "sorte no chefe" em fluxo previsível.
      cristal: this.roomLvl('mina_r') >= CRYSTAL_MINE_LEVEL ? ROOMS_BY_ID.mina_r.perLevel.cristal * mina * eb * mat : 0,
      energia: ROOMS_BY_ID.gerador.perLevel.energia * this.roomYield('gerador') * mat * this.extEnergyMult(),
    };
  },

  knowledgePerSec() {
    return ROOMS_BY_ID.lab.perLevel.conhecimento * this.roomLvl('lab')
      * (1 + ROOMS_BY_ID.biblioteca.perLevel.conhecimentoPct * this.roomLvl('biblioteca'))
      * (1 + 0.10 * this.talentLvl('sabedoria'))
      * this.energyBoost()
      * (1 + this.synergyBonuses().knowledge)
      * (1 + this.teamSynergy().know)           // sinergia de time (faixa 80%)
      * this.extKnowMult();                     // expansão: noite/outono/eclipse + Coruja + poções
  },

  // ---------- Grade da Base (posicionamento + sinergias de vizinhança) ----------

  // ----- Cache das 3 varreduras da grade (AUDIT.md PARTE 12, item P1) -----
  // adjacencyPairs/activeSynergies/activeComplexes só mudam quando a grade é editada (construir sala
  // nova, mover salas) ou quando um nível de sala muda — e nada mais. Mas heroGearMult() chama
  // synergyBonuses() uma vez POR HERÓI em todo cálculo de DPS, e teamDps()/updateDynamic somados
  // chamam isso ~30-40×/tick: sem cache, cada tick refazia 3 varreduras completas da grade (16
  // células) dezenas de vezes para um valor que, na prática, muda algumas vezes por hora. Invalidada
  // em `buildRoom`, `swapCells` e `resetRunState` (prestígio/ascensão zeram S.rooms). O multiplicador
  // de `synergyBonuses()` (pesquisa + Castelo) fica DE FORA do cache — é barato (dois campos) e muda
  // com frequência própria (pesquisa concluída), então recalcular ele a cada chamada é mais simples
  // que rastrear mais uma fonte de invalidação.
  _baseDirty: true,

  _baseCache: null,

  ensureBaseCache() {
    if (this._baseDirty || !this._baseCache) {
      this._baseCache = {
        adjacency: this._computeAdjacencyPairs(),
        synergies: this._computeActiveSynergies(),
        complexes: this._computeActiveComplexes(),
      };
      this._baseDirty = false;
    }
    return this._baseCache;
  },

  // Garante que S.baseGrid seja um array válido com cada sala exatamente uma vez.
  // Preserva posições existentes e acomoda salas novas/faltantes em células livres.
  ensureBaseGrid() {
    const size = BASE_GRID_COLS * BASE_GRID_ROWS;
    const validIds = new Set(ROOMS.map(r => r.id));
    let g = S.baseGrid;

    const wellFormed = Array.isArray(g) && g.length === size &&
      g.every(x => x === null || validIds.has(x));
    if (wellFormed) {
      const placed = g.filter(Boolean);
      if (placed.length === new Set(placed).size && ROOMS.every(r => placed.includes(r.id))) {
        return g;
      }
    }

    // (re)construção tolerante: mantém colocações válidas, distribui o resto
    const out = new Array(size).fill(null);
    const used = new Set();
    if (Array.isArray(g)) {
      for (let i = 0; i < size; i++) {
        const id = g[i];
        if (id && validIds.has(id) && !used.has(id)) { out[i] = id; used.add(id); }
      }
    }
    for (const r of ROOMS) {
      if (used.has(r.id)) continue;
      const free = out.indexOf(null);
      if (free >= 0) { out[free] = r.id; used.add(r.id); }
    }
    S.baseGrid = out;
    return out;
  },

  // vizinhos ortogonais à direita e abaixo (basta metade dos pares para não contar em dobro)
  cellForwardNeighbors(i) {
    const n = [];
    const col = i % BASE_GRID_COLS;
    const size = BASE_GRID_COLS * BASE_GRID_ROWS;
    if (col < BASE_GRID_COLS - 1) n.push(i + 1);        // direita
    if (i + BASE_GRID_COLS < size) n.push(i + BASE_GRID_COLS); // abaixo
    return n;
  },

  // sinergias atualmente ativas: [{ def, value, i, j }] — value = per × min(nível das duas salas)
  activeSynergies() { return this.ensureBaseCache().synergies; },

  _computeActiveSynergies() {
    const g = this.ensureBaseGrid();
    const res = [];
    for (let i = 0; i < g.length; i++) {
      const a = g[i];
      if (!a) continue;
      for (const j of this.cellForwardNeighbors(i)) {
        const b = g[j];
        if (!b) continue;
        const def = ROOM_SYNERGIES.find(d => (d.a === a && d.b === b) || (d.a === b && d.b === a));
        if (!def) continue;
        const lvl = Math.min(this.roomLvl(a), this.roomLvl(b));
        if (lvl < 1) continue;
        res.push({ def, value: def.per * lvl, i, j });
      }
    }
    return res;
  },

  // bônus agregados por tipo, aplicados nas fórmulas do motor
  // Vizinhos ortogonais de uma célula, nos dois sentidos (cellForwardNeighbors só olha pra frente,
  // porque quem varre a grade inteira contaria cada par duas vezes).
  cellAllNeighbors(i) {
    const n = [];
    const col = i % BASE_GRID_COLS;
    const size = BASE_GRID_COLS * BASE_GRID_ROWS;
    if (col > 0) n.push(i - 1);
    if (col < BASE_GRID_COLS - 1) n.push(i + 1);
    if (i - BASE_GRID_COLS >= 0) n.push(i - BASE_GRID_COLS);
    if (i + BASE_GRID_COLS < size) n.push(i + BASE_GRID_COLS);
    return n;
  },

  // 🟢 NÍVEL 1 — Vizinhança: todo par ortogonal de salas CONSTRUÍDAS, tenham afinidade ou não.
  // É o piso do sistema: recompensa ocupar a grade de forma compacta em vez de espalhar as salas.
  adjacencyPairs() { return this.ensureBaseCache().adjacency; },

  _computeAdjacencyPairs() {
    const g = this.ensureBaseGrid();
    const out = [];
    for (let i = 0; i < g.length; i++) {
      if (!g[i] || this.roomLvl(g[i]) < 1) continue;
      for (const j of this.cellForwardNeighbors(i)) {
        if (!g[j] || this.roomLvl(g[j]) < 1) continue;
        out.push({ i, j, lvl: Math.min(this.roomLvl(g[i]), this.roomLvl(g[j])) });
      }
    }
    return out;
  },

  // 🟣 NÍVEL 3 — Complexos: 3+ salas específicas, todas construídas E formando um grupo conectado
  // entre si por adjacência ortogonal (uma peça só — linha, L ou bloco). Não basta estarem na grade:
  // é isso que transforma a Base num puzzle em vez de uma lista de caixas pra marcar.
  activeComplexes() { return this.ensureBaseCache().complexes; },

  _computeActiveComplexes() {
    const g = this.ensureBaseGrid();
    const out = [];
    for (const def of ROOM_COMPLEXES) {
      const cells = [];
      let lvl = Infinity, ok = true;
      for (const roomId of def.rooms) {
        const idx = g.indexOf(roomId);
        const rl = this.roomLvl(roomId);
        if (idx < 0 || rl < 1) { ok = false; break; }
        cells.push(idx);
        lvl = Math.min(lvl, rl);
      }
      if (!ok || !this.cellsConnected(cells)) continue;
      out.push({ def, cells, lvl });
    }
    return out;
  },

  // As células dadas formam um grupo conectado, andando só por vizinhos ortogonais DENTRO do grupo?
  cellsConnected(cells) {
    if (cells.length <= 1) return true;
    const inSet = new Set(cells);
    const seen = new Set([cells[0]]);
    const queue = [cells[0]];
    while (queue.length) {
      for (const n of this.cellAllNeighbors(queue.pop())) {
        if (inSet.has(n) && !seen.has(n)) { seen.add(n); queue.push(n); }
      }
    }
    return seen.size === cells.length;
  },

  synergyBonuses() {
    const b = { gold: 0, dps: 0, knowledge: 0, material: 0, equip: 0 };
    const mul = this.extSynergyMult() * this.baseMult();   // pesquisa "Urbanismo Arcano" × Castelo
    for (const p of this.adjacencyPairs()) b.gold += ADJACENCY_BONUS * p.lvl * mul;   // 🟢 vizinhança
    for (const s of this.activeSynergies()) b[s.def.type] += s.value * mul;           // 🔵 combinação
    for (const cx of this.activeComplexes()) {                                        // 🟣 complexo
      for (const k in cx.def.per) b[k] += cx.def.per[k] * cx.lvl * mul;
    }
    return b;
  },

  // Tudo em que a sala de UMA célula participa. É o que a UI desenha ao selecionar uma sala — a Base
  // fica limpa por padrão e só revela as ligações daquela peça quando o jogador pergunta por ela.
  roomConnections(cellIndex) {
    const g = this.ensureBaseGrid();
    const id = g[cellIndex];
    const out = { vizinhanca: [], combinacoes: [], complexos: [] };
    if (!id || this.roomLvl(id) < 1) return out;
    const mul = this.extSynergyMult() * this.baseMult();

    for (const s of this.activeSynergies()) {
      if (s.i !== cellIndex && s.j !== cellIndex) continue;
      out.combinacoes.push({ def: s.def, other: s.i === cellIndex ? s.j : s.i, value: s.value * mul });
    }
    // Vizinhança lista TODOS os vizinhos construídos, inclusive os que também formam uma combinação
    // ou um complexo: o bônus de adjacência é cumulativo com eles (synergyBonuses soma os três
    // níveis), então filtrar aqui faria o painel reportar menos ouro do que o jogador realmente ganha.
    // A sobreposição é resolvida no DESENHO (UI.drawBaseLinks mantém só a linha do nível mais forte
    // por par), não na contabilidade.
    for (const p of this.adjacencyPairs()) {
      if (p.i !== cellIndex && p.j !== cellIndex) continue;
      out.vizinhanca.push({ other: p.i === cellIndex ? p.j : p.i, value: ADJACENCY_BONUS * p.lvl * mul });
    }
    for (const cx of this.activeComplexes()) {
      if (cx.cells.includes(cellIndex)) out.complexos.push({ def: cx.def, cells: cx.cells, lvl: cx.lvl, mul });
    }
    return out;
  },

  // troca (ou move) o conteúdo de duas células da grade
  swapCells(i, j) {
    const g = this.ensureBaseGrid();
    if (i < 0 || j < 0 || i >= g.length || j >= g.length || i === j) return false;
    const t = g[i]; g[i] = g[j]; g[j] = t;
    UI.dirty.base = true;
    this._baseDirty = true;
    return true;
  },
});
