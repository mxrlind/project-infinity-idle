// ===== Dados: conselheiro, lore e tutoriais =====


// ---- Lore Oculta (Codex → Descobertas) ----
// check(S, D) → bool, avaliado junto com as conquistas. Nunca dizemos COMO desbloquear.
const LORE_ITEMS = [
  { id: 'ruina1',    kind: L('Ruína', 'Ruin'),      icon: '🏛️', title: L('A Primeira Muralha', 'The First Wall'),
    text: L('Na onda 25, entre os escombros, uma pedra angular com um selo: o mesmo símbolo do grimório de Aldric. Alguém construiu aqui antes de você. E também caiu.', 'At wave 25, among the rubble, a cornerstone with a seal: the same symbol as on Aldric\'s grimoire. Someone built here before you. And fell too.'),
    check: (S) => S.combat.maxWave >= 25 },
  { id: 'ruina2',    kind: L('Ruína', 'Ruin'),      icon: '🗿', title: L('O Salão dos Nomes', 'The Hall of Names'),
    text: L('Um salão soterrado, paredes cobertas de nomes riscados. No fim da lista, um espaço em branco — do tamanho exato do seu nome.', 'A buried hall, walls covered in crossed-out names. At the end of the list, a blank space — exactly the size of your name.'),
    check: (S) => S.combat.maxWave >= 75 },
  { id: 'ruina3',    kind: L('Ruína', 'Ruin'),      icon: '⚰️', title: L('A Fronteira de Cinzas', 'The Ash Frontier'),
    text: L('Além da onda 200 o chão vira vidro. Aqui algo queimou tão forte que o mundo desistiu de crescer de volta. A Fênix evita olhar para este lugar.', 'Past wave 200 the ground turns to glass. Something burned so hot here that the world gave up on growing back. The Phoenix avoids looking at this place.'),
    check: (S) => S.combat.maxWave >= 200 },
  { id: 'livro1',    kind: L('Livro', 'Book'),      icon: '📕', title: L('Tratado do Ouro Vivo', 'Treatise on Living Gold'),
    text: L('"O ouro não é metal. É atenção condensada. Quanto mais o mundo olha para você, mais pesa o seu bolso." — página 1 de 900. As outras 899 estão em branco.', '"Gold is not metal. It is condensed attention. The more the world looks at you, the heavier your pocket." — page 1 of 900. The other 899 are blank.'),
    check: (S) => S.market && S.market.stats.trades >= 1 },
  { id: 'pergaminho1', kind: L('Pergaminho', 'Scroll'), icon: '📜', title: L('Nota de Laboratório nº 0', 'Lab Note no. 0'),
    text: L('Caligrafia de Aldric, décadas mais jovem: "A pesquisa não descobre o novo. Ela LEMBRA o que o mundo esqueceu de propósito."', 'Aldric\'s handwriting, decades younger: "Research does not discover the new. It REMEMBERS what the world forgot on purpose."'),
    check: (S) => { for (const k in S.research.done) return true; return false; } },
  { id: 'diario1',   kind: L('Diário', 'Diary'),     icon: '📔', title: L('Diário de um Renascido', 'Diary of a Reborn'),
    text: L('"Segunda vez que recomeço. Os outros não lembram de nada — mas o lobo lembrou de mim. Os animais atravessam o véu. Nós só damos a volta."', '"Second time I start over. The others remember nothing — but the wolf remembered me. Animals cross the veil. We only go around."'),
    check: (S) => S.prestiges >= 2 },
  { id: 'fragmento1', kind: L('Fragmento', 'Fragment'),  icon: '🌑', title: L('Fragmento do Eclipse', 'Eclipse Fragment'),
    text: L('Durante o eclipse, as sombras apontam todas para o mesmo lugar: para cima. O que quer que esteja cobrando dízimo do sol, também anota o seu nome.', 'During the eclipse, all shadows point to the same place: up. Whatever is collecting tithes from the sun is also writing down your name.'),
    check: (S) => S.world.seenWeathers && S.world.seenWeathers.eclipse },
  { id: 'memoria1',  kind: L('Memória', 'Memory'),    icon: '🌕', title: L('A Caçada da Lua', 'The Moon Hunt'),
    text: L('Sob a lua cheia, o chefe hesitou antes de atacar — como quem reconhece alguém. Os monstros das ondas não nascem. Eles voltam.', 'Under the full moon, the boss hesitated before attacking — like someone recognizing a face. The wave monsters aren\'t born. They come back.'),
    check: (S) => S.secrets && S.secrets.moonBoss },
  { id: 'monumento1', kind: L('Monumento', 'Monument'), icon: '🏯', title: L('O Coração da Cidadela', 'The Heart of the Citadel'),
    text: L('Com todas as salas erguidas, a Base ressoa numa nota grave e contínua. A Serraria, o Cofre e o Laboratório batem no mesmo compasso. Isto não é uma construção. É um organismo.', 'With every room raised, the Base resonates with a low, steady note. The Sawmill, the Strongroom and the Laboratory beat in the same rhythm. This is not a building. It is an organism.'),
    check: (S) => { let n = 0; for (const k in S.rooms) if (S.rooms[k] >= 1) n++; return n >= 8; } },
  { id: 'carta1',    kind: L('Mensagem', 'Message'),   icon: '💌', title: L('Carta Nunca Enviada', 'Letter Never Sent'),
    text: L('"Se você está lendo isto, ficamos amigos de verdade. Então preciso confessar: eu já te vendi coisas que eram suas." — assinatura ilegível, mas o perfume é de loja.', '"If you\'re reading this, we\'ve become real friends. So I must confess: I\'ve sold you things that were yours." — illegible signature, but the perfume is shop-bought.'),
    check: (S) => { for (const k in S.npcs.rep) if (S.npcs.rep[k] >= NPC_FRIEND_XP[3]) return true; return false; } },
  { id: 'ovo1',      kind: L('Memória', 'Memory'),    icon: '🥚', title: L('A Terceira Forma', 'The Third Form'),
    text: L('No estágio final, o seu mascote para de te seguir — e passa a te guiar. Os antigos não domesticavam animais. Eram escolhidos por eles.', 'At the final stage, your pet stops following you — and starts guiding you. The ancients didn\'t tame animals. They were chosen by them.'),
    check: (S) => { for (const id in S.pets.owned) if (S.pets.owned[id].lvl >= 50) return true; return false; } },
  { id: 'void1',     kind: L('Mensagem', 'Message'),   icon: '🕳️', title: L('Resposta do Vazio', 'The Void\'s Reply'),
    text: L('Dez singularidades alinhadas emitem um padrão. Traduzido, diz apenas: "RECEBIDO. AGUARDE." Aguardar o quê, o grimório não explica.', 'Ten aligned singularities emit a pattern. Translated, it only says: "RECEIVED. PLEASE WAIT." Wait for what, the grimoire doesn\'t explain.'),
    check: (S) => (S.gens.singular || 0) >= 10 },
  { id: 'hino1',     kind: L('Livro', 'Book'),      icon: '🎼', title: L('Partitura Inacabada', 'Unfinished Score'),
    text: L('A canção de Orin tem 47 movimentos escritos. O 48º é só um espaço em branco com uma anotação: "esperar o público certo." Ele olha para você quando canta.', 'Orin\'s song has 47 written movements. The 48th is just a blank space with a note: "wait for the right audience." He looks at you when he sings.'),
    check: (S) => !!S.heroes.orin },
  { id: 'genesis1',  kind: L('Pergaminho', 'Scroll'), icon: '🌌', title: L('Protocolo Gênese', 'Genesis Protocol'),
    text: L('A última página do grimório, visível só para quem esgotou uma árvore inteira de pesquisa: "Fase 9 não se desbloqueia. Fase 9 se constrói." O resto foi arrancado.', 'The grimoire\'s last page, visible only to those who have exhausted an entire research tree: "Phase 9 is not unlocked. Phase 9 is built." The rest was torn out.'),
    check: (S) => {
      for (const catId in RESEARCH_CATS) {
        const all = RESEARCH.filter(r => r.cat === catId);
        if (all.length && all.every(r => S.research.done[r.id])) return true;
      }
      return false;
    } },
];


