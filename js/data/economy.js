// ===== Dados: geradores e upgrades =====


// ---- Geradores de ouro ----
const GENERATORS = [
  { id: 'aprendiz',   name: 'Aprendiz Coletor',    icon: '🪙', baseCost: 15,     prod: 0.5,   flavor: 'Cata moedas do chão com entusiasmo questionável.' },
  { id: 'mina',       name: 'Mina de Ouro',        icon: '⛏️', baseCost: 100,    prod: 4,     flavor: 'Buracos que cospem riqueza.' },
  { id: 'mercado',    name: 'Mercado',             icon: '🏪', baseCost: 1.2e3,  prod: 32,    flavor: 'Compre barato, venda caro, repita.' },
  { id: 'forja',      name: 'Forja',               icon: '🔥', baseCost: 14e3,   prod: 240,   flavor: 'Transforma suor em barras douradas.' },
  { id: 'banco',      name: 'Banco Anão',          icon: '🏦', baseCost: 160e3,  prod: 1.8e3, flavor: 'Juros compostos, literalmente escavados.' },
  { id: 'templo',     name: 'Templo Dourado',      icon: '🏛️', baseCost: 1.9e6,  prod: 14e3,  flavor: 'Dízimos fluem em uma só direção.' },
  { id: 'torre',      name: 'Torre Arcana',        icon: '🗼', baseCost: 24e6,   prod: 115e3, flavor: 'Transmuta tédio em ouro puro.' },
  // Os quatro últimos tiers tiveram a produção elevada. O custo/produção crescia ×1,53 por tier, o
  // que — somado ao fato de um gerador NOVO começar sem nenhum marco de ×2 enquanto os antigos já
  // acumulavam vários — deixava o payback do Portal/Santuário/Motor em 175s/259s/392s contra ~120s
  // dos iniciais. Ou seja: comprar o gerador recém-desbloqueado era sempre a PIOR compra do jogo, e o
  // jogador ótimo simplesmente ignorava metade do conteúdo de Produção. Agora o ratio cresce ×1,25
  // nos tiers de topo: continuam mais caros por unidade de ouro/s (a progressão é real), mas entram
  // na disputa em vez de serem armadilha.
  { id: 'portal',     name: 'Portal Dimensional',  icon: '🌀', baseCost: 320e6,  prod: 1.23e6, flavor: 'Importa riqueza de universos falidos.' },
  { id: 'santuario',  name: 'Santuário do Tempo',  icon: '⏳', baseCost: 4.5e9,  prod: 1.38e7, flavor: 'Cobra aluguel do passado e do futuro.' },
  { id: 'motor',      name: 'Motor Cósmico',       icon: '🌌', baseCost: 68e9,   prod: 1.67e8, flavor: 'Gira galáxias. As galáxias pagam.' },
  { id: 'singular',   name: 'Singularidade',       icon: '🕳️', baseCost: 1.2e12, prod: 2.35e9, flavor: 'Nem a luz escapa. O ouro muito menos.', reqPrestige: 1 },
];

const GEN_COST_MULT = 1.15;

const GEN_MILESTONE = 25; // a cada 25 unidades, produção ×2

// Índice id→def (AUDIT.md PARTE 12, P6): GENERATORS.find() rodava por unidade só pra achar a def do
// gerador, repetido em vários pontos do motor por tick. 11 itens é pouco, mas some com UPGRADES (31)
// e HEROES (10, chamado por herói/cálculo de DPS), a soma some — mapa construído uma vez no load.
const GENERATORS_BY_ID = byId(GENERATORS);


