// ===== Dados: pesquisa =====


// ---- Pesquisa (árvore tecnológica) ----
// time em segundos REAIS. cost: know (conhecimento) + goldMult (ouro = enemyGold(maiorOnda)×goldMult,
// auto-escala como a Forja) + materiais fixos. req: pré-requisitos. unlock: mecânica nova (não só "+X%").
const RESEARCH_CATS = {
  prod:   { name: 'Produção',    icon: '🏭' },
  war:    { name: 'Combate',     icon: '⚔️' },
  build:  { name: 'Construções', icon: '🏗️' },
  hero:   { name: 'Heróis',      icon: '🛡️' },
  prest:  { name: 'Prestígio',   icon: '✦' },
  auto:   { name: 'Automação',   icon: '⚙️' },
  eco:    { name: 'Economia',    icon: '💱' },
  magic:  { name: 'Magia',       icon: '🔮' },
  cosmos: { name: 'Universo',    icon: '🌌' },
};

const RESEARCH = [
  // Produção
  { id: 'metodos',      cat: 'prod',  name: 'Métodos de Produção', icon: '📊', time: 300,    cost: { know: 15 },                              desc: '+10% de produção global', mult: { gold: 1.10 } },
  { id: 'industria',    cat: 'prod',  name: 'Industrialização',    icon: '🏭', time: 28800,  cost: { know: 120, goldMult: 60 },  req: ['metodos'],   desc: '+25% de produção global', mult: { gold: 1.25 } },
  { id: 'logistica',    cat: 'prod',  name: 'Logística',           icon: '📦', time: 7200,   cost: { know: 60, madeira: 300 },   req: ['metodos'],   desc: 'Geradores custam −5%', genCost: 0.95 },
  // Combate
  { id: 'taticas',      cat: 'war',   name: 'Táticas de Guerra',   icon: '🗺️', time: 1800,   cost: { know: 30 },                              desc: '+15% de dano do time', mult: { dps: 1.15 } },
  { id: 'balistica',    cat: 'war',   name: 'Balística',           icon: '🏹', time: 7200,   cost: { know: 70, ferro: 120 },     req: ['taticas'],   desc: '+6% de chance de achar equipamento', drop: 0.06 },
  { id: 'cacada',       cat: 'war',   name: 'Caçada Ritual',       icon: '🩸', time: 28800,  cost: { know: 140, goldMult: 40 },  req: ['balistica'], desc: 'Monstros valem +20% de ouro', killGold: 1.2 },
  // Ramo exclusivo (#5): dois caminhos opostos após Caçada Ritual — só um pode ser concluído por run.
  { id: 'furia_sangue',  cat: 'war', name: 'Fúria de Sangue',      icon: '🩸', time: 86400,  cost: { know: 300, goldMult: 150 }, req: ['cacada'], exclusiveWith: ['disciplina_ferro'],
    desc: '+25% de dano do time · −8% de chance de achar equipamento (tudo no ataque)', mult: { dps: 1.25 }, drop: -0.08 },
  { id: 'disciplina_ferro', cat: 'war', name: 'Disciplina de Ferro', icon: '🛡️', time: 86400, cost: { know: 300, goldMult: 150 }, req: ['cacada'], exclusiveWith: ['furia_sangue'],
    desc: '+12% de chance de achar equipamento · −10% de dano do time (caça disciplinada)', drop: 0.12, mult: { dps: 0.90 } },
  // Construções
  { id: 'engenharia',   cat: 'build', name: 'Engenharia Anã',      icon: '⛏️', time: 7200,   cost: { know: 60, pedra: 400 },                  desc: 'Salas da Base custam −10%', roomCost: 0.9 },
  { id: 'urbanismo',    cat: 'build', name: 'Urbanismo Arcano',    icon: '🏙️', time: 28800,  cost: { know: 150, madeira: 600, pedra: 600 }, req: ['engenharia'], desc: 'Sinergias de vizinhança da Base +25% mais fortes', synergy: 1.25 },
  // Heróis
  { id: 'treinamento',  cat: 'hero',  name: 'Campo de Treino',     icon: '🎽', time: 1800,   cost: { know: 35 },                              desc: 'Níveis de herói custam −5%', heroCost: 0.95 },
  { id: 'quinto_slot',  cat: 'hero',  name: 'Formação Estendida',  icon: '🖐️', time: 86400,  cost: { know: 250, goldMult: 120 }, req: ['treinamento'], desc: 'Desbloqueia a 5ª vaga do Campo de Batalha', unlock: 'slot5' },
  // Prestígio
  { id: 'alma',         cat: 'prest', name: 'Estudo da Alma',      icon: '🕯️', time: 28800,  cost: { know: 180 },                             desc: '+10% de ganho de Essência', essence: 1.10 },
  { id: 'memoria',      cat: 'prest', name: 'Memória Persistente', icon: '🧬', time: 86400,  cost: { know: 350, goldMult: 150 }, req: ['alma'],     desc: 'Após o prestígio, você começa com 10 Aprendizes, 10 Minas e 10 Mercados', unlock: 'memoria' },
  // Automação
  { id: 'autocomprador', cat: 'auto', name: 'Autocomprador',       icon: '🤖', time: 7200,   cost: { know: 90, goldMult: 30 },                desc: 'Compra automaticamente o gerador mais barato a cada 10s (liga/desliga em Ajustes)', unlock: 'autobuy' },
  { id: 'autoclique',   cat: 'auto',  name: 'Mão Fantasma',        icon: '👻', time: 28800,  cost: { know: 160, goldMult: 80 }, req: ['autocomprador'], desc: 'Uma mão espectral clica na moeda por você (50% do seu clique, 1×/s)', unlock: 'autoclick' },
  // Economia
  { id: 'comercio',     cat: 'eco',   name: 'Rotas de Comércio',   icon: '⚖️', time: 1800,   cost: { know: 40, goldMult: 15 },  req: ['metodos'],   desc: 'Desbloqueia o MERCADO — compre e venda recursos com preços vivos', unlock: 'market' },
  { id: 'cidade',       cat: 'eco',   name: 'Distrito da Cidade',  icon: '🏘️', time: 7200,   cost: { know: 90, madeira: 400, pedra: 300 }, req: ['comercio'], desc: 'Desbloqueia a CIDADE e seus 5 moradores (mercador, ferreira, mago, alquimista, colecionador)', unlock: 'npcs' },
  { id: 'especulacao',  cat: 'eco',   name: 'Especulação',         icon: '📈', time: 28800,  cost: { know: 200, goldMult: 90 }, req: ['cidade'],    desc: 'Taxas do Mercado caem pela metade', fee: 0.5 },
  // Ramo exclusivo (#5): dois caminhos opostos após Especulação — só um pode ser concluído por run.
  { id: 'monopolio',    cat: 'eco',   name: 'Monopólio Mercantil', icon: '👑', time: 86400,  cost: { know: 400, goldMult: 200 }, req: ['especulacao'], exclusiveWith: ['redistribuicao'],
    desc: '+40% de produção de ouro · heróis custam +20% (ganância sem freio)', mult: { gold: 1.40 }, heroCost: 1.20 },
  { id: 'redistribuicao', cat: 'eco', name: 'Redistribuição Justa', icon: '🤲', time: 86400,  cost: { know: 400, goldMult: 200 }, req: ['especulacao'], exclusiveWith: ['monopolio'],
    desc: 'Heróis custam −15% para nivelar · produção de ouro −10% (crescimento sustentável)', heroCost: 0.85, mult: { gold: 0.90 } },
  // Magia
  { id: 'domesticacao', cat: 'magic', name: 'Domesticação',        icon: '🐾', time: 300,    cost: { know: 20 },                              desc: 'Desbloqueia a Coruja 🦉 (mascote de conhecimento)', unlock: 'coruja' },
  { id: 'vinculo',      cat: 'magic', name: 'Vínculo Animal',      icon: '💞', time: 28800,  cost: { know: 150 },               req: ['domesticacao'], desc: 'Permite 2 mascotes ativos ao mesmo tempo', unlock: 'petslot2' },
  { id: 'alquimia',     cat: 'magic', name: 'Alquimia Maior',      icon: '⚗️', time: 28800,  cost: { know: 180, cristal: 8 },   req: ['cidade'],    desc: 'Poções da Alquimista duram o dobro', potion: 2 },
  // Universo
  { id: 'astronomia',   cat: 'cosmos', name: 'Astronomia',         icon: '🔭', time: 1800,   cost: { know: 45 },                              desc: 'Prevê o próximo clima no calendário do mundo', unlock: 'forecast' },
  { id: 'portais',      cat: 'cosmos', name: 'Portais Estelares',  icon: '🌀', time: 259200, cost: { know: 800, goldMult: 400, cristal: 20 }, req: ['astronomia', 'alma'], desc: 'Chefes derrotados durante um ECLIPSE dão +1 ✦ Essência', unlock: 'eclipseBoss' },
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
