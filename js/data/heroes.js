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
  { id: 'bran', name: 'Bran', title: L('Escudeiro Teimoso', 'Stubborn Squire'), icon: '🛡️', baseCost: 200, baseDps: 4, class: 'tank', archetype: 'paladino', role: 'tank', kingdom: 'solar', element: 'sagrado',
    story: L('Ex-fazendeiro que decidiu que porcos não revidam, mas monstros sim.', 'A former farmer who decided that pigs don\'t hit back, but monsters do.'),
    lines: [L('Meu escudo já foi uma porta de celeiro. Ainda range.', 'My shield used to be a barn door. It still creaks.'), L('Se eu cair, me levantem. De novo.', 'If I fall, pick me up. Again.'), L('Um dia serei cavaleiro. Hoje, aparo pancadas.', 'One day I\'ll be a knight. Today, I take the hits.')] },
  { id: 'lyra', name: 'Lyra', title: L('Arqueira do Crepúsculo', 'Twilight Archer'), icon: '🏹', baseCost: 4e3, baseDps: 22, class: 'dps', archetype: 'arqueiro', role: 'duelista', kingdom: 'arcano', element: 'sombra',
    story: L('Nunca errou um alvo. Uma vez errou de propósito e ainda se arrepende.', 'Never missed a target. Once missed on purpose and still regrets it.'),
    lines: [L('Vejo o ponto fraco daqui.', 'I can see the weak spot from here.'), L('Uma flecha, uma história encerrada.', 'One arrow, one story closed.'), L('O vento me deve favores.', 'The wind owes me favors.')] },
  { id: 'magnus', name: 'Magnus', title: L('Mago Distraído', 'Absent-Minded Wizard'), icon: '🔮', baseCost: 90e3, baseDps: 160, class: 'support', archetype: 'mago', role: 'mago', kingdom: 'arcano', element: 'fogo',
    story: L('Esqueceu mais feitiços do que a maioria dos magos aprendeu. Alguns explodem sozinhos.', 'Has forgotten more spells than most wizards ever learned. Some explode on their own.'),
    lines: [L('Hmm? Ah sim, a bola de fogo. Onde deixei mesmo...', 'Hmm? Ah yes, the fireball. Now where did I put it...'), L('A magia é 90% memória. Estou perdido.', 'Magic is 90% memory. I\'m doomed.'), L('Isso vai fazer BUM. Provavelmente.', 'This is going to go BOOM. Probably.')] },
  { id: 'thora', name: 'Thora', title: L('Berserker Sorridente', 'Smiling Berserker'), icon: '🪓', baseCost: 2.2e6, baseDps: 1.3e3, class: 'dps', archetype: 'duelista', role: 'berserker', kingdom: 'selvagem', element: 'raio',
    story: L('Sorri durante a batalha. Os inimigos acham isso profundamente perturbador.', 'Smiles during battle. Enemies find this deeply unsettling.'),
    lines: [L('HAHA! Mais! MAIS!', 'HAHA! More! MORE!'), L('Meu machado tem nome: Segunda-feira.', 'My axe has a name: Monday.'), L('Dor é só fraqueza fazendo cócegas.', 'Pain is just weakness tickling you.')] },
  { id: 'vex', name: 'Vex', title: L('Assassino Pontual', 'Punctual Assassin'), icon: '🗡️', baseCost: 40e6, baseDps: 11e3, class: 'dps', archetype: 'assassino', role: 'assassino', kingdom: 'selvagem', element: 'sombra',
    story: L('Chega sempre três segundos antes do necessário. Ninguém sabe como.', 'Always arrives three seconds earlier than needed. Nobody knows how.'),
    lines: [L('Você não me viu. Ninguém nunca vê.', 'You didn\'t see me. Nobody ever does.'), L('Contratos são sagrados. Alvos, nem tanto.', 'Contracts are sacred. Targets, not so much.'), '...', ], },
  { id: 'sera', name: 'Seraphine', title: L('Paladina Radiante', 'Radiant Paladin'), icon: '✨', baseCost: 900e6, baseDps: 95e3, class: 'support', archetype: 'paladino', role: 'bardo', kingdom: 'solar', element: 'sagrado',
    story: L('Sua luz cega aliados desavisados. Ela pede desculpas. Sempre.', 'Her light blinds unwary allies. She apologizes. Every time.'),
    lines: [L('A luz cobra caro, mas paga em dobro.', 'The light charges a lot, but pays double.'), L('Perdão pela claridade. De novo.', 'Sorry about the glare. Again.'), L('Nenhuma sombra resiste para sempre.', 'No shadow resists forever.')] },
  { id: 'nyx', name: 'Nyx', title: L('Necromante Aposentada', 'Retired Necromancer'), icon: '💀', baseCost: 22e9, baseDps: 1.1e6, reqPrestige: 1, class: 'tank', archetype: 'necromante', role: 'necromante', kingdom: 'selvagem', element: 'sombra',
    story: L('Saiu da aposentadoria porque o plano de previdência do Além faliu.', 'Came out of retirement because the Afterlife\'s pension plan went broke.'),
    lines: [L('Os mortos trabalham de graça. Aprendam.', 'The dead work for free. Learn from them.'), L('Aposentadoria era tediosa demais.', 'Retirement was far too boring.'), L('Todo fim é só um contrato renovável.', 'Every ending is just a renewable contract.')] },
  { id: 'io', name: 'Io', title: L('Golem de Areia Antiga', 'Golem of Ancient Sand'), icon: '🗿', baseCost: 600e9, baseDps: 1.4e7, reqPrestige: 2, class: 'tank', archetype: 'paladino', role: 'tank', kingdom: 'solar', element: 'sagrado',
    story: L('Construído para guardar um templo que ninguém mais lembra onde fica. Ainda guarda.', 'Built to guard a temple whose location nobody else remembers. Still guarding it.'),
    lines: [L('Areia não esquece. Eu também não.', 'Sand does not forget. Neither do I.'), L('Mil anos de pé. Nem uma rachadura.', 'A thousand years standing. Not a single crack.'), L('Templo? Que templo?', 'Temple? What temple?')] },
  { id: 'kael', name: 'Kael', title: L('Duelista Relâmpago', 'Lightning Duelist'), icon: '⚡', baseCost: 17e12, baseDps: 1.8e8, reqPrestige: 2, class: 'dps', archetype: 'duelista', role: 'duelista', kingdom: 'solar', element: 'raio',
    story: L('Vence duelos antes do oponente perceber que começaram.', 'Wins duels before the opponent realizes they\'ve started.'),
    lines: [L('Já acabou. Você só não viu.', 'It\'s over. You just didn\'t see it.'), L('Rápido demais pra ter medo.', 'Too fast to be afraid.'), L('Relâmpago não erra duas vezes.', 'Lightning doesn\'t miss twice.')] },
  { id: 'orin', name: 'Orin', title: L('Bardo do Fim dos Tempos', 'Bard of the End Times'), icon: '🕊️', baseCost: 500e12, baseDps: 2.3e9, reqPrestige: 3, class: 'support', archetype: 'mago', role: 'bardo', kingdom: 'arcano', element: 'gelo',
    story: L('Canta a mesma canção desde antes do primeiro prestígio. Ainda não chegou ao refrão.', 'Has been singing the same song since before the first prestige. Still hasn\'t reached the chorus.'),
    lines: [L('Essa música ainda não acabou. Nem vai.', 'This song isn\'t over yet. It never will be.'), L('Toda batalha precisa de trilha sonora.', 'Every battle needs a soundtrack.'), L('Já vi isso terminar. E recomeçar.', 'I\'ve seen this end. And begin again.')] },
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
  tank:    { name: L('Tanque', 'Tank'),  icon: '🛡️', color: '#4fa8d8' },
  dps:     { name: L('Dano', 'Damage'),    icon: '⚔️', color: '#ff6b5e' },
  support: { name: L('Suporte', 'Support'), icon: '✨', color: '#5fbf6b' },
};


