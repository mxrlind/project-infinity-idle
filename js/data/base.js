// ===== Dados: salas da Base e sinergias =====


// ---- Salas da Base ----
// AUDIT O4: cada sala com bônus numérico por nível guarda o número em `perLevel` — `desc` é um getter
// que monta o texto A PARTIR desses valores, e engine/base.js lê os mesmos valores (`ROOMS_BY_ID.<id>.perLevel`)
// em vez de repetir o número hardcoded na fórmula. Antes, rebalancear uma sala exigia lembrar de trocar
// o texto E a fórmula em dois arquivos — agora só existe um lugar.
const ROOMS = [
  { id: 'serraria',   name: L('Serraria', 'Sawmill'),    icon: '🪵', perLevel: { madeira: 2 },
    get desc() { return L(`+${num(this.perLevel.madeira)} madeira/s por nível`, `+${num(this.perLevel.madeira)} wood/s per level`); },
    baseCost: { gold: 50e3 }, costMult: 1.7 },
  { id: 'mina_r',     name: L('Mina Profunda', 'Deep Mine'), icon: '⛰️', perLevel: { pedra: 1.5, ferro: 0.5, cristal: 0.02 },
    get desc() { return L(`+${num(this.perLevel.pedra)} pedra/s e +${num(this.perLevel.ferro)} ferro/s por nível — e +${num(this.perLevel.cristal)} cristal/s a partir do nível ${CRYSTAL_MINE_LEVEL}`, `+${num(this.perLevel.pedra)} stone/s and +${num(this.perLevel.ferro)} iron/s per level — and +${num(this.perLevel.cristal)} crystal/s from level ${CRYSTAL_MINE_LEVEL}`); },
    baseCost: { gold: 120e3, madeira: 50 }, costMult: 1.7 },
  { id: 'gerador',    name: L('Gerador', 'Generator'),     icon: '⚡', perLevel: { energia: 1, prodPct: 0.08 },
    get desc() { return L(`+${num(this.perLevel.energia)} energia/s e +${Math.round(this.perLevel.prodPct * 100)}% de produção das salas por nível`, `+${num(this.perLevel.energia)} energy/s and +${Math.round(this.perLevel.prodPct * 100)}% room production per level`); },
    baseCost: { gold: 400e3, madeira: 120, pedra: 80 }, costMult: 1.8 },
  { id: 'lab',        name: L('Laboratório', 'Laboratory'), icon: '🧪', perLevel: { conhecimento: 0.2 },
    get desc() { return L(`+${num(this.perLevel.conhecimento)} conhecimento/s por nível (para Talentos)`, `+${num(this.perLevel.conhecimento)} knowledge/s per level (for Talents)`); },
    baseCost: { gold: 1e6, pedra: 150, ferro: 40 }, costMult: 1.8 },
  { id: 'quartel',    name: L('Quartel', 'Barracks'),     icon: '🏰', perLevel: { dpsPct: 0.10 },
    get desc() { return L(`+${Math.round(this.perLevel.dpsPct * 100)}% de dano dos heróis por nível`, `+${Math.round(this.perLevel.dpsPct * 100)}% hero damage per level`); },
    baseCost: { gold: 800e3, madeira: 200, ferro: 60 }, costMult: 1.75 },
  { id: 'biblioteca', name: L('Biblioteca', 'Library'),  icon: '📚', perLevel: { conhecimentoPct: 0.15 },
    get desc() { return L(`+${Math.round(this.perLevel.conhecimentoPct * 100)}% de conhecimento por nível`, `+${Math.round(this.perLevel.conhecimentoPct * 100)}% knowledge per level`); },
    baseCost: { gold: 2.5e6, madeira: 300, pedra: 200 }, costMult: 1.8 },
  { id: 'oficina',    name: L('Oficina', 'Workshop'),     icon: '🔧', perLevel: { dropPct: 0.05, gearPct: 0.10 },
    get desc() { return L(`+${Math.round(this.perLevel.dropPct * 100)}% de chance de item e +${Math.round(this.perLevel.gearPct * 100)}% de poder de equipamentos por nível`, `+${Math.round(this.perLevel.dropPct * 100)}% item drop chance and +${Math.round(this.perLevel.gearPct * 100)}% equipment power per level`); },
    baseCost: { gold: 5e6, ferro: 120 }, costMult: 1.8 },
  { id: 'cofre',      name: L('Cofre-Forte', 'Strongroom'), icon: '💰', perLevel: { goldPct: 0.06 },
    get desc() { return L(`+${Math.round(this.perLevel.goldPct * 100)}% de produção de ouro por nível`, `+${Math.round(this.perLevel.goldPct * 100)}% gold production per level`); },
    baseCost: { gold: 10e6, pedra: 400, ferro: 200 }, costMult: 1.85 },
  // ---- Edifícios avançados (Fase da Base viva) ----
  { id: 'mercado',    name: L('Mercado', 'Market'),     icon: '🏪', desc: L('Renda de ouro PASSIVA por nível: cresce com sua maior onda, até dobrar a produção dos geradores', 'PASSIVE gold income per level: grows with your highest wave, until it doubles your generators\' production'), baseCost: { gold: 6e6, madeira: 250 },       costMult: 1.8 },
  { id: 'templo',     name: L('Templo', 'Temple'),      icon: '⛩️', perLevel: { globalPct: 0.04 },
    get desc() { return L(`+${Math.round(this.perLevel.globalPct * 100)}% de produção GLOBAL por nível (bônus da Base)`, `+${Math.round(this.perLevel.globalPct * 100)}% GLOBAL production per level (Base bonus)`); },
    baseCost: { gold: 25e6, pedra: 600, cristal: 3 }, costMult: 1.9 },
  { id: 'torre',      name: L('Torre Arcana', 'Arcane Tower'), icon: '🗼', perLevel: { magicDpsPct: 0.08 },
    get desc() { return L(`+${Math.round(this.perLevel.magicDpsPct * 100)}% de dano mágico do time por nível`, `+${Math.round(this.perLevel.magicDpsPct * 100)}% team magic damage per level`); },
    baseCost: { gold: 40e6, ferro: 400, cristal: 5 }, costMult: 1.9 },
  { id: 'arena',      name: L('Arena', 'Arena'),       icon: '🏟️', perLevel: { bossGoldPct: 0.12, bossTimeSec: 2 },
    get desc() { return L(`+${Math.round(this.perLevel.bossGoldPct * 100)}% de ouro de chefes e +${this.perLevel.bossTimeSec}s no tempo de chefe por nível`, `+${Math.round(this.perLevel.bossGoldPct * 100)}% boss gold and +${this.perLevel.bossTimeSec}s boss time per level`); },
    baseCost: { gold: 60e6, pedra: 800, ferro: 300 }, costMult: 1.9 },
  { id: 'castelo',    name: L('Castelo', 'Castle'),     icon: '🏯', perLevel: { allPct: 0.10 },
    get desc() { return L(`Multiplicador GERAL: +${Math.round(this.perLevel.allPct * 100)}% em todas as sinergias e edifícios da Base por nível`, `OVERALL multiplier: +${Math.round(this.perLevel.allPct * 100)}% to all Base synergies and buildings per level`); },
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
  { a: 'quartel',    b: 'oficina',    type: 'dps',       per: 0.04, icon: '⚔️', name: L('Arsenal', 'Arsenal'),           short: L('+dano dos heróis', '+hero damage') },
  { a: 'gerador',    b: 'lab',        type: 'knowledge', per: 0.05, icon: '🔌', name: L('Rede Elétrica', 'Power Grid'),      short: L('+Conhecimento/s', '+Knowledge/s') },
  { a: 'lab',        b: 'biblioteca', type: 'knowledge', per: 0.05, icon: '🎓', name: L('Academia', 'Academy'),           short: L('+Conhecimento/s', '+Knowledge/s') },
  { a: 'serraria',   b: 'mina_r',     type: 'material',  per: 0.06, icon: '⛏️', name: L('Distrito Minerador', 'Mining District'), short: L('+Coleta de recursos', '+Resource gathering') },
  { a: 'cofre',      b: 'gerador',    type: 'gold',      per: 0.05, icon: '💵', name: L('Tesouraria', 'Treasury'),         short: L('+Produção de ouro', '+Gold production') },
  { a: 'oficina',    b: 'mina_r',     type: 'equip',     per: 0.05, icon: '🛠️', name: L('Metalurgia', 'Metallurgy'),         short: L('+Poder de equipamento', '+Equipment power') },
  { a: 'cofre',      b: 'quartel',    type: 'gold',      per: 0.04, icon: '🏴', name: L('Espólio de Guerra', 'Spoils of War'),  short: L('+Produção de ouro', '+Gold production') },
  { a: 'biblioteca', b: 'oficina',    type: 'equip',     per: 0.04, icon: '📐', name: L('Engenharia', 'Engineering'),         short: L('+Poder de equipamento', '+Equipment power') },
  // ---- Sinergias dos edifícios avançados ----
  { a: 'mercado',    b: 'cofre',      type: 'gold',      per: 0.06, icon: '🏦', name: L('Bolsa de Valores', 'Stock Exchange'),   short: L('+Produção de ouro', '+Gold production') },
  { a: 'templo',     b: 'biblioteca', type: 'knowledge', per: 0.05, icon: '📜', name: L('Escritório Sagrado', 'Sacred Office'), short: L('+Conhecimento/s', '+Knowledge/s') },
  { a: 'torre',      b: 'lab',        type: 'knowledge', per: 0.06, icon: '🔭', name: L('Observatório', 'Observatory'),        short: L('+Conhecimento/s', '+Knowledge/s') },
  { a: 'arena',      b: 'quartel',    type: 'dps',       per: 0.05, icon: '🎪', name: L('Coliseu', 'Colosseum'),            short: L('+dano dos heróis', '+hero damage') },
  { a: 'torre',      b: 'templo',     type: 'dps',       per: 0.05, icon: '🔮', name: L('Convergência Arcana', 'Arcane Convergence'), short: L('+dano dos heróis', '+hero damage') },
  { a: 'castelo',    b: 'quartel',    type: 'dps',       per: 0.05, icon: '👑', name: L('Guarda Real', 'Royal Guard'),        short: L('+dano dos heróis', '+hero damage') },
  { a: 'castelo',    b: 'mercado',    type: 'gold',      per: 0.05, icon: '💎', name: L('Cofres Reais', 'Royal Vaults'),       short: L('+Produção de ouro', '+Gold production') },
  // ---- Roadmap #4: pares temáticos adicionais ----
  { a: 'serraria',   b: 'oficina',    type: 'equip',     per: 0.04, icon: '🪚', name: L('Carpintaria de Guerra', 'War Carpentry'), short: L('+Poder de equipamento', '+Equipment power') },
  { a: 'mina_r',     b: 'torre',      type: 'dps',       per: 0.04, icon: '💠', name: L('Veio de Cristal', 'Crystal Vein'),    short: L('+dano dos heróis', '+hero damage') },
  { a: 'gerador',    b: 'torre',      type: 'dps',       per: 0.05, icon: '🌀', name: L('Amplificador Arcano', 'Arcane Amplifier'), short: L('+dano dos heróis', '+hero damage') },
  { a: 'arena',      b: 'oficina',    type: 'equip',     per: 0.05, icon: '🏹', name: L('Ferraria de Arena', 'Arena Smithy'),  short: L('+Poder de equipamento', '+Equipment power') },
  { a: 'templo',     b: 'castelo',    type: 'material',  per: 0.05, icon: '⛲', name: L('Coroação Sagrada', 'Sacred Coronation'),   short: L('+Coleta de recursos', '+Resource gathering') },
  { a: 'mercado',    b: 'biblioteca', type: 'gold',      per: 0.04, icon: '📊', name: L('Comércio de Saber', 'Knowledge Trade'),  short: L('+Produção de ouro', '+Gold production') },
];

const SYNERGY_LABELS = { gold: L('ouro', 'gold'), dps: L('dano', 'damage'), knowledge: L('conhecimento', 'knowledge'), material: L('recursos', 'resources'), equip: L('equipamento', 'equipment') };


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
  { id: 'centro_militar', name: L('Centro Militar', 'Military Center'), icon: '🎖️', rooms: ['quartel', 'oficina', 'arena'],
    per: { dps: 0.05, equip: 0.03 }, desc: L('Treinar, equipar e testar no mesmo pátio.', 'Train, equip and test in the same yard.') },
  { id: 'distrito_arcano', name: L('Distrito Arcano', 'Arcane District'), icon: '🔯', rooms: ['torre', 'lab', 'biblioteca'],
    per: { knowledge: 0.06, dps: 0.03 }, desc: L('Onde a teoria vira feitiço sem passar pela porta da rua.', 'Where theory becomes a spell without ever stepping outside.') },
  { id: 'complexo_industrial', name: L('Complexo Industrial', 'Industrial Complex'), icon: '🏭', rooms: ['serraria', 'mina_r', 'gerador'],
    per: { material: 0.07 }, desc: L('Extração, corte e energia numa linha só.', 'Extraction, cutting and power on a single line.') },
  { id: 'distrito_financeiro', name: L('Distrito Financeiro', 'Financial District'), icon: '🏛️', rooms: ['mercado', 'cofre', 'castelo'],
    per: { gold: 0.06 }, desc: L('O ouro circula sem nunca sair do quarteirão.', 'Gold circulates without ever leaving the block.') },
  { id: 'cidadela_sagrada', name: L('Cidadela Sagrada', 'Sacred Citadel'), icon: '⛪', rooms: ['templo', 'castelo', 'arena'],
    per: { gold: 0.04, dps: 0.04 }, desc: L('Fé, coroa e sangue de arena — o tripé de todo reino antigo.', 'Faith, crown and arena blood — the tripod of every ancient kingdom.') },
  { id: 'academia_guerra', name: L('Academia de Guerra', 'War Academy'), icon: '📯', rooms: ['quartel', 'biblioteca', 'oficina'],
    per: { dps: 0.04, equip: 0.04 }, desc: L('Estudar a guerra dá mais resultado do que só travá-la.', 'Studying war gets more results than just waging it.') },
];
