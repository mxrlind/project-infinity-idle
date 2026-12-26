// ===== Dados: salas da Base e sinergias =====


// ---- Salas da Base ----
// AUDIT O4: cada sala com bônus numérico por nível guarda o número em `perLevel` — `desc` é um getter
// que monta o texto A PARTIR desses valores, e engine/base.js lê os mesmos valores (`ROOMS_BY_ID.<id>.perLevel`)
// em vez de repetir o número hardcoded na fórmula. Antes, rebalancear uma sala exigia lembrar de trocar
// o texto E a fórmula em dois arquivos — agora só existe um lugar.
const ROOMS = [
  { id: 'serraria',   name: 'Serraria',    icon: '🪵', perLevel: { madeira: 2 },
    get desc() { return `+${num(this.perLevel.madeira)} madeira/s por nível`; },
    baseCost: { gold: 50e3 }, costMult: 1.7 },
  { id: 'mina_r',     name: 'Mina Profunda', icon: '⛰️', perLevel: { pedra: 1.5, ferro: 0.5, cristal: 0.02 },
    get desc() { return `+${num(this.perLevel.pedra)} pedra/s e +${num(this.perLevel.ferro)} ferro/s por nível — e +${num(this.perLevel.cristal)} cristal/s a partir do nível ${CRYSTAL_MINE_LEVEL}`; },
    baseCost: { gold: 120e3, madeira: 50 }, costMult: 1.7 },
  { id: 'gerador',    name: 'Gerador',     icon: '⚡', perLevel: { energia: 1, prodPct: 0.08 },
    get desc() { return `+${num(this.perLevel.energia)} energia/s e +${Math.round(this.perLevel.prodPct * 100)}% de produção das salas por nível`; },
    baseCost: { gold: 400e3, madeira: 120, pedra: 80 }, costMult: 1.8 },
  { id: 'lab',        name: 'Laboratório', icon: '🧪', perLevel: { conhecimento: 0.2 },
    get desc() { return `+${num(this.perLevel.conhecimento)} conhecimento/s por nível (para Talentos)`; },
    baseCost: { gold: 1e6, pedra: 150, ferro: 40 }, costMult: 1.8 },
  { id: 'quartel',    name: 'Quartel',     icon: '🏰', perLevel: { dpsPct: 0.10 },
    get desc() { return `+${Math.round(this.perLevel.dpsPct * 100)}% de dano dos heróis por nível`; },
    baseCost: { gold: 800e3, madeira: 200, ferro: 60 }, costMult: 1.75 },
  { id: 'biblioteca', name: 'Biblioteca',  icon: '📚', perLevel: { conhecimentoPct: 0.15 },
    get desc() { return `+${Math.round(this.perLevel.conhecimentoPct * 100)}% de conhecimento por nível`; },
    baseCost: { gold: 2.5e6, madeira: 300, pedra: 200 }, costMult: 1.8 },
  { id: 'oficina',    name: 'Oficina',     icon: '🔧', perLevel: { dropPct: 0.05, gearPct: 0.10 },
    get desc() { return `+${Math.round(this.perLevel.dropPct * 100)}% de chance de item e +${Math.round(this.perLevel.gearPct * 100)}% de poder de equipamentos por nível`; },
    baseCost: { gold: 5e6, ferro: 120 }, costMult: 1.8 },
  { id: 'cofre',      name: 'Cofre-Forte', icon: '💰', perLevel: { goldPct: 0.06 },
    get desc() { return `+${Math.round(this.perLevel.goldPct * 100)}% de produção de ouro por nível`; },
    baseCost: { gold: 10e6, pedra: 400, ferro: 200 }, costMult: 1.85 },
  // ---- Edifícios avançados (Fase da Base viva) ----
  { id: 'mercado',    name: 'Mercado',     icon: '🏪', desc: 'Renda de ouro PASSIVA por nível: cresce com sua maior onda, até dobrar a produção dos geradores', baseCost: { gold: 6e6, madeira: 250 },       costMult: 1.8 },
  { id: 'templo',     name: 'Templo',      icon: '⛩️', perLevel: { globalPct: 0.04 },
    get desc() { return `+${Math.round(this.perLevel.globalPct * 100)}% de produção GLOBAL por nível (bônus da Base)`; },
    baseCost: { gold: 25e6, pedra: 600, cristal: 3 }, costMult: 1.9 },
  { id: 'torre',      name: 'Torre Arcana', icon: '🗼', perLevel: { magicDpsPct: 0.08 },
    get desc() { return `+${Math.round(this.perLevel.magicDpsPct * 100)}% de dano mágico do time por nível`; },
    baseCost: { gold: 40e6, ferro: 400, cristal: 5 }, costMult: 1.9 },
  { id: 'arena',      name: 'Arena',       icon: '🏟️', perLevel: { bossGoldPct: 0.12, bossTimeSec: 2 },
    get desc() { return `+${Math.round(this.perLevel.bossGoldPct * 100)}% de ouro de chefes e +${this.perLevel.bossTimeSec}s no tempo de chefe por nível`; },
    baseCost: { gold: 60e6, pedra: 800, ferro: 300 }, costMult: 1.9 },
  { id: 'castelo',    name: 'Castelo',     icon: '🏯', perLevel: { allPct: 0.10 },
    get desc() { return `Multiplicador GERAL: +${Math.round(this.perLevel.allPct * 100)}% em todas as sinergias e edifícios da Base por nível`; },
    baseCost: { gold: 120e6, madeira: 500, pedra: 500, ferro: 500 }, costMult: 2.0 },
];

