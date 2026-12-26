// ===== Dados: conselheiro, lore e tutoriais =====


// ---- Lore Oculta (Codex → Descobertas) ----
// check(S, D) → bool, avaliado junto com as conquistas. Nunca dizemos COMO desbloquear.
const LORE_ITEMS = [
  { id: 'ruina1',    kind: 'Ruína',      icon: '🏛️', title: 'A Primeira Muralha',
    text: 'Na onda 25, entre os escombros, uma pedra angular com um selo: o mesmo símbolo do grimório de Aldric. Alguém construiu aqui antes de você. E também caiu.',
    check: (S) => S.combat.maxWave >= 25 },
  { id: 'ruina2',    kind: 'Ruína',      icon: '🗿', title: 'O Salão dos Nomes',
    text: 'Um salão soterrado, paredes cobertas de nomes riscados. No fim da lista, um espaço em branco — do tamanho exato do seu nome.',
    check: (S) => S.combat.maxWave >= 75 },
  { id: 'ruina3',    kind: 'Ruína',      icon: '⚰️', title: 'A Fronteira de Cinzas',
    text: 'Além da onda 200 o chão vira vidro. Aqui algo queimou tão forte que o mundo desistiu de crescer de volta. A Fênix evita olhar para este lugar.',
    check: (S) => S.combat.maxWave >= 200 },
  { id: 'livro1',    kind: 'Livro',      icon: '📕', title: 'Tratado do Ouro Vivo',
    text: '"O ouro não é metal. É atenção condensada. Quanto mais o mundo olha para você, mais pesa o seu bolso." — página 1 de 900. As outras 899 estão em branco.',
    check: (S) => S.market && S.market.stats.trades >= 1 },
  { id: 'pergaminho1', kind: 'Pergaminho', icon: '📜', title: 'Nota de Laboratório nº 0',
    text: 'Caligrafia de Aldric, décadas mais jovem: "A pesquisa não descobre o novo. Ela LEMBRA o que o mundo esqueceu de propósito."',
    check: (S) => { for (const k in S.research.done) return true; return false; } },
  { id: 'diario1',   kind: 'Diário',     icon: '📔', title: 'Diário de um Renascido',
    text: '"Segunda vez que recomeço. Os outros não lembram de nada — mas o lobo lembrou de mim. Os animais atravessam o véu. Nós só damos a volta."',
    check: (S) => S.prestiges >= 2 },
  { id: 'fragmento1', kind: 'Fragmento',  icon: '🌑', title: 'Fragmento do Eclipse',
    text: 'Durante o eclipse, as sombras apontam todas para o mesmo lugar: para cima. O que quer que esteja cobrando dízimo do sol, também anota o seu nome.',
    check: (S) => S.world.seenWeathers && S.world.seenWeathers.eclipse },
  { id: 'memoria1',  kind: 'Memória',    icon: '🌕', title: 'A Caçada da Lua',
    text: 'Sob a lua cheia, o chefe hesitou antes de atacar — como quem reconhece alguém. Os monstros das ondas não nascem. Eles voltam.',
    check: (S) => S.secrets && S.secrets.moonBoss },
  { id: 'monumento1', kind: 'Monumento', icon: '🏯', title: 'O Coração da Cidadela',
    text: 'Com todas as salas erguidas, a Base ressoa numa nota grave e contínua. A Serraria, o Cofre e o Laboratório batem no mesmo compasso. Isto não é uma construção. É um organismo.',
    check: (S) => { let n = 0; for (const k in S.rooms) if (S.rooms[k] >= 1) n++; return n >= 8; } },
  { id: 'carta1',    kind: 'Mensagem',   icon: '💌', title: 'Carta Nunca Enviada',
    text: '"Se você está lendo isto, ficamos amigos de verdade. Então preciso confessar: eu já te vendi coisas que eram suas." — assinatura ilegível, mas o perfume é de loja.',
    check: (S) => { for (const k in S.npcs.rep) if (S.npcs.rep[k] >= NPC_FRIEND_XP[3]) return true; return false; } },
  { id: 'ovo1',      kind: 'Memória',    icon: '🥚', title: 'A Terceira Forma',
    text: 'No estágio final, o seu mascote para de te seguir — e passa a te guiar. Os antigos não domesticavam animais. Eram escolhidos por eles.',
    check: (S) => { for (const id in S.pets.owned) if (S.pets.owned[id].lvl >= 50) return true; return false; } },
  { id: 'void1',     kind: 'Mensagem',   icon: '🕳️', title: 'Resposta do Vazio',
    text: 'Dez singularidades alinhadas emitem um padrão. Traduzido, diz apenas: "RECEBIDO. AGUARDE." Aguardar o quê, o grimório não explica.',
    check: (S) => (S.gens.singular || 0) >= 10 },
  { id: 'hino1',     kind: 'Livro',      icon: '🎼', title: 'Partitura Inacabada',
    text: 'A canção de Orin tem 47 movimentos escritos. O 48º é só um espaço em branco com uma anotação: "esperar o público certo." Ele olha para você quando canta.',
    check: (S) => !!S.heroes.orin },
  { id: 'genesis1',  kind: 'Pergaminho', icon: '🌌', title: 'Protocolo Gênese',
    text: 'A última página do grimório, visível só para quem esgotou uma árvore inteira de pesquisa: "Fase 9 não se desbloqueia. Fase 9 se constrói." O resto foi arrancado.',
    check: (S) => {
      for (const catId in RESEARCH_CATS) {
        const all = RESEARCH.filter(r => r.cat === catId);
        if (all.length && all.every(r => S.research.done[r.id])) return true;
      }
      return false;
    } },
];