// ---- Upgrades ----
// type: 'click' (mult clique) | 'gen' (mult gerador) | 'global' (mult produção) | 'clickProd' (% da produção/s por clique)
const UPGRADES = [
  { id: 'luva1',   name: 'Luvas de Couro',       icon: '🧤', cost: 100,    type: 'click', mult: 2,    desc: 'Poder de clique ×2' },
  { id: 'luva2',   name: 'Luvas de Ferro',       icon: '🥊', cost: 2.5e3,  type: 'click', mult: 3,    desc: 'Poder de clique ×3' },
  { id: 'luva3',   name: 'Punhos Arcanos',       icon: '✊', cost: 120e3,  type: 'click', mult: 4,    desc: 'Poder de clique ×4' },
  { id: 'luva4',   name: 'Toque de Midas',       icon: '👑', cost: 40e6,   type: 'clickProd', pct: 0.01, desc: 'Cada clique ganha +1% da sua produção/s' },
  { id: 'luva5',   name: 'Mão do Infinito',      icon: '🌠', cost: 15e9,   type: 'clickProd', pct: 0.04, desc: 'Cada clique ganha +4% da sua produção/s' },

  { id: 'apr1',    name: 'Botas Novas',          icon: '👢', cost: 400,    type: 'gen', gen: 'aprendiz', mult: 2, desc: 'Aprendizes ×2' },
  { id: 'apr2',    name: 'Café Forte',           icon: '☕', cost: 8e3,    type: 'gen', gen: 'aprendiz', mult: 3, desc: 'Aprendizes ×3' },
  { id: 'mina1',   name: 'Picaretas de Aço',     icon: '⚒️', cost: 2e3,    type: 'gen', gen: 'mina', mult: 2, desc: 'Minas ×2' },
  { id: 'mina2',   name: 'Dinamite',             icon: '🧨', cost: 60e3,   type: 'gen', gen: 'mina', mult: 3, desc: 'Minas ×3' },
  { id: 'merc1',   name: 'Balanças Honestas*',   icon: '⚖️', cost: 25e3,   type: 'gen', gen: 'mercado', mult: 2, desc: 'Mercados ×2' },
  { id: 'merc2',   name: 'Rota de Caravanas',    icon: '🐪', cost: 700e3,  type: 'gen', gen: 'mercado', mult: 3, desc: 'Mercados ×3' },
  { id: 'forja1',  name: 'Foles Encantados',     icon: '💨', cost: 280e3,  type: 'gen', gen: 'forja', mult: 2, desc: 'Forjas ×2' },
  { id: 'forja2',  name: 'Fogo de Dragão',       icon: '🐉', cost: 9e6,    type: 'gen', gen: 'forja', mult: 3, desc: 'Forjas ×3' },
  { id: 'banco1',  name: 'Cofres Duplos',        icon: '🔐', cost: 3.2e6,  type: 'gen', gen: 'banco', mult: 2, desc: 'Bancos ×2' },
  { id: 'banco2',  name: 'Juros Malignos',       icon: '📈', cost: 90e6,   type: 'gen', gen: 'banco', mult: 3, desc: 'Bancos ×3' },
  { id: 'temp1',   name: 'Relíquias Sagradas',   icon: '📿', cost: 38e6,   type: 'gen', gen: 'templo', mult: 2, desc: 'Templos ×2' },
  { id: 'temp2',   name: 'Milagres Pagos',       icon: '🙏', cost: 1.1e9,  type: 'gen', gen: 'templo', mult: 3, desc: 'Templos ×3' },
  { id: 'torre1',  name: 'Grimórios Raros',      icon: '📕', cost: 480e6,  type: 'gen', gen: 'torre', mult: 2, desc: 'Torres ×2' },
  { id: 'torre2',  name: 'Pacto Estelar',        icon: '⭐', cost: 14e9,   type: 'gen', gen: 'torre', mult: 3, desc: 'Torres ×3' },
  { id: 'port1',   name: 'Âncoras Dimensionais', icon: '⚓', cost: 6.4e9,  type: 'gen', gen: 'portal', mult: 2, desc: 'Portais ×2' },
  { id: 'port2',   name: 'Alfândega do Vazio',   icon: '🛃', cost: 180e9,  type: 'gen', gen: 'portal', mult: 3, desc: 'Portais ×3' },
  { id: 'sant1',   name: 'Ampulheta Reversa',    icon: '⌛', cost: 90e9,   type: 'gen', gen: 'santuario', mult: 2, desc: 'Santuários ×2' },
  { id: 'sant2',   name: 'Dívida Temporal',      icon: '🕰️', cost: 2.6e12, type: 'gen', gen: 'santuario', mult: 3, desc: 'Santuários ×3' },
  { id: 'motor1',  name: 'Combustível Estelar',  icon: '☄️', cost: 1.4e12, type: 'gen', gen: 'motor', mult: 2, desc: 'Motores ×2' },
  { id: 'motor2',  name: 'Marcha Galáctica',     icon: '🌀', cost: 40e12,  type: 'gen', gen: 'motor', mult: 3, desc: 'Motores ×3' },
  { id: 'sing1',   name: 'Horizonte Duplo',      icon: '🌑', cost: 24e12,  type: 'gen', gen: 'singular', mult: 2, desc: 'Singularidades ×2' },

  { id: 'glob1',   name: 'Contabilidade Élfica', icon: '📜', cost: 50e3,   type: 'global', mult: 1.1,  desc: 'Toda produção +10%' },
  { id: 'glob2',   name: 'Bênção do Comércio',   icon: '🕊️', cost: 5e6,    type: 'global', mult: 1.15, desc: 'Toda produção +15%' },
  { id: 'glob3',   name: 'Sinergia Industrial',  icon: '⚙️', cost: 600e6,  type: 'global', mult: 1.2,  desc: 'Toda produção +20%' },
  { id: 'glob4',   name: 'Ordem Dourada',        icon: '🏵️', cost: 80e9,   type: 'global', mult: 1.25, desc: 'Toda produção +25%' },
  { id: 'glob5',   name: 'Lei da Abundância',    icon: '♾️', cost: 10e12,  type: 'global', mult: 1.3,  desc: 'Toda produção +30%' },
];

const UPGRADES_BY_ID = byId(UPGRADES);

// Baldes por tipo/gerador (AUDIT.md PARTE 12, P6): globalProdMult/genMult/clickPower filtravam os 31
// UPGRADES inteiros por `type` (e, no caso de gen, também por `gen`) TODA chamada — e essas funções
// são chamadas dezenas de vezes por tick (uma vez por gerador em goldPerSec/UI, clickPower a cada
// clique). Agrupar uma vez no load faz cada chamada iterar só os poucos itens do seu próprio grupo.
const UPGRADES_BY_TYPE = { global: [], click: [], clickProd: [] };

const UPGRADES_BY_GEN = {};
for (const u of UPGRADES) {
  if (u.type === 'gen') (UPGRADES_BY_GEN[u.gen] || (UPGRADES_BY_GEN[u.gen] = [])).push(u);
  else if (UPGRADES_BY_TYPE[u.type]) UPGRADES_BY_TYPE[u.type].push(u);
}
