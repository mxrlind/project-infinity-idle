// ===== Dados: Mercado e NPCs =====


// ---- Economia Dinâmica (Mercado) ----
// Valor-base por unidade = enemyGold(maiorOnda) × k (auto-escala, nunca fica obsoleto).
// season/weather: pressão de demanda — empurra o índice de preço na direção do valor.
const MARKET_GOODS = [
  { id: 'madeira', icon: '🪵', name: L('Madeira', 'Wood'), k: 0.06, season: { inverno: 1.5 } },
  { id: 'pedra',   icon: '🪨', name: L('Pedra', 'Stone'),   k: 0.09, season: { primavera: 1.3 } },
  { id: 'ferro',   icon: '⛓️', name: L('Ferro', 'Iron'),   k: 0.22, season: { verao: 1.25 }, weather: { tempestade: 1.5 } },
  { id: 'cristal', icon: '💠', name: L('Cristal', 'Crystal'), k: 9,    weather: { eclipse: 1.8, luacheia: 1.3 } },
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
  { id: 'mercador',     name: 'Dorian', title: L('Mercador', 'Merchant'),     icon: '🧑‍💼',
    story: L('Vende de tudo, inclusive o que ainda não tem. Cobra adiantado.', 'Sells everything, including what he doesn\'t have yet. Charges up front.'),
    lines: [L('Preço de amigo! Quase.', 'Friend price! Almost.'), L('Hoje tem oferta. Amanhã, quem sabe.', 'There\'s a deal today. Tomorrow, who knows.'), L('Confie em mim. Eu confiaria.', 'Trust me. I would.')],
    perk: L('Cada nível de amizade: −3% nas taxas do Mercado · nível 5: abre o 🏴 Mercado Negro', 'Each friendship level: −3% Market fees · level 5: opens the 🏴 Black Market') },
  { id: 'ferreiro',     name: 'Bruna',  title: L('Ferreira', 'Blacksmith'),     icon: '🧑‍🏭',
    story: L('Diz que todo metal tem uma forma escondida. Ela encontra na marreta.', 'Says every metal has a hidden shape. She finds it with the sledgehammer.'),
    lines: [L('Isso aqui aguenta mais uma têmpera.', 'This one can take another tempering.'), L('Aço bom não reclama.', 'Good steel doesn\'t complain.'), L('Volta amanhã que eu melhoro.', 'Come back tomorrow and I\'ll improve it.')],
    perk: L('Cada nível de amizade: +10% de ferro ao desmanchar cartas · nível 5: abre a 🏆 Forja Lendária', 'Each friendship level: +10% iron from dismantling cards · level 5: opens the 🏆 Legendary Forge') },
  { id: 'mago',         name: 'Zephyr', title: L('Mago', 'Wizard'),         icon: '🧙',
    story: L('Especialista em encantamentos de curto prazo e desculpas de longo prazo.', 'Specialist in short-term enchantments and long-term excuses.'),
    lines: [L('A magia expira. A fatura, não.', 'The magic expires. The invoice doesn\'t.'), L('Um feitiço por dia mantém o tédio à distância.', 'A spell a day keeps boredom away.'), L('Isso pode ou não explodir.', 'This may or may not explode.')],
    perk: L('Cada nível de amizade: feitiços 10% mais baratos · nível 5: abre o 🪄 Encantamento Arcano', 'Each friendship level: spells 10% cheaper · level 5: opens the 🪄 Arcane Enchantment') },
  { id: 'alquimista',   name: 'Mira',   title: L('Alquimista', 'Alchemist'),   icon: '⚗️',
    story: L('Transforma sobras de mineração em milagres engarrafados. Às vezes vinagre.', 'Turns mining leftovers into bottled miracles. Sometimes vinegar.'),
    lines: [L('Agite antes de usar. Sempre.', 'Shake before use. Always.'), L('Isso é chá... provavelmente.', 'It\'s tea... probably.'), L('Efeitos colaterais? Só os bons.', 'Side effects? Only the good ones.')],
    perk: L('Cada nível de amizade: poções 5% mais fortes · nível 5: abre o 🌟 Elixir Supremo', 'Each friendship level: potions 5% stronger · level 5: opens the 🌟 Supreme Elixir') },
  { id: 'colecionador', name: 'Silas',  title: L('Colecionador', 'Collector'), icon: '🧐',
    story: L('Compra relíquias que ninguém entende e paga com histórias que ninguém confere.', 'Buys relics nobody understands and pays with stories nobody checks.'),
    lines: [L('Isso pertence a um museu. O meu.', 'That belongs in a museum. Mine.'), L('Toda relíquia tem dono. Eu, geralmente.', 'Every relic has an owner. Usually me.'), L('O passado está em promoção.', 'The past is on sale.')],
    perk: L('Relíquias trocadas revelam fragmentos da história (e 3 delas atraem um Dragão 🐉)', 'Traded relics reveal story fragments (and 3 of them attract a Dragon 🐉)') },
];
const NPCS_BY_ID = byId(NPCS);

// Missões diárias por NPC: type é o gancho no motor (Game.missionEvent), n = faixa da meta
const NPC_MISSIONS = {
  mercador:     { type: 'sell',     text: L('Venda {n} unidades no Mercado', 'Sell {n} units at the Market'),   n: [40, 160] },
  ferreiro:     { type: 'forge',    text: L('Forje {n} cartas na Forja', 'Forge {n} cards in the Forge'),       n: [2, 4] },
  mago:         { type: 'research', text: L('Conclua {n} pesquisa(s)', 'Complete {n} research(es)'),         n: [1, 1] },
  alquimista:   { type: 'feed',     text: L('Alimente mascotes {n} vezes', 'Feed pets {n} times'),     n: [3, 6] },
  colecionador: { type: 'boss',     text: L('Derrote {n} chefes', 'Defeat {n} bosses'),              n: [3, 8] },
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
