// ===== Loop principal =====

(function boot() {
  // primeira abertura: escolher o idioma antes de o jogo começar (o clique recarrega a página)
  if (!savedLang() && canSaveLang()) { showLangScreen(); return; }

  const loaded = loadGame();
  const showFieldMigrationNotice = !!S._fieldSlotMigrated;
  delete S._fieldSlotMigrated;
  const recovered = !!S._recovered;
  delete S._recovered;
  let offline = null;
  if (loaded) {
    offline = Game.computeOffline();
  }

  Game.scheduleEvent();
  Game.scheduleGolden();
  Game.refreshClosestAch();   // seed do cache (P2) — senão a caixa "Mais perto de desbloquear" fica vazia até o 1º achTimer de 2s
  Game._codexPctCache = Game.codexCompletion().pct;   // seed do badge do Códex (D8), mesmo motivo
  if (S.combat.maxHp <= 0) Game.spawnEnemy();

  UI.init();
  if (!loaded) {
    UI.log(`${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"${ADVISOR_TIPS.start}"</i>`);
    UI.showLoreModal('phase1');
  }
  if (offline && offline.gold >= 1) UI.welcomeBack(offline);
  // progresso só existe neste aparelho: depois de 3h de jogo, lembra de guardar cópia (1x por quinzena)
  if (S.playTime > 3 * 3600 && Date.now() - S.lastBackup > 14 * 86400000) {
    S.lastBackup = Date.now();
    UI.toast(L('Que tal guardar uma cópia do seu progresso? Ajustes, Exportar save.', 'How about keeping a copy of your progress? Settings, Export save.'), '#e8a33d', true);
  }
  if (recovered) UI.toast(L('Seu save estava danificado. Recuperamos a última cópia boa.', 'Your save was damaged. We recovered the last good copy.'), '#e8a33d', true);
  if (showFieldMigrationNotice) {
    UI.log(`${ADVISOR.icon} <b>${ADVISOR.name}:</b> <i>"${ADVISOR_TIPS.fieldMigration}"</i>`);
    UI.toast(L('⚔️ Novo: Campo de Batalha!', '⚔️ New: Battlefield!'), '#4fa8d8', true);
  }

  let lastTick = performance.now();
  let achTimer = 0;
  let saveTimer = 0;
  let slowTimer = 0;

  setInterval(() => {
    const now = performance.now();
    let dt = (now - lastTick) / 1000;
    lastTick = now;
    dt = Math.min(dt, 2); // aba em segundo plano: processa no máximo 2s por tick (offline cobre o resto)

    Game.tick(dt);
    UI.renderActive();
    UI.updateDynamic();

    achTimer += dt;
    if (achTimer >= 2) { achTimer = 0; Game.checkAchievements(); }

    slowTimer += dt;
    if (slowTimer >= 3) {
      slowTimer = 0;
      UI.refreshSlowTabs();
    }

    saveTimer += dt;
    if (saveTimer >= 15) { saveTimer = 0; saveGame(); }
  }, 100);

  window.addEventListener('beforeunload', saveGame);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
})();
