// ===== Dados: mascotes =====


// ---- Mascotes ----
// bonus: valor POR NÍVEL (multiplicado pelo nível e pelo estágio de evolução).
//   dps/gold/knowledge/essence → multiplicadores; crit → chance aditiva (compartilha o teto FORGE_CRIT_CAP);
//   drop → chance aditiva de drop; research → velocidade de pesquisa; keep → fração do ouro da run
//   anterior que a Fênix devolve como "ninho" após o prestígio (teto PET_KEEP_CAP).
const PET_MAX_LVL = 100;

const PET_EVO_LEVELS = [25, 50];       // níveis em que o mascote evolui (estágio 2 e 3)

const PET_EVO_MULTS = [1, 1.5, 2];     // multiplicador do bônus por estágio

const PET_KEEP_CAP = 0.25;

const PETS = [
  { id: 'lobo',   name: 'Lobo',   icon: '🐺', rarity: 2, food: 'ferro',   foodBase: 8,
    desc: 'Caçador leal que corre com o seu time.', bonus: { dps: 0.015, crit: 0.002 },
    bonusTip: ['+1,5% de dano do time por nível', '+0,2% de chance de crítico por nível'],
    evo: ['Lobo', 'Lobo de Guerra', 'Fenrir'],
    unlockText: 'Contrate seu primeiro herói — um lobo vai te adotar.' },
  { id: 'coruja', name: 'Coruja', icon: '🦉', rarity: 2, food: 'madeira', foodBase: 25,
    desc: 'Sábia e curiosa, sussurra ideias no seu ouvido.', bonus: { knowledge: 0.02, research: 0.01 },
    bonusTip: ['+2% de conhecimento por nível', '+1% de velocidade de pesquisa por nível'],
    evo: ['Coruja', 'Coruja-Oráculo', 'Athenix'],
    unlockText: 'Conclua a pesquisa "Domesticação".' },
  { id: 'dragao', name: 'Dragão', icon: '🐉', rarity: 3, food: 'pedra',   foodBase: 30,
    desc: 'Cobiçoso: fareja ouro e tesouros raros.', bonus: { gold: 0.02, drop: 0.003 },
    bonusTip: ['+2% de produção de ouro por nível', '+0,3% de chance de item por nível'],
    evo: ['Dragonete', 'Dragão', 'Dragão Ancião'],
    unlockText: 'Troque 3 relíquias com o Colecionador, na Cidade.' },
  { id: 'fenix',  name: 'Fênix',  icon: '🔥', rarity: 4, food: 'cristal', foodBase: 1,
    desc: 'Renasce das cinzas — e você renasce com ela.', bonus: { essence: 0.01, keep: 0.002 },
    bonusTip: ['+1% de ganho de Essência por nível', 'Após o prestígio, devolve +0,2% do ouro da jornada anterior por nível (ninho de ouro)'],
    evo: ['Fênix', 'Fênix Solar', 'Fênix Eterna'],
    unlockText: 'Faça seu primeiro prestígio.' },
];
const PETS_BY_ID = byId(PETS);
