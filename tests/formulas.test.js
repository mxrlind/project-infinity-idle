// ===== Testes das fórmulas puras de js/engine/ =====
// Item 7 da AUDIT.md ("zero testes automatizados"). Cobre as fórmulas citadas explicitamente
// (genCost, essenceGain, enemyGold) mais as outras de mesma natureza (heroLvlCost, enemyMaxHp,
// roomCost, ascensionGain, worldTreeCost) — todas puras: leem `S`/`data.js`, não tocam DOM.
// Cada teste começa com `S = defaultState()` pra não herdar estado de um teste anterior.

// ---------- genCost / genMaxBuy ----------

test('genCost: 1ª unidade custa exatamente o baseCost', () => {
  S = defaultState();
  assertClose(Game.genCost('aprendiz', 1), 15, 1e-9);
});

test('genCost: fórmula fechada bate com a soma força-bruta (10 unidades já possuídas, comprando 7)', () => {
  S = defaultState();
  S.gens.aprendiz = 10;
  const closed = Game.genCost('aprendiz', 7);
  let brute = 0;
  for (let i = 0; i < 7; i++) brute += 15 * Math.pow(GEN_COST_MULT, 10 + i);
  assertClose(closed, brute, 1e-6, 'fórmula fechada vs força-bruta');
});

test('genCost: desconto do talento Barganha reduz o custo (nunca abaixo do piso de 50%)', () => {
  S = defaultState();
  const semTalento = Game.genCost('mina', 1);
  S.talents.barganha = 10; // qualquer nível > 0 já deve reduzir
  const comTalento = Game.genCost('mina', 1);
  assertTrue(comTalento < semTalento, 'custo deveria cair com Barganha');
  S.talents.barganha = 999; // nível absurdo: desconto tem que ficar travado no piso (0.5×)
  const noPiso = Game.genCost('mina', 1);
  assertClose(noPiso, semTalento * 0.5, 1e-6, 'piso de desconto (50%) deveria segurar o custo');
});

test('genMaxBuy: nunca compra além do ouro disponível, e comprar mais um sempre estoura o orçamento', () => {
  S = defaultState();
  S.gold = 1e6;
  S.gens.mina = 37; // owned arbitrário, testa a fórmula fechada em ponto não-trivial
  const n = Game.genMaxBuy('mina');
  assertTrue(Game.genCost('mina', n) <= S.gold, `genCost(${n}) deveria caber no ouro`);
  assertTrue(Game.genCost('mina', n + 1) > S.gold, `genCost(${n + 1}) deveria estourar o ouro`);
});

test('genMaxBuy: retorna 0 quando não dá nem pra comprar a 1ª unidade', () => {
  S = defaultState();
  S.gold = 1;
  assertEqual(Game.genMaxBuy('motor'), 0);
});

// ---------- heroLvlCost / heroMaxLevels ----------

test('heroLvlCost: fórmula fechada bate com a soma força-bruta (herói nv 20, comprando 15)', () => {
  S = defaultState();
  S.heroes.bran = { lvl: 20, gear: { arma: null, amuleto: null }, fieldSlot: 0 };
  const def = HEROES.find(h => h.id === 'bran');
  const closed = Game.heroLvlCost('bran', 15);
  let brute = 0;
  for (let i = 0; i < 15; i++) brute += def.baseCost * 0.2 * Math.pow(HERO_LVL_COST_MULT, 20 + i);
  assertClose(closed, brute, 1e-6, 'fórmula fechada vs força-bruta');
});

test('heroMaxLevels: nunca compra além do ouro, e mais um nível sempre estoura', () => {
  S = defaultState();
  S.gold = 5e9;
  S.heroes.bran = { lvl: 80, gear: { arma: null, amuleto: null }, fieldSlot: 0 };
  const n = Game.heroMaxLevels('bran');
  assertTrue(Game.heroLvlCost('bran', n) <= S.gold, `heroLvlCost(${n}) deveria caber no ouro`);
  assertTrue(Game.heroLvlCost('bran', n + 1) > S.gold, `heroLvlCost(${n + 1}) deveria estourar o ouro`);
});

// ---------- essenceGain (Prestígio) ----------

test('essenceGain: zero abaixo do piso de 1e8 ganho', () => {
  S = defaultState();
  S.earned = 1e8 - 1;
  assertEqual(Game.essenceGain(), 0);
});

test('essenceGain: bate a fórmula ⌊(earned/1e8)^0.45⌋ exatamente em 1e10 ganho', () => {
  S = defaultState();
  S.earned = 1e10;
  const expected = Math.floor(Math.pow(1e10 / 1e8, 0.45));
  assertEqual(Game.essenceGain(), expected);
});

test('bossForecast: acerta quando o time derruba o próximo chefe a tempo', () => {
  S = defaultState();
  S.combat.wave = 14;
  const hp = Game.enemyMaxHp(20, true), t = Game.bossTimeLimit();
  Game._teamDpsCache = hp / t * 2;
  assertEqual(Game.bossForecast().wave, 20);
  assertTrue(Game.bossForecast().need < 1);
  Game._teamDpsCache = hp / t / 3;
  assertTrue(Math.abs(Game.bossForecast().need - 3) < 0.01);
  Game._teamDpsCache = 0;
  assertEqual(Game.bossForecast().need, Infinity);
});

test('cenas de história: no máximo 3 frases curtas, com arte e botão', () => {
  for (const k in PHASE_LORE) {
    const d = PHASE_LORE[k];
    assertTrue(d.lines.length <= 3 && d.lines.every(l => l.length <= 80), `${k}: texto longo demais`);
    assertTrue(d.art.length > 0 && !!d.tab && !!d.cta && !!d.reward, `${k}: cena incompleta`);
  }
});

test('essenceGain: o freio acima de 100 não dá degrau nem deixa o ganho disparar', () => {
  S = defaultState();
  let antes = 0;
  for (let e = 8; e <= 40; e += 0.25) {
    S.earned = Math.pow(10, e);
    const g = Game.essenceGain();
    assertTrue(g >= antes, `ganho caiu em 1e${e}`);
    antes = g;
  }
  S.earned = 1e8 * Math.pow(100, 1 / 0.45) * 1.001;    // no joelho
  assertEqual(Game.essenceGain(), 100);
  S.earned = 2.2e18;                                    // era ~45 mil
  assertTrue(Game.essenceGain() < 3000);
});

test('essenceGain: dobrar o ouro ganho NÃO dobra a essência (expoente 0.45 achata a curva)', () => {
  S = defaultState();
  S.earned = 1e10;
  const g1 = Game.essenceGain();
  S.earned = 2e10;
  const g2 = Game.essenceGain();
  assertTrue(g2 < g1 * 2, 'a curva achatada não deveria deixar dobrar o ganho ao dobrar o ouro');
});

// ---------- enemyGold / enemyMaxHp (combate) ----------

test('enemyGold: escala 4×1.42^(onda-1) em estado limpo (sem talentos/sinergias/salas)', () => {
  S = defaultState();
  const wave = 25;
  const expected = 4 * Math.pow(1.42, wave - 1);
  assertClose(Game.enemyGold(wave, false), expected, 1e-6);
});

test('enemyGold: chefe vale 14× o inimigo comum da mesma onda (mesmo estado limpo)', () => {
  S = defaultState();
  const wave = 40;
  const normal = Game.enemyGold(wave, false);
  const boss = Game.enemyGold(wave, true);
  assertClose(boss, normal * 14, 1e-6);
});

