// ===== Dados: que arte aparece no lugar de cada emoji =====
// Nos dados e nas telas o emoji continua sendo o "nome" do ícone: curto de escrever e de ler. Quem o
// troca pela arte pintada, na hora de desenhar, é js/ui/icons.js. O jogador nunca vê um emoji.
// Emoji novo sem linha aqui derruba o teste "todo emoji tem arte".
// nome do ícone (ver icon-atlas.js) -> emojis que ele substitui
const ICONS = {
  espadas: '⚔️', adaga: '🗡️', arco: '🏹', escudo: '🛡️', machado: '🪓', martelo: '🔨 ♻️', alvo: '🎯 🎽', bomba: '🧨', luva: '🥊', manopla: '🧤 👆 🖱️', punho: '✊', varinha: '🪄', tridente: '🔱',
  moeda: '🪙', saco_ouro: '💰', notas: '💵', cambio: '💱', diamante: '💎', cristal: '💠 🧬', anel: '💍', trofeu: '🏆', ganancia: '🤑', pilhas_moedas: '📈 📊', balanca: '⚖️ ☯️', carroca: '🛒 📦 🎒',
  madeira: '🪵', pedra: '🪨', corrente: '⛓️', ferro: '⛏️', raio: '⚡ ⛈️', grimorio: '📔', carne: '🍖', sangue: '🩸', vaso: '🏺', trigo: '🍂', ovo: '🥚 🪺',
  chave: '🔧', martelo_chave: '🛠️', picareta_martelo: '⚒️', engrenagem: '⚙️', plug: '🔌', tijolos: '🧱', guindaste: '🏗️', serra: '🪚', compasso: '📐 🧩', fabrica: '🏭',
  livro: '📘', livros: '📚 🎓', pergaminho: '📜 🎼 🗺️ 📥', lista: '📋 🗒️ 🗓️', grimorio_vermelho: '📕 📖', arquivo: '🗂️', selo: '💌 💾 🛃', pena: '🪶 📤', runas: '🔢 🔤', lupa: '🔍', telescopio: '🔭', microscopio: '🔬', frasco: '🧪', alambique: '⚗️', cerebro: '🧠', mente: '🤯', lanterna: '💡', vela: '🕯️',
  fogo: '🔥', gelo: '❄️ 🌨️ 🐻‍❄️', sol: '☀️', lua: '🌙 🌖 😴 💤', lua_vermelha: '🌕', eclipse: '🌑', galaxia: '🌌', meteoro: '☄️', cadente: '🌠', vento: '💨 🌧️', vulcao: '🌋', amanhecer: '🌅', vale: '🏞️ 🌸', arvore: '🌳 🌱 🌿 🌲 🌴',
  ampulheta: '⏳ ⌛', relogio: '⏱️ ⏰ 🕰️', bussola: '🧭', globo: '🌍', ancora: '⚓', infinito: '♾️', ouroboros: '🔄', roda: '☸️ 🍥',
  essencia: '✦', pentagema: '⬟', estrela: '🌟 ⭐ 💫 ✨', orbe: '🔮', circulo_arcano: '🔯', olho: '🧿', hamsa: '🪬', colar: '📿', prece: '🙏 🤲', mao: '🖐️', aperto_mao: '🤝', coracao_ouro: '💛', coracao_negro: '🖤', coracao_gelo: '🥶', coracoes: '💞',
  coroa: '👑', cartola: '🎩', elmo: '💯 🦸', bota: '🥾 👢', medalha: '🎖️ 🏅 🏵️', estandarte: '🚩', bandeira_negra: '🏴', dados: '🎲 🎰 🍀', paleta: '🎨', alaude: '🎵', chifre: '📯 🔊 🔇 🎚️ ⚠️', caneca: '☕', trono: '🛋️ 🪑', chave_ouro: '🔐 🔓', cadeado: '🔒 ❓ ❔',
  casa: '🏠 🏕️', vila: '🏘️', cidade: '🏙️', quartel: '🏰', castelo: '🏯', catedral: '⛪', arena: '🏟️', santuario: '⛩️', torre: '🗼', templo_ouro: '🏛️', mercado: '🏪', banco: '🏦', mina: '⛰️', tenda: '🎪', fonte: '⛲', portal_azul: '🌀',
  caveira: '💀', caveira_ossos: '☠️', caixao: '⚰️', fantasma: '👻', oni: '👹', demonio: '😈', moai: '🗿', portal: '🕳️', teia: '🕸️',
  dragao: '🐉 🐲', lobo: '🐺', coruja: '🦉', garra: '🐾', polvo: '🐙', tubarao: '🦈', borboleta: '🦋', camelo: '🐪 🐫', cao: '🐕', cavalo: '🐎', pomba: '🕊️',
  aldric: '🧙‍♂️', mago: '🧙', elfa: '🧝', ferreiro: '👷 🧑‍🏭', cavaleiro: '💂', jovem: '🧑‍💼 🧑‍🌾', rogue: '🚶', monge: '🧘 🧐', robo: '🤖', furia: '😤',
};
// marcadores de cor da Base: bolinhas de CSS, não precisam de arte
const ICON_DOTS = { '🟢': 'dot-v', '🔵': 'dot-c', '🟣': 'dot-x' };

// o seletor de variação (U+FE0F) é invisível e some em algumas digitações: a busca ignora
const iconKey = (e) => e.replace(/\uFE0F/g, '');
const ICON_BY_EMOJI = {};
for (const name in ICONS) for (const e of ICONS[name].split(' ')) ICON_BY_EMOJI[iconKey(e)] = name;
// tudo que parece emoji, com as sequências compostas (🧙‍♂️) inteiras
const EMOJI_RE = /(?:[\u{1F000}-\u{1FAFF}\u231A\u231B\u23E9-\u23FA\u2600-\u2604\u2607-\u2712\u2716-\u27BF\u2B1B-\u2BFF\u267E]\uFE0F?(?:\u200D[\u{1F000}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*)/gu;
// sinais tipográficos: são letra, não figura
const GLYPHS = new Set(['✓', '✕', '★', '☰']);
