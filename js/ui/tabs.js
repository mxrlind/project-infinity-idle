// ===== Abas: registro único =====
// Aba nova = uma linha aqui + um arquivo em js/ui/ com o render e o update.
//   group     em qual grupo do menu ela fica   unlocked  quando a aba abre
//   render    monta o DOM uma vez          update      atualiza textos/barras a cada tick
//   alert     acende o ponto dourado na aba: existe algo para fazer lá agora
//   refresh   reconstrói a cada 3s (telas sem update, com números que mudam sozinhos)

// As abas ficam em 5 grupos, para o menu nunca mostrar mais de 4 opções por vez.
const TAB_GROUPS = [
  { id: 'reino',    name: L('Reino', 'Realm'),    icon: 'base' },
  { id: 'batalha',  name: L('Batalha', 'Battle'),  icon: 'heroes' },
  { id: 'saber',    name: L('Saber', 'Lore'),    icon: 'talents' },
  { id: 'renascer', name: L('Renascer', 'Rebirth'), icon: 'prestige' },
  { id: 'mais',     name: L('Mais', 'More'),     icon: 'config' },
];

const TABS = [
  { id: 'prod', group: 'reino', name: L('Produção', 'Production'), unlocked: () => true, render: 'renderProd', update: 'updateProd' },
  { id: 'heroes', group: 'batalha', name: L('Heróis', 'Heroes'), unlocked: () => S.unlocked.heroes, render: 'renderHeroes', update: 'updateHeroes',
    alert: () => Game.expCandidates().length > 0 && Game.firstFreeFieldSlot() !== null },
  { id: 'forge', group: 'batalha', name: L('Forja', 'Forge'), unlocked: () => S.unlocked.heroes && Game.forgeUnlocked(), render: 'renderForge', update: 'updateForge' },
  { id: 'pets', group: 'batalha', name: L('Mascotes', 'Pets'), unlocked: () => Game.petsUnlocked(), render: 'renderPets', update: 'updatePets' },
  { id: 'base', group: 'reino', name: L('Base', 'Base'), unlocked: () => S.unlocked.base, render: 'renderBase', update: 'updateBase' },
  { id: 'talents', group: 'saber', name: L('Talentos', 'Talents'), unlocked: () => S.unlocked.talents, render: 'renderTalents', update: 'updateTalents',
    alert: () => TALENTS.some(t => Game.canBuyTalent(t.id)) },
  { id: 'research', group: 'saber', name: L('Pesquisa', 'Research'), unlocked: () => S.unlocked.talents, render: 'renderResearch', update: 'updateResearch',
    alert: () => !S.research.queue.length && RESEARCH.some(r => Game.canStartResearch(r.id)) },
  { id: 'market', group: 'reino', name: L('Mercado', 'Market'), unlocked: () => Game.marketUnlocked(), render: 'renderMarket', update: 'updateMarket' },
  { id: 'city', group: 'reino', name: L('Cidade', 'City'), unlocked: () => Game.npcsUnlocked(), render: 'renderCity', update: 'updateCity',
    alert: () => NPCS.some(n => Game.npcWaiting(n.id)) },
  { id: 'guild', group: 'batalha', name: L('Guilda', 'Guild'), unlocked: () => Game.guildUnlocked(), render: 'renderGuild', update: 'updateGuild',
    alert: () => !S.guild.banner || S.guild.exps.some(e => Game.expDone(e)) },
  { id: 'prestige', group: 'renascer', name: L('Prestígio', 'Prestige'), unlocked: () => S.unlocked.prestige, render: 'renderPrestige', refresh: true,
    alert: () => Game.essenceGain() >= Math.max(1, S.essence) },
  { id: 'worldtree', group: 'renascer', name: L('Árvore do Mundo', 'World Tree'), unlocked: () => Game.worldTreeUnlocked(), render: 'renderWorldTree', refresh: true,
    alert: () => Game.canGrowWorldTree() },
  { id: 'ach', group: 'mais', name: L('Conquistas', 'Achievements'), unlocked: () => true, render: 'renderAch' },
  { id: 'config', group: 'mais', name: L('Ajustes', 'Settings'), unlocked: () => true, render: 'renderConfig' },
];
const TABS_BY_ID = byId(TABS);
for (const t of TABS) UI.dirty[t.id] = true;

Object.assign(UI, {

  _groupTab: {},   // última aba aberta de cada grupo

  openTab(id) {
    this.activeTab = id;
    this._groupTab[TABS_BY_ID[id].group] = id;
    this.dirty.tabs = true;
    this.dirty[id] = true;
    this.renderActive();
    document.getElementById('tab-content').scrollTop = 0;
  },

  renderTabs() {
    const groups = document.getElementById('tab-groups'), nav = document.getElementById('tabs');
    const current = TABS_BY_ID[this.activeTab].group;
    groups.innerHTML = '';
    nav.innerHTML = '';
    for (const g of TAB_GROUPS) {
      const open = TABS.filter(t => t.group === g.id && t.unlocked());
      const b = this.el('button', 'group-btn' + (g.id === current ? ' active' : '') + (open.length ? '' : ' locked'),
        `<img src="img/tabs/${open.length ? g.icon : 'locked'}.png" alt=""><span>${open.length ? g.name : '???'}</span>`);
      if (open.length) {
        b.dataset.group = g.id;
        b.setAttribute('aria-current', g.id === current ? 'true' : 'false');
        b.insertAdjacentHTML('beforeend', `<span class="tab-dot hidden" role="img" aria-label="${L('há algo para fazer aqui', 'something to do here')}"></span>`);
        b.onclick = () => this.openTab(open.some(t => t.id === this._groupTab[g.id]) ? this._groupTab[g.id] : open[0].id);
      } else {
        b.setAttribute('aria-label', L('Bloqueado: continue jogando para desbloquear', 'Locked: keep playing to unlock'));
        b.setAttribute('aria-disabled', 'true');
        b.title = L('Continue crescendo para desbloquear', 'Keep growing to unlock');
      }
      groups.appendChild(b);
    }
    const open = TABS.filter(t => t.group === current && t.unlocked());
    nav.classList.toggle('hidden', open.length < 2);
    for (const t of open) {
      const active = this.activeTab === t.id;
      const b = this.el('button', 'tab-btn' + (active ? ' active' : ''), t.name);
      b.dataset.tab = t.id;
      b.setAttribute('aria-current', active ? 'page' : 'false');
      if (t.alert) b.insertAdjacentHTML('beforeend', `<span class="tab-dot hidden" role="img" aria-label="${L('há algo para fazer aqui', 'something to do here')}"></span>`);
      b.onclick = () => this.openTab(t.id);
      nav.appendChild(b);
    }
    this.dirty.tabs = false;
    this.updateTabAlerts();
  },

  updateTabAlerts() {
    const on = (t) => !!t.alert && t.unlocked() && t.alert();
    for (const dot of document.querySelectorAll('#tabs .tab-dot')) dot.classList.toggle('hidden', !on(TABS_BY_ID[dot.parentNode.dataset.tab]));
    for (const dot of document.querySelectorAll('#tab-groups .tab-dot')) {
      const g = dot.parentNode.dataset.group;
      dot.classList.toggle('hidden', !TABS.some(t => t.group === g && on(t)));
    }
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