const FIELD_SLOTS = 4;

const SYNERGY_TARGET = { tank: 0.25, dps: 0.5, support: 0.25 };


// ---- Especialização de classe (Arquétipo + Arma ideal) ----
// Cada herói tem um ARQUÉTIPO com uma ARMA IDEAL. Ao equipar (no slot 'arma') um item cujo
// wtype casa com a arma ideal, o herói ganha um PACOTE de especialização (multiplicadores que
// escalam com a RARIDADE da arma). Arma incompatível → só os atributos-base do item, sem bônus.
// Isso faz o jogador pensar em qual arma forjar para cada herói (não basta equipar qualquer coisa).
const WEAPON_TYPES = [
  { id: 'espada',   name: L('Espada', 'Sword'),   icon: '⚔️' },
  { id: 'cajado',   name: L('Cajado', 'Staff'),   icon: '🪄' },
  { id: 'arco',     name: L('Arco', 'Bow'),     icon: '🏹' },
  { id: 'martelo',  name: L('Martelo', 'Hammer'),  icon: '🔨' },
  { id: 'adaga',    name: L('Adaga', 'Dagger'),    icon: '🗡️' },
  { id: 'grimorio', name: L('Grimório', 'Grimoire'), icon: '📖' },
];
const WEAPON_TYPES_BY_ID = byId(WEAPON_TYPES);

