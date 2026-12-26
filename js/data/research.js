// ===== Dados: pesquisa =====


// ---- Pesquisa (árvore tecnológica) ----
// time em segundos REAIS. cost: know (conhecimento) + goldMult (ouro = enemyGold(maiorOnda)×goldMult,
// auto-escala como a Forja) + materiais fixos. req: pré-requisitos. unlock: mecânica nova (não só "+X%").
const RESEARCH_CATS = {
  prod:   { name: L('Produção', 'Production'),    icon: '🏭' },
  war:    { name: L('Combate', 'Combat'),     icon: '⚔️' },
  build:  { name: L('Construções', 'Buildings'), icon: '🏗️' },
  hero:   { name: L('Heróis', 'Heroes'),      icon: '🛡️' },
  prest:  { name: L('Prestígio', 'Prestige'),   icon: '✦' },
  auto:   { name: L('Automação', 'Automation'),   icon: '⚙️' },
  eco:    { name: L('Economia', 'Economy'),    icon: '💱' },
  magic:  { name: L('Magia', 'Magic'),       icon: '🔮' },
  cosmos: { name: L('Universo', 'Universe'),    icon: '🌌' },
};

const RESEARCH = [
  // Produção
  { id: 'metodos',      cat: 'prod',  name: L('Métodos de Produção', 'Production Methods'), icon: '📊', time: 300,    cost: { know: 15 },                              desc: L('+10% de produção global', '+10% global production'), mult: { gold: 1.10 } },
  { id: 'industria',    cat: 'prod',  name: L('Industrialização', 'Industrialization'),    icon: '🏭', time: 28800,  cost: { know: 120, goldMult: 60 },  req: ['metodos'],   desc: L('+25% de produção global', '+25% global production'), mult: { gold: 1.25 } },
  { id: 'logistica',    cat: 'prod',  name: L('Logística', 'Logistics'),           icon: '📦', time: 7200,   cost: { know: 60, madeira: 300 },   req: ['metodos'],   desc: L('Geradores custam −5%', 'Generators cost −5%'), genCost: 0.95 },
  // Combate
  { id: 'taticas',      cat: 'war',   name: L('Táticas de Guerra', 'War Tactics'),   icon: '🗺️', time: 1800,   cost: { know: 30 },                              desc: L('+15% de dano do time', '+15% team damage'), mult: { dps: 1.15 } },
  { id: 'balistica',    cat: 'war',   name: L('Balística', 'Ballistics'),           icon: '🏹', time: 7200,   cost: { know: 70, ferro: 120 },     req: ['taticas'],   desc: L('+6% de chance de achar equipamento', '+6% chance to find equipment'), drop: 0.06 },
  { id: 'cacada',       cat: 'war',   name: L('Caçada Ritual', 'Ritual Hunt'),       icon: '🩸', time: 28800,  cost: { know: 140, goldMult: 40 },  req: ['balistica'], desc: L('Monstros valem +20% de ouro', 'Monsters are worth +20% gold'), killGold: 1.2 },
  // Ramo exclusivo (#5): dois caminhos opostos após Caçada Ritual — só um pode ser concluído por run.
  { id: 'furia_sangue',  cat: 'war', name: L('Fúria de Sangue', 'Blood Fury'),      icon: '🩸', time: 86400,  cost: { know: 300, goldMult: 150 }, req: ['cacada'], exclusiveWith: ['disciplina_ferro'],
    desc: L('+25% de dano do time · −8% de chance de achar equipamento (tudo no ataque)', '+25% team damage · −8% chance to find equipment (all in on attack)'), mult: { dps: 1.25 }, drop: -0.08 },
  { id: 'disciplina_ferro', cat: 'war', name: L('Disciplina de Ferro', 'Iron Discipline'), icon: '🛡️', time: 86400, cost: { know: 300, goldMult: 150 }, req: ['cacada'], exclusiveWith: ['furia_sangue'],
    desc: L('+12% de chance de achar equipamento · −10% de dano do time (caça disciplinada)', '+12% chance to find equipment · −10% team damage (disciplined hunting)'), drop: 0.12, mult: { dps: 0.90 } },
  // Construções
  { id: 'engenharia',   cat: 'build', name: L('Engenharia Anã', 'Dwarven Engineering'),      icon: '⛏️', time: 7200,   cost: { know: 60, pedra: 400 },                  desc: L('Salas da Base custam −10%', 'Base rooms cost −10%'), roomCost: 0.9 },
  { id: 'urbanismo',    cat: 'build', name: L('Urbanismo Arcano', 'Arcane Urbanism'),    icon: '🏙️', time: 28800,  cost: { know: 150, madeira: 600, pedra: 600 }, req: ['engenharia'], desc: L('Sinergias de vizinhança da Base +25% mais fortes', 'Base neighbor synergies +25% stronger'), synergy: 1.25 },
  // Heróis
  { id: 'treinamento',  cat: 'hero',  name: L('Campo de Treino', 'Training Grounds'),     icon: '🎽', time: 1800,   cost: { know: 35 },                              desc: L('Níveis de herói custam −5%', 'Hero levels cost −5%'), heroCost: 0.95 },
  { id: 'quinto_slot',  cat: 'hero',  name: L('Formação Estendida', 'Extended Formation'),  icon: '🖐️', time: 86400,  cost: { know: 250, goldMult: 120 }, req: ['treinamento'], desc: L('Desbloqueia a 5ª vaga do Campo de Batalha', 'Unlocks the 5th Battlefield slot'), unlock: 'slot5' },
  // Prestígio
  { id: 'alma',         cat: 'prest', name: L('Estudo da Alma', 'Study of the Soul'),      icon: '🕯️', time: 28800,  cost: { know: 180 },                             desc: L('+10% de ganho de Essência', '+10% Essence gain'), essence: 1.10 },
  { id: 'memoria',      cat: 'prest', name: L('Memória Persistente', 'Persistent Memory'), icon: '🧬', time: 86400,  cost: { know: 350, goldMult: 150 }, req: ['alma'],     desc: L('Após o prestígio, você começa com 10 Aprendizes, 10 Minas e 10 Mercados', 'After prestige, you start with 10 Apprentices, 10 Mines and 10 Markets'), unlock: 'memoria' },
  // Automação
  { id: 'autocomprador', cat: 'auto', name: L('Autocomprador', 'Auto-buyer'),       icon: '🤖', time: 7200,   cost: { know: 90, goldMult: 30 },                desc: L('Compra automaticamente o gerador mais barato a cada 10s (liga/desliga em Ajustes)', 'Automatically buys the cheapest generator every 10s (toggle in Settings)'), unlock: 'autobuy' },
  { id: 'autoclique',   cat: 'auto',  name: L('Mão Fantasma', 'Phantom Hand'),        icon: '👻', time: 28800,  cost: { know: 160, goldMult: 80 }, req: ['autocomprador'], desc: L('Uma mão espectral clica na moeda por você (50% do seu clique, 1×/s)', 'A spectral hand clicks the coin for you (50% of your click, 1×/s)'), unlock: 'autoclick' },
  // Economia
  { id: 'comercio',     cat: 'eco',   name: L('Rotas de Comércio', 'Trade Routes'),   icon: '⚖️', time: 1800,   cost: { know: 40, goldMult: 15 },  req: ['metodos'],   desc: L('Abre o Mercado, para comprar e vender recursos', 'Opens the Market, to buy and sell resources'), unlock: 'market' },
  { id: 'cidade',       cat: 'eco',   name: L('Distrito da Cidade', 'City District'),  icon: '🏘️', time: 7200,   cost: { know: 90, madeira: 400, pedra: 300 }, req: ['comercio'], desc: L('Abre a Cidade e seus 5 moradores (mercador, ferreira, mago, alquimista, colecionador)', 'Opens the City and its 5 residents (merchant, smith, wizard, alchemist, collector)'), unlock: 'npcs' },
  { id: 'especulacao',  cat: 'eco',   name: L('Especulação', 'Speculation'),         icon: '📈', time: 28800,  cost: { know: 200, goldMult: 90 }, req: ['cidade'],    desc: L('Taxas do Mercado caem pela metade', 'Market fees are halved'), fee: 0.5 },
  // Ramo exclusivo (#5): dois caminhos opostos após Especulação — só um pode ser concluído por run.
  { id: 'monopolio',    cat: 'eco',   name: L('Monopólio Mercantil', 'Merchant Monopoly'), icon: '👑', time: 86400,  cost: { know: 400, goldMult: 200 }, req: ['especulacao'], exclusiveWith: ['redistribuicao'],
    desc: L('+40% de produção de ouro · heróis custam +20% (ganância sem freio)', '+40% gold production · heroes cost +20% (unchecked greed)'), mult: { gold: 1.40 }, heroCost: 1.20 },
  { id: 'redistribuicao', cat: 'eco', name: L('Redistribuição Justa', 'Fair Redistribution'), icon: '🤲', time: 86400,  cost: { know: 400, goldMult: 200 }, req: ['especulacao'], exclusiveWith: ['monopolio'],
    desc: L('Heróis custam −15% para nivelar · produção de ouro −10% (crescimento sustentável)', 'Heroes cost −15% to level · gold production −10% (sustainable growth)'), heroCost: 0.85, mult: { gold: 0.90 } },
  // Magia
  { id: 'domesticacao', cat: 'magic', name: L('Domesticação', 'Domestication'),        icon: '🐾', time: 300,    cost: { know: 20 },                              desc: L('Desbloqueia a Coruja 🦉 (mascote de conhecimento)', 'Unlocks the Owl 🦉 (knowledge pet)'), unlock: 'coruja' },
  { id: 'vinculo',      cat: 'magic', name: L('Vínculo Animal', 'Animal Bond'),      icon: '💞', time: 28800,  cost: { know: 150 },               req: ['domesticacao'], desc: L('Permite 2 mascotes ativos ao mesmo tempo', 'Allows 2 active pets at the same time'), unlock: 'petslot2' },
  { id: 'alquimia',     cat: 'magic', name: L('Alquimia Maior', 'Greater Alchemy'),      icon: '⚗️', time: 28800,  cost: { know: 180, cristal: 8 },   req: ['cidade'],    desc: L('Poções da Alquimista duram o dobro', 'The Alchemist\'s potions last twice as long'), potion: 2 },
  // Universo
  { id: 'astronomia',   cat: 'cosmos', name: L('Astronomia', 'Astronomy'),         icon: '🔭', time: 1800,   cost: { know: 45 },                              desc: L('Prevê o próximo clima no calendário do mundo', 'Forecasts the next weather on the world calendar'), unlock: 'forecast' },
  { id: 'portais',      cat: 'cosmos', name: L('Portais Estelares', 'Stellar Portals'),  icon: '🌀', time: 259200, cost: { know: 800, goldMult: 400, cristal: 20 }, req: ['astronomia', 'alma'], desc: L('Chefes derrotados durante um eclipse dão +1 ✦ Essência', 'Bosses defeated during an eclipse give +1 ✦ Essence'), unlock: 'eclipseBoss' },
];
const RESEARCH_BY_ID = byId(RESEARCH);

const RESEARCH_QUEUE_MAX = 3;

const RESEARCH_CANCEL_REFUND = 0.5;

// Pesquisa 2.0 (#5): com ramos exclusivos, nunca dá pra concluir TODAS as pesquisas — cada par
// `exclusiveWith` só permite uma das duas. Máximo completável = total − metade das que têm par.
// AUDIT O5: consumido por ACHIEVEMENTS.rs3.check/progress (declarado ANTES, mais acima neste arquivo)
// — só funciona porque o `check`/`progress` de rs3 são funções fechadas sobre esta const, chamadas
// bem depois de todos os dados já terem rodado. Mover essa referência pra fora de uma função (avaliação
// direta no objeto) quebraria com ReferenceError por causa da ordem de declaração.
const RESEARCH_MAX_COMPLETABLE = RESEARCH.length - RESEARCH.filter(r => r.exclusiveWith).length / 2;
