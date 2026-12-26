// ===== Painel de sinergia do time =====

Object.assign(UI, {

  // Painel de sinergia de time: medidor 0–100% + faixas de bônus + Estado Perfeito (100%).
  renderSynergyBar(c) {
    Game.ensureSynergy();
    // A sinergia vira uma SEÇÃO: fechada, é uma linha com a porcentagem e a próxima faixa a atingir —
    // que é a única coisa que o jogador precisa saber de relance. Aberta, mostra a escada de faixas
    // inteira, a contagem por classe e os 8 combos de composição. Fechada por padrão porque nada aqui
    // é ação: é leitura, e ocupava um quarto da altura da tela.
    const body = this.section(c, { id: 'heroes.synergy', title: L('Sinergia', 'Synergy'), summary: '—', open: false });
    const bar = this.el('div', 'synergy-panel');

    // cabeçalho: título + porcentagem grande
    const head = this.el('div', 'syn-head');
    head.innerHTML = L(`<span class="syn-title">Quanto seu time combina</span><span class="syn-pct">0%</span>`, `<span class="syn-title">How well your team combines</span><span class="syn-pct">0%</span>`);
    bar.appendChild(head);

    // barra de progresso com marcadores de faixa
    const track = this.el('div', 'syn-track');
    const fill = this.el('div', 'syn-fill');
    track.appendChild(fill);
    for (const t of SYNERGY_TIERS) {
      const mk = this.el('div', 'syn-mark');
      mk.style.left = t.at + '%';
      track.appendChild(mk);
    }
    bar.appendChild(track);

    // contagem por classe + dica de como subir
    const classes = this.el('div', 'synergy-classes');
    const classRefs = {};
    for (const cls of ['tank', 'dps', 'support']) {
      const cd = HERO_CLASSES[cls];
      const item = this.el('div', 'synergy-class');
      item.style.color = cd.color;
      item.innerHTML = `<span class="sc-icon">${cd.icon}</span><span class="sc-count">0</span>`;
      item.title = L(`${cd.name} em campo (proporção-alvo ${Math.round(SYNERGY_TARGET[cls] * 100)}%)`, `${cd.name} on the field (target ratio ${Math.round(SYNERGY_TARGET[cls] * 100)}%)`);
      classes.appendChild(item);
      classRefs[cls] = item.querySelector('.sc-count');
    }
    const hint = this.el('div', 'syn-how', '');
    const clsWrap = this.el('div', 'syn-classrow');
    clsWrap.appendChild(classes);
    clsWrap.appendChild(hint);
    bar.appendChild(clsWrap);

    // escada de faixas
    const ladder = this.el('div', 'syn-tiers');
    const tierRefs = [];
    for (const t of SYNERGY_TIERS) {
      const row = this.el('div', 'syn-tier' + (t.key === 'mega' ? ' syn-tier-mega' : ''));
      row.innerHTML = `<span class="st-at">${t.at}%</span><span class="st-ico">${t.icon}</span><span class="st-label">${t.label}</span>`;
      ladder.appendChild(row);
      tierRefs.push({ at: t.at, row });
    }
    bar.appendChild(ladder);

    // Sinergia de Composição (#2): reino + elemento + arma dos heróis em campo
    const comp = this.el('div', 'syn-comp');
    comp.appendChild(this.el('div', 'syn-comp-title', L('🧩 Composição de Time', '🧩 Team Composition')));
    const compList = this.el('div', 'syn-comp-list');
    comp.appendChild(compList);
    bar.appendChild(comp);

    body.appendChild(bar);
    this.R.synergy = { bar, fill, pctEl: head.querySelector('.syn-pct'), classRefs, hint, tierRefs, compList, compSig: null, lastPct: -1, lastMega: null };
    this.updateSynergyPanel();
  },

  // atualização por tick do painel de sinergia (chamada em updateDynamic)
  updateSynergyPanel() {
    const R = this.R.synergy;
    if (!R) return;
    Game.ensureSynergy();
    const s = Game._lastSynergy;
    const pct = s.pct;
    for (const cls in R.classRefs) R.classRefs[cls].textContent = s.counts[cls];

    if (pct !== R.lastPct) {
      R.lastPct = pct;
      R.fill.style.width = pct + '%';
      R.pctEl.textContent = pct + '%';
      // Resumo da seção fechada: a porcentagem + quanto falta pra próxima faixa. É o suficiente pra
      // o jogador decidir se vale abrir; sem isso, recolher a seção esconderia informação de verdade.
      const next = SYNERGY_TIERS.find(t => pct < t.at);
      this.setSectionSummary('heroes.synergy',
        `<b class="sec-strong">${pct}%</b>` + (next ? `<span class="sec-next">→ ${next.at}% ${next.icon}</span>` : L('<span class="sec-next">🌟 máximo</span>', '<span class="sec-next">🌟 maximum</span>')));
      for (const tr of R.tierRefs) tr.row.classList.toggle('on', pct >= tr.at);
      // dica: o gargalo mais barato de resolver primeiro
      let how;
      if (s.n === 0) how = L('⚠️ Sem heróis em campo — arraste heróis para o Campo de Batalha!', '⚠️ No heroes on the field — drag heroes to the Battlefield!');
      else if (s.fillScore < 1) how = L(`🪑 Preencha o campo (${s.n}/${s.slots} vagas) para +sinergia.`, `🪑 Fill the field (${s.n}/${s.slots} slots) for +synergy.`);
      else if (s.specScore < 1) how = L(`🗡️ Equipe a ARMA IDEAL de cada herói (${s.matched}/${s.n} certos).`, `🗡️ Equip each hero's IDEAL WEAPON (${s.matched}/${s.n} correct).`);
      else if (s.compScore < 1) how = L('⚖️ Ajuste a composição para 🛡️1 : ⚔️2 : ✨1.', '⚖️ Adjust the composition to 🛡️1 : ⚔️2 : ✨1.');
      else how = L('🌟 Equipe perfeita! Estado Perfeito ativo.', '🌟 Perfect team! Perfect State active.');
      R.hint.innerHTML = how;
    }
    const mega = pct >= 100;
    if (mega !== R.lastMega) {
      R.lastMega = mega;
      R.bar.classList.toggle('mega-on', mega);
      const grid = this.R.fieldGrid;
      if (grid) grid.classList.toggle('mega-aura', mega);
      if (mega) this.toast(L('🌟 ESTADO PERFEITO! +50% em tudo!', '🌟 PERFECT STATE! +50% to everything!'), '#e8a33d', true);
    }

    // Sinergia de Composição (#2): só reconstrói a lista quando algo realmente muda
    const sig = s.teamSynergies.map(t => `${t.id}:${t.active ? 1 : 0}:${t.have}`).join('|');
    if (sig !== R.compSig) {
      R.compSig = sig;
      R.compList.innerHTML = '';
      for (const t of s.teamSynergies) {
        const row = this.el('div', 'syn-comp-row' + (t.active ? ' on' : ''));
        row.title = t.desc;
        row.innerHTML = `<span class="scr-ico">${t.icon}</span><span class="scr-name">${t.name}</span><span class="scr-prog">${t.have}/${t.need}</span><span class="scr-mark">${t.active ? '✓' : '✕'}</span>`;
        R.compList.appendChild(row);
      }
    }
  },
});
