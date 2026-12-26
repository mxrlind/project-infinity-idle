// ===== Códex: descobertas e completude =====

Object.assign(Game, {

  checkLore() {
    const D = this.derived();
    for (const item of LORE_ITEMS) {
      if (S.codex.lore[item.id]) continue;
      let ok = false;
      try { ok = item.check(S, D); } catch (e) {} // mesmo padrão de checkAchievements: 1 segredo quebrado não trava os outros 13
      if (ok) {
        S.codex.lore[item.id] = true;
        UI.log(L(`${item.icon} <b>Descoberta:</b> ${item.kind} — <i>${item.title}</i> foi registrado no 📖 Códex.`, `${item.icon} <b>Discovery:</b> ${item.kind} — <i>${item.title}</i> was recorded in the 📖 Codex.`));
        UI.toast(L(`${item.icon} Nova descoberta no Códex!`, `${item.icon} New discovery in the Codex!`), '#b06fd8', true);
        Sound.play('lore');
      }
    }
  },

  // Roadmap #11: completude do Códex por categoria (Heróis/Chefes/Equipamentos/Relíquias/
  // Eventos/NPCs/Lore/Mascotes/Monstros). Cada categoria reaproveita contadores já existentes no
  // estado — só Chefes/Equipamentos/Eventos/Monstros precisaram de rastros novos (S.codex.*),
  // marcados no momento em que o conteúdo aparece pela 1ª vez (rollBossMechanic, activeSetBonuses,
  // fireWorldEvent, spawnEnemy).
  codexCompletion() {
    const npcMaxed = NPCS.filter(n => this.npcLevel(n.id) >= 5).length;
    // filtra pelas definições atuais (não Object.keys cru) — mesmo padrão do found=LORE_ITEMS.filter
    // em UI.showCodex, imune a chaves obsoletas que sobrem de versões antigas do save.
    const countDefs = (dict, defs) => defs.filter(d => dict[d.id]).length;
    const cats = {
      herois:       { name: L('Heróis', 'Heroes'),       icon: '🦸', have: Object.keys(S.heroes).length,                    total: HEROES.length },
      chefes:       { name: L('Chefes', 'Bosses'),       icon: '💀', have: countDefs(S.codex.bossMechs, BOSS_MECHANICS),    total: BOSS_MECHANICS.length },
      equip:        { name: L('Equipamentos', 'Equipment'), icon: '🛡️', have: countDefs(S.codex.gearSets, GEAR_SETS),         total: GEAR_SETS.length },
      reliquias:    { name: L('Relíquias', 'Relics'),    icon: '🏺', have: countDefs(S.relics.owned, RELICS),               total: RELICS.length },
      eventos:      { name: L('Eventos', 'Events'),      icon: '🎪', have: countDefs(S.codex.events, WORLD_EVENTS),         total: WORLD_EVENTS.length },
      npcs:         { name: L('Moradores', 'Residents'),         icon: '🏘️', have: npcMaxed,                                       total: NPCS.length },
      lore:         { name: L('Histórias', 'Stories'),         icon: '📖', have: countDefs(S.codex.lore, LORE_ITEMS),             total: LORE_ITEMS.length },
      mascotes:     { name: L('Mascotes', 'Pets'),     icon: '🐾', have: Object.keys(S.pets.owned).length,                total: PETS.length },
      monstros:     { name: L('Monstros', 'Monsters'),     icon: '👹', have: countDefs(S.codex.monsters, MONSTER_CODEX),     total: MONSTER_CODEX.length },
    };
    let have = 0, total = 0;
    for (const k in cats) { have += cats[k].have; total += cats[k].total; }
    return { cats, have, total, pct: total > 0 ? have / total : 0 };
  },
});