// ---- Diálogos do conselheiro (tutoriais em forma de NPC) ----
const ADVISOR = { name: 'Mestre Aldric', icon: '🧙‍♂️' };

const ADVISOR_TIPS = {
  start:      'Bem-vindo! Clique na moeda para começar. Grandes impérios nascem de trocados.',
  firstClick: 'Isso mesmo. Sinta o peso do ouro na palma da mão — cada moeda conta, mesmo essa primeira.',
  firstGen:   'Um Aprendiz Coletor! Agora o ouro flui sozinho. É assim que começa... todos os impérios.',
  heroes:   'Ouço tambores... A aba de Heróis foi desbloqueada! Monte um time e deixe-os lutar por você.',
  fieldMigration: 'Reorganizei seu exército em um novo sistema de Campo de Batalha — seus heróis mais fortes já estão posicionados. Veja a aba Heróis!',
  base:     'Temos capital suficiente para uma Base! Cada sala tem uma função. Comece pela Serraria.',
  talents:  'O Laboratório produz Conhecimento — gaste-o na nova aba de Talentos. Escolha um caminho... ou todos.',
  prestige: 'Sinto uma energia estranha... O Prestígio foi desbloqueado. Recomeçar nunca foi tão lucrativo.',
  events:   'O mundo desperta! Eventos acontecerão de tempos em tempos. Fique atento aos céus.',
  phase7:   'Os estandartes do norte pedem um líder. Funde sua Guilda na nova aba e dê trabalho a quem está na Reserva.',
};


// ---- Fase 1: flavor do Aldric durante o clique puro, antes de Heróis desbloquear em 2.500 ouro ----
// (item 4 da AUDIT.md — os primeiros ~30s eram genéricos: só clicar e comprar "Aprendiz Coletor",
// sem nenhum gancho narrativo até a Fase 2.) Cada linha dispara uma única vez (S.advisorSeen[id]),
// verificado em Game.updatePhases() enquanto `!S.unlocked.heroes` — mesmo padrão de "avisa uma vez"
// já usado pelos outros ADVISOR_TIPS (gate por S.unlocked/S.advisorSeen, nunca por prestígio).
const PHASE1_FLAVOR = [
  { id: 'p1_50',   earned: 50,   line: 'O tilintar já está bom. Tudo o que você juntar agora, o Aprendiz Coletor multiplica sozinho.' },
  { id: 'p1_300',  earned: 300,  line: 'Vejo geradores girando por conta própria. Você mal precisa clicar... mas sei que vai clicar mesmo assim.' },
  { id: 'p1_1200', earned: 1200, line: 'O ouro se acumula rápido agora. Já ouço tambores ao longe — não vai demorar para precisarmos de espadas.' },
];


