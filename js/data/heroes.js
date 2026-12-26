// ===== Dados: heróis, papéis, arquétipos e sinergias de time =====


// ---- Heróis (NPCs com personalidade) ----
// Escada de contratação: cada herói custa ~20–30× o anterior. Os seis últimos foram barateados —
// a escada tinha degraus de 27× a 44×, e o salto Thora(2,2M) → Vex(60M) era o que criava a parede
// mais longa da run: por volta da onda 30 o time chegava ao teto dos 3 heróis disponíveis e ficava
// ~25 minutos sem NENHUMA compra de combate possível enquanto juntava o 4º. Degraus mais parelhos
// mantêm a sensação de conquista sem o vácuo.
// kingdom/element (#2 Sinergia de Composição): camadas ORTOGONAIS extras a class/archetype/role,
// usadas por TEAM_SYNERGIES (ver abaixo) e, o reino, pela Guilda (KINGDOMS em data/guild.js). solar=4 heróis (bran+sera+io+kael, o quarteto exato
// cabe nos FIELD_SLOTS), selvagem=3 (thora+vex+nyx), arcano=3 (magnus+lyra+orin).
const HEROES = [
  { id: 'bran', name: 'Bran', title: 'Escudeiro Teimoso', icon: '🛡️', baseCost: 200, baseDps: 4, class: 'tank', archetype: 'paladino', role: 'tank', kingdom: 'solar', element: 'sagrado',
    story: 'Ex-fazendeiro que decidiu que porcos não revidam, mas monstros sim.',
    lines: ['Meu escudo já foi uma porta de celeiro. Ainda range.', 'Se eu cair, me levantem. De novo.', 'Um dia serei cavaleiro. Hoje, aparo pancadas.'] },
  { id: 'lyra', name: 'Lyra', title: 'Arqueira do Crepúsculo', icon: '🏹', baseCost: 4e3, baseDps: 22, class: 'dps', archetype: 'arqueiro', role: 'duelista', kingdom: 'arcano', element: 'sombra',
    story: 'Nunca errou um alvo. Uma vez errou de propósito e ainda se arrepende.',
    lines: ['Vejo o ponto fraco daqui.', 'Uma flecha, uma história encerrada.', 'O vento me deve favores.'] },
  { id: 'magnus', name: 'Magnus', title: 'Mago Distraído', icon: '🔮', baseCost: 90e3, baseDps: 160, class: 'support', archetype: 'mago', role: 'mago', kingdom: 'arcano', element: 'fogo',
    story: 'Esqueceu mais feitiços do que a maioria dos magos aprendeu. Alguns explodem sozinhos.',
    lines: ['Hmm? Ah sim, a bola de fogo. Onde deixei mesmo...', 'A magia é 90% memória. Estou perdido.', 'Isso vai fazer BUM. Provavelmente.'] },
  { id: 'thora', name: 'Thora', title: 'Berserker Sorridente', icon: '🪓', baseCost: 2.2e6, baseDps: 1.3e3, class: 'dps', archetype: 'duelista', role: 'berserker', kingdom: 'selvagem', element: 'raio',
    story: 'Sorri durante a batalha. Os inimigos acham isso profundamente perturbador.',
    lines: ['HAHA! Mais! MAIS!', 'Meu machado tem nome: Segunda-feira.', 'Dor é só fraqueza fazendo cócegas.'] },
  { id: 'vex', name: 'Vex', title: 'Assassino Pontual', icon: '🗡️', baseCost: 40e6, baseDps: 11e3, class: 'dps', archetype: 'assassino', role: 'assassino', kingdom: 'selvagem', element: 'sombra',
    story: 'Chega sempre três segundos antes do necessário. Ninguém sabe como.',
    lines: ['Você não me viu. Ninguém nunca vê.', 'Contratos são sagrados. Alvos, nem tanto.', '...', ], },
  { id: 'sera', name: 'Seraphine', title: 'Paladina Radiante', icon: '✨', baseCost: 900e6, baseDps: 95e3, class: 'support', archetype: 'paladino', role: 'bardo', kingdom: 'solar', element: 'sagrado',
    story: 'Sua luz cega aliados desavisados. Ela pede desculpas. Sempre.',
    lines: ['A luz cobra caro, mas paga em dobro.', 'Perdão pela claridade. De novo.', 'Nenhuma sombra resiste para sempre.'] },
  { id: 'nyx', name: 'Nyx', title: 'Necromante Aposentada', icon: '💀', baseCost: 22e9, baseDps: 1.1e6, reqPrestige: 1, class: 'tank', archetype: 'necromante', role: 'necromante', kingdom: 'selvagem', element: 'sombra',
    story: 'Saiu da aposentadoria porque o plano de previdência do Além faliu.',
    lines: ['Os mortos trabalham de graça. Aprendam.', 'Aposentadoria era tediosa demais.', 'Todo fim é só um contrato renovável.'] },
  { id: 'io', name: 'Io', title: 'Golem de Areia Antiga', icon: '🗿', baseCost: 600e9, baseDps: 1.4e7, reqPrestige: 2, class: 'tank', archetype: 'paladino', role: 'tank', kingdom: 'solar', element: 'sagrado',
    story: 'Construído para guardar um templo que ninguém mais lembra onde fica. Ainda guarda.',
    lines: ['Areia não esquece. Eu também não.', 'Mil anos de pé. Nem uma rachadura.', 'Templo? Que templo?'] },
  { id: 'kael', name: 'Kael', title: 'Duelista Relâmpago', icon: '⚡', baseCost: 17e12, baseDps: 1.8e8, reqPrestige: 2, class: 'dps', archetype: 'duelista', role: 'duelista', kingdom: 'solar', element: 'raio',
    story: 'Vence duelos antes do oponente perceber que começaram.',
    lines: ['Já acabou. Você só não viu.', 'Rápido demais pra ter medo.', 'Relâmpago não erra duas vezes.'] },
  { id: 'orin', name: 'Orin', title: 'Bardo do Fim dos Tempos', icon: '🕊️', baseCost: 500e12, baseDps: 2.3e9, reqPrestige: 3, class: 'support', archetype: 'mago', role: 'bardo', kingdom: 'arcano', element: 'gelo',
    story: 'Canta a mesma canção desde antes do primeiro prestígio. Ainda não chegou ao refrão.',
    lines: ['Essa música ainda não acabou. Nem vai.', 'Toda batalha precisa de trilha sonora.', 'Já vi isso terminar. E recomeçar.'] },
];

