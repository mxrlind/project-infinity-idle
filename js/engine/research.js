// ===== Pesquisa =====

Object.assign(Game, {

  hasResearch(id) { return !!S.research.done[id]; },

  researchDef(id) { return RESEARCH_BY_ID[id]; },

  researchCost(def) {
    const { know = 0, goldMult = 0, ...mats } = def.cost;
    return { conhecimento: know, gold: Math.ceil(this.enemyGold(S.combat.maxWave, false) * goldMult), ...mats };
  },

  researchReqMet(def) {
    return !def.req || def.req.every(id => S.research.done[id]);
  },

  // Pesquisa 2.0 (#5): ramos exclusivos — concluir um lado de um par `exclusiveWith` tranca o outro
  // para sempre nesta run (só um caminho de build por par). Retorna o id do concluído que bloqueia,
  // ou null se `def` ainda está livre para ser pesquisada.
  researchExclusionBlocker(def) {
    if (!def.exclusiveWith) return null;
    return def.exclusiveWith.find(id => S.research.done[id]) || null;
  },

  // pesquisas visíveis: pré-requisitos cumpridos, não concluídas e não enfileiradas
  // (inclui ramos travados por exclusividade — a UI os mostra bloqueados, não os esconde)
  researchAvailable() {
    const queued = new Set(S.research.queue.map(q => q.id));
    return RESEARCH.filter(r => !S.research.done[r.id] && !queued.has(r.id) && this.researchReqMet(r));
  },

  canStartResearch(id) {
    const def = this.researchDef(id);
    if (!def || S.research.done[id]) return false;
    if (S.research.queue.length >= RESEARCH_QUEUE_MAX) return false;
    if (S.research.queue.some(q => q.id === id)) return false;
    if (!this.researchReqMet(def)) return false;
    if (this.researchExclusionBlocker(def)) return false;
    return this.canAfford(this.researchCost(def));
  },

  startResearch(id) {
    if (!this.canStartResearch(id)) return false;
    const def = this.researchDef(id);
    this.pay(this.researchCost(def));
    S.research.queue.push({ id, left: def.time });
    UI.log(L(`${def.icon} Pesquisa iniciada: <b>${def.name}</b> (${fmtTime(def.time)})`, `${def.icon} Research started: <b>${def.name}</b> (${fmtTime(def.time)})`));
    Sound.play('upgrade');
    UI.dirty.research = true;
    return true;
  },

  cancelResearch(index) {
    const q = S.research.queue[index];
    if (!q) return false;
    const def = this.researchDef(q.id);
    const cost = this.researchCost(def);
    for (const k in cost) {
      const back = cost[k] * RESEARCH_CANCEL_REFUND;
      if (k === 'gold') this.refundGold(back);   // devolução, não geração — ver Game.refundGold
      else S.res[k] += back;
    }
    S.research.queue.splice(index, 1);
    UI.log(L(`${def.icon} Pesquisa <b>${def.name}</b> cancelada (50% reembolsado).`, `${def.icon} Research <b>${def.name}</b> cancelled (50% refunded).`));
    UI.dirty.research = true;
    return true;
  },

  researchSpeed() { return (1 + this.petBonus('research') + this.teamRoleEffects().research) * this.relicEffect('research') * this.guildMult('research'); },   // Bardo em campo + Relíquia (Ampulheta/Selo)

  completeResearch(id) {
    const def = this.researchDef(id);
    S.research.done[id] = true;
    UI.log(L(`${def.icon} <b>Pesquisa concluída: ${def.name}!</b> ${def.desc}.`, `${def.icon} <b>Research complete: ${def.name}!</b> ${def.desc}.`));
    UI.toast(L(`${def.icon} ${def.name} concluída!`, `${def.icon} ${def.name} complete!`), '#5fbf6b', true);
    Sound.play('research');
    this.missionEvent('research', 1);
    if (def.unlock === 'coruja') this.grantPet('coruja');
    if (def.unlock === 'market' || def.unlock === 'npcs') UI.dirty.tabs = true;
    // AUDIT.md B6: só marcar UI.dirty.heroes deixava o MEDIDOR de sinergia preso em "4/4" até o
    // jogador mover um herói manualmente (o que dispara _fieldDirty por outro caminho) — o 5º slot
    // já existia (fieldSlots() lê a pesquisa direto), mas o cache de _lastSynergy.slots não sabia.
    if (def.unlock === 'slot5') { UI.dirty.heroes = true; this._fieldDirty = true; }
    // Relíquias (#6): concluir a árvore de pesquisa até o fim (Portais Estelares) rende uma relíquia
    if (id === 'portais') this.grantRelic();
    UI.dirty.research = true;
  },

  // progride a fila (só o primeiro item); usado pelo tick e pelo offline
  advanceResearch(seconds) {
    let sec = seconds * this.researchSpeed();
    const finished = [];
    while (sec > 0 && S.research.queue.length) {
      const cur = S.research.queue[0];
      if (cur.left > sec) { cur.left -= sec; sec = 0; }
      else {
        sec -= cur.left;
        S.research.queue.shift();
        this.completeResearch(cur.id);
        finished.push(cur.id);
      }
    }
    return finished;
  },

  // multiplicadores/descontos derivados das pesquisas concluídas
  researchMult(key) {
    let m = 1;
    for (const r of RESEARCH) if (S.research.done[r.id] && r.mult && r.mult[key]) m *= r.mult[key];
    return m;
  },

  researchFactor(field) {   // produto de campos escalares (genCost, heroCost, roomCost, essence, killGold, synergy, fee, potion)
    let m = 1;
    for (const r of RESEARCH) if (S.research.done[r.id] && r[field]) m *= r[field];
    return m;
  },

  researchDropBonus() {
    let b = 0;
    for (const r of RESEARCH) if (S.research.done[r.id] && r.drop) b += r.drop;
    return b;
  },
});
