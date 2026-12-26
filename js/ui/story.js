// ===== Cenas de história: tela cheia, arte grande e poucas frases =====
// Regra: no máximo 3 frases curtas e um botão que leva direto ao que acabou de abrir. A cena inteira
// aparece em ~2s; tocar em qualquer lugar mostra tudo na hora. Usada também pelas descobertas do Códex
// e pelo "bem-vindo de volta", para todo momento importante ter o mesmo peso.

Object.assign(UI, {

  _loreQueue: [],

  // Se outra história já está aberta (várias fases de uma vez após tempo fora), entra na fila.
  showLoreModal(key) {
    if (!PHASE_LORE[key]) return;
    const layer = document.getElementById('modal-layer');
    if (!layer.classList.contains('hidden') && layer.dataset.loreOpen === '1') {
      if (!this._loreQueue.includes(key)) this._loreQueue.push(key);
      return;
    }
    this._openLoreModal(key);
  },

  _openLoreModal(key) {
    const d = PHASE_LORE[key], tab = TABS_BY_ID[d.tab];
    this.showScene({
      kicker: d.kicker, title: d.title, lines: d.lines, art: d.art,
      rewardTitle: d.reward, reward: d.tip,
      cta: d.cta, onCta: () => { if (tab.unlocked()) this.openTab(d.tab); },
    });
  },

  // { kicker, title, lines[], art[], icon, rewardTitle, reward, cta, onCta }
  showScene(o) {
    const art = o.art || [];
    const box = this.showModal(`
      <div class="scene-art scene-art-${art.length}" aria-hidden="true">
        ${art.length ? art.map(a => `<div style="background-image:url('${a}')"></div>`).join('') : `<span class="scene-icon">${o.icon}</span>`}
      </div>
      <div class="scene-text">
        <div class="scene-kicker">${o.kicker}</div>
        <h2 class="scene-title" id="scene-title">${o.title}</h2>
        ${o.lines.map(l => `<p class="scene-line">${l}</p>`).join('')}
        ${o.reward ? `<div class="scene-reward"><b>${o.rewardTitle}</b><span>${o.reward}</span></div>` : ''}
        <div class="scene-actions"></div>
      </div>`, true);
    box.classList.add('scene');
    box.setAttribute('aria-labelledby', 'scene-title');
    box.querySelectorAll('.scene-text > *').forEach((el, i) => el.style.setProperty('--i', i));

    const layer = document.getElementById('modal-layer');
    layer.dataset.loreOpen = '1';
    const cta = this.el('button', 'scene-cta', o.cta || L('Continuar', 'Continue'));
    cta.onclick = () => { this._closeLoreModal(); if (o.onCta) o.onCta(); };
    box.querySelector('.scene-actions').appendChild(cta);
    box.querySelector('.modal-close').onclick = () => this._closeLoreModal();
    layer.onclick = () => box.classList.add('scene-ready');   // tocar mostra tudo; fechar, só no botão
    return box;
  },

  _closeLoreModal() {
    const next = this._loreQueue.shift();
    this.closeModal();
    if (next) this._openLoreModal(next);
  },

  welcomeBack(off) {
    const extra = [];
    if (off.know > 0.5) extra.push(L(`<b>+${fmt(off.know)}</b> 📘 conhecimento`, `<b>+${fmt(off.know)}</b> 📘 knowledge`));
    if (off.research && off.research.length) extra.push(L(`🔬 Pesquisa concluída: <b>${off.research.map(id => Game.researchDef(id).name).join(', ')}</b>`, `🔬 Research complete: <b>${off.research.map(id => Game.researchDef(id).name).join(', ')}</b>`));
    if (off.expeditions) extra.push(L(`🧭 <b>${off.expeditions}</b> ${off.expeditions > 1 ? L('expedições voltaram', 'expeditions came back') : L('expedição voltou', 'expedition came back')}: colete na aba Guilda`, `🧭 <b>${off.expeditions}</b> ${off.expeditions > 1 ? L('expedições voltaram', 'expeditions came back') : L('expedição voltou', 'expedition came back')}: collect in the Guild tab`));
    this.showScene({
      kicker: L(`Você ficou fora por ${fmtTime(off.seconds)}`, `You were away for ${fmtTime(off.seconds)}`),
      title: L(`+${fmt(off.gold)} ouro`, `+${fmt(off.gold)} gold`),
      lines: [L('Seu império não parou enquanto você descansava.', 'Your empire didn\'t stop while you rested.'), ...extra],
      art: ['img/gold-coins.jpg'],
      cta: L('Coletar', 'Collect'),
      onCta: () => Sound.play('golden'),
    });
  },
});