// migração: itens antigos guardavam só o ícone — mapeia ícone → tipo para não perder especialização
const WEAPON_ICON_TO_TYPE = { '🗡️': 'adaga', '⚔️': 'espada', '🪄': 'cajado', '🔨': 'martelo', '🏹': 'arco', '📖': 'grimorio' };


// spec: frações-base (escaladas pela raridade da arma em Game.specScale: Comum×1 … Lendário×3)
//   dps  → DPS só deste herói      team → aura de DPS p/ todo o time   gold → ouro por abate
//   crit → chance de crítico       mat  → chance de material           speed → +DPS (ataques rápidos)
//   boss → +DPS extra (dano em área, sabor)   special → mecânica literal no combate
const ARCHETYPES = {
  duelista:   { name: L('Duelista', 'Duelist'),   icon: '⚔️', weapon: 'espada',
    spec: { dps: 0.60, team: 0.05, speed: 0.10 }, special: 'double',
    perks: [L('Grande aumento de Ataque', 'Big Attack boost'), L('Chance de ataque duplo ao clicar', 'Chance to strike twice when clicking'), L('Pequeno bônus de velocidade', 'Small speed bonus')] },
  mago:       { name: L('Mago', 'Mage'),       icon: '🔮', weapon: 'cajado',
    spec: { dps: 0.70, speed: 0.12, boss: 0.20 }, special: 'aoe',
    perks: [L('Muito mais Poder Mágico', 'Much more Magic Power'), L('Menor tempo entre ataques', 'Shorter time between attacks'), L('Dano em área (bônus contra chefes)', 'Area damage (bonus against bosses)')] },
  arqueiro:   { name: L('Arqueiro', 'Archer'),   icon: '🏹', weapon: 'arco',
    spec: { dps: 0.45, crit: 0.10, gold: 0.06 }, special: 'crit',
    perks: [L('Maior Chance Crítica', 'Higher Critical Chance'), L('Maior Alcance (+ouro por abate)', 'Longer Range (+gold per kill)'), L('Ataques mais rápidos', 'Faster attacks')] },
  paladino:   { name: L('Paladino', 'Paladin'),   icon: '🛡️', weapon: 'martelo',
    spec: { dps: 0.30, team: 0.12, gold: 0.05 }, special: 'aura',
    perks: [L('Aura que reforça TODO o time', 'Aura that strengthens the WHOLE team'), L('Defesa elevada (presença protetora)', 'High defense (protective presence)'), L('Bênção de ouro', 'Gold blessing')] },
  assassino:  { name: L('Assassino', 'Assassin'),  icon: '🗡️', weapon: 'adaga',
    spec: { dps: 0.55, crit: 0.12, speed: 0.10 }, special: 'execute',
    perks: [L('Muito crítico', 'Lots of criticals'), L('Ataques extremamente rápidos', 'Extremely fast attacks'), L('Executa inimigos com pouca vida', 'Executes low-health enemies')] },
  necromante: { name: L('Necromante', 'Necromancer'), icon: '💀', weapon: 'grimorio',
    spec: { dps: 0.65, mat: 0.10, team: 0.05 }, special: 'summon',
    perks: [L('Invocações mais fortes (+dano)', 'Stronger summons (+damage)'), L('Mais dano mágico', 'More magic damage'), L('Colhe os caídos (+materiais)', 'Harvests the fallen (+materials)')] },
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
  tank:       { name: L('Tanque', 'Tank'),     icon: '🛡️', color: '#4fa8d8',
    tagline: L('Muralha: segura os chefes e concentra o fogo do time.', 'Bulwark: holds off bosses and draws fire away from the team.'),
    combat: { selfDps: -0.35, teamDps: 0.08, bossTime: 6 },
    perks: [L('Provocação: +8% de dano de todo o time', 'Taunt: +8% damage for the whole team'), L('Segura os chefes: +6s no tempo-limite', 'Holds off bosses: +6s on the time limit'), L('Dano próprio baixo — é um protetor, não um atacante', 'Low damage of their own — a protector, not an attacker')] },
  duelista:   { name: L('Duelista', 'Duelist'),   icon: '⚔️', color: '#ff6b5e',
    tagline: L('Alvo único: dano cirúrgico, crítico e velocidade.', 'Single target: surgical damage, criticals and speed.'),
    combat: { selfDps: 0.60, crit: 0.06 },
    perks: [L('+60% de dano próprio', '+60% own damage'), L('+6% de chance de crítico para o time', '+6% critical chance for the team'), L('Domina o duelo de alvo único', 'Dominates single-target duels')] },
  mago:       { name: L('Mago', 'Mage'),       icon: '🔮', color: '#b06fd8',
    tagline: L('Dano mágico: ignora armadura e atinge em área.', 'Magic damage: ignores armor and hits an area.'),
    combat: { selfDps: 0.45, aoe: 0.30, armorPen: true },
    perks: [L('+45% de dano mágico próprio', '+45% own magic damage'), L('+30% de dano em ondas comuns (área)', '+30% damage on common waves (area)'), L('Ignora a armadura de chefes blindados', 'Ignores the armor of armored bosses')] },
  assassino:  { name: L('Assassino', 'Assassin'),  icon: '🗡️', color: '#c7c7d6',
    tagline: L('Frágil e explosivo: crítico altíssimo e execução.', 'Fragile and explosive: huge criticals and execution.'),
    combat: { selfDps: 0.35, crit: 0.12, execute: 0.12 },
    perks: [L('+35% de dano próprio', '+35% own damage'), L('+12% de chance de crítico para o time', '+12% critical chance for the team'), L('Executa inimigos comuns abaixo de 12% de vida', 'Executes common enemies below 12% health')] },
  necromante: { name: L('Necromante', 'Necromancer'), icon: '💀', color: '#5fbf6b',
    tagline: L('Invoca mortos: um exército que causa dano separado.', 'Raises the dead: an army that deals its own damage.'),
    combat: { selfDps: 0.20, summon: 0.50 },
    perks: [L('+20% de dano próprio', '+20% own damage'), L('Invoca mortos: dano EXTRA separado do time', 'Raises the dead: EXTRA damage on top of the team\'s'), L('O exército fica mais forte a cada abate', 'The army grows stronger with every kill')] },
  bardo:      { name: L('Bardo', 'Bard'),      icon: '🎵', color: '#e8a33d',
    tagline: L('Maestro: pouco dano, mas fortalece todo o grupo.', 'Maestro: little damage, but empowers the whole group.'),
    combat: { selfDps: -0.50, teamDps: 0.14, gold: 0.10, research: 0.15 },
    perks: [L('+14% de dano de TODO o time', '+14% damage for the WHOLE team'), L('+10% de ouro por abate', '+10% gold per kill'), L('+15% de velocidade de pesquisa', '+15% research speed')] },
  berserker:  { name: L('Berserker', 'Berserker'),  icon: '🪓', color: '#d84f4f',
    tagline: L('Fúria crescente: quanto mais longa a luta, mais forte.', 'Rising fury: the longer the fight, the stronger.'),
    combat: { selfDps: 0.20, rage: 0.05, rageMax: 24 },
    perks: [L('Acumula fúria a cada segundo de luta (+5%/s)', 'Builds fury every second of the fight (+5%/s)'), L('No auge: +120% de dano próprio', 'At its peak: +120% own damage'), L('Devastador contra chefes (lutas longas)', 'Devastating against bosses (long fights)')] },
};