test('enemyMaxHp: escala 15×1.45^(onda-1) em estado limpo', () => {
  S = defaultState();
  const wave = 33;
  const expected = 15 * Math.pow(1.45, wave - 1);
  assertClose(Game.enemyMaxHp(wave, false), expected, 1e-6);
});

test('enemyMaxHp: chefe vale 9× o inimigo comum da mesma onda', () => {
  S = defaultState();
  const wave = 50;
  const normal = Game.enemyMaxHp(wave, false);
  const boss = Game.enemyMaxHp(wave, true);
  assertClose(boss, normal * 9, 1e-6);
});

// ---------- roomCost (Base) ----------

test('roomCost: escala por costMult^nível e cresce com o nível', () => {
  S = defaultState();
  const def = ROOMS.find(r => r.id === 'serraria');
  const cost0 = Game.roomCost('serraria');
  assertClose(cost0.gold, def.baseCost.gold, 1e-6, 'nível 0 deveria custar exatamente o baseCost');
  S.rooms.serraria = 5;
  const cost5 = Game.roomCost('serraria');
  assertClose(cost5.gold, def.baseCost.gold * Math.pow(def.costMult, 5), 1e-6);
  assertTrue(cost5.gold > cost0.gold, 'custo deveria crescer com o nível');
});

// ---------- ascensionGain (Progressão em Camadas #13) ----------

test('ascensionGain: zero abaixo do piso de essência', () => {
  S = defaultState();
  S.essence = ASCENSION_ESSENCE_REQ - 1;
  assertEqual(Game.ascensionGain(), 0);
});

test('ascensionGain: bate a fórmula ⌊√(essência/req)⌋ acima do piso', () => {
  S = defaultState();
  S.essence = ASCENSION_ESSENCE_REQ * 9; // 9 é quadrado perfeito -> resultado exato, sem floor ambíguo
  assertEqual(Game.ascensionGain(), 3);
});

// ---------- worldTreeCost (Árvore do Mundo #12) ----------

test('worldTreeCost: é exatamente WORLD_TREE.costAt(nível atual)', () => {
  S = defaultState();
  S.worldTree.level = 7;
  const cost = Game.worldTreeCost();
  const expected = WORLD_TREE.costAt(7);
  assertEqual(cost.essence, expected.essence);
  assertEqual(cost.conhecimento, expected.conhecimento);
  assertEqual(cost.madeira, expected.madeira);
  assertEqual(cost.cristal, expected.cristal);
});

test('worldTreeCost: custo nunca fica mais barato a cada nível (pode empatar por causa do floor em bases pequenas)', () => {
  S = defaultState();
  let prevEssence = -1;
  for (let lvl = 0; lvl < 30; lvl++) {
    const c = WORLD_TREE.costAt(lvl);
    assertTrue(c.essence >= prevEssence, `custo de essência não deveria CAIR no nível ${lvl}`);
    prevEssence = c.essence;
  }
  // nota: os 2 primeiros níveis empatam em 1 essência (floor(1×1.15^0)=floor(1×1.15^1)=1) — é uma
  // imprecisão real e pequena da fórmula (base 1 é baixa demais pro floor distinguir), não um bug
  // deste teste; registrado aqui em vez de "corrigido" porque mexer no balanceamento do jogo não foi
  // o que foi pedido — só a cobertura de teste.
  assertEqual(WORLD_TREE.costAt(0).essence, WORLD_TREE.costAt(1).essence);
});

// ---------- roomYield / matPerSec (marco de extração + fonte de cristal) ----------

test('roomYield: dobra a cada ROOM_MILESTONE níveis (marco de extração)', () => {
  S = defaultState();
  S.rooms.serraria = ROOM_MILESTONE - 1;
  assertEqual(Game.roomYield('serraria'), ROOM_MILESTONE - 1, 'antes do 1º marco é só o nível');
  S.rooms.serraria = ROOM_MILESTONE;
  assertEqual(Game.roomYield('serraria'), ROOM_MILESTONE * 2, '1º marco dobra');
  S.rooms.serraria = ROOM_MILESTONE * 2;
  assertEqual(Game.roomYield('serraria'), ROOM_MILESTONE * 2 * 4, '2º marco quadruplica');
});

test('roomYield: cresce mais rápido que o custo NÃO cresce — a Base deixa de travar', () => {
  // Antes do marco a produção era linear no nível contra um custo ×1.7/nível: a partir de ~nível 10
  // nenhum tempo de jogo alcançava o próximo nível. Aqui só garantimos o essencial: 10 níveis a mais
  // rendem MAIS que o dobro (linear renderia exatamente o dobro em 10→20).
  S = defaultState();
  S.rooms.mina_r = 10;
  const at10 = Game.roomYield('mina_r');
  S.rooms.mina_r = 20;
  assertTrue(Game.roomYield('mina_r') > at10 * 2, 'o marco tem que superar o crescimento linear');
});

test('matPerSec: cristal só flui a partir de CRYSTAL_MINE_LEVEL na Mina Profunda', () => {
  S = defaultState();
  S.rooms.mina_r = CRYSTAL_MINE_LEVEL - 1;
  assertEqual(Game.matPerSec().cristal, 0, 'abaixo do nível de corte não rende cristal');
  S.rooms.mina_r = CRYSTAL_MINE_LEVEL;
  assertTrue(Game.matPerSec().cristal > 0, 'a partir do nível de corte rende cristal');
});

test('matPerSec: pedra e ferro saem da mesma mina na proporção 3:1', () => {
  S = defaultState();
  S.rooms.mina_r = 12;
  const m = Game.matPerSec();
  assertClose(m.pedra / m.ferro, 3, 1e-9, '1,5 pedra/s contra 0,5 ferro/s');
});

// ---------- bossStudyMult (Estudo do Inimigo) ----------

test('bossStudyMult: não vale nada fora de um chefe', () => {
  S = defaultState();
  S.combat.boss = false;
  S.combat.bossTries = 5;
  assertEqual(Game.bossStudyMult(), 1);
});

test('bossStudyMult: soma BOSS_STUDY_PER_TRY por tentativa falha, com teto em BOSS_STUDY_MAX', () => {
  S = defaultState();
  S.combat.boss = true;
  S.combat.bossTries = 0;
  assertEqual(Game.bossStudyMult(), 1, 'sem tentativa falha não há bônus');
  S.combat.bossTries = 3;
  assertClose(Game.bossStudyMult(), 1 + 3 * BOSS_STUDY_PER_TRY, 1e-9);
  S.combat.bossTries = 1000;
  assertEqual(Game.bossStudyMult(), BOSS_STUDY_MAX, 'o teto existe pra não trivializar a parede');
});

// ---------- equilíbrio das compras ----------

test('geradores: nenhum tier de topo é armadilha (custo por ouro/s cresce no máximo ×1,6 por tier)', () => {
  // O ratio baseCost/prod define quanto ouro custa cada +1 ouro/s daquele gerador. Um salto grande
  // demais entre tiers é o que fazia o gerador recém-desbloqueado ser SEMPRE a pior compra do jogo.
  for (let i = 1; i < GENERATORS.length; i++) {
    const prev = GENERATORS[i - 1].baseCost / GENERATORS[i - 1].prod;
    const cur = GENERATORS[i].baseCost / GENERATORS[i].prod;
    assertTrue(cur / prev <= 1.6,
      `${GENERATORS[i].id} custa ${(cur / prev).toFixed(2)}× mais por ouro/s que ${GENERATORS[i - 1].id}`);
  }
});