const ROOMS_BY_ID = byId(ROOMS);


// ---- Grade da Base ----
// Topologia FIXA (mesma em todas as telas) — as sinergias dependem de quem é vizinho de quem,
// então a grade não pode mudar de forma conforme o tamanho do dispositivo.
// Marco de extração das salas produtoras: a cada 10 níveis, o rendimento de materiais DOBRA
// (ver Game.roomYield). Existe porque o custo das salas cresce ×1,7–2,0 por nível, exponencial,
// contra uma produção que era linear no nível — a Base travava permanentemente por volta do nível 10.
const ROOM_MILESTONE = 10;

// Nível da Mina Profunda a partir do qual ela também rende cristal (ver Game.matPerSec).
const CRYSTAL_MINE_LEVEL = 5;


const BASE_GRID_COLS = 4;

const BASE_GRID_ROWS = 4;           // 16 células para 13 salas + 3 vagas para arranjar sinergias


// Sinergias de vizinhança: quando duas salas construídas (nível ≥ 1) ficam ortogonalmente
// adjacentes na grade, elas ativam um bônus que escala com o MENOR nível entre as duas.
// `type` define onde o bônus entra no motor (ver Game.synergyBonuses).
const ROOM_SYNERGIES = [
  { a: 'quartel',    b: 'oficina',    type: 'dps',       per: 0.04, icon: '⚔️', name: 'Arsenal',           short: '+dano dos heróis' },
  { a: 'gerador',    b: 'lab',        type: 'knowledge', per: 0.05, icon: '🔌', name: 'Rede Elétrica',      short: '+Conhecimento/s' },
  { a: 'lab',        b: 'biblioteca', type: 'knowledge', per: 0.05, icon: '🎓', name: 'Academia',           short: '+Conhecimento/s' },
  { a: 'serraria',   b: 'mina_r',     type: 'material',  per: 0.06, icon: '⛏️', name: 'Distrito Minerador', short: '+Coleta de recursos' },
  { a: 'cofre',      b: 'gerador',    type: 'gold',      per: 0.05, icon: '💵', name: 'Tesouraria',         short: '+Produção de ouro' },
  { a: 'oficina',    b: 'mina_r',     type: 'equip',     per: 0.05, icon: '🛠️', name: 'Metalurgia',         short: '+Poder de equipamento' },
  { a: 'cofre',      b: 'quartel',    type: 'gold',      per: 0.04, icon: '🏴', name: 'Espólio de Guerra',  short: '+Produção de ouro' },
  { a: 'biblioteca', b: 'oficina',    type: 'equip',     per: 0.04, icon: '📐', name: 'Engenharia',         short: '+Poder de equipamento' },
  // ---- Sinergias dos edifícios avançados ----
  { a: 'mercado',    b: 'cofre',      type: 'gold',      per: 0.06, icon: '🏦', name: 'Bolsa de Valores',   short: '+Produção de ouro' },
  { a: 'templo',     b: 'biblioteca', type: 'knowledge', per: 0.05, icon: '📜', name: 'Escritório Sagrado', short: '+Conhecimento/s' },
  { a: 'torre',      b: 'lab',        type: 'knowledge', per: 0.06, icon: '🔭', name: 'Observatório',        short: '+Conhecimento/s' },
  { a: 'arena',      b: 'quartel',    type: 'dps',       per: 0.05, icon: '🎪', name: 'Coliseu',            short: '+dano dos heróis' },
  { a: 'torre',      b: 'templo',     type: 'dps',       per: 0.05, icon: '🔮', name: 'Convergência Arcana', short: '+dano dos heróis' },
  { a: 'castelo',    b: 'quartel',    type: 'dps',       per: 0.05, icon: '👑', name: 'Guarda Real',        short: '+dano dos heróis' },
  { a: 'castelo',    b: 'mercado',    type: 'gold',      per: 0.05, icon: '💎', name: 'Cofres Reais',       short: '+Produção de ouro' },
  // ---- Roadmap #4: pares temáticos adicionais ----
  { a: 'serraria',   b: 'oficina',    type: 'equip',     per: 0.04, icon: '🪚', name: 'Carpintaria de Guerra', short: '+Poder de equipamento' },
  { a: 'mina_r',     b: 'torre',      type: 'dps',       per: 0.04, icon: '💠', name: 'Veio de Cristal',    short: '+dano dos heróis' },
  { a: 'gerador',    b: 'torre',      type: 'dps',       per: 0.05, icon: '🌀', name: 'Amplificador Arcano', short: '+dano dos heróis' },
  { a: 'arena',      b: 'oficina',    type: 'equip',     per: 0.05, icon: '🏹', name: 'Ferraria de Arena',  short: '+Poder de equipamento' },
  { a: 'templo',     b: 'castelo',    type: 'material',  per: 0.05, icon: '⛲', name: 'Coroação Sagrada',   short: '+Coleta de recursos' },
  { a: 'mercado',    b: 'biblioteca', type: 'gold',      per: 0.04, icon: '📊', name: 'Comércio de Saber',  short: '+Produção de ouro' },
];

