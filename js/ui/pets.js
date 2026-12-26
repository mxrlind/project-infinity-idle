// ===== Aba Mascotes =====

Object.assign(UI, {

  renderPets(c) {
    this.tabHeader(c, {
      title: L('Mascotes', 'Pets'), count: L(`${S.pets.active.length}/${Game.petSlots()} ativos`, `${S.pets.active.length}/${Game.petSlots()} active`),
      line: L('Só os mascotes ativos dão bônus.', 'Only active pets give bonuses.'),
      more: L('Eles ganham experiência a cada inimigo vencido, mais rápido em eclipses, e quando comem. Nos níveis <b>25</b> e <b>50</b> evoluem: o bônus vira ×1,5 e ×2.', 'They gain experience with every enemy beaten, faster during eclipses, and when they eat. At levels <b>25</b> and <b>50</b> they evolve: the bonus becomes ×1.5 and ×2.') +
        (Game.hasResearch('vinculo') ? '' : L(' A pesquisa <b>Vínculo Animal</b> permite ter 2 ativos.', ' The <b>Animal Bond</b> research lets you have 2 active.')),
    });

    const grid = this.el('div', 'pet-grid');
    this.R.pets = [];
    for (const def of PETS) {
      const p = S.pets.owned[def.id], art = `<div class="pet-art" style="background-image:url('img/pets/${def.id}.jpg')">`;
      if (!p) {
        grid.appendChild(this.el('article', 'tile pet-card pet-locked', `${art}</div><h3>???</h3><p>${def.unlockText}</p>`));
        continue;
      }
      const stage = Game.petStage(p.lvl), active = S.pets.active.includes(def.id), rar = RARITIES[def.rarity];
      const card = this.el('article', 'tile pet-card' + (active ? ' tile-on' : '') + (this.isNewRow('pets', def.id) ? ' row-enter' : ''));
      card.title = def.desc;
      card.innerHTML = `${art}<span class="pet-lvl"></span>${active ? L('<span class="pet-on">Ativo</span>', '<span class="pet-on">Active</span>') : ''}</div>
        <h3 style="color:${rar.color}">${def.evo[stage]}</h3>
        <div class="bar"><div></div></div>
        <p class="pet-next">${PET_EVO_LEVELS[stage] ? L(`Evolui no nível ${PET_EVO_LEVELS[stage]}`, `Evolves at level ${PET_EVO_LEVELS[stage]}`) : L('Forma final', 'Final form')}</p>
        <div class="pet-bonus"></div>
        <button class="cfg-btn pet-toggle">${active ? L('Descansar', 'Rest') : L('Ativar', 'Activate')}</button>
        <button class="buy-btn pet-feed"></button>`;
      const q = (sel) => card.querySelector(sel);
      q('.pet-toggle').onclick = () => { Game.togglePetActive(def.id); this.dirty.pets = true; this.renderActive(); };
      q('.pet-feed').onclick = () => {
        if (Game.feedPet(def.id)) this.updateDynamic();
        else Sound.play('error');
      };
      grid.appendChild(card);
      this.R.pets.push({ def, stage, lvlEl: q('.pet-lvl'), fillEl: q('.bar div'), bonusEl: q('.pet-bonus'), feedBtn: q('.pet-feed') });
    }
    c.appendChild(grid);
  },

  PET_BONUS_LABELS: { dps: L('⚔️ dano', '⚔️ damage'), crit: L('🎯 crítico', '🎯 critical'), knowledge: L('📘 conhecimento', '📘 knowledge'), research: L('🔬 pesquisa', '🔬 research'), gold: L('💰 ouro', '💰 gold'), drop: L('💎 itens', '💎 items'), essence: L('✦ Essência', '✦ Essence'), keep: L('🪺 ouro ao renascer', '🪺 gold on rebirth') },

  updatePets() {
    for (const { def, stage, lvlEl, fillEl, bonusEl, feedBtn } of this.R.pets) {
      const p = S.pets.owned[def.id];
      if (!p) continue;
      if (Game.petStage(p.lvl) !== stage) this.dirty.pets = true;   // evoluiu: nome novo
      const max = p.lvl >= PET_MAX_LVL, cost = Game.petFeedCost(def.id);
      this.put(lvlEl, L(`Nv ${p.lvl}`, `Lv ${p.lvl}`));
      fillEl.style.width = (max ? 100 : Math.min(100, p.xp / Game.petXpNeed(def.id) * 100)) + '%';
      this.put(bonusEl, Object.keys(def.bonus).map(k =>
        `<span><b>+${dec(def.bonus[k] * p.lvl * PET_EVO_MULTS[Game.petStage(p.lvl)] * 100, 1)}%</b> ${this.PET_BONUS_LABELS[k]}</span>`).join(''));
      this.put(feedBtn, max ? L('Nível máximo', 'Max level') : L(`Alimentar<br><span class="btn-cost">${fmt(cost.amount)} ${COST_ICONS[cost.res] || cost.res}</span>`, `Feed<br><span class="btn-cost">${fmt(cost.amount)} ${COST_ICONS[cost.res] || cost.res}</span>`));
      this.setAfford(feedBtn, !max && (S.res[cost.res] || 0) >= cost.amount);
    }
  },
});
