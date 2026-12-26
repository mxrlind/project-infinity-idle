// ===== Dados: raridades, Forja, conjuntos e relíquias =====


// ---- Raridades de equipamento ----
const RARITIES = [
  { name: L('Comum', 'Common'),     color: '#9a9a8e', weight: 50, power: 0.08 },
  { name: L('Incomum', 'Uncommon'),   color: '#5fbf6b', weight: 28, power: 0.15 },
  { name: L('Raro', 'Rare'),      color: '#4fa8d8', weight: 14, power: 0.30 },
  { name: L('Épico', 'Epic'),     color: '#b06fd8', weight: 6,  power: 0.60 },
  { name: L('Lendário', 'Legendary'),  color: '#e8a33d', weight: 2,  power: 1.20 },
];

const GEAR_SLOTS = [
  { id: 'arma',    name: L('Arma', 'Weapon'),    icons: ['🗡️', '⚔️', '🪄', '🔨', '🏹'] },
  { id: 'amuleto', name: L('Amuleto', 'Amulet'), icons: ['📿', '🧿', '💍', '🔱', '🪬'] },
];
const GEAR_SLOTS_BY_ID = byId(GEAR_SLOTS);


// ---- Forja de Armas (loop ativo de craft: gastar recursos → revelar carta → equipar/desmanchar) ----
// Cada tier é uma aposta de risco×recompensa: custa mais (ouro escalado pela onda + ferro/cristais),
// mas melhora as odds de raridade e a quantidade de afixos. Odds são pesos relativos por raridade
// (índices casam com RARITIES: [Comum, Incomum, Raro, Épico, Lendário]).
//   goldMult  → custo em ouro = enemyGold(maiorOnda) × goldMult  (auto-escala, nunca fica obsoleto)
//   ferro/cristal → custo fixo em materiais (materiais também escalam com a onda ao dropar)
//   affixMax  → teto de afixos que a carta pode receber (raridade decide quantos, até esse teto)
const FORGE_TIERS = [
  { id: 'bancada',  name: L('Bancada', 'Workbench'),        icon: '🔨', goldMult: 8,   ferro: 6,  cristal: 0,  weights: [58, 32, 9, 1, 0],   affixMax: 1 },
  { id: 'fornalha', name: L('Fornalha', 'Furnace'),       icon: '⚒️', goldMult: 32,  ferro: 20, cristal: 1,  weights: [10, 34, 38, 15, 3], affixMax: 2 },
  { id: 'cadinho',  name: L('Cadinho Arcano', 'Arcane Crucible'), icon: '🌋', goldMult: 120, ferro: 55, cristal: 6,  weights: [0, 8, 32, 42, 18],  affixMax: 2 },
  // NPCs como Progressão (#9): desbloqueada na amizade máxima (nv 5) com a Ferreira (Bruna) —
  // único tier com affixMax 3, e só ele chega lá (rollAffixes só concede a 3ª peça em raridade Lendária).
  { id: 'lendaria', name: L('Forja Lendária', 'Legendary Forge'), icon: '🏆', goldMult: 400, ferro: 150, cristal: 25, weights: [0, 0, 5, 35, 60],  affixMax: 3, unlockAt: { npc: 'ferreiro', lvl: 5 } },
];
const FORGE_TIERS_BY_ID = byId(FORGE_TIERS);


// Afixos = a camada de "build". Valores são frações (0.10 = +10%). O roll final escala com a raridade.
//   scope 'hero'   → afeta só o herói que porta o item (aplicado em heroGearMult)
//   scope 'global' → agregado em cache (Game.gearBonus) e aplicado uma vez no sistema correspondente
const FORGE_AFFIXES = [
  { type: 'dps',  name: L('Afiada', 'Keen'),     icon: '⚔️', scope: 'hero',   min: 0.06, max: 0.14, tip: L('dano deste herói', 'this hero\'s damage') },
  { type: 'team', name: L('Estandarte', 'Banner'), icon: '🚩', scope: 'global', min: 0.03, max: 0.08, tip: L('dano de todo o time', 'whole team\'s damage') },
  { type: 'gold', name: L('Cobiça', 'Avarice'),     icon: '💰', scope: 'global', min: 0.05, max: 0.12, tip: L('ouro por abate', 'gold per kill') },
  { type: 'crit', name: L('Letal', 'Lethal'),      icon: '🎯', scope: 'global', min: 0.04, max: 0.10, tip: L('chance de crítico (×3) ao clicar no inimigo', 'critical chance (×3) when clicking the enemy') },
  { type: 'mat',  name: L('Garimpo', 'Prospecting'),    icon: '⛏️', scope: 'global', min: 0.06, max: 0.15, tip: L('chance de material por abate', 'chance of material per kill') },
];

const FORGE_CRIT_MULT = 3;      // dano do clique crítico

const FORGE_CRIT_CAP = 0.75;    // teto de chance de crítico (anti power-creep)