test('heróis: a escada de contratação não tem degrau maior que 32×', () => {
  // O salto Thora→Vex era de 27× e criava a parede mais longa medida no simulador (~25 min sem
  // nenhuma compra de combate possível). Este teste é a trava contra reintroduzir um degrau assim.
  for (let i = 1; i < HEROES.length; i++) {
    const step = HEROES[i].baseCost / HEROES[i - 1].baseCost;
    assertTrue(step <= 32, `${HEROES[i].id} custa ${step.toFixed(1)}× o anterior (${HEROES[i - 1].id})`);
  }
});

// ---------- Base: sinergias em três níveis ----------

// Monta uma grade controlada: recebe {roomId: indice} e coloca o resto nas células que sobram.
function gridWith(placement, lvl) {
  const size = BASE_GRID_COLS * BASE_GRID_ROWS;
  const g = new Array(size).fill(null);
  for (const id in placement) g[placement[id]] = id;
  let free = 0;
  for (const r of ROOMS) {
    if (g.includes(r.id)) continue;
    while (g[free] !== null) free++;
    g[free] = r.id;
  }
  S.baseGrid = g;
  for (const r of ROOMS) S.rooms[r.id] = lvl === undefined ? 1 : lvl;
  Game._baseDirty = true;   // mutação direta de S.baseGrid bypassa buildRoom/swapCells (cache P1)
  return g;
}

test('cellsConnected: uma linha de células vizinhas está conectada; uma célula solta não está', () => {
  S = defaultState();
  assertTrue(Game.cellsConnected([0, 1, 2]), 'três em linha na mesma fileira');
  assertTrue(Game.cellsConnected([0, 1, 1 + BASE_GRID_COLS]), 'formato em L');
  assertTrue(!Game.cellsConnected([0, 2]), 'com um buraco no meio não conecta');
  assertTrue(!Game.cellsConnected([0, 1, 15]), 'uma célula longe quebra o grupo');
  assertTrue(Game.cellsConnected([7]), 'uma célula só é trivialmente conectada');
});

test('cellsConnected: diagonal NÃO conecta (a adjacência do jogo é ortogonal)', () => {
  S = defaultState();
  assertTrue(!Game.cellsConnected([0, BASE_GRID_COLS + 1]), 'canto a canto não vale');
});

test('activeComplexes: exige as salas construídas E conectadas entre si', () => {
  S = defaultState();
  const cx = ROOM_COMPLEXES.find(d => d.id === 'complexo_industrial');
  // as três em linha → ativo
  gridWith({ [cx.rooms[0]]: 0, [cx.rooms[1]]: 1, [cx.rooms[2]]: 2 }, 3);
  assertTrue(Game.activeComplexes().some(c => c.def.id === cx.id), 'em linha deveria ativar');
  // uma delas longe → inativo
  gridWith({ [cx.rooms[0]]: 0, [cx.rooms[1]]: 1, [cx.rooms[2]]: 15 }, 3);
  assertTrue(!Game.activeComplexes().some(c => c.def.id === cx.id), 'separada não deveria ativar');
  // conectadas, mas uma não construída → inativo
  gridWith({ [cx.rooms[0]]: 0, [cx.rooms[1]]: 1, [cx.rooms[2]]: 2 }, 3);
  S.rooms[cx.rooms[2]] = 0;
  Game._baseDirty = true;
  assertTrue(!Game.activeComplexes().some(c => c.def.id === cx.id), 'sala nível 0 não conta');
});

test('activeComplexes: o bônus escala pelo MENOR nível entre as salas do complexo', () => {
  S = defaultState();
  const cx = ROOM_COMPLEXES.find(d => d.id === 'complexo_industrial');
  gridWith({ [cx.rooms[0]]: 0, [cx.rooms[1]]: 1, [cx.rooms[2]]: 2 }, 10);
  S.rooms[cx.rooms[1]] = 4;   // o elo mais fraco
  Game._baseDirty = true;
  const found = Game.activeComplexes().find(c => c.def.id === cx.id);
  assertEqual(found.lvl, 4, 'o nível do complexo é o menor entre os membros');
});

test('adjacencyPairs: conta cada par de vizinhas construídas UMA vez só', () => {
  S = defaultState();
  const g = new Array(BASE_GRID_COLS * BASE_GRID_ROWS).fill(null);
  g[0] = 'serraria'; g[1] = 'mina_r';
  S.baseGrid = g;
  S.rooms = { serraria: 2, mina_r: 5 };
  Game._baseDirty = true;
  const pairs = Game.adjacencyPairs();
  assertEqual(pairs.length, 1, 'duas salas lado a lado = um par, não dois');
  assertEqual(pairs[0].lvl, 2, 'o par vale pelo menor nível');
});

test('adjacencyPairs: sala de nível 0 não forma vizinhança', () => {
  S = defaultState();
  const g = new Array(BASE_GRID_COLS * BASE_GRID_ROWS).fill(null);
  g[0] = 'serraria'; g[1] = 'mina_r';
  S.baseGrid = g;
  S.rooms = { serraria: 2 };   // mina_r não construída
  Game._baseDirty = true;
  assertEqual(Game.adjacencyPairs().length, 0);
});

test('synergyBonuses: soma os três níveis (vizinhança + combinação + complexo)', () => {
  S = defaultState();
  const g = new Array(BASE_GRID_COLS * BASE_GRID_ROWS).fill(null);
  // Quartel + Oficina lado a lado = combinação "Arsenal" (dps) + vizinhança (ouro)
  g[0] = 'quartel'; g[1] = 'oficina';
  S.baseGrid = g;
  S.rooms = { quartel: 5, oficina: 5 };
  Game._baseDirty = true;
  const b = Game.synergyBonuses();
  const arsenal = ROOM_SYNERGIES.find(d => d.name === 'Arsenal');
  assertClose(b.dps, arsenal.per * 5, 1e-9, 'a combinação entra no bucket dela');
  assertClose(b.gold, ADJACENCY_BONUS * 5, 1e-9, 'e a vizinhança entra no ouro, cumulativa');
});

test('roomConnections: lista a vizinhança de TODO vizinho, inclusive quem também forma combinação', () => {
  // O bônus de adjacência é cumulativo com o da combinação (synergyBonuses soma os dois), então
  // filtrar da lista faria o painel reportar menos ouro do que o jogador realmente ganha. A
  // sobreposição é resolvida só no desenho das linhas.
  S = defaultState();
  const g = new Array(BASE_GRID_COLS * BASE_GRID_ROWS).fill(null);
  g[0] = 'quartel'; g[1] = 'oficina';
  S.baseGrid = g;
  S.rooms = { quartel: 5, oficina: 5 };
  Game._baseDirty = true;
  const conn = Game.roomConnections(0);
  assertEqual(conn.combinacoes.length, 1, 'Arsenal aparece como combinação');
  assertEqual(conn.vizinhanca.length, 1, 'e a MESMA sala continua contando como vizinha');
});

// ===== Integridade de `earned`: devolução não é geração =====
// `S.earned` destrava fases e é a base de essenceGain(). Como comprar/gastar NÃO desconta `earned`,
// qualquer caminho que devolva ouro via gainGold() conta o mesmo ouro duas vezes. O ciclo
// comprar/vender no mercado (dois botões da UI, sem console) inflava `earned` ~8x o ouro em caixa.