// ---- Diálogos do conselheiro (tutoriais em forma de NPC) ----
const ADVISOR = { name: L('Mestre Aldric', 'Master Aldric'), icon: '🧙‍♂️' };

const ADVISOR_TIPS = {
  start:      L('Bem-vindo! Clique na moeda para começar. Grandes impérios nascem de trocados.', 'Welcome! Click the coin to begin. Great empires are born from spare change.'),
  firstClick: L('Isso mesmo. Sinta o peso do ouro na palma da mão — cada moeda conta, mesmo essa primeira.', 'That\'s it. Feel the weight of gold in your palm — every coin counts, even this first one.'),
  firstGen:   L('Um Aprendiz Coletor! Agora o ouro flui sozinho. É assim que começa... todos os impérios.', 'An Apprentice Collector! Now gold flows on its own. That\'s how they begin... all empires.'),
  heroes:   L('Ouço tambores... A aba de Heróis foi desbloqueada! Monte um time e deixe-os lutar por você.', 'I hear drums... The Heroes tab is unlocked! Build a team and let them fight for you.'),
  fieldMigration: L('Reorganizei seu exército em um novo sistema de Campo de Batalha — seus heróis mais fortes já estão posicionados. Veja a aba Heróis!', 'I reorganized your army into a new Battlefield system — your strongest heroes are already in place. Check the Heroes tab!'),
  base:     L('Temos capital suficiente para uma Base! Cada sala tem uma função. Comece pela Serraria.', 'We have enough capital for a Base! Each room has a purpose. Start with the Sawmill.'),
  talents:  L('O Laboratório produz Conhecimento — gaste-o na nova aba de Talentos. Escolha um caminho... ou todos.', 'The Laboratory produces Knowledge — spend it in the new Talents tab. Pick a path... or all of them.'),
  prestige: L('Sinto uma energia estranha... O Prestígio foi desbloqueado. Recomeçar nunca foi tão lucrativo.', 'I sense a strange energy... Prestige is unlocked. Starting over has never been so profitable.'),
  events:   L('O mundo desperta! Eventos acontecerão de tempos em tempos. Fique atento aos céus.', 'The world awakens! Events will happen from time to time. Watch the skies.'),
  phase7:   L('Os estandartes do norte pedem um líder. Funde sua Guilda na nova aba e dê trabalho a quem está na Reserva.', 'The banners of the north call for a leader. Found your Guild in the new tab and give work to whoever is in Reserve.'),
};


