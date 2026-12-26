// ===== Dados: Mercado e NPCs =====


// ---- Economia Dinâmica (Mercado) ----
// Valor-base por unidade = enemyGold(maiorOnda) × k (auto-escala, nunca fica obsoleto).
// season/weather: pressão de demanda — empurra o índice de preço na direção do valor.
const MARKET_GOODS = [
  { id: 'madeira', icon: '🪵', name: 'Madeira', k: 0.06, season: { inverno: 1.5 } },
  { id: 'pedra',   icon: '🪨', name: 'Pedra',   k: 0.09, season: { primavera: 1.3 } },
  { id: 'ferro',   icon: '⛓️', name: 'Ferro',   k: 0.22, season: { verao: 1.25 }, weather: { tempestade: 1.5 } },
  { id: 'cristal', icon: '💠', name: 'Cristal', k: 9,    weather: { eclipse: 1.8, luacheia: 1.3 } },
];
const MARKET_GOODS_BY_ID = byId(MARKET_GOODS);

const MARKET_FEE = 0.06;        // taxa sobre compra e venda (Especulação corta pela metade)

const MARKET_IDX_MIN = 0.35;    // piso do índice de preço

const MARKET_IDX_MAX = 2.8;     // teto do índice de preço

const MARKET_HIST = 48;         // pontos de histórico por recurso (1 por hora de jogo)

const MARKET_SCARCITY = 2.0;    // índice acima disso = "escassez"

const MARKET_PROMO = 0.7;       // índice abaixo disso = "promoção"


// ---- NPCs da Cidade ----
// Amizade sobe usando ofertas (+2), cumprindo missões (+8) e trocando relíquias (+15).
const NPC_FRIEND_XP = [0, 20, 60, 150, 400, 1000];  // XP acumulado para nível 0..5

const NPCS = [
  { id: 'mercador',     name: 'Dorian', title: 'Mercador',     icon: '🧑‍💼',
    story: 'Vende de tudo, inclusive o que ainda não tem. Cobra adiantado.',
    lines: ['Preço de amigo! Quase.', 'Hoje tem oferta. Amanhã, quem sabe.', 'Confie em mim. Eu confiaria.'],
    perk: 'Cada nível de amizade: −3% nas taxas do Mercado · nível 5: abre o 🏴 Mercado Negro' },
  { id: 'ferreiro',     name: 'Bruna',  title: 'Ferreira',     icon: '🧑‍🏭',
    story: 'Diz que todo metal tem uma forma escondida. Ela encontra na marreta.',
    lines: ['Isso aqui aguenta mais uma têmpera.', 'Aço bom não reclama.', 'Volta amanhã que eu melhoro.'],
    perk: 'Cada nível de amizade: +10% de ferro ao desmanchar cartas · nível 5: abre a 🏆 Forja Lendária' },
  { id: 'mago',         name: 'Zephyr', title: 'Mago',         icon: '🧙',
    story: 'Especialista em encantamentos de curto prazo e desculpas de longo prazo.',
    lines: ['A magia expira. A fatura, não.', 'Um feitiço por dia mantém o tédio à distância.', 'Isso pode ou não explodir.'],
    perk: 'Cada nível de amizade: feitiços 10% mais baratos · nível 5: abre o 🪄 Encantamento Arcano' },
  { id: 'alquimista',   name: 'Mira',   title: 'Alquimista',   icon: '⚗️',
    story: 'Transforma sobras de mineração em milagres engarrafados. Às vezes vinagre.',
    lines: ['Agite antes de usar. Sempre.', 'Isso é chá... provavelmente.', 'Efeitos colaterais? Só os bons.'],
    perk: 'Cada nível de amizade: poções 5% mais fortes · nível 5: abre o 🌟 Elixir Supremo' },
  { id: 'colecionador', name: 'Silas',  title: 'Colecionador', icon: '🧐',
    story: 'Compra relíquias que ninguém entende e paga com histórias que ninguém confere.',
    lines: ['Isso pertence a um museu. O meu.', 'Toda relíquia tem dono. Eu, geralmente.', 'O passado está em promoção.'],
    perk: 'Relíquias trocadas revelam fragmentos da história (e 3 delas atraem um Dragão 🐉)' },
];
const NPCS_BY_ID = byId(NPCS);

// Missões diárias por NPC: type é o gancho no motor (Game.missionEvent), n = faixa da meta
const NPC_MISSIONS = {
  mercador:     { type: 'sell',     text: 'Venda {n} unidades no Mercado',   n: [40, 160] },
  ferreiro:     { type: 'forge',    text: 'Forje {n} cartas na Forja',       n: [2, 4] },
  mago:         { type: 'research', text: 'Conclua {n} pesquisa(s)',         n: [1, 1] },
  alquimista:   { type: 'feed',     text: 'Alimente mascotes {n} vezes',     n: [3, 6] },
  colecionador: { type: 'boss',     text: 'Derrote {n} chefes',              n: [3, 8] },
};

// Roadmap #10: Pedidos de recurso — distinto da missão de atividade acima. O NPC pede uma entrega
// pontual (não rastreada ao longo do dia); o jogador entrega manualmente quando tiver o estoque,
// por uma recompensa MAIOR (rewardMult vs os ×40 da missão normal), escalada por enemyGold(maxWave).
const NPC_REQUESTS = {
  mercador:     { res: 'madeira', n: [200, 500],  rewardMult: 70 },
  ferreiro:     { res: 'ferro',   n: [150, 400],  rewardMult: 75 },
  mago:         { res: 'cristal', n: [5, 12],     rewardMult: 85 },
  alquimista:   { res: 'pedra',   n: [200, 450],  rewardMult: 70 },
  colecionador: { res: 'cristal', n: [8, 16],     rewardMult: 90 },
};

const NPC_RELICS_FOR_DRAGON = 3;