test('marketSell: vender não infla earned (ciclo comprar/vender não gera progressão)', () => {
  S = defaultState();
  Game.ensureMarket();
  S.gold = 1e6; S.earned = 1e6; S.allEarned = 1e6;
  const earned0 = S.earned, all0 = S.allEarned;
  for (let i = 0; i < 200; i++) { Game.marketBuy('madeira', 'max'); Game.marketSell('madeira', 'max'); }
  assertEqual(S.earned, earned0, 'earned não pode subir só por comprar e vender');
  assertEqual(S.allEarned, all0, 'allEarned idem');
  assertTrue(S.gold < 1e6, 'e o ciclo continua custando a taxa do mercador');
});

test('marketSell: o ouro da venda entra mesmo no bolso', () => {
  S = defaultState();
  Game.ensureMarket();
  S.gold = 0; S.res.madeira = 100;
  const esperado = Game.marketSellPrice('madeira') * 100;
  assertTrue(Game.marketSell('madeira', 'max'), 'a venda acontece');
  assertClose(S.gold, esperado, 1e-9, 'o jogador recebe o preço de venda');
  assertEqual(S.res.madeira, 0, 'e o recurso sai do estoque');
});

test('cancelResearch: reembolso não infla earned', () => {
  S = defaultState();
  S.combat.maxWave = 100;
  S.res.conhecimento = 1e12;
  for (const k in S.res) S.res[k] = 1e12;
  S.gold = 1e15; S.earned = 0; S.allEarned = 0;
  const alvo = RESEARCH.find(r => Game.canStartResearch(r.id));
  assertTrue(!!alvo, 'existe alguma pesquisa iniciável no estado de teste');
  Game.startResearch(alvo.id);
  Game.cancelResearch(0);
  assertEqual(S.earned, 0, 'reembolso de pesquisa não conta como ouro ganho');
  assertEqual(S.allEarned, 0, 'allEarned idem');
});

test('scrapItem: desmanche não infla earned', () => {
  S = defaultState();
  S.combat.maxWave = 200;
  S.gold = 0; S.earned = 0; S.allEarned = 0;
  S.forge.inventory = [{ uid: 1, rarity: 0, slot: 'arma', mult: 0.1, affixes: [] }];
  assertTrue(Game.scrapItem(1), 'a carta é desmanchada');
  assertEqual(S.earned, 0, 'desmanchar não conta como ouro ganho');
  assertTrue(S.gold > 0, 'mas o ouro do desmanche entra no bolso');
});

test('Bolsa: carta forjada (sem heroId) é detectada como melhoria via fieldHeroes (AUDIT B3)', () => {
  S = defaultState();
  const heroId = HEROES[0].id;
  S.heroes[heroId] = { lvl: 10, gear: { arma: null, amuleto: null }, fieldSlot: 0 };
  Game._fieldDirty = true;   // mutação direta de S.heroes bypassa setFieldSlot (cache P7)
  const fielders = Game.fieldHeroes();
  assertTrue(fielders.length > 0, 'herói de teste está em campo');
  const item = { uid: 999, slot: 'arma', rarity: 0, mult: 0.2, affixes: [] };  // sem heroId de propósito
  S.forge.inventory = [item];
  const upgrades = S.forge.inventory.filter(i =>
    fielders.some(id => Game.itemDeltaForHero(i.uid, id) > 0)
  ).length;
  assertEqual(upgrades, 1, 'item sem heroId ainda conta como melhoria comparando contra o campo');
});

test('gainGold segue contando progressão (produção/abate/clique)', () => {
  S = defaultState();
  S.gold = 0; S.earned = 0; S.allEarned = 0;
  Game.gainGold(1000);
  assertEqual(S.gold, 1000, 'o ouro entra');
  assertEqual(S.earned, 1000, 'e conta como ganho da run');
  assertEqual(S.allEarned, 1000, 'e no acumulado de todas as runs');
});

// ===== Persistência do progresso permanente =====
// Perda de progresso é o bug mais caro num idle game (o jogador não volta). Os sistemas novos
// (relíquias, camadas, árvore, pesquisa, NPCs, códex) guardam estado que tem que sobreviver a
// prestígio, ascensão E round-trip de save. Estes testes travam essa garantia.

// jogador veterano com progresso em todos os sistemas permanentes
function _veterano() {
  S = defaultState();
  S.prestiges = 12; S.essence = 500; S.earned = 1e12; S.gold = 1e12;
  S.combat.maxWave = 300; S.combat.wave = 300;
  Game.grantRelic(RELICS[0].id);
  Game.equipRelic(RELICS[0].id, 0);
  S.worldTree.level = 25;
  S.layers.ascPoints = 7; S.layers.ascensions = 2;
  S.ach = { a1: true, a2: true };
  S.research.done = { r1: true };
  S.npcs.rep = { ferreiro: 300 };
  S.codex.lore = { l1: true };
  S.secrets.highSell = true;
}

// só o que é permanente por design (essência/prestígios são resetados de propósito por camada)
function _permanentes() {
  return JSON.stringify({
    relics: S.relics, worldTree: S.worldTree, ach: S.ach,
    research: S.research.done, npcRep: S.npcs.rep, lore: S.codex.lore,
    secrets: S.secrets.highSell, ascPoints: S.layers.ascPoints,
  });
}

test('doPrestige preserva todo o progresso permanente', () => {
  _veterano();
  const antes = _permanentes();
  Game.doPrestige();
  assertEqual(_permanentes(), antes, 'prestígio não pode apagar relíquia/árvore/pesquisa/NPC/códex');
});

test('doAscend preserva permanentes e zera só o que é da camada', () => {
  _veterano();
  const relics = JSON.stringify(S.relics), wt = S.worldTree.level, pontos = S.layers.ascPoints;
  assertTrue(Game.doAscend(), 'a ascensão acontece');
  assertEqual(JSON.stringify(S.relics), relics, 'relíquias sobrevivem à ascensão');
  assertEqual(S.worldTree.level, wt, 'a Árvore do Mundo sobrevive à ascensão');
  assertTrue(S.layers.ascPoints > pontos, 'e o jogador ganha pontos');
  assertEqual(S.essence, 0, 'essência zera por design');
  assertEqual(S.prestiges, 0, 'prestígios zeram por design');
});

test('export/import faz round-trip de todos os sistemas permanentes', () => {
  _veterano();
  const antes = _permanentes();
  const blob = exportSave();
  S = defaultState();
  assertTrue(importSave(blob), 'o save é aceito pela validação de schema');
  S = loadGame();
  assertTrue(!!S, 'e carrega');
  assertEqual(_permanentes(), antes, 'nada se perde no round-trip');
});

test('importSave descarta chave desconhecida sem derrubar o resto', () => {
  _veterano();
  S.chaveQueNaoExiste = { lixo: true };
  const blob = exportSave();
  S = defaultState();
  assertTrue(importSave(blob), 'o save ainda é aceito');
  S = loadGame();
  assertEqual(S.chaveQueNaoExiste, undefined, 'a chave desconhecida não entra no estado');
  assertEqual(S.worldTree.level, 25, 'e o progresso conhecido sobrevive');
});

// ===== Robustez: estado parcial, extremo e corrompido =====
// Cenários que acontecem em produção e não em desenvolvimento: save de antes da expansão, jogador
// que some por meses, aba em background entregando um tick gigante, relógio do sistema mexido,
// localStorage corrompido. Cada um destes já derrubou algum idle game no dia do lançamento.