// ---- Fase 1: flavor do Aldric durante o clique puro, antes de Heróis desbloquear em 2.500 ouro ----
// (item 4 da AUDIT.md — os primeiros ~30s eram genéricos: só clicar e comprar "Aprendiz Coletor",
// sem nenhum gancho narrativo até a Fase 2.) Cada linha dispara uma única vez (S.advisorSeen[id]),
// verificado em Game.updatePhases() enquanto `!S.unlocked.heroes` — mesmo padrão de "avisa uma vez"
// já usado pelos outros ADVISOR_TIPS (gate por S.unlocked/S.advisorSeen, nunca por prestígio).
const PHASE1_FLAVOR = [
  { id: 'p1_50',   earned: 50,   line: L('O tilintar já está bom. Tudo o que você juntar agora, o Aprendiz Coletor multiplica sozinho.', 'The jingling is nice already. Everything you gather now, the Apprentice Collector multiplies on its own.') },
  { id: 'p1_300',  earned: 300,  line: L('Vejo geradores girando por conta própria. Você mal precisa clicar... mas sei que vai clicar mesmo assim.', 'I see generators spinning by themselves. You barely need to click... but I know you\'ll click anyway.') },
  { id: 'p1_1200', earned: 1200, line: L('O ouro se acumula rápido agora. Já ouço tambores ao longe — não vai demorar para precisarmos de espadas.', 'Gold is piling up fast now. I already hear distant drums — it won\'t be long before we need swords.') },
];


