// Carrega o MOTOR (sem UI nem laço do jogo, portanto sem autosave) lendo a lista do index.html.
// Arquivo novo em js/core|data|engine entra nos testes e no simulador sozinho.
function engineFiles(indexHtml) {
  return [...indexHtml.matchAll(/<script src="(js\/(?:core|data|engine)\/[^"?]+)/g)].map(m => m[1]);
}

// o motor chama UI.log/UI.toast/Sound.play no meio da lógica: os stubs engolem essas chamadas
function stubUI() {
  return new Proxy({ dirty: {}, R: {} }, {
    get(t, k) {
      if (k in t) return t[k];
      return k === 'esc' ? (s) => String(s) : () => {};
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}
const SILENCE_SOUND = "for (const k of ['play', 'ensure', 'tone', 'startMusic']) Sound[k] = () => {};";

if (typeof module !== 'undefined') {
  module.exports = { engineFiles, stubUI, SILENCE_SOUND };
} else {
  window.UI = stubUI();
  const xhr = new XMLHttpRequest();
  xhr.open('GET', '../index.html', false);   // síncrono de propósito: os testes vêm logo depois
  xhr.send();
  for (const f of engineFiles(xhr.responseText)) document.write(`<script src="../${f}"><\/script>`);
  document.write(`<script>${SILENCE_SOUND}<\/script>`);
}
