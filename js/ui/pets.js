// ===== Aba Mascotes =====

Object.assign(UI, {

  renderPets(c) {
    c.appendChild(this.el('h3', 'section-title', `🐾 Mascotes <span class="bag-count">${S.pets.active.length}/${Game.petSlots()} ativos</span>`));
    c.appendChild(this.el('p', 'tab-intro',
      'Mascotes <b>ativos</b> concedem seus bônus. Eles ganham XP com abates (e mais rápido em eclipses); ' +
      'alimente-os com recursos para acelerar. Aos níveis <b>25</b> e <b>50</b> eles <b>evoluem</b> (bônus ×1,5 e ×2).' +
      (Game.hasResearch('vinculo') ? '' : ' A pesquisa <b>Vínculo Animal</b> 💞 permite 2 ativos ao mesmo tempo.')));

    const grid = this.el('div', 'pet-grid');
    this.R.pets = [];
    const resIcons = { madeira: '🪵', pedra: '🪨', ferro: '⛓️', cristal: '💠' };
    for (const def of PETS) {
      const p = S.pets.owned[def.id];
      if (!p) {
        const card = this.el('div', 'pet-card pet-locked');
        card.innerHTML = `<div class="pet-icon">❔</div><div class="pet-name">???</div>
          <div class="pet-desc">${def.unlockText}</div>`;
        grid.appendChild(card);
        continue;
      }
      const stage = Game.petStage(p.lvl);
      const active = S.pets.active.includes(def.id);
      const rar = RARITIES[def.rarity];
      const card = this.el('div', 'pet-card' + (active ? ' pet-active' : '') + (this.isNewRow('pets', def.id) ? ' row-enter' : ''));
      card.style.borderColor = active ? rar.color : '';
      const bonusHtml = Object.keys(def.bonus).map((k, i) => {
        const val = def.bonus[k] * p.lvl * PET_EVO_MULTS[stage];
        const label = { dps: '⚔️ DPS', crit: '🎯 Crítico', knowledge: '📘 Conhecimento', research: '🔬 Pesquisa', gold: '💰 Ouro', drop: '💎 Drop', essence: '✦ Essência', keep: '🪺 Ninho de ouro' }[k] || k;
        return `<div class="pet-bonus" title="${def.bonusTip[i] || ''}">${label}: <b>+${(val * 100).toFixed(1)}%</b></div>`;
      }).join('');
      card.innerHTML = `
        <div class="pet-head">
          ${this.iconImgHtml(`img/pets/${def.id}.jpg`, def.icon, 'pet-icon', 'span', 'pet-portrait')}
          <div>
            <div class="pet-name" style="color:${rar.color}">${def.evo[stage]}</div>
            <div class="pet-rar" style="color:${rar.color}">${rar.name}${active ? ' · <b>ATIVO</b>' : ''}</div>
          </div>
        </div>
        <div class="pet-desc">${def.desc}</div>
        <div class="pet-lvl">Nível <b class="pl-num">${p.lvl}</b>/${PET_MAX_LVL}</div>
        <div class="pet-xp-bar"><div class="pet-xp-fill"></div></div>
        ${bonusHtml}
        <div class="pet-actions">
          <button class="buy-btn pet-feed"></button>
          <button class="cfg-btn pet-toggle">${active ? '💤 Descansar' : '✨ Ativar'}</button>
        </div>`;
      card.querySelector('.pet-toggle').onclick = () => { Game.togglePetActive(def.id); this.dirty.pets = true; this.renderActive(); };
      card.querySelector('.pet-feed').onclick = () => {
        if (Game.feedPet(def.id)) { this.updateDynamic(); }
        else Sound.play('error');
      };
      grid.appendChild(card);
      this.R.pets.push({
        id: def.id, resIcons,
        lvlEl: card.querySelector('.pl-num'),
        fillEl: card.querySelector('.pet-xp-fill'),
        feedBtn: card.querySelector('.pet-feed'),
      });
    }
    c.appendChild(grid);
  },

  updatePets() {
    for (const ref of this.R.pets) {
      const p = S.pets.owned[ref.id];
      if (!p) continue;
      ref.lvlEl.textContent = p.lvl;
      const need = Game.petXpNeed(ref.id);
      ref.fillEl.style.width = (p.lvl >= PET_MAX_LVL ? 100 : Math.min(100, (p.xp / need) * 100)) + '%';
      const cost = Game.petFeedCost(ref.id);
      const ok = p.lvl < PET_MAX_LVL && (S.res[cost.res] || 0) >= cost.amount;
      ref.feedBtn.innerHTML = p.lvl >= PET_MAX_LVL ? 'MÁXIMO' : `🍖 Alimentar<br><span class="btn-cost">${fmt(cost.amount)} ${ref.resIcons[cost.res] || cost.res}</span>`;
      this.setAfford(ref.feedBtn, ok);
    }
  },
});
