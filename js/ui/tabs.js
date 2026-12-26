// ===== Abas: registro único =====
// Aba nova = uma linha aqui + um arquivo em js/ui/ com o render e o update.
//   unlocked  quando a aba abre            hideLocked  some do menu enquanto fechada (senão vira "???")
//   render    monta o DOM uma vez          update      atualiza textos/barras a cada tick
//   alert     acende o ponto dourado na aba: existe algo para fazer lá agora
//   refresh   reconstrói a cada 3s (telas sem update, com números que mudam sozinhos)

const TABS = [
  { id: 'prod',      name: 'Produção',        icon: 'prod',     unlocked: () => true,                    render: 'renderProd',      update: 'updateProd' },
  { id: 'heroes',    name: 'Heróis',          icon: 'heroes',   unlocked: () => S.unlocked.heroes,       render: 'renderHeroes',    update: 'updateHeroes',
    alert: () => Game.expCandidates().length > 0 && Game.firstFreeFieldSlot() !== null },
  { id: 'forge',     name: 'Forja',           icon: 'forge',    unlocked: () => S.unlocked.heroes && Game.forgeUnlocked(), render: 'renderForge', update: 'updateForge' },
  { id: 'pets',      name: 'Mascotes',        emo: '🐾',        unlocked: () => Game.petsUnlocked(),     render: 'renderPets',      update: 'updatePets',     hideLocked: true },
  { id: 'base',      name: 'Base',            icon: 'base',     unlocked: () => S.unlocked.base,         render: 'renderBase',      update: 'updateBase' },
  { id: 'talents',   name: 'Talentos',        icon: 'talents',  unlocked: () => S.unlocked.talents,      render: 'renderTalents',   update: 'updateTalents',
    alert: () => TALENTS.some(t => Game.canBuyTalent(t.id)) },
  { id: 'research',  name: 'Pesquisa',        emo: '🔬',        unlocked: () => S.unlocked.talents,      render: 'renderResearch',  update: 'updateResearch', hideLocked: true,
    alert: () => !S.research.queue.length && RESEARCH.some(r => Game.canStartResearch(r.id)) },
  { id: 'market',    name: 'Mercado',         emo: '📈',        unlocked: () => Game.marketUnlocked(),   render: 'renderMarket',    update: 'updateMarket',   hideLocked: true },
  { id: 'city',      name: 'Cidade',          emo: '🏘️',        unlocked: () => Game.npcsUnlocked(),     render: 'renderCity',      update: 'updateCity',     hideLocked: true,
    alert: () => NPCS.some(n => Game.npcWaiting(n.id)) },
  { id: 'guild',     name: 'Guilda',          emo: '🚩',        unlocked: () => Game.guildUnlocked(),    render: 'renderGuild',     update: 'updateGuild',    hideLocked: true,
    alert: () => !S.guild.banner || S.guild.exps.some(e => Game.expDone(e)) },
  { id: 'prestige',  name: 'Prestígio',       icon: 'prestige', unlocked: () => S.unlocked.prestige,     render: 'renderPrestige',  refresh: true,
    alert: () => Game.essenceGain() >= Math.max(1, S.essence) },
  { id: 'worldtree', name: 'Árvore do Mundo', emo: '🌳',        unlocked: () => Game.worldTreeUnlocked(), render: 'renderWorldTree', refresh: true,           hideLocked: true,
    alert: () => Game.canGrowWorldTree() },
  { id: 'ach',       name: 'Conquistas',      icon: 'ach',      unlocked: () => true,                    render: 'renderAch' },
  { id: 'config',    name: 'Ajustes',         icon: 'config',   unlocked: () => true,                    render: 'renderConfig' },
];
const TABS_BY_ID = byId(TABS);
for (const t of TABS) UI.dirty[t.id] = true;

Object.assign(UI, {

  openTab(id) {
    this.activeTab = id;
    this.dirty.tabs = true;
    this.dirty[id] = true;
    this.renderActive();
  },

  renderTabs() {
    const nav = document.getElementById('tabs');
    nav.innerHTML = '';
    for (const t of TABS) {
      const unlocked = t.unlocked();
      if (t.hideLocked && !unlocked) continue;
      const active = this.activeTab === t.id;
      const b = this.el('button', 'tab-btn' + (active ? ' active' : '') + (unlocked ? '' : ' locked'));
      b.innerHTML = !unlocked ? '<span class="tab-icon"><img src="img/tabs/locked.png" alt=""></span>???'
        : (t.emo ? `<span class="tab-icon tab-emo">${t.emo}</span>` : `<span class="tab-icon"><img src="img/tabs/${t.icon}.png" alt=""></span>`) + t.name;
      // sem isto o leitor de tela não diz qual aba está aberta (o estado ativo é só cor + classe CSS)
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      if (unlocked) {
        b.onclick = () => this.openTab(t.id);
      } else {
        b.setAttribute('aria-label', 'Bloqueado — continue jogando para desbloquear');
        b.setAttribute('aria-disabled', 'true');
        b.title = 'Continue crescendo para desbloquear...';
      }
      if (unlocked && t.alert) b.insertAdjacentHTML('beforeend', `<span class="tab-dot hidden" role="img" aria-label="há algo para fazer aqui" data-tab="${t.id}"></span>`);
      nav.appendChild(b);
    }
    // no celular as abas são uma faixa rolável: mantém a aberta à vista
    const act = nav.querySelector('.active');
    if (act) nav.scrollLeft = act.offsetLeft - nav.offsetLeft - (nav.clientWidth - act.offsetWidth) / 2;
    this.dirty.tabs = false;
    this.updateTabAlerts();
  },

  updateTabAlerts() {
    for (const dot of document.querySelectorAll('#tabs .tab-dot')) dot.classList.toggle('hidden', !TABS_BY_ID[dot.dataset.tab].alert());
  },

  // reconstrói a aba aberta, só se ela estiver marcada em `dirty`
  renderActive() {
    if (this.dirty.tabs) this.renderTabs();
    const id = this.activeTab;
    if (!this.dirty[id]) return;
    const c = document.getElementById('tab-content');
    c.innerHTML = '';
    this.R = {};
    this[TABS_BY_ID[id].render](c);
    this._renderedTab = id;
    this.dirty[id] = false;
    this.updateTabAlerts();
    this.updateDynamic();   // aplica custos/afford já, sem esperar o próximo tick
  },

  // chamado a cada 3s por main.js
  refreshSlowTabs() {
    this.updateTabAlerts();
    if (!TABS_BY_ID[this.activeTab].refresh) return;
    this.dirty[this.activeTab] = true;
    this.renderActive();
  },

  // Roda a cada tick: só troca texto/classe/largura de elementos que já existem.
  updateDynamic() {
    this.updateHeader();
    this.updatePanel();
    const t = TABS_BY_ID[this.activeTab];
    if (t.update && this._renderedTab === t.id) this[t.update]();
    if (this.dirty.tabs) this.renderTabs();
  },
});