const HEROES_BY_ID = byId(HEROES);

const HERO_LVL_COST_MULT = 1.08;

// A cada 18 níveis, DPS ×2. Era 25, o que tornava o combate MATEMATICAMENTE insustentável: o HP do
// inimigo cresce ×1,45/onda (×41 a cada 10 ondas), mas com marco 25 subir o DPS ×41 exigia ~111
// níveis, ou ×2200 de ouro (1,08^111), enquanto a renda cresce só ×33 nas mesmas 10 ondas — a
// divergência era permanente e crescente, e com o time inteiro no nível 80 o chefe da onda 75 ainda
// pedia 50.000× mais DPS do que qualquer investimento entregava. Com marco 18 as mesmas ×41 custam
// ~1,08^96 ≈ ×490: o combate ainda anda ATRÁS da economia (490 contra 33, que é o que mantém os
// geradores como espinha dorsal e o nível de herói como compra concorrente), mas dentro do alcance
// do crescimento exponencial da produção, em vez de fora dele para sempre.
// Testado no simulador (tests/sim.html): 10 e 13 invertem o problema — o combate vira a economia
// inteira e a run dispara pra onda 400+ em duas horas; 25 mantém a parede impossível.
const HERO_MILESTONE = 18;


// ---- Classes e Campo de Batalha (sinergia de time) ----
// Cada herói pertence a uma classe. Só heróis alocados num slot de campo lutam (fieldSlot !== null);
// o resto fica na Reserva, sem contribuir DPS. O bônus de sinergia cresce conforme a composição
// do campo se aproxima da proporção-alvo (1 tank : 2 dps : 1 suporte) — contínuo, não binário.
const HERO_CLASSES = {
  tank:    { name: 'Tanque',  icon: '🛡️', color: '#4fa8d8' },
  dps:     { name: 'Dano',    icon: '⚔️', color: '#ff6b5e' },
  support: { name: 'Suporte', icon: '✨', color: '#5fbf6b' },
};


