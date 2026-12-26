// índice id → definição, para as listas de js/data
const byId = (list) => Object.fromEntries(list.map(x => [x.id, x]));

// ===== Formatação de números gigantes =====
// Casas decimais com vírgula em português, ponto em inglês. Todo decimal que o jogador lê passa por aqui; toFixed() puro só em CSS.
const dec = (n, casas) => n.toFixed(casas).replace('.', L(',', '.'));
// Número curto vindo dos dados (0.5, 1.5), sem arredondar.
const num = (n) => String(n).replace('.', L(',', '.'));

const NUM_SUFFIXES = L(['', ' mil', ' Mi', ' Bi', ' Tri', ' Qa', ' Qi', ' Sx', ' Sp', ' Oc', ' No', ' Dc', ' UDc', ' DDc', ' TDc', ' QaDc', ' QiDc'],
  ['', 'K', 'M', 'B', 'T', ' Qa', ' Qi', ' Sx', ' Sp', ' Oc', ' No', ' Dc', ' UDc', ' DDc', ' TDc', ' QaDc', ' QiDc']);

function fmt(n) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n);
  if (n < 1000) {
    return n < 10 && n % 1 !== 0 ? dec(n, 1) : Math.floor(n).toString();
  }
  let tier = Math.floor(Math.log10(n) / 3);
  if (tier >= NUM_SUFFIXES.length) {
    return n.toExponential(2).replace('+', '').replace('.', L(',', '.'));
  }
  let scaled = n / Math.pow(10, tier * 3);
  let digits = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
  if (parseFloat(scaled.toFixed(digits)) >= 1000) {
    tier++;
    if (tier >= NUM_SUFFIXES.length) {
      return n.toExponential(2).replace('+', '').replace('.', L(',', '.'));
    }
    scaled = n / Math.pow(10, tier * 3);
    digits = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
  }
  return dec(scaled, digits) + NUM_SUFFIXES[tier];
}

function fmtRate(n) {
  return '+' + fmt(n) + '/s';
}

function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec));
  if (sec < 60) return sec + 's';
  const m = Math.floor(sec / 60), s = sec % 60;
  if (m < 60) return m + 'm' + (s ? ' ' + s + 's' : '');
  const h = Math.floor(m / 60);
  return h + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '');
}

function fmtMult(m) {
  return '×' + (m >= 100 ? fmt(m) : (m % 1 === 0 ? m.toFixed(0) : dec(m, 2).replace(/0$/, '')));
}

function fmtPct(p) {
  return (p >= 0 ? '+' : '') + Math.round(p * 100) + '%';
}