const FORGE_SCRAP_FERRO = 0.4;  // fração do ferro devolvida ao desmanchar

const FORGE_INVENTORY_CAP = 24; // teto de cartas na Bolsa (evita acúmulo infinito)


// ---- Conjuntos de Equipamento + Elementos (Equipamentos 2.0) ----
// Um item pode pertencer a um SET (2 peças equipadas entre os heróis do time = bônus, 4 peças = especial)
// e/ou carregar um ELEMENTO (afixo elemental, roda junto com os afixos normais em FORGE_AFFIXES).
// Chefes com mecânica (BOSS_MECHANICS) dropam preferencialmente peças do seu set temático.
const GEAR_SETS = [
  { id: 'dragao',  name: L('Conjunto Dragão', 'Dragon Set'),  icon: '🐉', bonus2: { dps: 0.20 },  bonus4: { special: 'burn',      dps: 0.15 }, desc4: L('Ataques causam queimadura (dano contínuo extra)', 'Attacks cause burning (extra damage over time)') },
  { id: 'sombrio', name: L('Conjunto Sombrio', 'Shadow Set'), icon: '🌑', bonus2: { crit: 0.08 }, bonus4: { special: 'lifesteal', crit: 0.06 }, desc4: L('Roubo de vida: abates curam levemente o combate', 'Life steal: kills slightly heal the fight') },
  { id: 'golem',   name: L('Conjunto Golem', 'Golem Set'),   icon: '🗿', bonus2: { team: 0.10 }, bonus4: { special: 'armorpen',  team: 0.08 }, desc4: L('Dano do time ignora armadura de chefes blindados', 'Team damage ignores the armor of armored bosses') },
];
const GEAR_SETS_BY_ID = byId(GEAR_SETS);

const ELEMENTS = [
  { id: 'fogo',    name: L('Fogo', 'Fire'),    icon: '🔥', color: '#ff6b5e' },
  { id: 'gelo',    name: L('Gelo', 'Ice'),    icon: '❄️', color: '#4fa8d8' },
  { id: 'raio',    name: L('Raio', 'Lightning'),    icon: '⚡', color: '#e8d83d' },
  { id: 'sagrado', name: L('Sagrado', 'Sacred'), icon: '✨', color: '#ffd700' },
  { id: 'sombra',  name: L('Sombra', 'Shadow'),  icon: '🌑', color: '#8f6fd8' },
];
const ELEMENTS_BY_ID = byId(ELEMENTS);

// afixos elementais: mesma forma dos FORGE_AFFIXES (scope 'hero'), mas guardam `element` pra colorir o chip
const FORGE_ELEMENT_AFFIXES = [
  { type: 'dps', element: 'fogo',    name: L('Flamejante', 'Flaming'), icon: '🔥', scope: 'hero', min: 0.05, max: 0.12, tip: L('dano deste herói (Fogo)', 'this hero\'s damage (Fire)') },
  { type: 'dps', element: 'gelo',    name: L('Glacial', 'Glacial'),    icon: '❄️', scope: 'hero', min: 0.05, max: 0.12, tip: L('dano deste herói (Gelo)', 'this hero\'s damage (Ice)') },
  { type: 'dps', element: 'raio',    name: L('Fulminante', 'Thundering'), icon: '⚡', scope: 'hero', min: 0.05, max: 0.12, tip: L('dano deste herói (Raio)', 'this hero\'s damage (Lightning)') },
  { type: 'dps', element: 'sagrado', name: L('Radiante', 'Radiant'),   icon: '✨', scope: 'hero', min: 0.05, max: 0.12, tip: L('dano deste herói (Sagrado)', 'this hero\'s damage (Sacred)') },
  { type: 'dps', element: 'sombra',  name: L('Umbrio', 'Umbral'),     icon: '🌑', scope: 'hero', min: 0.05, max: 0.12, tip: L('dano deste herói (Sombra)', 'this hero\'s damage (Shadow)') },
];

const GEAR_SET_DROP_CHANCE = 0.35; // ao dropar/forjar um item, chance de vir de um set (senão item "solto")

const GEAR_ELEMENT_CHANCE = 0.30;  // chance independente de o item também receber um afixo elemental


// ---- Relíquias (itens rarísssimos, no máx. RELIC_SLOTS equipadas, mudam a gameplay com trade-offs) ----
// effects: chaves consumidas por Game.relicEffect(key) — produto entre as relíquias equipadas (default 1).
//   gold/dps/killGold/essence/material → multiplicadores nos hooks ext*Mult já existentes
//   heroCost/genCost/roomCost/research  → idem (custos e velocidade de pesquisa)
//   drop  → bônus ADITIVO de chance de drop (mesma unidade de dropChance(), soma a extDropBonus)
//   bossHp → multiplicador de HP de chefe (hook novo extBossHpMult, único fora do padrão ext* existente)
//   eventFreq → multiplicador da frequência de eventos mundiais/moedas douradas (>1 = mais raro, é um DIVISOR de frequência)
const RELIC_SLOTS = 3;