const FIELD_SLOTS = 4;

const SYNERGY_TARGET = { tank: 0.25, dps: 0.5, support: 0.25 };


// ---- Especialização de classe (Arquétipo + Arma ideal) ----
// Cada herói tem um ARQUÉTIPO com uma ARMA IDEAL. Ao equipar (no slot 'arma') um item cujo
// wtype casa com a arma ideal, o herói ganha um PACOTE de especialização (multiplicadores que
// escalam com a RARIDADE da arma). Arma incompatível → só os atributos-base do item, sem bônus.
// Isso faz o jogador pensar em qual arma forjar para cada herói (não basta equipar qualquer coisa).
const WEAPON_TYPES = [
  { id: 'espada',   name: 'Espada',   icon: '⚔️' },
  { id: 'cajado',   name: 'Cajado',   icon: '🪄' },
  { id: 'arco',     name: 'Arco',     icon: '🏹' },
  { id: 'martelo',  name: 'Martelo',  icon: '🔨' },
  { id: 'adaga',    name: 'Adaga',    icon: '🗡️' },
  { id: 'grimorio', name: 'Grimório', icon: '📖' },
];
const WEAPON_TYPES_BY_ID = byId(WEAPON_TYPES);

// migração: itens antigos guardavam só o ícone — mapeia ícone → tipo para não perder especialização
const WEAPON_ICON_TO_TYPE = { '🗡️': 'adaga', '⚔️': 'espada', '🪄': 'cajado', '🔨': 'martelo', '🏹': 'arco', '📖': 'grimorio' };


// spec: frações-base (escaladas pela raridade da arma em Game.specScale: Comum×1 … Lendário×3)
//   dps  → DPS só deste herói      team → aura de DPS p/ todo o time   gold → ouro por abate
//   crit → chance de crítico       mat  → chance de material           speed → +DPS (ataques rápidos)
//   boss → +DPS extra (dano em área, sabor)   special → mecânica literal no combate
const ARCHETYPES = {
  duelista:   { name: 'Duelista',   icon: '⚔️', weapon: 'espada',
    spec: { dps: 0.60, team: 0.05, speed: 0.10 }, special: 'double',
    perks: ['Grande aumento de Ataque', 'Chance de ataque duplo ao clicar', 'Pequeno bônus de velocidade'] },
  mago:       { name: 'Mago',       icon: '🔮', weapon: 'cajado',
    spec: { dps: 0.70, speed: 0.12, boss: 0.20 }, special: 'aoe',
    perks: ['Muito mais Poder Mágico', 'Menor tempo entre ataques', 'Dano em área (bônus contra chefes)'] },
  arqueiro:   { name: 'Arqueiro',   icon: '🏹', weapon: 'arco',
    spec: { dps: 0.45, crit: 0.10, gold: 0.06 }, special: 'crit',
    perks: ['Maior Chance Crítica', 'Maior Alcance (+ouro por abate)', 'Ataques mais rápidos'] },
  paladino:   { name: 'Paladino',   icon: '🛡️', weapon: 'martelo',
    spec: { dps: 0.30, team: 0.12, gold: 0.05 }, special: 'aura',
    perks: ['Aura que reforça TODO o time', 'Defesa elevada (presença protetora)', 'Bênção de ouro'] },
  assassino:  { name: 'Assassino',  icon: '🗡️', weapon: 'adaga',
    spec: { dps: 0.55, crit: 0.12, speed: 0.10 }, special: 'execute',
    perks: ['Muito crítico', 'Ataques extremamente rápidos', 'Executa inimigos com pouca vida'] },
  necromante: { name: 'Necromante', icon: '💀', weapon: 'grimorio',
    spec: { dps: 0.65, mat: 0.10, team: 0.05 }, special: 'summon',
    perks: ['Invocações mais fortes (+dano)', 'Mais dano mágico', 'Colhe os caídos (+materiais)'] },
};


