// ===== Dados: Guilda e expedições (Fase 7) =====
// A Guilda dá trabalho a quem está na Reserva e um uso para a Energia: heróis partem em expedições
// de tempo real (contam com o jogo fechado) e voltam com espólio e renome. Renome sobe o nível da
// guilda, que reforça o estandarte e abre expedições melhores. Tudo é permanente.

const GUILD_BONUS_BASE = 0.10;       // bônus do estandarte no nível 1
const GUILD_BONUS_PER_LVL = 0.04;    // e a cada nível seguinte
const GUILD_SLOT_LEVELS = [1, 4, 9]; // níveis que abrem a 1ª, 2ª e 3ª expedição simultânea

const GUILD_ENERGY_SHARE = 0.25;     // custo = 25% da energia que o Gerador renderia durante a viagem...
const GUILD_ENERGY_FLOOR = 5;        // ...mas nunca menos que 5⚡ por minuto

// quanto cada herói enviado soma ao espólio (100% = o valor cheio da expedição)
const GUILD_HERO_BASE = 0.60;
const GUILD_HERO_ROLE = 0.25;        // papel recomendado
const GUILD_HERO_KINGDOM = 0.15;     // mesmo reino do estandarte

// Estandarte = um dos reinos dos heróis. `bonus` lista o que ele multiplica (ver Game.guildMult).
const KINGDOMS = [
  { id: 'solar',    name: 'Reino Solar',    icon: '☀️', color: '#e8a33d', bonus: ['gold'],                  bonusText: 'produção de ouro' },
  { id: 'selvagem', name: 'Reino Selvagem', icon: '🐺', color: '#7ec98a', bonus: ['dps'],                   bonusText: 'dano do time' },
  { id: 'arcano',   name: 'Reino Arcano',   icon: '🔮', color: '#8f6fd8', bonus: ['knowledge', 'research'], bonusText: 'conhecimento e velocidade de pesquisa' },
];
const KINGDOMS_BY_ID = byId(KINGDOMS);

// loot: { recurso: [fração da sua produção durante a viagem, mínimo por minuto] }. O espólio é
// calculado na PARTIDA e guardado: um prestígio no meio do caminho não muda o que foi combinado.
const EXPEDITIONS = [
  { id: 'patrulha',   name: 'Patrulha da Fronteira', icon: '🥾', min: 15,  lvl: 1, party: 1, renown: 15,  roles: ['tank', 'berserker'],
    desc: 'Ronda curta pelos arredores. Sempre sobra lenha e pedra no caminho.',
    loot: { madeira: [0.8, 20], pedra: [0.8, 12] } },
  { id: 'ruinas',     name: 'Ruínas Submersas',      icon: '🏛️', min: 60,  lvl: 1, party: 2, renown: 70,  roles: ['mago', 'necromante'],
    desc: 'O metal enferrujou, os cristais não.',
    loot: { ferro: [0.8, 6], cristal: [0.8, 0.15] } },
  { id: 'caravana',   name: 'Caravana do Sul',       icon: '🐫', min: 120, lvl: 3, party: 2, renown: 160, roles: ['bardo', 'duelista'],
    desc: 'Escolte os mercadores e eles espalham o seu nome.',
    loot: { madeira: [0.4, 10] }, buff: { name: 'Rota Comercial', dur: 1200, prod: 1.5 } },
  { id: 'biblioteca', name: 'Biblioteca Afundada',   icon: '📜', min: 240, lvl: 5, party: 3, renown: 350, roles: ['mago', 'bardo'],
    desc: 'Metade dos livros ainda dá para ler. A outra metade morde.',
    loot: { conhecimento: [0.8, 1] } },
  { id: 'covil',      name: 'Covil Esquecido',       icon: '🐲', min: 480, lvl: 7, party: 3, renown: 800, roles: ['berserker', 'assassino', 'tank'],
    desc: 'Ninguém voltou de lá de mãos vazias. Pouca gente voltou.',
    loot: { cristal: [1, 0.3] }, relic: 0.12 },
];
const EXPEDITIONS_BY_ID = byId(EXPEDITIONS);
