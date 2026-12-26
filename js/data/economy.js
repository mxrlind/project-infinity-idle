// ===== Dados: geradores e upgrades =====


// ---- Geradores de ouro ----
const GENERATORS = [
  { id: 'aprendiz',   name: L('Aprendiz Coletor', 'Apprentice Collector'),    icon: '🪙', baseCost: 15,     prod: 0.5,   flavor: L('Cata moedas do chão com entusiasmo questionável.', 'Picks coins off the floor with questionable enthusiasm.') },
  { id: 'mina',       name: L('Mina de Ouro', 'Gold Mine'),        icon: '⛏️', baseCost: 100,    prod: 4,     flavor: L('Buracos que cospem riqueza.', 'Holes that spit out riches.') },
  { id: 'mercado',    name: L('Mercado', 'Market'),             icon: '🏪', baseCost: 1.2e3,  prod: 32,    flavor: L('Compre barato, venda caro, repita.', 'Buy low, sell high, repeat.') },
  { id: 'forja',      name: L('Forja', 'Forge'),               icon: '🔥', baseCost: 14e3,   prod: 240,   flavor: L('Transforma suor em barras douradas.', 'Turns sweat into golden bars.') },
  { id: 'banco',      name: L('Banco Anão', 'Dwarven Bank'),          icon: '🏦', baseCost: 160e3,  prod: 1.8e3, flavor: L('Juros compostos, literalmente escavados.', 'Compound interest, literally dug up.') },
  { id: 'templo',     name: L('Templo Dourado', 'Golden Temple'),      icon: '🏛️', baseCost: 1.9e6,  prod: 14e3,  flavor: L('Dízimos fluem em uma só direção.', 'Tithes flow in one direction only.') },
  { id: 'torre',      name: L('Torre Arcana', 'Arcane Tower'),        icon: '🗼', baseCost: 24e6,   prod: 115e3, flavor: L('Transmuta tédio em ouro puro.', 'Transmutes boredom into pure gold.') },
  // Os quatro últimos tiers tiveram a produção elevada. O custo/produção crescia ×1,53 por tier, o
  // que — somado ao fato de um gerador NOVO começar sem nenhum marco de ×2 enquanto os antigos já
  // acumulavam vários — deixava o payback do Portal/Santuário/Motor em 175s/259s/392s contra ~120s
  // dos iniciais. Ou seja: comprar o gerador recém-desbloqueado era sempre a PIOR compra do jogo, e o
  // jogador ótimo simplesmente ignorava metade do conteúdo de Produção. Agora o ratio cresce ×1,25
  // nos tiers de topo: continuam mais caros por unidade de ouro/s (a progressão é real), mas entram
  // na disputa em vez de serem armadilha.
  { id: 'portal',     name: L('Portal Dimensional', 'Dimensional Portal'),  icon: '🌀', baseCost: 320e6,  prod: 1.23e6, flavor: L('Importa riqueza de universos falidos.', 'Imports wealth from bankrupt universes.') },
  { id: 'santuario',  name: L('Santuário do Tempo', 'Time Sanctuary'),  icon: '⏳', baseCost: 4.5e9,  prod: 1.38e7, flavor: L('Cobra aluguel do passado e do futuro.', 'Charges rent to the past and the future.') },
  { id: 'motor',      name: L('Motor Cósmico', 'Cosmic Engine'),       icon: '🌌', baseCost: 68e9,   prod: 1.67e8, flavor: L('Gira galáxias. As galáxias pagam.', 'Spins galaxies. The galaxies pay.') },
  { id: 'singular',   name: L('Singularidade', 'Singularity'),       icon: '🕳️', baseCost: 1.2e12, prod: 2.35e9, flavor: L('Nem a luz escapa. O ouro muito menos.', 'Not even light escapes. Gold even less.'), reqPrestige: 1 },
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
  { id: 'luva1',   name: L('Luvas de Couro', 'Leather Gloves'),       icon: '🧤', cost: 100,    type: 'click', mult: 2,    desc: L('Poder de clique ×2', 'Click power ×2') },
  { id: 'luva2',   name: L('Luvas de Ferro', 'Iron Gloves'),       icon: '🥊', cost: 2.5e3,  type: 'click', mult: 3,    desc: L('Poder de clique ×3', 'Click power ×3') },
  { id: 'luva3',   name: L('Punhos Arcanos', 'Arcane Fists'),       icon: '✊', cost: 120e3,  type: 'click', mult: 4,    desc: L('Poder de clique ×4', 'Click power ×4') },
  { id: 'luva4',   name: L('Toque de Midas', 'Midas Touch'),       icon: '👑', cost: 40e6,   type: 'clickProd', pct: 0.01, desc: L('Cada clique ganha +1% da sua produção/s', 'Each click gains +1% of your production/s') },
  { id: 'luva5',   name: L('Mão do Infinito', 'Hand of Infinity'),      icon: '🌠', cost: 15e9,   type: 'clickProd', pct: 0.04, desc: L('Cada clique ganha +4% da sua produção/s', 'Each click gains +4% of your production/s') },

  { id: 'apr1',    name: L('Botas Novas', 'New Boots'),          icon: '👢', cost: 400,    type: 'gen', gen: 'aprendiz', mult: 2, desc: L('Aprendizes ×2', 'Apprentices ×2') },
  { id: 'apr2',    name: L('Café Forte', 'Strong Coffee'),           icon: '☕', cost: 8e3,    type: 'gen', gen: 'aprendiz', mult: 3, desc: L('Aprendizes ×3', 'Apprentices ×3') },
  { id: 'mina1',   name: L('Picaretas de Aço', 'Steel Pickaxes'),     icon: '⚒️', cost: 2e3,    type: 'gen', gen: 'mina', mult: 2, desc: L('Minas ×2', 'Mines ×2') },
  { id: 'mina2',   name: L('Dinamite', 'Dynamite'),             icon: '🧨', cost: 60e3,   type: 'gen', gen: 'mina', mult: 3, desc: L('Minas ×3', 'Mines ×3') },
  { id: 'merc1',   name: L('Balanças Honestas*', 'Honest Scales*'),   icon: '⚖️', cost: 25e3,   type: 'gen', gen: 'mercado', mult: 2, desc: L('Mercados ×2', 'Markets ×2') },
  { id: 'merc2',   name: L('Rota de Caravanas', 'Caravan Route'),    icon: '🐪', cost: 700e3,  type: 'gen', gen: 'mercado', mult: 3, desc: L('Mercados ×3', 'Markets ×3') },
  { id: 'forja1',  name: L('Foles Encantados', 'Enchanted Bellows'),     icon: '💨', cost: 280e3,  type: 'gen', gen: 'forja', mult: 2, desc: L('Forjas ×2', 'Forges ×2') },
  { id: 'forja2',  name: L('Fogo de Dragão', 'Dragon Fire'),       icon: '🐉', cost: 9e6,    type: 'gen', gen: 'forja', mult: 3, desc: L('Forjas ×3', 'Forges ×3') },
  { id: 'banco1',  name: L('Cofres Duplos', 'Double Vaults'),        icon: '🔐', cost: 3.2e6,  type: 'gen', gen: 'banco', mult: 2, desc: L('Bancos ×2', 'Banks ×2') },
  { id: 'banco2',  name: L('Juros Malignos', 'Wicked Interest'),       icon: '📈', cost: 90e6,   type: 'gen', gen: 'banco', mult: 3, desc: L('Bancos ×3', 'Banks ×3') },
  { id: 'temp1',   name: L('Relíquias Sagradas', 'Sacred Relics'),   icon: '📿', cost: 38e6,   type: 'gen', gen: 'templo', mult: 2, desc: L('Templos ×2', 'Temples ×2') },
  { id: 'temp2',   name: L('Milagres Pagos', 'Paid Miracles'),       icon: '🙏', cost: 1.1e9,  type: 'gen', gen: 'templo', mult: 3, desc: L('Templos ×3', 'Temples ×3') },
  { id: 'torre1',  name: L('Grimórios Raros', 'Rare Grimoires'),      icon: '📕', cost: 480e6,  type: 'gen', gen: 'torre', mult: 2, desc: L('Torres ×2', 'Towers ×2') },
  { id: 'torre2',  name: L('Pacto Estelar', 'Stellar Pact'),        icon: '⭐', cost: 14e9,   type: 'gen', gen: 'torre', mult: 3, desc: L('Torres ×3', 'Towers ×3') },
  { id: 'port1',   name: L('Âncoras Dimensionais', 'Dimensional Anchors'), icon: '⚓', cost: 6.4e9,  type: 'gen', gen: 'portal', mult: 2, desc: L('Portais ×2', 'Portals ×2') },
  { id: 'port2',   name: L('Alfândega do Vazio', 'Void Customs'),   icon: '🛃', cost: 180e9,  type: 'gen', gen: 'portal', mult: 3, desc: L('Portais ×3', 'Portals ×3') },
  { id: 'sant1',   name: L('Ampulheta Reversa', 'Reverse Hourglass'),    icon: '⌛', cost: 90e9,   type: 'gen', gen: 'santuario', mult: 2, desc: L('Santuários ×2', 'Sanctuaries ×2') },
  { id: 'sant2',   name: L('Dívida Temporal', 'Temporal Debt'),      icon: '🕰️', cost: 2.6e12, type: 'gen', gen: 'santuario', mult: 3, desc: L('Santuários ×3', 'Sanctuaries ×3') },
  { id: 'motor1',  name: L('Combustível Estelar', 'Stellar Fuel'),  icon: '☄️', cost: 1.4e12, type: 'gen', gen: 'motor', mult: 2, desc: L('Motores ×2', 'Engines ×2') },
  { id: 'motor2',  name: L('Marcha Galáctica', 'Galactic Gear'),     icon: '🌀', cost: 40e12,  type: 'gen', gen: 'motor', mult: 3, desc: L('Motores ×3', 'Engines ×3') },
  { id: 'sing1',   name: L('Horizonte Duplo', 'Double Horizon'),      icon: '🌑', cost: 24e12,  type: 'gen', gen: 'singular', mult: 2, desc: L('Singularidades ×2', 'Singularities ×2') },

  { id: 'glob1',   name: L('Contabilidade Élfica', 'Elven Bookkeeping'), icon: '📜', cost: 50e3,   type: 'global', mult: 1.1,  desc: L('Toda produção +10%', 'All production +10%') },
  { id: 'glob2',   name: L('Bênção do Comércio', 'Blessing of Trade'),   icon: '🕊️', cost: 5e6,    type: 'global', mult: 1.15, desc: L('Toda produção +15%', 'All production +15%') },
  { id: 'glob3',   name: L('Sinergia Industrial', 'Industrial Synergy'),  icon: '⚙️', cost: 600e6,  type: 'global', mult: 1.2,  desc: L('Toda produção +20%', 'All production +20%') },
  { id: 'glob4',   name: L('Ordem Dourada', 'Golden Order'),        icon: '🏵️', cost: 80e9,   type: 'global', mult: 1.25, desc: L('Toda produção +25%', 'All production +25%') },
  { id: 'glob5',   name: L('Lei da Abundância', 'Law of Abundance'),    icon: '♾️', cost: 10e12,  type: 'global', mult: 1.3,  desc: L('Toda produção +30%', 'All production +30%') },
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