// ---- Papéis de combate (ROLE) ----
// Camada ORTOGONAL à classe/arquétipo: define a FUNÇÃO real de cada herói no combate.
// A classe (tank/dps/support) ainda alimenta o medidor de Sinergia; o arquétipo ainda decide a
// arma ideal. O role decide COMO o herói contribui no motor (ver Game.roleDpsMult / teamRoleEffects).
//   combat.selfDps → modificador do DPS PRÓPRIO do herói (pode ser negativo: tanques/bardos batem pouco)
//   combat.teamDps → aura: +% de DPS de TODO o time (somado entre heróis em campo)
//   combat.crit    → +chance de crítico do time (compartilha o teto FORGE_CRIT_CAP; vale no clique E no DPS idle)
//   combat.gold    → +ouro por abate      combat.research → +velocidade de pesquisa
//   combat.bossTime→ +segundos no tempo-limite de chefes (por herói)
//   combat.execute → executa inimigos comuns abaixo desta fração de vida
//   combat.aoe     → +DPS próprio em ondas comuns (dano em área; some contra chefe)
//   combat.armorPen→ o DPS deste herói ignora a armadura de chefes (semente para Chefes Inteligentes)
//   combat.summon  → invoca mortos: DPS EXTRA separado = DPS próprio × summon × (exército cresce c/ abates)
//   combat.rage    → +DPS próprio por segundo de luta (reseta ao abater); combat.rageMax = teto em segundos
const HERO_ROLES = {
  tank:       { name: 'Tanque',     icon: '🛡️', color: '#4fa8d8',
    tagline: 'Muralha: segura os chefes e concentra o fogo do time.',
    combat: { selfDps: -0.35, teamDps: 0.08, bossTime: 6 },
    perks: ['Provocação: +8% de dano de todo o time', 'Segura os chefes: +6s no tempo-limite', 'Dano próprio baixo — é um protetor, não um atacante'] },
  duelista:   { name: 'Duelista',   icon: '⚔️', color: '#ff6b5e',
    tagline: 'Alvo único: dano cirúrgico, crítico e velocidade.',
    combat: { selfDps: 0.60, crit: 0.06 },
    perks: ['+60% de dano próprio', '+6% de chance de crítico para o time', 'Domina o duelo de alvo único'] },
  mago:       { name: 'Mago',       icon: '🔮', color: '#b06fd8',
    tagline: 'Dano mágico: ignora armadura e atinge em área.',
    combat: { selfDps: 0.45, aoe: 0.30, armorPen: true },
    perks: ['+45% de dano mágico próprio', '+30% de dano em ondas comuns (área)', 'Ignora a armadura de chefes blindados'] },
  assassino:  { name: 'Assassino',  icon: '🗡️', color: '#c7c7d6',
    tagline: 'Frágil e explosivo: crítico altíssimo e execução.',
    combat: { selfDps: 0.35, crit: 0.12, execute: 0.12 },
    perks: ['+35% de dano próprio', '+12% de chance de crítico para o time', 'Executa inimigos comuns abaixo de 12% de vida'] },
  necromante: { name: 'Necromante', icon: '💀', color: '#5fbf6b',
    tagline: 'Invoca mortos: um exército que causa dano separado.',
    combat: { selfDps: 0.20, summon: 0.50 },
    perks: ['+20% de dano próprio', 'Invoca mortos: dano EXTRA separado do time', 'O exército fica mais forte a cada abate'] },
  bardo:      { name: 'Bardo',      icon: '🎵', color: '#e8a33d',
    tagline: 'Maestro: pouco dano, mas fortalece todo o grupo.',
    combat: { selfDps: -0.50, teamDps: 0.14, gold: 0.10, research: 0.15 },
    perks: ['+14% de dano de TODO o time', '+10% de ouro por abate', '+15% de velocidade de pesquisa'] },
  berserker:  { name: 'Berserker',  icon: '🪓', color: '#d84f4f',
    tagline: 'Fúria crescente: quanto mais longa a luta, mais forte.',
    combat: { selfDps: 0.20, rage: 0.05, rageMax: 24 },
    perks: ['Acumula fúria a cada segundo de luta (+5%/s)', 'No auge: +120% de dano próprio', 'Devastador contra chefes (lutas longas)'] },
};


