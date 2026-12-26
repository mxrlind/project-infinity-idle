// ===== Dados: mundo, clima, eventos e bestiário =====


// ---- Eventos mundiais (Fase 6) ----
const WORLD_EVENTS = [
  { id: 'meteoro',  name: L('Meteorito!', 'Meteorite!'),      icon: '☄️', desc: L('Um meteorito caiu! Pedra e ferro em abundância.', 'A meteorite has fallen! Stone and iron aplenty.'), type: 'instant' },
  { id: 'festival', name: L('Festival', 'Festival'),        icon: '🎪', desc: L('Festival na cidade! Produção ×2 por 2 minutos.', 'Festival in town! Production ×2 for 2 minutes.'), type: 'buff', dur: 120, prod: 2 },
  { id: 'mercador', name: L('Mercador Errante', 'Wandering Merchant'), icon: '🧙', desc: L('Um mercador misterioso oferece um pacto...', 'A mysterious merchant offers a pact...'), type: 'offer' },
  { id: 'invasao',  name: L('Invasão!', 'Invasion!'),        icon: '👹', desc: L('Monstros invadem! Os próximos 15 inimigos valem ×3 ouro.', 'Monsters invade! The next 15 enemies are worth ×3 gold.'), type: 'invasion', count: 15 },
  { id: 'luavermelha', name: L('Lua Vermelha', 'Red Moon'), icon: '🌕', desc: L('A Lua Vermelha nasce. Dano ×3 por 90 segundos.', 'The Red Moon rises. Damage ×3 for 90 seconds.'), type: 'buff', dur: 90, dps: 3 },
];


// ===================================================================
// ==== EXPANSÃO: Mundo Vivo · Mascotes · Pesquisa · Mercado · NPCs ====
// ===================================================================

// ---- Mundo Vivo: calendário interno ----
// 1 hora de jogo = 50s reais → 1 dia de jogo = 20 min. Estação = 7 dias de jogo.
const WORLD_MIN_PER_SEC = 1.2;   // minutos de jogo por segundo real

const WORLD_DAY_START = 6;       // hora em que amanhece

const WORLD_NIGHT_START = 20;    // hora em que anoitece

const SEASON_DAYS = 7;


// mults: multiplicadores aplicados no motor enquanto a estação está ativa
const SEASONS = [
  { id: 'primavera', name: L('Primavera', 'Spring'), icon: '🌸', desc: L('+20% de coleta de materiais', '+20% material gathering'),        mults: { material: 1.2 } },
  { id: 'verao',     name: L('Verão', 'Summer'),     icon: '☀️', desc: L('+10% de produção de ouro', '+10% gold production'),            mults: { gold: 1.1 } },
  { id: 'outono',    name: L('Outono', 'Autumn'),    icon: '🍂', desc: L('+15% de conhecimento', '+15% knowledge'),                mults: { knowledge: 1.15 } },
  { id: 'inverno',   name: L('Inverno', 'Winter'),   icon: '❄️', desc: L('+15% de dano, −10% de ouro', '+15% damage, −10% gold'),              mults: { dps: 1.15, gold: 0.9 } },
];


// Climas: sorteados a cada poucas horas de jogo; `only`/`not` restringem por estação,
// `night: true` só ocorre à noite. Duração em horas de jogo (faixa [min, max]).
const WEATHERS = [
  { id: 'chuva',      name: L('Chuva', 'Rain'),      icon: '🌧️', weight: 30, hours: [2, 5], desc: L('+30% de materiais', '+30% materials'),                          mults: { material: 1.3 }, not: ['inverno'] },
  { id: 'tempestade', name: L('Tempestade', 'Storm'), icon: '⛈️', weight: 12, hours: [1, 3], desc: L('+60% energia, −10% de ouro', '+60% energy, −10% gold'),                 mults: { gold: 0.9 }, energy: 1.6 },
  { id: 'neve',       name: L('Neve', 'Snow'),       icon: '🌨️', weight: 30, hours: [2, 6], desc: L('+20% de chance de item', '+20% item drop chance'),                     drop: 0.2, only: ['inverno'] },
  { id: 'luacheia',   name: L('Lua Cheia', 'Full Moon'),  icon: '🌕', weight: 14, hours: [3, 6], desc: L('+25% de dano e monstros valem +20% de ouro', '+25% damage and monsters are worth +20% gold'),     mults: { dps: 1.25 }, killGold: 1.2, night: true },
  { id: 'eclipse',    name: L('Eclipse', 'Eclipse'),    icon: '🌑', weight: 3,  hours: [1, 2], desc: L('Conhecimento ×2 e XP de mascote +50%', 'Knowledge ×2 and pet XP +50%'),    mults: { knowledge: 2 }, petXp: 1.5 },
];
const WEATHERS_BY_ID = byId(WEATHERS);


// ---- Roadmap #8: inimigos temáticos por estação/clima (reflavor + leve mecânica, sem arte nova) ----
// `hpMult` empilha sobre enemyMaxHp; usa o mesmo sprite (e1-e8/boss.png) — a exclusividade é
// nome+ícone+HP, não arte nova (o projeto não tem sprite sheet extra pra isso ainda).
const SPECIAL_ENEMIES = {
  inverno:  { id: 'urso_gelo',  name: L('Urso de Gelo', 'Ice Bear'), icon: '🐻‍❄️', hpMult: 1.15, desc: L('Pelagem grossa do Inverno: +15% de vida', 'Thick Winter coat: +15% health') },
  luacheia: { id: 'lobisomem',  name: L('Lobisomem', 'Werewolf'),    icon: '🐺',    hpMult: 1.10, desc: L('Ataca em alcateia sob a Lua Cheia: +10% de vida', 'Attacks in packs under the Full Moon: +10% health') },
};

// Eclipse (clima raríssimo, weight 3): chance por onda de um chefe SURPRESA fora do múltiplo de 10.
const ECLIPSE_SECRET_BOSS_CHANCE = 0.12;


// ---- Roadmap #11: catálogo de "Monstros" pro Códex (categoria de completude) ----
const MONSTER_CODEX = [
  { id: 'grunt',           name: L('Inimigo Comum', 'Common Enemy'),            icon: '👹' },
  { id: 'chefe',           name: L('Chefe de Onda', 'Wave Boss'),            icon: '💀' },
  { id: 'urso_gelo',       name: L('Urso de Gelo', 'Ice Bear'),             icon: '🐻‍❄️' },
  { id: 'lobisomem',       name: L('Lobisomem', 'Werewolf'),                icon: '🐺' },
  { id: 'eclipse_secreto', name: L('Chefe Secreto do Eclipse', 'Secret Eclipse Boss'), icon: '🌑' },
];