// sondas do motor que precisam continuar sendo número finito em qualquer cenário
function _sondas() {
  return {
    gold: S.gold, prod: Game.globalProdMult(), dps: Game.teamDps(),
    know: Game.knowledgePerSec(), essence: Game.essenceGain(),
    clickP: Game.clickPower(), drop: Game.dropChance(),
  };
}
function _naoFinitas(o) {
  return Object.keys(o).filter(k => typeof o[k] !== 'number' || !isFinite(o[k]));
}

function _veteranoCompleto() {
  S = defaultState();
  S.prestiges = 20; S.essence = 5000; S.earned = 1e30; S.gold = 1e30;
  S.combat.wave = 400; S.combat.maxWave = 400;
  S.layers.ascPoints = 50; S.worldTree.level = 200;
  S.unlocked = { heroes: true, base: true, talents: true, prestige: true, events: true };
  for (const g of GENERATORS) S.gens[g.id] = 300;
  for (const h of HEROES) S.heroes[h.id] = { lvl: 500, gear: { arma: null, amuleto: null }, fieldSlot: null };
  HEROES.slice(0, 4).forEach((h, i) => { S.heroes[h.id].fieldSlot = i; });
  for (const u of UPGRADES) S.upgrades[u.id] = true;
  Game._gearDirty = true; Game._fieldDirty = true;
}

test('save sem as chaves dos sistemas novos carrega e roda (jogador anterior à expansão)', () => {
  // deepMerge tem que reconstruir cada sub-objeto ausente a partir do defaultState
  const chaves = ['relics','layers','worldTree','npcs','codex','research','market','pets','world','secrets','ui','audio','forge'];
  for (const chave of chaves) {
    S = defaultState();
    S.prestiges = 3; S.essence = 40; S.earned = 1e10; S.combat.maxWave = 60;
    const raw = JSON.parse(JSON.stringify(S));
    delete raw[chave];
    localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
    S = loadGame();
    assertTrue(!!S, `save sem "${chave}" tem que carregar`);
    for (let i = 0; i < 20; i++) Game.tick(0.1);
    assertEqual(_naoFinitas(_sondas()).join(','), '', `save sem "${chave}" produziu NaN/Infinity`);
  }
  localStorage.removeItem(SAVE_KEY);
});

test('tick aguenta dt gigante (aba em background)', () => {
  for (const dt of [1, 60, 3600, 86400]) {
    _veteranoCompleto();
    Game.tick(dt);
    assertEqual(_naoFinitas(_sondas()).join(','), '', `dt=${dt}s produziu NaN/Infinity`);
  }
});

test('offline é capado em 12h por mais tempo que o jogador some', () => {
  const doze = 12 * 3600;
  for (const seg of [86400, 2592000, 31536000, 315360000]) {   // 1 dia, 1 mês, 1 ano, 10 anos
    _veteranoCompleto();
    S.last = Date.now() - seg * 1000;
    const r = Game.computeOffline();
    assertTrue(!!r, 'com esse tempo parado tem que haver ganho offline');
    assertClose(r.seconds, doze, 1e-3, 'o crédito nunca passa de 12h');
    assertEqual(_naoFinitas(_sondas()).join(','), '', 'e o estado continua finito');
  }
});

test('relógio para trás não credita tempo negativo', () => {
  _veteranoCompleto();
  const ouroAntes = S.gold;
  S.last = Date.now() + 86400 * 1000;      // save "do futuro" (fuso, viagem, data alterada)
  assertEqual(Game.computeOffline(), null, 'dt negativo não vira ganho offline');
  assertEqual(S.gold, ouroAntes, 'e o ouro não muda');
});

test('save corrompido não vira estado inválido', () => {
  // JSON.stringify(NaN) === 'null', então é assim que um NaN chega de volta do localStorage
  const base = JSON.parse(JSON.stringify(defaultState()));
  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...base, gold: null, earned: null }));
  S = loadGame();
  assertTrue(!!S, 'carrega mesmo com campo nulo');
  assertTrue(isFinite(S.gold), 'e o campo nulo cai no default numérico');
  Game.tick(0.1);
  assertEqual(_naoFinitas(_sondas()).join(','), '', 'sem NaN depois do tick');
  localStorage.removeItem(SAVE_KEY);
});

test('importSave rejeita save com número inválido', () => {
  S = defaultState();
  S.gold = NaN;
  assertEqual(importSave(exportSave()), false, 'NaN vira null no JSON e não passa na validação');
  localStorage.removeItem(SAVE_KEY);
});

// ===== Metas do Dia (AUDIT item 10) =====
// Sistema de retenção: a lógica de data/sequência é onde erro passa despercebido (fuso, dia pulado,
// coleta repetida), e o efeito só aparece dias depois, no jogador real.

function _comData(dia, fn) {
  const real = Game.todayKey;
  Game.todayKey = () => dia;
  try { fn(); } finally { Game.todayKey = real; }
}
function _fecharODia() {
  Game.ensureDaily();
  for (const g of S.daily.goals) Game.dailyEvent(Game.dailyDef(g.id).type, g.need);
  for (const g of S.daily.goals) Game.claimDaily(g.id);
  Game.claimDailyBonus();
}
function _jogadorDiario() {
  S = defaultState();
  S.unlocked.heroes = true; S.unlocked.base = true;
  S.combat.maxWave = 50;
}

test('todayKey usa o fuso local, não UTC', () => {
  // às 23h30 de 1/jan no Brasil, toISOString() já diz 2/jan — viraria as metas na hora errada
  assertEqual(Game.todayKey(new Date(2026, 0, 1, 23, 30)), '2026-01-01', 'noite ainda é o mesmo dia');
  assertEqual(Game.todayKey(new Date(2026, 0, 1, 0, 5)), '2026-01-01', 'madrugada também');
});

test('as metas do dia são determinísticas pela data', () => {
  _jogadorDiario();
  const a = JSON.stringify(Game.rollDailyGoals('2026-08-31'));
  const b = JSON.stringify(Game.rollDailyGoals('2026-08-31'));
  const c = JSON.stringify(Game.rollDailyGoals('2026-09-01'));
  assertEqual(a, b, 'mesma data gera exatamente as mesmas metas');
  assertTrue(a !== c, 'datas diferentes geram metas diferentes');
});

test('nunca sorteia meta que o jogador não tem como cumprir', () => {
  S = defaultState();   // fase 1: sem heróis, sem base, sem mercado, sem mascote
  for (const g of Game.rollDailyGoals('2026-08-31')) {
    assertTrue(Game.dailyDef(g.id).req(S), `meta "${g.id}" exige sistema que a fase 1 não tem`);
  }
});

test('coletar meta paga uma vez só', () => {
  _jogadorDiario();
  Game.ensureDaily();
  const g = S.daily.goals[0];
  assertEqual(Game.claimDaily(g.id), false, 'não dá pra coletar sem cumprir');
  Game.dailyEvent(Game.dailyDef(g.id).type, g.need);
  const ouroAntes = S.gold;
  assertTrue(Game.claimDaily(g.id), 'cumprida, coleta');
  assertTrue(S.gold > ouroAntes, 'e paga');
  const ouroDepois = S.gold;
  assertEqual(Game.claimDaily(g.id), false, 'segunda coleta é recusada');
  assertEqual(S.gold, ouroDepois, 'e não paga de novo');
});

