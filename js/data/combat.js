// ===== Dados: chefes e regras de combate =====

// Estudo do Inimigo (ver Game.bossStudyMult): cada tentativa falha num chefe dá +15% de dano contra
// ele, até ×3. Transforma "parede de chefe" em contagem regressiva em vez de bloqueio indefinido.
const BOSS_STUDY_PER_TRY = 0.15;

const BOSS_STUDY_MAX = 3;


// AUDIT B7: teto de segurança pra Game.damageEnemy() encadear abates de overkill num só tick (dt
// grande após aba em segundo plano, ou DPS muito acima do HP da onda) sem risco de laço longo.
const DAMAGE_ENEMY_MAX_CHAIN = 200;


// ---- Mecânicas de Chefe (Chefes Inteligentes) ----
// Cada chefe (a cada onda múltipla de 10) sorteia uma mecânica dentre as elegíveis pra faixa da onda.
// `req.role` → penaliza o DPS do time se nenhum herói com esse papel estiver em campo.
// `armor` → reduz o DPS FÍSICO (heróis sem armorPen) contra este chefe; heróis com armorPen (Mago) ignoram.
// `shifting` → alterna resistência física/mágica a cada N segundos (rei_demonio).
const BOSS_MECHANICS = [
  { id: 'dragao',      name: L('Dragão Alado', 'Winged Dragon'),   icon: '🐉', minWave: 10,
    desc: L('Voa alto — só Duelistas (alvo único ágil) o alcançam bem.', 'Flies high — only Duelists (agile single target) reach it well.'),
    req: { role: 'duelista' }, penalty: 0.15, dropSet: 'dragao' },
  { id: 'golem',       name: L('Golem de Pedra', 'Stone Golem'), icon: '🗿', minWave: 20,
    desc: L('Blindado: só dano MÁGICO fere de verdade.', 'Armored: only MAGIC damage really hurts it.'),
    armor: 0.85, dropSet: 'golem' },
  { id: 'necro',       name: L('Necromante', 'Necromancer'),     icon: '💀', minWave: 40,
    desc: L('Invoca esqueletos que roubam o tempo de chefe (drena 50% mais rápido).', 'Raises skeletons that steal boss time (it drains 50% faster).'),
    summonEnemies: true, drainMult: 1.5 },
  { id: 'rei_demonio', name: L('Rei Demônio', 'Demon King'),    icon: '😈', minWave: 60,
    desc: L('Troca de resistência (física ↔ mágica) a cada 8s.', 'Swaps resistance (physical ↔ magic) every 8s.'),
    shifting: true, shiftEvery: 8, dropSet: 'sombrio' },
];
const BOSS_MECHANICS_BY_ID = byId(BOSS_MECHANICS);

const BOSS_MECH_SHIFT_ARMOR = 0.6; // armadura aplicada durante a fase "física" do Rei Demônio

// nomes dos inimigos comuns: a posição é a do arquivo img/enemies/e1..e8 (onda % 8)
const ENEMY_NAMES = ['Goblin', L('Morto-vivo', 'Undead'), L('Javali', 'Boar'), L('Escorpião', 'Scorpion'), L('Serpente', 'Serpent'), L('Espectro', 'Wraith'), L('Aranha', 'Spider'), L('Lobo', 'Wolf')];
