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
  { id: 'lobo',   name: L('Lobo', 'Wolf'),   icon: '🐺', rarity: 2, food: 'ferro',   foodBase: 8,
    desc: L('Caçador leal que corre com o seu time.', 'A loyal hunter that runs with your team.'), bonus: { dps: 0.015, crit: 0.002 },
    bonusTip: [L('+1,5% de dano do time por nível', '+1.5% team damage per level'), L('+0,2% de chance de crítico por nível', '+0.2% critical chance per level')],
    evo: [L('Lobo', 'Wolf'), L('Lobo de Guerra', 'War Wolf'), 'Fenrir'],
    unlockText: L('Contrate seu primeiro herói — um lobo vai te adotar.', 'Hire your first hero — a wolf will adopt you.') },
  { id: 'coruja', name: L('Coruja', 'Owl'), icon: '🦉', rarity: 2, food: 'madeira', foodBase: 25,
    desc: L('Sábia e curiosa, sussurra ideias no seu ouvido.', 'Wise and curious, it whispers ideas in your ear.'), bonus: { knowledge: 0.02, research: 0.01 },
    bonusTip: [L('+2% de conhecimento por nível', '+2% knowledge per level'), L('+1% de velocidade de pesquisa por nível', '+1% research speed per level')],
    evo: [L('Coruja', 'Owl'), L('Coruja-Oráculo', 'Oracle Owl'), 'Athenix'],
    unlockText: L('Conclua a pesquisa "Domesticação".', 'Finish the "Domestication" research.') },
  { id: 'dragao', name: L('Dragão', 'Dragon'), icon: '🐉', rarity: 3, food: 'pedra',   foodBase: 30,
    desc: L('Cobiçoso: fareja ouro e tesouros raros.', 'Greedy: sniffs out gold and rare treasures.'), bonus: { gold: 0.02, drop: 0.003 },
    bonusTip: [L('+2% de produção de ouro por nível', '+2% gold production per level'), L('+0,3% de chance de item por nível', '+0.3% item drop chance per level')],
    evo: [L('Dragonete', 'Whelp'), L('Dragão', 'Dragon'), L('Dragão Ancião', 'Elder Dragon')],
    unlockText: L('Troque 3 relíquias com o Colecionador, na Cidade.', 'Trade 3 relics with the Collector, in the City.') },
  { id: 'fenix',  name: L('Fênix', 'Phoenix'),  icon: '🔥', rarity: 4, food: 'cristal', foodBase: 1,
    desc: L('Renasce das cinzas — e você renasce com ela.', 'Rises from the ashes — and you rise with it.'), bonus: { essence: 0.01, keep: 0.002 },
    bonusTip: [L('+1% de ganho de Essência por nível', '+1% Essence gain per level'), L('Após o prestígio, devolve +0,2% do ouro da jornada anterior por nível (ninho de ouro)', 'After prestige, returns +0.2% of the previous journey\'s gold per level (golden nest)')],
    evo: [L('Fênix', 'Phoenix'), L('Fênix Solar', 'Solar Phoenix'), L('Fênix Eterna', 'Eternal Phoenix')],
    unlockText: L('Faça seu primeiro prestígio.', 'Do your first prestige.') },
];
const PETS_BY_ID = byId(PETS);