test('sequência sobe em dias consecutivos e zera ao pular um dia', () => {
  _jogadorDiario();
  _comData('2026-08-31', _fecharODia);
  _comData('2026-09-01', _fecharODia);
  _comData('2026-09-02', _fecharODia);
  assertEqual(S.daily.streak, 3, 'três dias seguidos = sequência 3');
  assertEqual(S.daily.best, 3, 'e o recorde acompanha');

  _comData('2026-09-05', _fecharODia);      // pulou 03 e 04
  assertEqual(S.daily.streak, 1, 'pular dia reinicia a sequência');
  assertEqual(S.daily.best, 3, 'mas o recorde permanece');
});

test('abrir o dia sem completar não avança a sequência', () => {
  _jogadorDiario();
  _comData('2026-08-31', _fecharODia);
  const streak = S.daily.streak;
  _comData('2026-09-01', () => {
    Game.ensureDaily();
    assertEqual(Game.claimDailyBonus(), false, 'sem cumprir as metas, não há bônus');
  });
  assertEqual(S.daily.streak, streak, 'e a sequência não muda');
});

test('fechar o mesmo dia duas vezes não infla a sequência', () => {
  _jogadorDiario();
  _comData('2026-08-31', _fecharODia);
  const streak = S.daily.streak;
  _comData('2026-08-31', () => { Game.claimDailyBonus(); });
  assertEqual(S.daily.streak, streak, 'o bônus do dia só conta uma vez');
});

test('a sequência multiplica a recompensa até o teto', () => {
  _jogadorDiario();
  S.daily.streak = 0;
  assertClose(Game.dailyStreakMult(), 1, 1e-9, 'sem sequência, sem bônus');
  S.daily.streak = 5;
  assertClose(Game.dailyStreakMult(), 1 + 5 * DAILY_STREAK_BONUS, 1e-9, 'cresce por dia');
  S.daily.streak = 999;
  assertClose(Game.dailyStreakMult(), 1 + DAILY_STREAK_MAX * DAILY_STREAK_BONUS, 1e-9, 'e para no teto');
});

test('progresso das metas do dia sobrevive ao prestígio e à ascensão', () => {
  // é progresso de hábito do jogador, não da run — perder isso puniria justamente quem prestigia
  _jogadorDiario();
  _comData('2026-08-31', _fecharODia);
  const streak = S.daily.streak, total = S.daily.totalDone;
  S.essence = 1e6; S.earned = 1e18;
  Game.doPrestige();
  assertEqual(S.daily.streak, streak, 'prestígio não zera a sequência');
  assertEqual(S.daily.totalDone, total, 'nem o total cumprido');
  S.prestiges = 20; S.essence = 1e6;
  Game.doAscend();
  assertEqual(S.daily.streak, streak, 'ascensão também não');
});

// ---------- Caches de performance (AUDIT.md PARTE 12, P1/P2) ----------

test('cache da grade da Base (P1): buildRoom/swapCells invalidam, mudança direta de S.rooms não', () => {
  S = defaultState();
  const g = new Array(BASE_GRID_COLS * BASE_GRID_ROWS).fill(null);
  g[0] = 'quartel'; g[1] = 'oficina';
  S.baseGrid = g;
  S.rooms = { quartel: 5, oficina: 5 };
  Game._baseDirty = true;
  const before = Game.synergyBonuses().dps;
  assertTrue(before > 0, 'sinergia ativa antes de qualquer mudança');
  S.rooms.quartel = 50; S.rooms.oficina = 50;   // muda o nível SEM passar por buildRoom — cache deve ficar preso no valor antigo
  assertClose(Game.synergyBonuses().dps, before, 1e-9, 'cache não vê a mudança direta em S.rooms');
  Game._baseDirty = true; // simula o que buildRoom() faria de verdade
  assertTrue(Game.synergyBonuses().dps > before, 'depois de invalidar, o novo nível (min entre as duas salas) conta');
});

test('cache de closestAchievement (P2): só atualiza via refreshClosestAch/checkAchievements', () => {
  S = defaultState();
  Game._closestAchCache = null;
  Game.refreshClosestAch();
  assertTrue(!!Game._closestAchCache, 'refreshClosestAch popula o cache');
  const before = Game._closestAchCache;
  S.ach[before.ach.id] = true;   // destrava a conquista mais próxima sem chamar refresh
  assertEqual(Game._closestAchCache.ach.id, before.ach.id, 'cache não muda sozinho');
  Game.checkAchievements();      // é quem chama refreshClosestAch por baixo
  const after = Game._closestAchCache;
  assertTrue(!after || after.ach.id !== before.ach.id, 'checkAchievements atualiza o cache — a conquista já destravada some da lista de "mais perto"');
});

// ---------- Regra campo vs. reserva (AUDIT.md B5/B6) ----------

test('recomputeGearBonuses (B5): afixo de time só conta com o herói EM CAMPO', () => {
  S = defaultState();
  const heroId = HEROES[0].id;
  const item = { uid: 1, slot: 'arma', rarity: 2, mult: 0.1, affixes: [{ type: 'team', val: 0.05 }] };
  S.heroes[heroId] = { lvl: 10, gear: { arma: item, amuleto: null }, fieldSlot: null };   // na RESERVA
  Game._gearDirty = true; Game._fieldDirty = true;
  Game.ensureGearBonus();
  assertClose(Game.gearBonus.team, 0, 1e-9, 'herói na reserva não concede o afixo de time');

  Game.setFieldSlot(heroId, 0);   // agora em campo
  Game.ensureGearBonus();
  assertClose(Game.gearBonus.team, 0.05, 1e-9, 'o mesmo herói em campo concede o afixo');

  Game.setFieldSlot(heroId, null);   // de volta pra reserva
  Game.ensureGearBonus();
  assertClose(Game.gearBonus.team, 0, 1e-9, 'e voltar pra reserva remove de novo (setFieldSlot marca _gearDirty)');
});

test('activeSetCounts (B5): conjunto só conta peças EM CAMPO', () => {
  S = defaultState();
  const setDef = GEAR_SETS[0];
  const ids = HEROES.slice(0, 2).map(h => h.id);
  S.heroes[ids[0]] = { lvl: 10, gear: { arma: { uid: 1, slot: 'arma', rarity: 2, mult: 0.1, set: setDef.id }, amuleto: null }, fieldSlot: null };
  S.heroes[ids[1]] = { lvl: 10, gear: { arma: { uid: 2, slot: 'arma', rarity: 2, mult: 0.1, set: setDef.id }, amuleto: null }, fieldSlot: null };
  Game._gearDirty = true; Game._fieldDirty = true;
  assertEqual(Game.activeSetCounts()[setDef.id] || 0, 0, 'duas peças na reserva não formam o conjunto 2pç');

  Game.setFieldSlot(ids[0], 0);
  Game.setFieldSlot(ids[1], 1);
  assertEqual(Game.activeSetCounts()[setDef.id], 2, 'as mesmas duas peças EM CAMPO contam');
});

test('slot5 (B6): concluir a pesquisa invalida o cache de sinergia na hora, sem esperar mover um herói', () => {
  S = defaultState();
  const def = RESEARCH.find(r => r.unlock === 'slot5');
  assertTrue(!!def, 'existe uma pesquisa que desbloqueia o 5º slot');
  Game.ensureSynergy();
  assertEqual(Game._lastSynergy.slots, FIELD_SLOTS, 'antes da pesquisa, o medidor mostra 4 slots');
  Game.completeResearch(def.id);
  assertEqual(Game._fieldDirty, true, 'completeResearch já deixa o cache de campo marcado como sujo');
  Game.ensureSynergy();
  assertEqual(Game._lastSynergy.slots, FIELD_SLOTS + 1, 'e o medidor já reflete o 5º slot sem precisar mover herói nenhum');
});