const SYNERGY_LABELS = { gold: 'ouro', dps: 'dano', knowledge: 'conhecimento', material: 'recursos', equip: 'equipamento' };


// ===== Sinergias da Base em TRÊS NÍVEIS =====
// A Base é um mini-puzzle de adjacência (a referência é Dorfromantik): a pergunta não é só "qual sala
// dá mais produção?", é "onde eu ponho essa sala pra formar a melhor combinação?". Três níveis, do
// mais genérico ao mais específico — e é a especificidade que paga:
//
//   🟢 VIZINHANÇA  — qualquer par de salas construídas lado a lado. Recompensa ocupar a grade de forma
//                    compacta. Bônus pequeno, mas soma em toda a grade.
//   🔵 COMBINAÇÃO  — duas salas ESPECÍFICAS lado a lado (ROOM_SYNERGIES, acima). Bônus médio.
//   🟣 COMPLEXO    — três ou mais salas específicas formando um grupo CONECTADO entre si. Bônus grande.
//
// Os complexos compartilham salas de propósito (o Quartel está no Centro Militar e na Academia de
// Guerra; o Castelo, no Distrito Financeiro e na Cidadela Sagrada): não dá pra ter todos ao mesmo
// tempo em 16 células, então montar a Base é escolher quais combinações valem mais pra sua run.

// 🟢 Vizinhança: bônus de produção de ouro por par ortogonal de salas construídas, × menor nível.
// Deliberadamente pequeno — é o piso que recompensa compactar a grade, não a estrela do sistema.
const ADJACENCY_BONUS = 0.004;


// 🟣 Complexos: precisam de TODAS as salas construídas E ortogonalmente conectadas entre si
// (formando uma peça só: linha, L ou bloco). `per` escala com o MENOR nível entre os membros,
// mesma regra das combinações.
const ROOM_COMPLEXES = [
  { id: 'centro_militar', name: 'Centro Militar', icon: '🎖️', rooms: ['quartel', 'oficina', 'arena'],
    per: { dps: 0.05, equip: 0.03 }, desc: 'Treinar, equipar e testar no mesmo pátio.' },
  { id: 'distrito_arcano', name: 'Distrito Arcano', icon: '🔯', rooms: ['torre', 'lab', 'biblioteca'],
    per: { knowledge: 0.06, dps: 0.03 }, desc: 'Onde a teoria vira feitiço sem passar pela porta da rua.' },
  { id: 'complexo_industrial', name: 'Complexo Industrial', icon: '🏭', rooms: ['serraria', 'mina_r', 'gerador'],
    per: { material: 0.07 }, desc: 'Extração, corte e energia numa linha só.' },
  { id: 'distrito_financeiro', name: 'Distrito Financeiro', icon: '🏛️', rooms: ['mercado', 'cofre', 'castelo'],
    per: { gold: 0.06 }, desc: 'O ouro circula sem nunca sair do quarteirão.' },
  { id: 'cidadela_sagrada', name: 'Cidadela Sagrada', icon: '⛪', rooms: ['templo', 'castelo', 'arena'],
    per: { gold: 0.04, dps: 0.04 }, desc: 'Fé, coroa e sangue de arena — o tripé de todo reino antigo.' },
  { id: 'academia_guerra', name: 'Academia de Guerra', icon: '📯', rooms: ['quartel', 'biblioteca', 'oficina'],
    per: { dps: 0.04, equip: 0.04 }, desc: 'Estudar a guerra dá mais resultado do que só travá-la.' },
];