// ---- Cenas de história, exibidas quando uma fase abre (e revistas no Códex) ----
// lines: no máximo 3 frases curtas. art: 1 ou 3 imagens. tab: a aba que o botão abre.
const PHASE_LORE = {
  phase1: {
    kicker: 'Fase I', title: 'O Despertar', art: ['img/gold-coins.jpg'],
    lines: ['Um porão. Um grimório aberto. Uma única moeda na sua mão.',
      '"Finalmente", diz uma voz saída das páginas. "Eu sou Mestre Aldric."',
      'A moeda ainda está quente.'],
    reward: 'Seu primeiro ouro', tip: 'Toque na moeda para juntar ouro. Com 15, contrate alguém para juntar por você.',
    tab: 'prod', cta: 'Pegar a moeda',
  },
  heroes: {
    kicker: 'Fase II', title: 'Chamado às Armas', art: ['img/heroes/lyra.jpg', 'img/heroes/bran.jpg', 'img/heroes/thora.jpg'],
    lines: ['O brilho do seu ouro foi visto de longe.',
      'Aldric fecha o grimório com um estalo. "Monstros na fronteira. Muitos."',
      '"Conheço gente que luta por uma fatia do que você tem."'],
    reward: 'Nova aba: Heróis', tip: 'Contrate heróis e coloque-os em campo. Eles lutam sozinhos e trazem ouro.',
    tab: 'heroes', cta: 'Formar meu time',
  },
  base: {
    kicker: 'Fase III', title: 'Fundações', art: ['img/rooms/castelo.jpg'],
    lines: ['"Tendas e fogueiras não seguram um inverno", resmunga Aldric.',
      'Ele risca um quadrado no chão com o cajado.',
      '"Aqui. Pedra sobre pedra."'],
    reward: 'Nova aba: Base', tip: 'Cada sala produz um recurso. Comece pela Serraria.',
    tab: 'base', cta: 'Erguer a primeira sala',
  },
  talents: {
    kicker: 'Fase IV', title: 'Iluminação', art: ['img/rooms/lab.jpg'],
    lines: ['O Laboratório zumbe a noite inteira.',
      'Aldric não dorme há três dias. Ele sorri.',
      '"Dá para mudar quem você é. Riqueza, guerra ou magia: escolha."'],
    reward: 'Novas abas: Talentos e Pesquisa', tip: 'Gaste o Conhecimento do Laboratório em bônus permanentes.',
    tab: 'talents', cta: 'Escolher um talento',
  },
  prestige: {
    kicker: 'Fase V', title: 'Transcendência', art: ['img/npcs/colecionador.jpg'],
    lines: ['Pela primeira vez, Aldric demora a falar.',
      '"Você pode largar tudo isto e nascer de novo. Mais forte."',
      '"Eu nunca tive coragem."'],
    reward: 'Nova aba: Prestígio', tip: 'Troque o progresso atual por Essência: +2% de produção por ponto, para sempre.',
    tab: 'prestige', cta: 'Ver o que me espera',
  },
  events: {
    kicker: 'Fase VI', title: 'Convergência', art: ['img/npcs/mercador.jpg'],
    lines: ['O vento mudou. Moedas douradas caem do céu e somem.',
      'Um estranho bate à sua porta e sabe o seu nome.',
      '"O mundo reparou em você", murmura Aldric.'],
    reward: 'O mundo está vivo', tip: 'Fique de olho na tela: eventos e moedas douradas duram pouco e valem muito.',
    tab: 'prod', cta: 'Estou de olho',
  },
  phase7: {
    kicker: 'Fase VII', title: 'Estandartes do Norte', art: ['img/heroes/vex.jpg', 'img/heroes/sera.jpg', 'img/heroes/nyx.jpg'],
    lines: ['Há fogueiras ao norte. Centenas.',
      'Aldric empurra um pano dobrado pela mesa: um estandarte, sem brasão.',
      '"Eles esperam alguém que o levante."'],
    reward: 'Nova aba: Guilda', tip: 'Escolha um estandarte e mande heróis da Reserva em expedições, mesmo com o jogo fechado.',
    tab: 'guild', cta: 'Erguer o estandarte',
  },
};
