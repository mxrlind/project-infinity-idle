// ===== Árvore do Mundo (Roadmap #12) — sumidouro de recursos, objetivo de longuíssimo prazo =====
// Consome essência (#13) + conhecimento (ambos persistem entre prestígios/ascensões) e materiais da
// run atual (madeira/cristal). S.worldTree.level é permanente — não é tocado por resetRunState nem
// por Game.doAscend. Cada nível dá um bônus pequeno e permanente (worldTreeMult, plugado em
// modifiers.js ext*Mult); cruzar um estágio concede Pontos de Ascensão de presente, fechando o ciclo
// com a Progressão em Camadas (#13). Config em WORLD_TREE (data/progression.js).

Object.assign(Game, {

  worldTreeUnlocked() { return S.prestiges >= 1 || S.layers.ascensions >= 1; },

  worldTreeMaxed() { return S.worldTree.level >= WORLD_TREE.maxLevel; },

  worldTreeCost() { return WORLD_TREE.costAt(S.worldTree.level); },

  worldTreeStage(level) {
    if (level === undefined) level = S.worldTree.level;
    let stage = WORLD_TREE.stages[0];
    for (const st of WORLD_TREE.stages) if (level >= st.at) stage = st;
    return stage;
  },

  worldTreeNextStage() {
    const cur = this.worldTreeStage();
    return WORLD_TREE.stages.find(st => st.at > cur.at) || null;
  },

  // bônus permanente aplicado em produção/DPS/essência (modifiers.js), mesmo padrão do ascMult()
  worldTreeMult() { return 1 + WORLD_TREE.bonusPerLevel * S.worldTree.level; },

  canGrowWorldTree() {
    // o gate de desbloqueio vive AQUI, não só na UI: hoje o custo em essência já barra quem nunca
    // prestigiou, mas isso é acidente de balanceamento — se o nível 0 um dia custar 0 de essência,
    // a única trava viraria a aba não renderizar (o mesmo erro que reqPrestige tinha em buyGen)
    if (!this.worldTreeUnlocked()) return false;
    if (this.worldTreeMaxed()) return false;
    return this.canAfford(this.worldTreeCost());
  },

  // cresce 1 nível; retorna o estágio cruzado agora (objeto), ou null se não cruzou nenhum, ou
  // undefined se não foi possível crescer (recursos insuficientes / nível máximo)
  _growWorldTreeStep() {
    if (!this.canGrowWorldTree()) return undefined;
    const cost = this.worldTreeCost();
    this.pay(cost);
    const prevStage = this.worldTreeStage();
    S.worldTree.level++;
    const newStage = this.worldTreeStage();
    if (newStage.at !== prevStage.at) {
      const gift = WORLD_TREE.stages.indexOf(newStage); // +1 ⬟ no 1º estágio acima do Broto, +2 no 2º...
      S.layers.ascPoints += gift;
      return { stage: newStage, gift };
    }
    return null;
  },

  // times: número de níveis, ou 'max' pra crescer o máximo possível agora (mesmo padrão de buyAmount)
  growWorldTree(times) {
    const n = times === 'max' ? WORLD_TREE.maxLevel : (times || 1);
    let grown = 0, lastGift = null;
    for (let i = 0; i < n; i++) {
      const r = this._growWorldTreeStep();
      if (r === undefined) break;
      grown++;
      if (r) lastGift = r;
    }
    if (!grown) return false;
    this.dailyEvent('build', grown);   // Metas do Dia (AUDIT D7) — mesmo tipo de subir nível de sala
    Sound.play('upgrade');
    UI.log(L(`🌳 <b>Árvore do Mundo</b> cresce ${grown > 1 ? grown + L(' níveis', ' levels') : L('1 nível', '1 level')}, agora nível <b>${S.worldTree.level}</b> (bônus ×${dec(this.worldTreeMult(), 2)}).`, `🌳 <b>World Tree</b> grows ${grown > 1 ? grown + L(' níveis', ' levels') : L('1 nível', '1 level')}, now level <b>${S.worldTree.level}</b> (bonus ×${dec(this.worldTreeMult(), 2)}).`));
    if (lastGift) {
      UI.log(L(`${lastGift.stage.icon} A Árvore floresce em <b>${lastGift.stage.name}</b>! +${lastGift.gift} ⬟ Pontos de Ascensão de bônus.`, `${lastGift.stage.icon} The Tree blossoms into <b>${lastGift.stage.name}</b>! +${lastGift.gift} ⬟ bonus Ascension Points.`));
      UI.toast(L(`${lastGift.stage.icon} Árvore: ${lastGift.stage.name}!`, `${lastGift.stage.icon} Tree: ${lastGift.stage.name}!`), '#5fd97a', true);
      UI.legendaryFlash('#5fd97a', true);
    }
    UI.dirty.worldtree = true; UI.dirty.left = true;
    return true;
  },
});
