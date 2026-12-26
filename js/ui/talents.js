// ===== Aba Talentos =====

Object.assign(UI, {

  renderTalents(c) {
    const know = this.el('div', 'know-banner', '');
    this.tabHeader(c, { title: L('Talentos', 'Talents'), line: L('Bônus permanentes. Continuam mesmo depois de renascer.', 'Permanent bonuses. They stay even after rebirth.'), side: know,
      more: L('O Conhecimento vem do Laboratório, na Base. Nos ramos <b>exclusivos</b> você escolhe um dos dois, e a escolha é definitiva.', 'Knowledge comes from the Laboratory, in the Base. In <b>exclusive</b> branches you pick one of the two, and the choice is final.') });
    this.R.knowBanner = know;

    const wrap = this.el('div', 'talent-trees');
    this.R.talents = [];
    for (const treeId in TALENT_TREES) {
      const tree = TALENT_TREES[treeId];
      const col = this.el('div', 'talent-col');
      col.appendChild(this.el('h3', 'tree-title', `${tree.icon} ${tree.name}`));
      for (const t of TALENTS.filter(x => x.tree === treeId)) {
        const card = this.el('button', 'talent-card' + (t.exclusiveWith ? ' rc-branch' : ''));
        card.innerHTML = `${t.exclusiveWith ? L('<div class="rc-branch-tag">Escolha um dos dois</div>', '<div class="rc-branch-tag">Pick one of the two</div>') : ''}
          <div class="tal-head">${this.iconImgHtml(`img/talents/${t.id}.jpg`, t.icon, 'tal-ico')} <b>${t.name}</b> <span class="tal-lvl"></span></div>
          <div class="tal-desc">${t.desc}</div>
          <div class="tal-cost"></div>`;
        card.onclick = () => { if (Game.buyTalent(t.id)) this.updateDynamic(); };
        col.appendChild(card);
        this.R.talents.push({ id: t.id, btn: card, max: t.max, lvlEl: card.querySelector('.tal-lvl'), costEl: card.querySelector('.tal-cost') });
      }
      wrap.appendChild(col);
    }
    c.appendChild(wrap);
    if (Game.knowledgePerSec() <= 0) {
      c.appendChild(this.el('div', 'empty-hint', L('Talentos custam Conhecimento 📘. Construa um <b>Laboratório</b> na Base para produzi-lo.', 'Talents cost Knowledge 📘. Build a <b>Laboratory</b> in the Base to produce it.')));
    }
  },

  updateTalents() {
    this.put(this.R.knowBanner, `📘 <b>${fmt(S.res.conhecimento)}</b> <small>${fmtRate(Game.knowledgePerSec())}</small>`);
    for (const ref of this.R.talents) {
      const lvl = Game.talentLvl(ref.id);
      const cost = Game.talentCost(ref.id);
      const maxed = lvl >= ref.max;
      const blocker = Game.talentExclusionBlocker(ref.id);
      this.setAfford(ref.btn, !maxed && !blocker && S.res.conhecimento >= cost);
      ref.btn.classList.toggle('maxed', maxed);
      ref.btn.classList.toggle('locked', !!blocker);
      ref.lvlEl.textContent = `${lvl}/${ref.max}`;
      ref.costEl.textContent = blocker ? L(`🔒 Bloqueado — você escolheu ${TALENTS_BY_ID[blocker].name}`, `🔒 Locked — you chose ${TALENTS_BY_ID[blocker].name}`)
        : maxed ? L('MÁXIMO', 'MAXED') : fmt(cost) + ' 📘';
    }
  },
});
