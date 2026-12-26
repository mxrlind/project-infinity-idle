// ===== Dados: Metas do Dia =====


// ===== Metas do Dia (AUDIT item 10) — retenção diária =====
// Rotacionam por DATA REAL, não pelo dia do mundo (que dura 20min de jogo e giraria durante a mesma
// sessão, sem dar motivo pra voltar amanhã). A escolha é determinística pela data: todo mundo pega
// as mesmas metas no mesmo dia, sem servidor e sem gravar nada além do progresso local.
const DAILY_COUNT = 3;                 // metas por dia

const DAILY_STREAK_BONUS = 0.10;       // +10% de recompensa por dia consecutivo...

const DAILY_STREAK_MAX = 10;           // ...com teto em 10 dias (+100%)

const DAILY_COMPLETE_BONUS = 2.0;      // multiplicador do bônus por fechar as 3 do dia


// `req(S)` filtra metas que o jogador ainda não tem como cumprir — meta impossível é pior que meta
// nenhuma. `reward` é multiplicador sobre enemyGold(maxWave), então escala junto com o progresso.
const DAILY_GOALS = [
  { id: 'click',    icon: '👆', type: 'click',    n: [80, 200],  reward: 25,
    label: (n) => L(`Clicar ${fmt(n)} vezes na moeda`, `Click the coin ${fmt(n)} times`), req: () => true },
  { id: 'gen',      icon: '🏭', type: 'gen',      n: [15, 40],   reward: 30,
    label: (n) => L(`Comprar ${fmt(n)} geradores`, `Buy ${fmt(n)} generators`), req: () => true },
  { id: 'kill',     icon: '⚔️', type: 'kill',     n: [40, 120],  reward: 30,
    label: (n) => L(`Abater ${fmt(n)} inimigos`, `Kill ${fmt(n)} enemies`), req: (S) => S.unlocked.heroes },
  { id: 'boss',     icon: '👑', type: 'boss',     n: [3, 8],     reward: 45,
    label: (n) => L(`Derrotar ${fmt(n)} chefes`, `Defeat ${fmt(n)} bosses`), req: (S) => S.unlocked.heroes },
  { id: 'forge',    icon: '🔨', type: 'forge',    n: [3, 8],     reward: 40,
    label: (n) => L(`Forjar ${fmt(n)} equipamentos`, `Forge ${fmt(n)} items`), req: (S) => S.unlocked.base },
  { id: 'sell',     icon: '💱', type: 'sell',     n: [200, 600], reward: 35,
    // id da pesquisa que libera o Mercado é 'comercio' (unlock: 'market'), não 'mercado' — não existe
    // pesquisa com esse id. Com o id errado, req() nunca era true e essa meta nunca entrava no pool
    // de rollDailyGoals (daily.js), pra nenhum jogador, desde que o sistema existe (AUDIT.md, PARTE 12, item B2).
    label: (n) => L(`Vender ${fmt(n)} unidades no Mercado`, `Sell ${fmt(n)} units at the Market`), req: (S) => !!(S.research.done && S.research.done.comercio) },
  { id: 'research', icon: '🔬', type: 'research', n: [1, 3],     reward: 50,
    label: (n) => L(`Concluir ${fmt(n)} pesquisa${n > 1 ? 's' : ''}`, `Complete ${fmt(n)} research project${n > 1 ? 's' : ''}`), req: (S) => S.unlocked.talents },
  { id: 'feed',     icon: '🐾', type: 'feed',     n: [2, 5],     reward: 35,
    label: (n) => L(`Alimentar o mascote ${fmt(n)} vezes`, `Feed your pet ${fmt(n)} times`), req: (S) => Object.keys(S.pets.owned || {}).length > 0 },
  // AUDIT D7: 3 metas novas a partir de estatísticas que o jogo já rastreava (S.market.stats.bought,
  // S.npcs.requestsDone) ou de uma ação que ainda não tinha meta própria (subir nível de sala/Árvore
  // do Mundo — 'build' cobre os dois, mesmo espírito de investimento de longo prazo).
  { id: 'marketbuy', icon: '🛒', type: 'marketbuy', n: [150, 450], reward: 35,
    label: (n) => L(`Comprar ${fmt(n)} unidades no Mercado`, `Buy ${fmt(n)} units at the Market`), req: (S) => !!(S.research.done && S.research.done.comercio) },
  { id: 'request',  icon: '🗒️', type: 'request',  n: [1, 3],     reward: 40,
    label: (n) => L(`Entregar ${fmt(n)} pedido${n > 1 ? 's' : ''} de morador`, `Deliver ${fmt(n)} resident request${n > 1 ? 's' : ''}`), req: (S) => !!(S.research.done && S.research.done.cidade) },
  { id: 'build',    icon: '🏗️', type: 'build',    n: [2, 5],     reward: 35,
    label: (n) => L(`Subir ${fmt(n)} ${n > 1 ? L('níveis', 'levels') : L('nível', 'level')} de sala ou Árvore do Mundo`, `Gain ${fmt(n)} room or World Tree ${n > 1 ? L('níveis', 'levels') : L('nível', 'level')}`), req: (S) => S.unlocked.base },
];
const DAILY_GOALS_BY_ID = byId(DAILY_GOALS);