const RELICS = [
  { id: 'ampulheta',    name: L('Ampulheta Rachada', 'Cracked Hourglass'),  icon: '⏳', rarity: 4,
    desc: L('+40% de velocidade de pesquisa · eventos 30% mais raros', '+40% research speed · events 30% rarer'),
    effects: { research: 1.40, eventFreq: 0.70 } },
  { id: 'olho_dragao',  name: L('Olho do Dragão', 'Dragon\'s Eye'),     icon: '🐲', rarity: 5,
    desc: L('Chefes têm +400% de vida, mas a chance de item dobra', 'Bosses have +400% health, but item drop chance doubles'),
    effects: { bossHp: 5.0, drop: 0.35 } },
  { id: 'coroa_quebrada', name: L('Coroa Quebrada', 'Broken Crown'),   icon: '👑', rarity: 5,
    desc: L('+80% de produção de ouro · heróis custam +100% para contratar/subir nível', '+80% gold production · heroes cost +100% to hire/level up'),
    effects: { gold: 1.80, heroCost: 2.0 } },
  { id: 'martelo_titan', name: L('Martelo do Titã', 'Titan\'s Hammer'),   icon: '🔨', rarity: 4,
    desc: L('+60% de dano do time · geradores custam +50%', '+60% team damage · generators cost +50%'),
    effects: { dps: 1.60, genCost: 1.50 } },
  { id: 'anel_avareza', name: L('Anel da Avareza', 'Ring of Greed'),    icon: '💍', rarity: 3,
    desc: L('+35% de chance de achar equipamento · ouro por abate −20%', '+35% chance to find equipment · gold per kill −20%'),
    effects: { drop: 0.35, killGold: 0.80 } },
  { id: 'lente_colecionador', name: L('Lente do Colecionador', 'Collector\'s Lens'), icon: '🔍', rarity: 3,
    desc: L('+30% de coleta de materiais · produção de ouro −15%', '+30% material gathering · gold production −15%'),
    effects: { material: 1.30, gold: 0.85 } },
  { id: 'grimorio_proibido', name: L('Grimório Proibido', 'Forbidden Grimoire'), icon: '📕', rarity: 4,
    desc: L('+50% de ganho de Essência · produção de ouro −25%', '+50% Essence gain · gold production −25%'),
    effects: { essence: 1.50, gold: 0.75 } },
  { id: 'bussola_perdida', name: L('Bússola Perdida', 'Lost Compass'), icon: '🧭', rarity: 3,
    desc: L('Salas da Base custam −20% · dano do time −15%', 'Base rooms cost −20% · team damage −15%'),
    effects: { roomCost: 0.80, dps: 0.85 } },
  { id: 'colar_vazio', name: L('Colar do Vazio', 'Void Necklace'),      icon: '🖤', rarity: 5,
    desc: L('+150% de ouro por abate · chefes têm +200% de vida', '+150% gold per kill · bosses have +200% health'),
    effects: { killGold: 2.50, bossHp: 3.0 } },
  { id: 'pena_anjo', name: L('Pena de Anjo', 'Angel Feather'),          icon: '🪶', rarity: 4,
    desc: L('Eventos mundiais e moedas douradas o dobro da frequência · produção de ouro −10%', 'World events and golden coins twice as frequent · gold production −10%'),
    effects: { eventFreq: 2.0, gold: 0.90 } },
  { id: 'corrente_partida', name: L('Corrente Partida', 'Broken Chain'), icon: '⛓️', rarity: 3,
    desc: L('Heróis custam −30% para contratar/subir nível · dano do time −10%', 'Heroes cost −30% to hire/level up · team damage −10%'),
    effects: { heroCost: 0.70, dps: 0.90 } },
  { id: 'cinzas_fenix', name: L('Cinzas de Fênix', 'Phoenix Ashes'),    icon: '🔥', rarity: 5,
    desc: L('+60% de ganho de Essência · geradores custam +80%', '+60% Essence gain · generators cost +80%'),
    effects: { essence: 1.60, genCost: 1.80 } },
  { id: 'selo_rachado', name: L('Selo Rachado', 'Cracked Seal'),       icon: '🩸', rarity: 4,
    desc: L('+45% de dano do time · pesquisa 25% mais lenta', '+45% team damage · research 25% slower'),
    effects: { dps: 1.45, research: 0.75 } },
  { id: 'moeda_destino', name: L('Moeda do Destino', 'Coin of Fate'),  icon: '🪙', rarity: 3,
    desc: L('+35% de produção de ouro e ouro por abate · chance de item −20%', '+35% gold production and gold per kill · item drop chance −20%'),
    effects: { gold: 1.35, killGold: 1.35, drop: -0.15 } },
];
const RELICS_BY_ID = byId(RELICS);
