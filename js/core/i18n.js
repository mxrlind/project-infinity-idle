// ===== Idioma =====
// Escolhido na primeira abertura (ou em Ajustes) e fixo até recarregar: os textos de js/data são
// montados uma vez só. Todo texto de tela novo entra como L('português', 'english').
const LANG_KEY = 'reino-lang';

const savedLang = () => { try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; } };
// sem document = testes no Node: sempre português
const LANG = typeof document === 'undefined' || typeof navigator === 'undefined' ? 'pt'
  : savedLang() || (/^pt/i.test(navigator.language) ? 'pt' : 'en');
const L = (pt, en) => LANG === 'en' ? en : pt;

function setLang(lang) {
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { return; }
  location.reload();
}

function canSaveLang() {
  try { localStorage.setItem(LANG_KEY + '-teste', '1'); localStorage.removeItem(LANG_KEY + '-teste'); return true; }
  catch (e) { return false; }   // sem armazenamento, segue o idioma do navegador
}

function showLangScreen() {
  const screen = document.createElement('div');
  screen.id = 'lang-screen';
  screen.innerHTML = `<div class="lang-box">
    <h2>Reino Sem Fim</h2>
    <p>Choose your language · Escolha o idioma</p>
    <button class="cfg-btn" data-lang="en" lang="en">English</button>
    <button class="cfg-btn" data-lang="pt" lang="pt-BR">Português</button>
  </div>`;
  screen.querySelectorAll('button').forEach(b => { b.onclick = () => setLang(b.dataset.lang); });
  document.body.appendChild(screen);
  screen.querySelector(`[data-lang="${LANG}"]`).focus();
}

// textos fixos do index.html (o HTML nasce em português)
if (LANG === 'en' && typeof document !== 'undefined' && document.getElementById('topbar')) {
  document.documentElement.lang = 'en';
  const q = (sel) => document.querySelector(sel);
  const attr = (sel, name, value) => q(sel).setAttribute(name, value);
  const lastText = (sel, find, value) => {
    for (const n of q(sel).childNodes) if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(find, value);
  };
  attr('#panel-toggle', 'title', 'Show/hide resources panel');
  attr('#phase-badge', 'title', 'Your current progression phase');
  q('#phase-badge').textContent = 'Phase I — The Awakening';
  attr('#phase-progress', 'aria-label', 'Progress to the next phase');
  attr('#codex-btn', 'title', 'Codex — reread Master Aldric\'s stories');
  lastText('#codex-btn', 'Códex', 'Codex');
  attr('#essence-badge', 'title', 'Essence: +2% global production per point, permanent');
  lastText('#essence-badge', 'Essência', 'Essence');
  q('#gold-label').textContent = 'gold';
  attr('#click-coin', 'title', 'Click to mine gold');
  attr('#click-coin', 'aria-label', 'Mine gold');
  q('#click-power-label').textContent = '+1 per click';
  q('#lbl-recursos').textContent = 'Resources';
  attr('#buffs-box', 'aria-label', 'Active bonuses');
  q('#log-title').textContent = 'Chronicles';
  attr('#log-feed', 'aria-label', 'Chronicles');
  attr('#tab-groups', 'aria-label', 'Main menu');
  attr('#tabs', 'aria-label', 'Screens');
  attr('meta[name="description"]', 'content', 'Start with one coin and build an empire: generators, heroes that fight on their own, a base, pets and a guild. Free, in your browser.');
}