// ---- Cenas de história, exibidas quando uma fase abre (e revistas no Códex) ----
// lines: no máximo 3 frases curtas. art: 1 ou 3 imagens. tab: a aba que o botão abre.
const PHASE_LORE = {
  phase1: {
    kicker: L('Fase I', 'Phase I'), title: L('O Despertar', 'The Awakening'), art: ['img/gold-coins.jpg'],
    lines: [L('Um porão. Um grimório aberto. Uma única moeda na sua mão.', 'A basement. An open grimoire. A single coin in your hand.'),
      L('"Finalmente", diz uma voz saída das páginas. "Eu sou Mestre Aldric."', '"At last," says a voice from the pages. "I am Master Aldric."'),
      L('A moeda ainda está quente.', 'The coin is still warm.')],
    reward: L('Seu primeiro ouro', 'Your first gold'), tip: L('Toque na moeda para juntar ouro. Com 15, contrate alguém para juntar por você.', 'Tap the coin to gather gold. With 15, hire someone to gather it for you.'),
    tab: 'prod', cta: L('Pegar a moeda', 'Take the coin'),
  },
  heroes: {
    kicker: L('Fase II', 'Phase II'), title: L('Chamado às Armas', 'Call to Arms'), art: ['img/heroes/lyra.jpg', 'img/heroes/bran.jpg', 'img/heroes/thora.jpg'],
    lines: [L('O brilho do seu ouro foi visto de longe.', 'The gleam of your gold was seen from afar.'),
      L('Aldric fecha o grimório com um estalo. "Monstros na fronteira. Muitos."', 'Aldric snaps the grimoire shut. "Monsters on the border. Many."'),
      L('"Conheço gente que luta por uma fatia do que você tem."', '"I know people who\'ll fight for a slice of what you have."')],
    reward: L('Nova aba: Heróis', 'New tab: Heroes'), tip: L('Contrate heróis e coloque-os em campo. Eles lutam sozinhos e trazem ouro.', 'Hire heroes and put them on the field. They fight on their own and bring gold.'),
    tab: 'heroes', cta: L('Formar meu time', 'Build my team'),
  },
  base: {
    kicker: L('Fase III', 'Phase III'), title: L('Fundações', 'Foundations'), art: ['img/rooms/castelo.jpg'],
    lines: [L('"Tendas e fogueiras não seguram um inverno", resmunga Aldric.', '"Tents and campfires won\'t survive a winter," Aldric grumbles.'),
      L('Ele risca um quadrado no chão com o cajado.', 'He scratches a square on the ground with his staff.'),
      L('"Aqui. Pedra sobre pedra."', '"Here. Stone upon stone."')],
    reward: L('Nova aba: Base', 'New tab: Base'), tip: L('Cada sala produz um recurso. Comece pela Serraria.', 'Each room produces a resource. Start with the Sawmill.'),
    tab: 'base', cta: L('Erguer a primeira sala', 'Raise the first room'),
  },
  talents: {
    kicker: L('Fase IV', 'Phase IV'), title: L('Iluminação', 'Enlightenment'), art: ['img/rooms/lab.jpg'],
    lines: [L('O Laboratório zumbe a noite inteira.', 'The Laboratory hums all night long.'),
      L('Aldric não dorme há três dias. Ele sorri.', 'Aldric hasn\'t slept in three days. He smiles.'),
      L('"Dá para mudar quem você é. Riqueza, guerra ou magia: escolha."', '"You can change who you are. Wealth, war or magic: choose."')],
    reward: L('Novas abas: Talentos e Pesquisa', 'New tabs: Talents and Research'), tip: L('Gaste o Conhecimento do Laboratório em bônus permanentes.', 'Spend the Laboratory\'s Knowledge on permanent bonuses.'),
    tab: 'talents', cta: L('Escolher um talento', 'Choose a talent'),
  },
  prestige: {
    kicker: L('Fase V', 'Phase V'), title: L('Transcendência', 'Transcendence'), art: ['img/npcs/colecionador.jpg'],
    lines: [L('Pela primeira vez, Aldric demora a falar.', 'For the first time, Aldric takes a while to speak.'),
      L('"Você pode largar tudo isto e nascer de novo. Mais forte."', '"You can drop all of this and be born again. Stronger."'),
      L('"Eu nunca tive coragem."', '"I never had the courage."')],
    reward: L('Nova aba: Prestígio', 'New tab: Prestige'), tip: L('Troque o progresso atual por Essência: +2% de produção por ponto, para sempre.', 'Trade your current progress for Essence: +2% production per point, forever.'),
    tab: 'prestige', cta: L('Ver o que me espera', 'See what awaits me'),
  },
  events: {
    kicker: L('Fase VI', 'Phase VI'), title: L('Convergência', 'Convergence'), art: ['img/npcs/mercador.jpg'],
    lines: [L('O vento mudou. Moedas douradas caem do céu e somem.', 'The wind has changed. Golden coins fall from the sky and vanish.'),
      L('Um estranho bate à sua porta e sabe o seu nome.', 'A stranger knocks on your door and knows your name.'),
      L('"O mundo reparou em você", murmura Aldric.', '"The world has noticed you," Aldric murmurs.')],
    reward: L('O mundo está vivo', 'The world is alive'), tip: L('Fique de olho na tela: eventos e moedas douradas duram pouco e valem muito.', 'Keep an eye on the screen: events and golden coins don\'t last long and are worth a lot.'),
    tab: 'prod', cta: L('Estou de olho', 'I\'m watching'),
  },
  phase7: {
    kicker: L('Fase VII', 'Phase VII'), title: L('Estandartes do Norte', 'Banners of the North'), art: ['img/heroes/vex.jpg', 'img/heroes/sera.jpg', 'img/heroes/nyx.jpg'],
    lines: [L('Há fogueiras ao norte. Centenas.', 'There are campfires to the north. Hundreds.'),
      L('Aldric empurra um pano dobrado pela mesa: um estandarte, sem brasão.', 'Aldric pushes a folded cloth across the table: a banner, with no crest.'),
      L('"Eles esperam alguém que o levante."', '"They are waiting for someone to raise it."')],
    reward: L('Nova aba: Guilda', 'New tab: Guild'), tip: L('Escolha um estandarte e mande heróis da Reserva em expedições, mesmo com o jogo fechado.', 'Choose a banner and send Reserve heroes on expeditions, even with the game closed.'),
    tab: 'guild', cta: L('Erguer o estandarte', 'Raise the banner'),
  },
};
