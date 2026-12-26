// ===== Dados: fases, Ascensão e Árvore do Mundo =====


// ---- Fases de progressão (desbloqueadas por ouro ganho na run, permanentes) ----
const PHASES = [
  { id: 1, name: L('O Despertar', 'The Awakening'),       at: 0 },
  { id: 2, name: L('Chamado às Armas', 'Call to Arms'),  at: 2500 },        // heróis + combate
  { id: 3, name: L('Fundações', 'Foundations'),         at: 200e3 },       // base
  { id: 4, name: L('Iluminação', 'Enlightenment'),        at: 10e6 },        // talentos
  { id: 5, name: L('Transcendência', 'Transcendence'),    at: 500e6 },       // prestígio
  { id: 6, name: L('Convergência', 'Convergence'),      at: 5e9 },         // eventos mundiais
  { id: 7, name: L('Estandartes do Norte', 'Banners of the North'), at: 500e9 },    // guilda
  // AUDIT D3 (2026-09-21): removida a Fase 8 (100T, "teaser megaprojetos") — nunca teve notificação em
  // updatePhases() nem qualquer conteúdo por trás, um beco sem saída pro jogador que chegasse lá. O
  // endgame declarado do jogo é a Árvore do Mundo + Ascensão (Roadmap #12/#13), sistemas que já existem
  // e não dependem de PHASES — desbloqueiam por prestígio/ascensão, não por ouro ganho na run.
];


// ---- Progressão em Camadas (roadmap #13) — Ascensão acima do Prestígio ----
// Run → Prestígio (existente) → Ascensão (aqui). Cada camada superior reseta a de baixo em troca
// de uma moeda mais rara e permanente. Config centralizada aqui; motor em engine/layers.js.
const ESSENCE_BONUS = 0.02;          // +2% de produção por ponto de Essência
// Freio do ganho: por volta de 2h de jogo todos os geradores destravam juntos e o ouro salta ~300×. Sem
// ele, os renascimentos viravam uma avalanche (um a cada 2 min, 4× a Essência cada). O freio fica no ganho,
// não no bônus, para não tirar nada de quem já tem Essência. Medido com Sim.run({ prestige: 1 }).
const ESSENCE_GAIN_KNEE = 100;       // até aqui o ganho é normal; daí em diante, raiz quadrada do excedente

const ASCENSION_ESSENCE_REQ = 50;    // essência mínima acumulada pra ganhar >=1 ponto de ascensão

const ASCENSION_PRESTIGE_REQ = 10;   // prestígios necessários (na camada atual) pra liberar o botão

const ASCENSION_BONUS_PER_POINT = 0.05; // +5% de produção/DPS/essência por ⬟, permanente — nunca reseta

const LAYERS = [
  { id: 'prestige', name: L('Prestígio', 'Prestige'), icon: '🌅', currency: 'essence', currencyIcon: '✦' },
  { id: 'ascension', name: L('Ascensão', 'Ascension'), icon: '🌌', currency: 'ascPoints', currencyIcon: '⬟',
    unlockAt: { prestiges: ASCENSION_PRESTIGE_REQ } },
];


// ---- Árvore do Mundo (roadmap #12) — sumidouro de longuíssimo prazo ----
// Consome essência (#13) + conhecimento — ambos persistem entre prestígios/ascensões — e madeira/cristal
// da run atual. Nível é permanente (nunca reseta, nem no prestígio nem na ascensão) e dá um bônus pequeno
// e permanente por nível; cruzar um estágio concede Pontos de Ascensão de presente, fechando o ciclo com
// #13 (drops → build → chefes → recursos → recomeço). Custos são uma aproximação inicial, ajustável por
// playtesting — mesmo espírito de "implementação parcial, por design" do #13. Motor em engine/worldtree.js.
const WORLD_TREE = {
  // AUDIT D1 (2026-09-21): bases 1.15/1.20/1.28/1.32 com estágios até nível 1000 exigiam recursos na
  // casa de 1e18-1e24+ nos últimos 2/3 estágios — muito além do que a run produz em qualquer curva
  // realista (essenceGain = (earned/1e8)^0.45). Bases achatadas (~1.06-1.10) e estágios reposicionados
  // (0/5/15/40/80/150) deixam o estágio final (🌌 Cósmica) difícil de alcançar, não impossível.
  maxLevel: 150,
  bonusPerLevel: 0.01,   // +1% de produção/DPS/essência por nível, cumulativo
  costAt(lvl) {
    return {
      essence:      Math.floor(1   * Math.pow(1.06,  lvl)),
      conhecimento: Math.floor(20  * Math.pow(1.07,  lvl)),
      madeira:      Math.floor(300 * Math.pow(1.085, lvl)),
      cristal:      Math.floor(25  * Math.pow(1.095, lvl)),
    };
  },
  stages: [
    { at: 0,   name: L('Broto', 'Sprout'),            icon: '🌱' },
    { at: 5,   name: L('Muda', 'Sapling'),             icon: '🌿' },
    { at: 15,  name: L('Árvore Jovem', 'Young Tree'),     icon: '🌳' },
    { at: 40,  name: L('Árvore Ancestral', 'Ancient Tree'), icon: '🌲' },
    { at: 80,  name: L('Árvore Gigante', 'Giant Tree'),   icon: '🌴' },
    { at: 150, name: L('Árvore Cósmica', 'Cosmic Tree'),   icon: '🌌' },
  ],
};