// ---- Sinergia de time (medidor 0–100%) ----
// A % é derivada de: composição de classes (40) + campo cheio (25) + heróis com arma ideal (35).
// Cada faixa concede um bônus PROGRESSIVO em um sistema diferente; 100% ativa o Estado Perfeito.
const SYNERGY_TIERS = [
  { at: 20,  label: '+5% Ataque',        key: 'atk',  icon: '⚔️' },
  { at: 40,  label: '+10% Ouro/abate',   key: 'gold', icon: '💰' },
  { at: 60,  label: '+15% Produção',     key: 'prod', icon: '🏭' },
  { at: 80,  label: '+20% Sabedoria',    key: 'know', icon: '📘' },
  { at: 100, label: 'ESTADO PERFEITO',   key: 'mega', icon: '🌟' },
];

const SYNERGY_TIER_VAL = { atk: 0.05, gold: 0.10, prod: 0.15, know: 0.20 };

const SYNERGY_MEGA = { atk: 0.50, gold: 0.50, prod: 0.50, know: 0.50 }; // buff de 100%: tudo +50%

const SYNERGY_WEIGHTS = { comp: 40, fill: 25, spec: 35 };


// ---- Sinergia de Composição (#2) ----
// ORTOGONAL ao medidor 0–100% acima: conta reino/elemento/arma dos heróis EM CAMPO (não depende de
// gear equipado) e ativa bônus extra quando o time se agrupa em torno de um tema. `when` tem uma
// única chave (kingdom|element|weapon|roles) + `count` mínimo entre os FIELD_SLOTS heróis em campo.
// `roles` é especial: conta PAPÉIS distintos (não um papel específico), premia times versáteis.
// bonus.dps/gold/research/crit somam direto no mesmo acumulador de Game._roleEff (teamDps/gold/research/crit).
const TEAM_SYNERGIES = [
  { id: 'reino_solar',    name: 'Ordem Solar',          icon: '☀️', when: { kingdom: 'solar',    count: 4 }, bonus: { gold: 0.25 },
    desc: 'Bran + Sera + Io + Kael em campo: +25% de ouro por abate.' },
  { id: 'reino_selvagem', name: 'Alcateia Selvagem',    icon: '🐺', when: { kingdom: 'selvagem', count: 3 }, bonus: { dps: 0.20 },
    desc: '3 heróis do Reino Selvagem em campo: +20% de dano de todo o time.' },
  { id: 'reino_arcano',   name: 'Círculo Arcano',       icon: '🔮', when: { kingdom: 'arcano',   count: 3 }, bonus: { research: 0.20 },
    desc: '3 heróis do Reino Arcano em campo: +20% de velocidade de pesquisa.' },
  { id: 'sombra_x3',      name: 'Manto das Sombras',    icon: '🌑', when: { element: 'sombra',   count: 3 }, bonus: { crit: 0.15 },
    desc: '3 heróis do elemento Sombra em campo: +15% de crítico do time.' },
  { id: 'sagrado_x3',     name: 'Círculo Sagrado',      icon: '✨', when: { element: 'sagrado',  count: 3 }, bonus: { dps: 0.15 },
    desc: '3 heróis do elemento Sagrado em campo: +15% de dano de todo o time.' },
  { id: 'raio_x2',        name: 'Duo Fulminante',       icon: '⚡', when: { element: 'raio',     count: 2 }, bonus: { dps: 0.10 },
    desc: '2 heróis do elemento Raio em campo: +10% de dano de todo o time.' },
  { id: 'martelo_x3',     name: 'Linha de Frente',      icon: '🔨', when: { weapon: 'martelo',   count: 3 }, bonus: { gold: 0.10 },
    desc: '3 heróis de Martelo (arma ideal) em campo: +10% de ouro por abate.' },
  { id: 'equilibrado',    name: 'Esquadrão Equilibrado', icon: '⚖️', when: { roles: true,          count: 4 }, bonus: { dps: 0.10, gold: 0.10, research: 0.10 },
    desc: '4 papéis de combate DIFERENTES em campo: pequeno bônus em dano, ouro e pesquisa.' },
];
