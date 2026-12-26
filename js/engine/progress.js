// ===== Fases e conquistas =====

Object.assign(Game, {

  updatePhases() {
    const u = S.unlocked;
    // Fase 1: flavor do Aldric durante o clique puro, antes de Heróis desbloquear (AUDIT item 4)
    if (!u.heroes) {
      for (const f of PHASE1_FLAVOR) {
        if (!S.advisorSeen[f.id] && S.earned >= f.earned) {
          S.advisorSeen[f.id] = true;
          UI.log(`${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"${f.line}"</i>`);
        }
      }
    }
    const notify = (key, tip) => {
      if (!u[key]) {
        u[key] = true;
        UI.log(`${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"${tip}"</i>`);
        UI.toast(L('🔓 Novo sistema desbloqueado!', '🔓 New system unlocked!'), '#e8a33d');
        Sound.play('unlock');
        UI.dirtyAll();
        UI.showLoreModal(key);
      }
    };
    if (S.earned >= PHASES[1].at) notify('heroes', ADVISOR_TIPS.heroes);
    if (S.earned >= PHASES[2].at) notify('base', ADVISOR_TIPS.base);
    if (S.earned >= PHASES[3].at) notify('talents', ADVISOR_TIPS.talents);
    if (S.earned >= PHASES[4].at) notify('prestige', ADVISOR_TIPS.prestige);
    if (S.earned >= PHASES[5].at || S.prestiges >= 1) notify('events', ADVISOR_TIPS.events);
    if (S.earned >= PHASES[6].at) notify('phase7', ADVISOR_TIPS.phase7);

    const reached = this.earnedPhase().id;
    if (reached > S.maxPhaseId) S.maxPhaseId = reached;
  },

  // fase indicada pelo ouro ganho nesta run (reseta no prestígio)
  earnedPhase() {
    let p = PHASES[0];
    for (const ph of PHASES) if (S.earned >= ph.at) p = ph;
    return p;
  },

  // fase exibida ao jogador — nunca regride, mesmo após prestígio
  currentPhase() {
    const earned = this.earnedPhase();
    if (S.maxPhaseId > earned.id) return PHASES.find(p => p.id === S.maxPhaseId) || earned;
    return earned;
  },

  // próxima fase ainda não alcançada permanentemente, e progresso do ouro desta run até ela
  nextPhaseProgress() {
    const next = PHASES.find(p => p.id === S.maxPhaseId + 1);
    if (!next) return null;
    const prev = PHASES.find(p => p.id === S.maxPhaseId);
    const span = next.at - (prev ? prev.at : 0);
    const pct = span > 0 ? Math.max(0, Math.min(1, S.earned / next.at)) : 1;
    return { next, pct };
  },

  // ---------- Conquistas ----------

  derived() {
    let totalGens = 0;
    for (const id in S.gens) totalGens += S.gens[id];
    let heroCount = 0, maxHeroLvl = 0;
    for (const id in S.heroes) { heroCount++; maxHeroLvl = Math.max(maxHeroLvl, S.heroes[id].lvl); }
    let totalRooms = 0;
    for (const id in S.rooms) totalRooms += S.rooms[id];
    let totalTalents = 0;
    for (const id in S.talents) totalTalents += S.talents[id];
    const idleTime = (Date.now() - S.lastClickAt) / 1000;
    return { totalGens, heroCount, maxHeroLvl, totalRooms, totalTalents, idleTime };
  },

  checkAchievements() {
    const D = this.derived();
    for (const a of ACHIEVEMENTS) {
      if (S.ach[a.id]) continue;
      let ok = false;
      try { ok = a.check(S, D); } catch (e) {} // 1 conquista com `check` quebrado (save corrompido/antigo) não pode travar as outras ~65
      if (ok) {
        S.ach[a.id] = true;
        UI.log(L(`🏅 Conquista: <b>${a.name}</b> — ${a.desc} <span class="ach-bonus">(+1% de produção)</span>`, `🏅 Achievement: <b>${a.name}</b> — ${a.desc} <span class="ach-bonus">(+1% production)</span>`));
        UI.toast(`🏅 ${a.name}`, '#e8a33d', true);
        UI.confettiBurst();
        Sound.play('achievement');
        UI.dirty.ach = true;
        UI.dirty.prod = true;
      }
    }
    this.checkLore();                          // descobertas do Códex seguem o mesmo cadenciamento
    this.refreshClosestAch();                  // idem P2: recalcula junto, não a cada tick
    this._codexPctCache = this.codexCompletion().pct; // AUDIT D8: badge do topbar, mesmo cadenciamento (codexCompletion é caro — ver comentário de refreshClosestAch)
  },

  // conquista (normal ou secreta) mais perto de ser batida
  closestAchievement() {
    const D = this.derived();
    let best = null, bestPct = -1;
    for (const a of ACHIEVEMENTS) {
      if (S.ach[a.id] || !a.progress) continue;
      let cur, target;
      try { [cur, target] = a.progress(S, D); } catch (e) { continue; }
      const pct = target > 0 ? Math.min(0.999, cur / target) : 0;
      if (pct > bestPct) { bestPct = pct; best = a; }
    }
    if (!best) return null;
    return { ach: best, pct: Math.max(0, bestPct) };
  },

  // Cache de `closestAchievement()` (AUDIT.md PARTE 12, item P2): `UI.updateDynamic()` chamava a
  // versão sem cache 10×/s, e `a.progress()` de `cx1` roda `codexCompletion()` (varre NPCs + 9
  // categorias) — caro para um valor que só muda quando alguma conquista destrava ou o progresso
  // avança de forma perceptível. Recalculado no mesmo cadenciamento de 2s de `checkAchievements()`.
  _closestAchCache: null,

  refreshClosestAch() { this._closestAchCache = this.closestAchievement(); },

  // AUDIT D8: badge de % no botão do topbar do Códex — mesma ideia do "mais perto de desbloquear",
  // cacheada no cadenciamento de 2s de checkAchievements() em vez de rodar codexCompletion() por tick.
  _codexPctCache: 0,
});
