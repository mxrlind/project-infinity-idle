// ===== Dados: mundo, clima, eventos e bestiário =====


// ---- Eventos mundiais (Fase 6) ----
const WORLD_EVENTS = [
  { id: 'meteoro',  name: 'Meteorito!',      icon: '☄️', desc: 'Um meteorito caiu! Pedra e ferro em abundância.', type: 'instant' },
  { id: 'festival', name: 'Festival',        icon: '🎪', desc: 'Festival na cidade! Produção ×2 por 2 minutos.', type: 'buff', dur: 120, prod: 2 },
  { id: 'mercador', name: 'Mercador Errante', icon: '🧙', desc: 'Um mercador misterioso oferece um pacto...', type: 'offer' },
  { id: 'invasao',  name: 'Invasão!',        icon: '👹', desc: 'Monstros invadem! Os próximos 15 inimigos valem ×3 ouro.', type: 'invasion', count: 15 },
  { id: 'luavermelha', name: 'Lua Vermelha', icon: '🌕', desc: 'A Lua Vermelha nasce. Dano ×3 por 90 segundos.', type: 'buff', dur: 90, dps: 3 },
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
  { id: 'primavera', name: 'Primavera', icon: '🌸', desc: '+20% de coleta de materiais',        mults: { material: 1.2 } },
  { id: 'verao',     name: 'Verão',     icon: '☀️', desc: '+10% de produção de ouro',            mults: { gold: 1.1 } },
  { id: 'outono',    name: 'Outono',    icon: '🍂', desc: '+15% de conhecimento',                mults: { knowledge: 1.15 } },
  { id: 'inverno',   name: 'Inverno',   icon: '❄️', desc: '+15% de dano, −10% de ouro',              mults: { dps: 1.15, gold: 0.9 } },
];


// Climas: sorteados a cada poucas horas de jogo; `only`/`not` restringem por estação,
// `night: true` só ocorre à noite. Duração em horas de jogo (faixa [min, max]).
const WEATHERS = [
  { id: 'chuva',      name: 'Chuva',      icon: '🌧️', weight: 30, hours: [2, 5], desc: '+30% de materiais',                          mults: { material: 1.3 }, not: ['inverno'] },
  { id: 'tempestade', name: 'Tempestade', icon: '⛈️', weight: 12, hours: [1, 3], desc: '+60% energia, −10% de ouro',                 mults: { gold: 0.9 }, energy: 1.6 },
  { id: 'neve',       name: 'Neve',       icon: '🌨️', weight: 30, hours: [2, 6], desc: '+20% de chance de item',                     drop: 0.2, only: ['inverno'] },
  { id: 'luacheia',   name: 'Lua Cheia',  icon: '🌕', weight: 14, hours: [3, 6], desc: '+25% de dano e monstros valem +20% de ouro',     mults: { dps: 1.25 }, killGold: 1.2, night: true },
  { id: 'eclipse',    name: 'Eclipse',    icon: '🌑', weight: 3,  hours: [1, 2], desc: 'Conhecimento ×2 e XP de mascote +50%',    mults: { knowledge: 2 }, petXp: 1.5 },
];
const WEATHERS_BY_ID = byId(WEATHERS);


// ---- Roadmap #8: inimigos temáticos por estação/clima (reflavor + leve mecânica, sem arte nova) ----
// `hpMult` empilha sobre enemyMaxHp; usa o mesmo sprite (e1-e8/boss.png) — a exclusividade é
// nome+ícone+HP, não arte nova (o projeto não tem sprite sheet extra pra isso ainda).
const SPECIAL_ENEMIES = {
  inverno:  { id: 'urso_gelo',  name: 'Urso de Gelo', icon: '🐻‍❄️', hpMult: 1.15, desc: 'Pelagem grossa do Inverno: +15% de vida' },
  luacheia: { id: 'lobisomem',  name: 'Lobisomem',    icon: '🐺',    hpMult: 1.10, desc: 'Ataca em alcateia sob a Lua Cheia: +10% de vida' },
};

// Eclipse (clima raríssimo, weight 3): chance por onda de um chefe SURPRESA fora do múltiplo de 10.
const ECLIPSE_SECRET_BOSS_CHANCE = 0.12;


// ---- Roadmap #11: catálogo de "Monstros" pro Códex (categoria de completude) ----
const MONSTER_CODEX = [
  { id: 'grunt',           name: 'Inimigo Comum',            icon: '👹' },
  { id: 'chefe',           name: 'Chefe de Onda',            icon: '💀' },
  { id: 'urso_gelo',       name: 'Urso de Gelo',             icon: '🐻‍❄️' },
  { id: 'lobisomem',       name: 'Lobisomem',                icon: '🐺' },
  { id: 'eclipse_secreto', name: 'Chefe Secreto do Eclipse', icon: '🌑' },
];