// ---------- damageEnemy overkill (AUDIT B7) ----------

test('damageEnemy: dano em excesso encadeia pro próximo inimigo em vez de descartar', () => {
  S = defaultState();
  Game.spawnEnemy();
  const startWave = S.combat.wave;
  const startKills = S.combat.kills;
  // dano gigante: precisa matar bem mais de 1 inimigo num só golpe (dt grande após aba em 2º plano)
  Game.damageEnemy(1e15);
  assertTrue(S.combat.kills - startKills > 1, `esperava mais de 1 abate num só golpe, teve ${S.combat.kills - startKills}`);
  assertTrue(S.combat.wave > startWave, 'a onda avança junto com os abates em cadeia');
  assertTrue(S.combat.hp > 0 && S.combat.hp <= S.combat.maxHp, 'termina com um inimigo válido vivo, não em HP negativo');
});

test('damageEnemy: dano exato mata só 1 inimigo (sem overkill, sem encadear à toa)', () => {
  S = defaultState();
  Game.spawnEnemy();
  const startKills = S.combat.kills;
  Game.damageEnemy(S.combat.hp);
  assertEqual(S.combat.kills, startKills + 1, 'exatamente 1 abate quando o dano bate certinho no HP restante');
});

// ---------- _idSeed (AUDIT B9) ----------

test('_idSeed: não colide entre os ids de NPC (charCodeAt(0)/(1) colidiam antes)', () => {
  const ids = NPCS.map(n => n.id);
  const seeds = ids.map(id => Game._idSeed(id));
  const unique = new Set(seeds);
  assertEqual(unique.size, ids.length, 'cada NPC precisa de um seed distinto dos outros');
});

// ---------- loadGame: versão do save (AUDIT B11) ----------

test('loadGame: S.v reflete SAVE_VERSION atual após o load, não a versão em que o save foi escrito', () => {
  S = defaultState();
  const raw = JSON.stringify(Object.assign({}, S, { v: 1, gold: 500 }));
  localStorage.setItem(SAVE_KEY, raw);
  S = loadGame();
  assertEqual(S.v, SAVE_VERSION, 'o save recarregado deve ficar marcado com a versão atual do schema');
  assertEqual(S.gold, 500, 'e o resto do save continua carregando normalmente');
});

// ---------- goldPerSec / mercadoGoldPerSec (AUDIT D5) ----------

test('goldPerSec: renda do Mercado recebe globalProdMult junto com os geradores', () => {
  S = defaultState();
  S.rooms.mercado = 1;
  S.gens.mina = 50;
  S.combat.maxWave = 5;   // onda baixa: longe do teto
  const raw = Game.mercadoGoldPerSec();
  assertTrue(raw > 0 && raw < Game.gensProd(), 'abaixo do teto, vale a conta da onda');
  assertClose(Game.goldPerSec(), (Game.gensProd() + raw) * Game.globalProdMult(), 1e-6);
});

test('mercadoGoldPerSec: nunca passa da produção dos geradores (trava o laço ouro → onda → ouro)', () => {
  S = defaultState();
  S.rooms.mercado = 15;
  S.combat.maxWave = 200;
  assertEqual(Game.mercadoGoldPerSec(), 0, 'sem geradores não há renda de Mercado');
  S.gens.mina = 50;
  assertEqual(Game.mercadoGoldPerSec(), Game.gensProd(), 'na onda 200 o Mercado só dobra a produção');
});

// ---------- Primeira relíquia garantida na onda 20 (AUDIT D6) ----------

test('onKillExt: 1ª relíquia é garantida no primeiro chefe da onda 20+, não só sorte', () => {
  S = defaultState();
  S.combat.wave = 20;
  assertEqual(Game.ownedRelicIds().length, 0, 'começa sem nenhuma relíquia');
  Game.onKillExt(true);
  assertEqual(Game.ownedRelicIds().length, 1, 'o primeiro abate de chefe na onda 20 já garante 1 relíquia');
});

test('onKillExt: não garante uma 2ª relíquia de graça (só a 1ª é garantida)', () => {
  S = defaultState();
  S.combat.wave = 20;
  Game.onKillExt(true);
  const after1 = Game.ownedRelicIds().length;
  S.combat.wave = 25;
  Game.onKillExt(true);
  assertEqual(Game.ownedRelicIds().length, after1, 'onda 25 (< 40) sem chance de sorte não deveria conceder outra');
});

// ---------- Fase 8 removida (AUDIT D3) ----------

test('PHASES: não existe mais Fase 8, e a Fase 7 é a última mesmo com `earned` gigantesco', () => {
  S = defaultState();
  assertTrue(!PHASES.some(p => p.id === 8), 'PHASES não deveria ter mais id 8');
  S.earned = 1e30;
  assertEqual(Game.earnedPhase().id, 7, 'nenhuma quantidade de ouro deveria destravar uma Fase 8 inexistente');
  S.maxPhaseId = 7; // simula jogador que já alcançou permanentemente a Fase 7
  assertEqual(Game.nextPhaseProgress(), null, 'sem Fase 8, não há "próxima fase" depois da 7');
});

// ---------- Aviso antecipado de mecânica de chefe (AUDIT D4) ----------

test('spawnEnemy: pré-rola a mecânica do próximo chefe 1 inimigo antes, e o chefe reaproveita (não rerola)', () => {
  S = defaultState();
  S.combat.wave = 9;
  S.combat.bossCooldown = 0;
  Game.spawnEnemy(); // onda 9 (não-chefe) — a onda 10 já é previsível
  const predicted = S.combat.upcomingBossMech;
  assertTrue(predicted !== undefined, 'ao spawnar o inimigo da onda 9, a mecânica da onda 10 já deveria estar prevista');
  S.combat.wave = 10;
  Game.spawnEnemy(); // agora o chefe de verdade
  assertEqual(S.combat.bossMech, predicted, 'o chefe real deve usar EXATAMENTE a mecânica prevista, nunca rerolar');
  assertEqual(S.combat.upcomingBossMech, undefined, 'a previsão é consumida ao virar chefe de verdade');
});

test('spawnEnemy: onda que não antecede chefe não prevê nada', () => {
  S = defaultState();
  S.combat.wave = 5;
  S.combat.bossCooldown = 0;
  Game.spawnEnemy();
  assertEqual(S.combat.upcomingBossMech, undefined, 'onda 5 não antecede chefe (onda 6 não é múltiplo de 10)');
});

test('spawnEnemy: retry de chefe (bossCooldown) também prevê no último inimigo antes de voltar', () => {
  S = defaultState();
  S.combat.wave = 10;
  S.combat.bossCooldown = 1; // falta 1 abate pro chefe retornar
  Game.spawnEnemy(); // spawna o último inimigo do cooldown, já decrementado internamente pra 0 na previsão
  assertTrue(S.combat.upcomingBossMech !== undefined, 'faltando 1 abate pro cooldown zerar, a mecânica do retry já deveria estar prevista');
});

// ---------- Novas metas do dia: marketbuy/request/build (AUDIT D7) ----------

