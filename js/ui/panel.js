// ===== Painel esquerdo e topo =====

Object.assign(UI, {

  // Um recurso aparece quando existe ao menos 1, ou quando a Base abre (menos o cristal: raro demais
  // para ficar exibido zerado desde o início).
  resourceVisible(k) { return S.res[k] >= 1 || (k !== 'cristal' && S.unlocked.base); },

  renderLeft() {
    // recursos visíveis
    const rb = document.getElementById('resources-box');
    const defs = [
      { k: 'madeira', icon: '🪵', name: L('Madeira', 'Wood') },
      { k: 'pedra', icon: '🪨', name: L('Pedra', 'Stone') },
      { k: 'ferro', icon: '⛓️', name: L('Ferro', 'Iron') },
      { k: 'energia', icon: '⚡', name: L('Energia', 'Energy') },
      { k: 'cristal', icon: '💠', name: L('Cristais', 'Crystals') },
      { k: 'conhecimento', icon: '📘', name: L('Conhecimento', 'Knowledge') },
    ];
    rb.innerHTML = '';
    this.resEls = {};
    for (const d of defs) {
      if (!this.resourceVisible(d.k)) continue;
      const row = this.el('div', 'res-row');
      row.innerHTML = `<span class="res-icon">${d.icon}</span><span class="res-name">${d.name}</span><span class="res-val">${fmt(S.res[d.k])}</span>`;
      rb.appendChild(row);
      this.resEls[d.k] = row.querySelector('.res-val');
    }
    document.getElementById('lbl-recursos').classList.toggle('hidden', !rb.children.length);
    this.dirty.left = false;
  },

  updateBuffs() {
    const now = Date.now();
    const active = S.buffs.filter(b => b.until > now);
    // P4 (AUDIT.md PARTE 12): reescrevia innerHTML todo tick mesmo com ZERO buffs. Sem nada ativo,
    // o conteúdo é sempre '' — só limpa (e só uma vez) quando sai do estado "com buffs" pro vazio.
    if (!active.length && S.invasion <= 0) {
      if (this._buffsWereEmpty) return;
      this._buffsWereEmpty = true;
      this.dyn.buffsBox.innerHTML = '';
      return;
    }
    this._buffsWereEmpty = false;
    let html = active.map(b => `<div class="buff-chip">${this.esc(b.icon)} ${this.esc(b.name)} <span class="buff-t">${fmtTime((b.until - now) / 1000)}</span></div>`).join('');
    if (S.invasion > 0) html += L(`<div class="buff-chip">👹 Invasão <span class="buff-t">${S.invasion} restantes</span></div>`, `<div class="buff-chip">👹 Invasion <span class="buff-t">${S.invasion} left</span></div>`);
    this.dyn.buffsBox.innerHTML = html;
  },

  // lê o cache de `Game._closestAchCache` (P2 — recalculado a cada 2s, não a cada tick) e só toca o
  // DOM quando a conquista OU a porcentagem (arredondada) mudam de verdade.
  _lastClosestSig: undefined,

  updateClosestAch() {
    const box = this.dyn.closestAchBox;
    const res = Game._closestAchCache;
    if (!res) { if (this._lastClosestSig !== null) { box.innerHTML = ''; this._lastClosestSig = null; } return; }
    const { ach, pct } = res;
    const sig = ach.id + ':' + Math.round(pct * 1000);
    if (sig === this._lastClosestSig) return;
    this._lastClosestSig = sig;
    const hidden = ach.secret;
    const name = hidden ? '???' : ach.name;
    const icon = hidden ? '❓' : ach.icon;
    const desc = hidden ? L('Conquista secreta', 'Secret achievement') : ach.desc;
    box.innerHTML = L(`
      <div class="closest-ach-title">Mais perto de desbloquear</div>
      <div class="closest-ach-card${hidden ? ' secret' : ''}">
        <div class="closest-ach-icon">${icon}</div>
        <div class="closest-ach-info">
          <div class="closest-ach-name">${name}</div>
          <div class="closest-ach-desc">${desc}</div>
          <div class="closest-ach-bar"><div class="closest-ach-fill" style="width:${(pct * 100).toFixed(1)}%"></div></div>
        </div>
      </div>`, `
<div class="closest-ach-title">Closest to unlocking</div>
<div class="closest-ach-card${hidden ? ' secret' : ''}">
<div class="closest-ach-icon">${icon}</div>
<div class="closest-ach-info">
<div class="closest-ach-name">${name}</div>
<div class="closest-ach-desc">${desc}</div>
<div class="closest-ach-bar"><div class="closest-ach-fill" style="width:${(pct * 100).toFixed(1)}%"></div></div>
</div>
</div>`);
  },

  // AUDIT D8: badge de % no botão do Códex — lê o cache de `Game._codexPctCache` (2s, mesmo motivo
  // de updateClosestAch: codexCompletion() varre NPCs + 9 categorias, caro demais pra rodar por tick).
  _lastCodexPct: undefined,

  updateCodexBadge() {
    const pct = Math.round(Game._codexPctCache * 100);
    if (pct === this._lastCodexPct) return;
    this._lastCodexPct = pct;
    this.dyn.codexPct.textContent = pct > 0 ? `${pct}%` : '';
  },

  // Ouro, fase e essência: elementos fixos, lidos de `this.dyn` (cache feito uma vez em init()).
  updateHeader() {
    const dyn = this.dyn;
    dyn.goldAmount.textContent = fmt(S.gold);
    dyn.goldRate.textContent = fmtRate(Game.goldPerSec());
    dyn.clickPowerLabel.textContent = '+' + fmt(Game.clickPower()) + L(' por clique', ' per click');

    // O ouro não pode ser uma região viva (mudaria 10×/s e afogaria o leitor de tela), então o valor
    // atual vive no rótulo da moeda — que é onde o jogador cego tem o foco. Trocar aria-label não
    // dispara anúncio: só é lido quando ele consulta, que é exatamente o comportamento desejado.
    dyn.coin.setAttribute('aria-label', L(`Minerar ouro. Você tem ${fmt(S.gold)} de ouro, ganhando ${fmtRate(Game.goldPerSec())}. Cada clique rende ${fmt(Game.clickPower())}.`, `Mine gold. You have ${fmt(S.gold)} gold, earning ${fmtRate(Game.goldPerSec())}. Each click yields ${fmt(Game.clickPower())}.`));

    const phase = Game.currentPhase();
    const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][phase.id] || phase.id;
    dyn.phaseBadge.textContent = L(`Fase ${roman} — ${phase.name}`, `Phase ${roman} — ${phase.name}`);

    const progFill = dyn.phaseProgressFill;
    const np = Game.nextPhaseProgress();
    if (np) {
      progFill.style.width = (np.pct * 100) + '%';
      const desc = L(`Rumo à Fase ${np.next.id} — ${np.next.name}: ${fmt(S.earned)} / ${fmt(np.next.at)} ouro (nesta jornada)`, `Toward Phase ${np.next.id} — ${np.next.name}: ${fmt(S.earned)} / ${fmt(np.next.at)} gold (this journey)`);
      progFill.parentElement.title = desc;
      progFill.parentElement.setAttribute('aria-valuenow', Math.round(np.pct * 100));
      progFill.parentElement.setAttribute('aria-valuetext', desc);
    } else {
      progFill.style.width = '100%';
      progFill.parentElement.title = L('Todas as fases conhecidas foram alcançadas!', 'All known phases have been reached!');
      progFill.parentElement.setAttribute('aria-valuenow', 100);
      progFill.parentElement.setAttribute('aria-valuetext', L('Todas as fases conhecidas foram alcançadas', 'All known phases have been reached'));
    }

    // P3 (AUDIT.md PARTE 12): só muda com prestígio/essência, mas era escrito no documentElement
    // 10×/s — CSS custom property força reavaliação do radial-gradient de tela cheia. Guarda o
    // último valor e só escreve (e repinta) quando muda de verdade.
    const glow = Math.min(0.4, 0.08 + 0.015 * S.prestiges + 0.02 * Math.log2(1 + S.essence)).toFixed(3);
    if (glow !== this._lastGlow) { this._lastGlow = glow; document.documentElement.style.setProperty('--arcane-glow', glow); }

    if (S.essence > 0 || S.unlocked.prestige) {
      dyn.essBadge.classList.remove('hidden');
      dyn.essCount.textContent = fmt(S.essence);
    }
  },

  updatePanel() {
    // recurso novo no bolso? a lista ganha uma linha
    for (const k in S.res) if (!this.resEls[k] && this.resourceVisible(k)) this.dirty.left = true;
    if (this.dirty.left) this.renderLeft();
    for (const k in this.resEls) this.resEls[k].textContent = fmt(S.res[k]);
    this.updateBuffs();
    this.updateDaily();
    this.updateClosestAch();
    this.updateCodexBadge();
    this.ensureModalSanity();
    this.updateWorld();
  },
});