// ---- Sinergia de time (medidor 0–100%) ----
// A % é derivada de: composição de classes (40) + campo cheio (25) + heróis com arma ideal (35).
// Cada faixa concede um bônus PROGRESSIVO em um sistema diferente; 100% ativa o Estado Perfeito.
const SYNERGY_TIERS = [
  { at: 20,  label: L('+5% Ataque', '+5% Attack'),        key: 'atk',  icon: '⚔️' },
  { at: 40,  label: L('+10% Ouro/abate', '+10% Gold/kill'),   key: 'gold', icon: '💰' },
  { at: 60,  label: L('+15% Produção', '+15% Production'),     key: 'prod', icon: '🏭' },
  { at: 80,  label: L('+20% Sabedoria', '+20% Wisdom'),    key: 'know', icon: '📘' },
  { at: 100, label: L('ESTADO PERFEITO', 'PERFECT STATE'),   key: 'mega', icon: '🌟' },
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
  { id: 'reino_solar',    name: L('Ordem Solar', 'Solar Order'),          icon: '☀️', when: { kingdom: 'solar',    count: 4 }, bonus: { gold: 0.25 },
    desc: L('Bran + Sera + Io + Kael em campo: +25% de ouro por abate.', 'Bran + Sera + Io + Kael on the field: +25% gold per kill.') },
  { id: 'reino_selvagem', name: L('Alcateia Selvagem', 'Wild Pack'),    icon: '🐺', when: { kingdom: 'selvagem', count: 3 }, bonus: { dps: 0.20 },
    desc: L('3 heróis do Reino Selvagem em campo: +20% de dano de todo o time.', '3 heroes from the Wild Realm on the field: +20% damage for the whole team.') },
  { id: 'reino_arcano',   name: L('Círculo Arcano', 'Arcane Circle'),       icon: '🔮', when: { kingdom: 'arcano',   count: 3 }, bonus: { research: 0.20 },
    desc: L('3 heróis do Reino Arcano em campo: +20% de velocidade de pesquisa.', '3 heroes from the Arcane Realm on the field: +20% research speed.') },
  { id: 'sombra_x3',      name: L('Manto das Sombras', 'Cloak of Shadows'),    icon: '🌑', when: { element: 'sombra',   count: 3 }, bonus: { crit: 0.15 },
    desc: L('3 heróis do elemento Sombra em campo: +15% de crítico do time.', '3 Shadow element heroes on the field: +15% team critical chance.') },
  { id: 'sagrado_x3',     name: L('Círculo Sagrado', 'Sacred Circle'),      icon: '✨', when: { element: 'sagrado',  count: 3 }, bonus: { dps: 0.15 },
    desc: L('3 heróis do elemento Sagrado em campo: +15% de dano de todo o time.', '3 Sacred element heroes on the field: +15% damage for the whole team.') },
  { id: 'raio_x2',        name: L('Duo Fulminante', 'Thundering Duo'),       icon: '⚡', when: { element: 'raio',     count: 2 }, bonus: { dps: 0.10 },
    desc: L('2 heróis do elemento Raio em campo: +10% de dano de todo o time.', '2 Lightning element heroes on the field: +10% damage for the whole team.') },
  { id: 'martelo_x3',     name: L('Linha de Frente', 'Front Line'),      icon: '🔨', when: { weapon: 'martelo',   count: 3 }, bonus: { gold: 0.10 },
    desc: L('3 heróis de Martelo (arma ideal) em campo: +10% de ouro por abate.', '3 Hammer heroes (ideal weapon) on the field: +10% gold per kill.') },
  { id: 'equilibrado',    name: L('Esquadrão Equilibrado', 'Balanced Squad'), icon: '⚖️', when: { roles: true,          count: 4 }, bonus: { dps: 0.10, gold: 0.10, research: 0.10 },
    desc: L('4 papéis de combate DIFERENTES em campo: pequeno bônus em dano, ouro e pesquisa.', '4 DIFFERENT combat roles on the field: small bonus to damage, gold and research.') },
];