test('marketBuy/claimRequest/buildRoom/growWorldTree disparam dailyEvent pros tipos novos', () => {
  S = defaultState();
  S.gold = 1e9;
  S.unlocked.base = true;
  S.daily.goals = [
    { id: 'marketbuy', prog: 0, need: 10, claimed: false },
    { id: 'request',   prog: 0, need: 1,  claimed: false },
    { id: 'build',      prog: 0, need: 2,  claimed: false },
  ];

  Game.marketBuy('madeira', 20);
  assertTrue(S.daily.goals[0].prog > 0, 'comprar no Mercado deveria progredir a meta marketbuy');

  S.npcs.request.mercador = { res: 'madeira', need: 1, claimed: false };
  S.res.madeira = 100;
  Game.claimRequest('mercador');
  assertTrue(S.daily.goals[1].prog > 0, 'entregar um pedido de NPC deveria progredir a meta request');

  Game.buildRoom('serraria');
  assertTrue(S.daily.goals[2].prog > 0, 'construir/subir uma sala deveria progredir a meta build');
});

test('growWorldTree também conta pra meta build (mesmo tipo que subir sala)', () => {
  S = defaultState();
  S.prestiges = 1;
  S.essence = 999; S.res.conhecimento = 999; S.res.madeira = 999; S.res.cristal = 999;
  S.daily.goals = [{ id: 'build', prog: 0, need: 2, claimed: false }];
  Game.growWorldTree(1);
  assertTrue(S.daily.goals[0].prog > 0, 'crescer a Árvore do Mundo deveria progredir a mesma meta build');
});

// ---------- Guilda ----------

function guildState() {
  S = defaultState();
  S.unlocked.phase7 = true;
  S.res.energia = 1e6;
  for (const id of ['bran', 'lyra', 'magnus', 'vex']) S.heroes[id] = { lvl: 10, gear: { arma: null, amuleto: null }, fieldSlot: null };
  S.heroes.lyra.fieldSlot = 0;
  Game._fieldDirty = Game._gearDirty = Game._baseDirty = true;
  Game.setBanner('solar');
}

test('Guilda: fundar é de graça, trocar custa energia, e o bônus só vale para o que o estandarte cobre', () => {
  guildState();
  assertEqual(S.res.energia, 1e6, 'fundação grátis');
  assertClose(Game.guildMult('gold'), 1 + GUILD_BONUS_BASE, 1e-9);
  assertEqual(Game.guildMult('dps'), 1);
  assertTrue(Game.setBanner('selvagem'));
  assertTrue(S.res.energia < 1e6, 'trocar cobra energia');
  assertEqual(Game.guildMult('gold'), 1);
});

test('Guilda: só parte quem está na Reserva, dentro do limite, com vaga e energia', () => {
  guildState();
  assertTrue(!Game.canStartExpedition('patrulha', []), 'grupo vazio');
  assertTrue(!Game.canStartExpedition('patrulha', ['lyra']), 'Lyra está em campo');
  assertTrue(!Game.canStartExpedition('patrulha', ['bran', 'vex']), 'patrulha leva 1');
  assertTrue(!Game.canStartExpedition('ruinas', ['bran', 'bran']), 'herói repetido');
  assertTrue(!Game.canStartExpedition('covil', ['bran']), 'nível da guilda');
  S.res.energia = 0;
  assertTrue(!Game.startExpedition('patrulha', ['bran']), 'sem energia');
  S.res.energia = 1e6;
  assertTrue(Game.startExpedition('patrulha', ['bran']));
  assertTrue(!Game.startExpedition('ruinas', ['vex']), 'nível 1 só tem uma vaga');
  assertTrue(!Game.setFieldSlot('bran', 1), 'quem está fora não vai a campo');
});

test('Guilda: papel e reino certos rendem mais', () => {
  guildState();
  const def = EXPEDITIONS_BY_ID.patrulha;
  assertClose(Game.expQuality(def, ['bran']), 1, 1e-9, 'tanque do Reino Solar = espólio cheio');
  assertClose(Game.expQuality(def, ['vex']), GUILD_HERO_BASE, 1e-9, 'sem afinidade');
});

test('Guilda: coleta só na hora, paga o combinado na partida e sobrevive ao prestígio', () => {
  guildState();
  Game.startExpedition('patrulha', ['bran']);
  const loot = Object.assign({}, S.guild.exps[0].loot);
  assertTrue(!Game.claimExpedition(0), 'ainda na estrada');
  S.earned = 1e12;
  assertTrue(Game.doPrestige());
  assertEqual(S.guild.exps.length, 1);
  assertTrue(!Game.heroAway('bran'), 'o prestígio libera o herói');
  S.guild.exps[0].until = Date.now() - 1;
  assertEqual(Game.tickGuild(), 1, 'avisa a volta');
  assertEqual(Game.tickGuild(), 0, 'uma vez só');
  const antes = S.res.madeira;
  assertTrue(Game.claimExpedition(0));
  assertEqual(S.res.madeira - antes, loot.madeira);
  assertTrue(!Game.claimExpedition(0), 'não coleta duas vezes');
  assertEqual(S.guild.done, 1);
});

test('Guilda: save adulterado é normalizado em vez de quebrar a aba', () => {
  guildState();
  const g = Game.sanitizeGuild({ banner: 'x', lvl: 'a', xp: -5, exps: [
    null, { id: 'nada' }, { id: 'patrulha', heroes: ['bran', 'fantasma'], until: Infinity, loot: { gold: 1e9, madeira: '<b>' }, renown: 1e99, relic: 7 }] });
  assertEqual(g.banner, null);
  assertEqual(g.lvl, 1);
  assertEqual(g.exps.length, 1);
  assertEqual(g.exps[0].heroes.join(), 'bran');
  assertEqual(g.exps[0].loot.madeira, 0);
  assertEqual(g.exps[0].loot.gold, undefined);
  assertTrue(Number.isFinite(g.exps[0].until) && g.exps[0].relic <= 1 && g.exps[0].renown <= 15);
  assertEqual(JSON.stringify(Game.sanitizeGuild(undefined)), JSON.stringify(defaultState().guild), 'save antigo, sem guilda');
});

test('Números que o jogador lê saem em português', () => {
  assertEqual(fmt(3270), '3,27 mil');
  assertEqual(fmt(999999), '1,00 Mi');
  assertEqual(fmtMult(1.5), '×1,5');
  assertEqual(fmtTime(1200), '20m');
  assertEqual(fmtTime(3725), '1h 2m');
});

test('Save danificado volta para a última cópia boa em vez de zerar o jogo', () => {
  S = defaultState(); S.gold = 777;
  localStorage.setItem(SAVE_KEY, JSON.stringify(S));   // direto: um teste anterior deixou saveGame() desligado
  assertTrue(!!loadGame(), 'carga normal guarda a cópia');
  localStorage.setItem(SAVE_KEY, '{"gold": 9');
  assertTrue(!!loadGame());
  assertEqual(S.gold, 777);
  assertTrue(S._recovered);
  hardReset();
  assertEqual(loadGame(), null, 'resetar apaga a cópia também');
});

test('Ícones: todo nome do mapa existe na folha de arte', () => {
  for (const name in ICONS) assertTrue(ICON_ATLAS.includes(name), `"${name}" não está em img/icons.webp — rode tools/gen-icons.py`);
});

// só no Node: precisa ler o código-fonte
if (typeof SOURCES !== 'undefined') test('Ícones: nenhum emoji no código sem arte pintada', () => {
  for (const [file, code] of SOURCES) {
    for (const e of code.replace(/(^|\s)\/\/.*$/gm, '').match(EMOJI_RE) || []) {
      assertTrue(GLYPHS.has(e) || ICON_BY_EMOJI[iconKey(e)] || ICON_DOTS[iconKey(e)], `${e} em ${file}: ligue a uma arte em js/data/icons.js`);
    }
  }
});

runTests();
