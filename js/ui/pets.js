// ===== Aba Mascotes =====

Object.assign(UI, {

  renderPets(c) {
    this.tabHeader(c, {
      title: 'Mascotes', count: `${S.pets.active.length}/${Game.petSlots()} ativos`,
      line: 'Só os mascotes ativos dão bônus.',
      more: 'Eles ganham experiência a cada inimigo vencido, mais rápido em eclipses, e quando comem. Nos níveis <b>25</b> e <b>50</b> evoluem: o bônus vira ×1,5 e ×2.' +
        (Game.hasResearch('vinculo') ? '' : ' A pesquisa <b>Vínculo Animal</b> permite ter 2 ativos.'),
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
      card.innerHTML = `${art}<span class="pet-lvl"></span>${active ? '<span class="pet-on">Ativo</span>' : ''}</div>
        <h3 style="color:${rar.color}">${def.evo[stage]}</h3>
        <div class="bar"><div></div></div>
        <p class="pet-next">${PET_EVO_LEVELS[stage] ? `Evolui no nível ${PET_EVO_LEVELS[stage]}` : 'Forma final'}</p>
        <div class="pet-bonus"></div>
        <button class="cfg-btn pet-toggle">${active ? 'Descansar' : 'Ativar'}</button>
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

  PET_BONUS_LABELS: { dps: '⚔️ dano', crit: '🎯 crítico', knowledge: '📘 conhecimento', research: '🔬 pesquisa', gold: '💰 ouro', drop: '💎 itens', essence: '✦ Essência', keep: '🪺 ouro ao renascer' },

  updatePets() {
    for (const { def, stage, lvlEl, fillEl, bonusEl, feedBtn } of this.R.pets) {
      const p = S.pets.owned[def.id];
      if (!p) continue;
      if (Game.petStage(p.lvl) !== stage) this.dirty.pets = true;   // evoluiu: nome novo
      const max = p.lvl >= PET_MAX_LVL, cost = Game.petFeedCost(def.id);
      this.put(lvlEl, `Nv ${p.lvl}`);
      fillEl.style.width = (max ? 100 : Math.min(100, p.xp / Game.petXpNeed(def.id) * 100)) + '%';
      this.put(bonusEl, Object.keys(def.bonus).map(k =>
        `<span><b>+${dec(def.bonus[k] * p.lvl * PET_EVO_MULTS[Game.petStage(p.lvl)] * 100, 1)}%</b> ${this.PET_BONUS_LABELS[k]}</span>`).join(''));
      this.put(feedBtn, max ? 'Nível máximo' : `Alimentar<br><span class="btn-cost">${fmt(cost.amount)} ${COST_ICONS[cost.res] || cost.res}</span>`);
      this.setAfford(feedBtn, !max && (S.res[cost.res] || 0) >= cost.amount);
    }
  },
});
