// ===== NPCs da Cidade: ofertas, missões e pedidos =====

Object.assign(Game, {

  npcsUnlocked() { return this.hasResearch('cidade'); },

  npcLevel(npcId) {
    // `S.npcs.rep` faltando derruba o tick inteiro (npcLevel é chamado de forgeTierUnlocked, que a UI
    // consulta a cada render). Um estado incompleto aqui vale nível 0, não uma exceção por segundo.
    const xp = (S.npcs && S.npcs.rep && S.npcs.rep[npcId]) || 0;
    let lvl = 0;
    for (let i = 0; i < NPC_FRIEND_XP.length; i++) if (xp >= NPC_FRIEND_XP[i]) lvl = i;
    return lvl;
  },

  addRep(npcId, n) {
    const before = this.npcLevel(npcId);
    S.npcs.rep[npcId] = (S.npcs.rep[npcId] || 0) + n;
    const after = this.npcLevel(npcId);
    if (after > before) {
      const def = NPCS_BY_ID[npcId];
      UI.log(L(`${def.icon} Amizade com <b>${def.name}</b> subiu para o nível <b>${after}</b>! <i>(${def.perk})</i>`, `${def.icon} Friendship with <b>${def.name}</b> rose to level <b>${after}</b>! <i>(${def.perk})</i>`));
      UI.toast(L(`${def.icon} ${def.name} — amizade nv ${after}!`, `${def.icon} ${def.name} — friendship lv ${after}!`), '#5fbf6b');
      Sound.play('npc');
    }
    UI.dirty.city = true;
  },

  // AUDIT B9: hash de string curto (não só o 1º/2º caractere, que colide fácil — 'mercador' e 'mago'
  // começam com 'm', 'mercador' e 'ferreiro' têm o mesmo 2º caractere 'e') usado pra semear RNG
  // determinística por id, sem depender de multiplicadores mágicos por chamada.
  _idSeed(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return h;
  },

  // RNG determinístico por dia (estoque igual até o dia virar, mesmo com F5)
  _seededRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  // gera as ofertas do dia de um NPC (2 por NPC, determinísticas pelo dia)
  npcDailyOffers(npcId, day) {
    const rng = this._seededRng(day * 7919 + npcId.length * 131 + npcId.charCodeAt(0) * 17);
    const pickRes = () => MARKET_GOODS[Math.floor(rng() * MARKET_GOODS.length)].id;
    const offers = [];
    switch (npcId) {
      case 'mercador': {
        for (let i = 0; i < 2; i++) {
          const res = pickRes();
          const n = Math.ceil((res === 'cristal' ? 2 : 60) * (0.7 + rng()));
          offers.push({ kind: 'bundle', res, n, disc: 0.25 });
        }
        // NPCs como Progressão (#9): amizade máxima com o Mercador abre o Mercado Negro
        // (desconto muito maior, sempre em cristal — o recurso mais raro do jogo).
        if (this.npcLevel('mercador') >= 5) {
          const n = Math.ceil(3 * (0.7 + rng()));
          offers.push({ kind: 'bundle', res: 'cristal', n, disc: 0.45, blackmarket: true });
        }
        break;
      }
      case 'ferreiro':
        offers.push({ kind: 'temper' });
        offers.push({ kind: 'reroll' });
        break;
      case 'mago': {
        const spells = [
          { buff: 'prod', mult: 2.5, name: L('Chuva Dourada', 'Golden Rain'), icon: '🪙' },
          { buff: 'dps', mult: 3, name: L('Fúria Arcana', 'Arcane Fury'), icon: '⚡' },
          { buff: 'click', mult: 5, name: L('Dedo do Trovão', 'Thunder Finger'), icon: '👆' },
        ];
        const a = Math.floor(rng() * spells.length);
        offers.push(Object.assign({ kind: 'buff', dur: 600 }, spells[a]));
        offers.push(Object.assign({ kind: 'buff', dur: 600 }, spells[(a + 1) % spells.length]));
        // NPCs como Progressão (#9): amizade máxima com o Mago abre Encantamentos —
        // reforja os afixos do item mais raro da Bolsa com rolagem sempre no topo do intervalo.
        if (this.npcLevel('mago') >= 5) offers.push({ kind: 'enchant' });
        break;
      }
      case 'alquimista': {
        const potions = [
          { pid: 'sabedoria', name: L('Poção de Sabedoria', 'Wisdom Potion'), icon: '📘', buff: 'know', mult: 3, dur: 600, mats: { madeira: 80, pedra: 60 } },
          { pid: 'sorte', name: L('Poção da Sorte', 'Luck Potion'), icon: '🍀', drop: 0.25, dur: 900, mats: { ferro: 50, cristal: 1 } },
          { pid: 'vigor', name: L('Poção de Vigor', 'Vigor Potion'), icon: '🍖', petxp: 2, dur: 900, mats: { madeira: 60, ferro: 30 } },
        ];
        const a = Math.floor(rng() * potions.length);
        offers.push(Object.assign({ kind: 'potion' }, potions[a]));
        offers.push(Object.assign({ kind: 'potion' }, potions[(a + 1) % potions.length]));
        // NPCs como Progressão (#9): amizade máxima com a Alquimista abre o Elixir Supremo,
        // que combina os 3 efeitos das poções normais (produção + drop + XP de mascote) de uma vez.
        if (this.npcLevel('alquimista') >= 5) {
          offers.push({ pid: 'elixir', name: L('Elixir Supremo', 'Supreme Elixir'), icon: '🌟', kind: 'potion',
            buff: 'prod', mult: 2, drop: 0.15, petxp: 1.5, dur: 900, mats: { madeira: 150, ferro: 100, cristal: 2 } });
        }
        break;
      }
      case 'colecionador':
        offers.push({ kind: 'relic' });
        break;
    }
    return offers;
  },

  // vira o dia: novo estoque + novas missões para todos os NPCs
  ensureNpcDay() {
    const day = this.worldInfo().day;
    if (S.npcs.day === day) return;
    S.npcs.day = day;
    S.npcs.offers = {};
    S.npcs.used = {};
    for (const npc of NPCS) {
      S.npcs.offers[npc.id] = this.npcDailyOffers(npc.id, day);
      const m = NPC_MISSIONS[npc.id];
      const rng = this._seededRng(day * 104729 + this._idSeed(npc.id));
      const need = Math.ceil(m.n[0] + rng() * (m.n[1] - m.n[0]));
      S.npcs.mission[npc.id] = { type: m.type, need, prog: 0, done: false, claimed: false };
      // Roadmap #10: pedido de recurso do dia (entrega manual, recompensa maior que a missão)
      const r = NPC_REQUESTS[npc.id];
      if (r) {
        const rrng = this._seededRng(day * 613 + this._idSeed(npc.id) * 7 + 3);
        const rneed = Math.ceil(r.n[0] + rrng() * (r.n[1] - r.n[0]));
        S.npcs.request[npc.id] = { res: r.res, need: rneed, claimed: false };
      }
    }
    if (this.npcsUnlocked()) UI.log(L(`🏘️ A Cidade acordou: estoques e missões dos moradores foram renovados.`, `🏘️ The City woke up: residents' stocks and quests were renewed.`));
    UI.dirty.city = true;
  },

  npcOfferInfo(npcId, i) {
    const o = (S.npcs.offers[npcId] || [])[i];
    if (!o) return null;
    const eg = this.enemyGold(S.combat.maxWave, false);
    const magoDisc = 1 - 0.10 * this.npcLevel('mago');
    switch (o.kind) {
      case 'bundle': {
        const g = MARKET_GOODS_BY_ID[o.res];
        this.ensureMarket();
        const gold = Math.ceil(this.marketUnitVal(o.res) * o.n * (1 - o.disc));
        const tag = o.blackmarket ? L('🏴 <b>Mercado Negro</b> — ', '🏴 <b>Black Market</b> — ') : '';
        return { o, label: `${tag}${g.icon} ${fmt(o.n)} ${g.name} <span class="npc-disc">(−${Math.round(o.disc * 100)}%)</span>`, cost: { gold } };
      }
      case 'temper':
        return { o, label: L(`🔥 <b>Temperar</b>: +10% no poder-base de um item equipado aleatório`, `🔥 <b>Temper</b>: +10% base power on a random equipped item`), cost: { gold: Math.ceil(eg * 25), ferro: 40 } };
      case 'reroll':
        return { o, label: L(`🎲 <b>Reforjar</b>: sorteia de novo os afixos de uma carta aleatória da Bolsa`, `🎲 <b>Reforge</b>: rerolls the affixes of a random card in the Bag`), cost: { gold: Math.ceil(eg * 15), cristal: 1 } };
      case 'enchant':
        return { o, label: L(`🪄 <b>Encantamento Arcano</b>: reforja os afixos do item mais raro da Bolsa com rolagem <b>perfeita</b> (sempre no topo do intervalo)`, `🪄 <b>Arcane Enchantment</b>: reforges the affixes of the rarest item in the Bag with a <b>perfect</b> roll (always at the top of the range)`), cost: { gold: Math.ceil(eg * 40), cristal: 3, conhecimento: 40 } };
      // AUDIT B4: o.icon/o.name normalmente vêm de NPC_MISSIONS/potions hardcoded, mas S.npcs.offers
      // sobrevive a export/import — um save importado pode trazer uma oferta com HTML malicioso.
      case 'buff':
        return { o, label: `${UI.esc(o.icon)} <b>${UI.esc(o.name)}</b>: ${o.buff === 'prod' ? L('produção', 'production') : o.buff === 'dps' ? L('dano', 'damage') : L('clique', 'click')} ${fmtMult(o.mult)} ${L('por', 'for')} ${fmtTime(o.dur)}`, cost: { gold: Math.ceil(eg * 30 * magoDisc) } };
      case 'potion': {
        const dur = o.dur * this.researchFactor('potion');
        const power = 1 + 0.05 * this.npcLevel('alquimista');
        const buffNames = { know: L('conhecimento', 'knowledge'), prod: L('produção', 'production'), dps: L('dano', 'damage'), click: L('clique', 'click') };
        const effs = [];
        if (o.buff) effs.push(`${buffNames[o.buff] || o.buff} ×${dec((o.mult * power), 1)}`);
        if (o.drop) effs.push(L(`chance de item +${Math.round(o.drop * power * 100)}%`, `item drop chance +${Math.round(o.drop * power * 100)}%`));
        if (o.petxp) effs.push(L(`XP de mascote ×${dec((o.petxp * power), 1)}`, `pet XP ×${dec((o.petxp * power), 1)}`));
        return { o, label: `${UI.esc(o.icon)} <b>${UI.esc(o.name)}</b>: ${effs.join(' · ')} ${L('por', 'for')} ${fmtTime(dur)}`, cost: Object.assign({}, o.mats) };
      }
      case 'relic': {
        const cost = 3 + S.npcs.relics * 2;
        return { o, label: L(`🏺 <b>Trocar relíquia</b> (${S.npcs.relics}/${NPC_RELICS_FOR_DRAGON} para o Dragão 🐉) — paga em conhecimento`, `🏺 <b>Trade relic</b> (${S.npcs.relics}/${NPC_RELICS_FOR_DRAGON} toward the Dragon 🐉) — paid in knowledge`), cost: { cristal: cost } };
      }
    }
    return null;
  },

  useOffer(npcId, i) {
    if (S.npcs.used[npcId] && S.npcs.used[npcId][i]) return false;
    const info = this.npcOfferInfo(npcId, i);
    if (!info || !this.canAfford(info.cost)) return false;
    const o = info.o;

    // AUDIT O7: `o` é referência DIRETA a S.npcs.offers[npcId][i], que vai pro save — gravar um campo
    // transitório nele persistia lixo no localStorage pra sempre (até a oferta rotacionar no dia
    // seguinte). `temperTarget` é local, só existe durante esta chamada.
    let temperTarget = null;
    if (o.kind === 'temper') {
      const equipped = [];
      for (const hid in S.heroes) for (const slot of GEAR_SLOTS) if (S.heroes[hid].gear[slot.id]) equipped.push({ hid, slot: slot.id });
      if (!equipped.length) { UI.toast(L('Nenhum item equipado!', 'No item equipped!'), '#ff6b5e'); return false; }
      temperTarget = equipped[Math.floor(Math.random() * equipped.length)];
    }
    if (o.kind === 'reroll' && !S.forge.inventory.length) { UI.toast(L('Bolsa vazia!', 'Bag is empty!'), '#ff6b5e'); return false; }
    if (o.kind === 'enchant' && !S.forge.inventory.length) { UI.toast(L('Bolsa vazia!', 'Bag is empty!'), '#ff6b5e'); return false; }

    this.pay(info.cost);

    const def = NPCS_BY_ID[npcId];
    switch (o.kind) {
      case 'bundle':
        S.res[o.res] = (S.res[o.res] || 0) + o.n;
        UI.log(o.blackmarket
          ? L(`🏴 O Mercado Negro de ${def.name} entregou <b>${fmt(o.n)}</b> ${MARKET_GOODS_BY_ID[o.res].name} — sem perguntas.`, `🏴 ${def.name}'s Black Market delivered <b>${fmt(o.n)}</b> ${MARKET_GOODS_BY_ID[o.res].name} — no questions asked.`)
          : `${def.icon} ${def.name} ${L('entregou', 'delivered')} <b>${fmt(o.n)}</b> ${MARKET_GOODS_BY_ID[o.res].name}.`);
        break;
      case 'temper': {
        const t = temperTarget;
        const item = S.heroes[t.hid].gear[t.slot];
        item.mult *= 1.10;
        this._gearDirty = true;
        const hdef = HEROES_BY_ID[t.hid];
        UI.log(L(`${def.icon} ${def.name} temperou ${item.icon} de <b>${hdef.name}</b>: agora +${Math.round(item.mult * 100)}% de dano!`, `${def.icon} ${def.name} tempered ${item.icon}'s <b>${hdef.name}</b>: now +${Math.round(item.mult * 100)}% damage!`));
        UI.dirty.heroes = true;
        break;
      }
      case 'reroll': {
        const item = S.forge.inventory[Math.floor(Math.random() * S.forge.inventory.length)];
        const tier = FORGE_TIERS[1];   // reforja com as regras da Fornalha
        item.affixes = this.rollAffixes(item.rarity, tier);
        UI.log(`${def.icon} ${def.name} ${L('reforjou', 'reforged')} ${item.icon}: ${item.affixes.map(a => UI.affixLabel(a)).join(' · ') || L('sem afixos', 'no affixes')}.`);
        UI.dirty.heroes = true;
        break;
      }
      case 'enchant': {
        let best = S.forge.inventory[0];
        for (const it of S.forge.inventory) if (it.rarity > best.rarity) best = it;
        best.affixes = this.rollAffixes(best.rarity, FORGE_TIERS[2], best.element, true);   // rolagem perfeita (Encantamento, #9)
        UI.log(L(`${def.icon} ${def.name} encantou ${best.icon}: ${best.affixes.map(a => UI.affixLabel(a)).join(' · ') || 'sem afixos'} <i>(rolagem perfeita)</i>.`, `${def.icon} ${def.name} enchanted ${best.icon}: ${best.affixes.map(a => UI.affixLabel(a)).join(' · ') || 'sem afixos'} <i>(perfect roll)</i>.`));
        UI.dirty.heroes = true;
        break;
      }
      case 'buff': {
        const mults = {};
        mults[o.buff] = o.mult;
        this.addBuff('mago_' + o.buff, o.name, o.icon, o.dur, mults);
        UI.log(L(`${def.icon} ${def.name} lançou <b>${o.name}</b>!`, `${def.icon} ${def.name} cast <b>${o.name}</b>!`));
        break;
      }
      case 'potion': {
        const dur = o.dur * this.researchFactor('potion');
        const power = 1 + 0.05 * this.npcLevel('alquimista');
        const mults = {};
        if (o.buff) mults[o.buff] = o.mult * power;
        if (o.drop) mults.drop = o.drop * power;
        if (o.petxp) mults.petxp = o.petxp * power;
        this.addBuff('pocao_' + o.pid, o.name, o.icon, dur, mults);
        UI.log(L(`${def.icon} Você bebeu <b>${o.name}</b>. ${def.name}: <i>"${def.lines[0]}"</i>`, `${def.icon} You drank <b>${o.name}</b>. ${def.name}: <i>"${def.lines[0]}"</i>`));
        break;
      }
      case 'relic': {
        S.npcs.relics++;
        const know = Math.ceil(20 + S.npcs.relics * 15);
        S.res.conhecimento += know;
        this.addRep(npcId, 15);
        UI.log(L(`${def.icon} Relíquia trocada! <b>+${fmt(know)}</b> 📘 conhecimento. ${def.name}: <i>"${def.lines[Math.floor(Math.random() * def.lines.length)]}"</i>`, `${def.icon} Relic traded! <b>+${fmt(know)}</b> 📘 knowledge. ${def.name}: <i>"${def.lines[Math.floor(Math.random() * def.lines.length)]}"</i>`));
        if (S.npcs.relics >= NPC_RELICS_FOR_DRAGON) this.checkPetGrants();
        this.grantRelic();   // Relíquias (#6): o Colecionador também entrega uma relíquia de verdade
        break;
      }
    }
    if (o.kind !== 'relic') this.addRep(npcId, 2);
    (S.npcs.used[npcId] = S.npcs.used[npcId] || {})[i] = true;
    Sound.play('npc');
    UI.dirty.city = true;
    return true;
  },

  // gancho de progresso das missões diárias (chamado pelos sistemas: sell/forge/research/feed/boss)
  missionEvent(type, n) {
    // as Metas do Dia compartilham os mesmos tipos de evento (sell/forge/research/feed/boss), mas
    // valem desde o começo do jogo — por isso ANTES do guard de NPCs, que só abre na Cidade
    this.dailyEvent(type, n);
    if (!this.npcsUnlocked()) return;
    for (const npcId in S.npcs.mission) {
      const m = S.npcs.mission[npcId];
      if (!m || m.done || m.type !== type) continue;
      m.prog += n;
      if (m.prog >= m.need) {
        m.done = true;
        const def = NPCS_BY_ID[npcId];
        UI.toast(L(`${def.icon} Missão de ${def.name} concluída! Colete na Cidade.`, `${def.icon} ${def.name}'s quest complete! Collect it in the City.`), '#5fbf6b');
        Sound.play('achievement');
        UI.dirty.city = true;
      }
    }
  },

  // missão pronta para coletar, ou pedido do dia que já dá para entregar
  npcWaiting(npcId) {
    const m = S.npcs.mission[npcId], r = S.npcs.request[npcId];
    return !!(m && m.done && !m.claimed) || !!(r && !r.claimed && S.res[r.res] >= r.need);
  },

  claimMission(npcId) {
    const m = S.npcs.mission[npcId];
    if (!m || !m.done || m.claimed) return false;
    m.claimed = true;
    const reward = Math.ceil(this.enemyGold(S.combat.maxWave, false) * 40);
    this.gainGold(reward);
    this.addRep(npcId, 8);
    S.npcs.missionsDone = (S.npcs.missionsDone || 0) + 1;
    const def = NPCS_BY_ID[npcId];
    UI.log(L(`${def.icon} Missão de <b>${def.name}</b> cumprida: <b>+${fmt(reward)}</b> ouro e +8 amizade!`, `${def.icon} <b>${def.name}</b>'s quest fulfilled: <b>+${fmt(reward)}</b> gold and +8 friendship!`));
    Sound.play('golden');
    UI.dirty.city = true;
    return true;
  },

  // Roadmap #10: entrega manual do pedido de recurso do dia — recompensa maior que a missão normal.
  claimRequest(npcId) {
    const req = S.npcs.request[npcId];
    if (!req || req.claimed) return false;
    if ((S.res[req.res] || 0) < req.need) return false;
    S.res[req.res] -= req.need;
    req.claimed = true;
    const reward = Math.ceil(this.enemyGold(S.combat.maxWave, false) * NPC_REQUESTS[npcId].rewardMult);
    this.gainGold(reward);
    this.addRep(npcId, 10);
    S.npcs.requestsDone = (S.npcs.requestsDone || 0) + 1;
    this.dailyEvent('request', 1);   // Metas do Dia (AUDIT D7)
    const def = NPCS_BY_ID[npcId];
    const g = MARKET_GOODS_BY_ID[req.res];
    UI.log(L(`${def.icon} <b>${def.name}</b> recebeu <b>${fmt(req.need)}</b> ${g ? g.name : req.res} e pagou <b>+${fmt(reward)}</b> ouro (+10 amizade)!`, `${def.icon} <b>${def.name}</b> received <b>${fmt(req.need)}</b> ${g ? g.name : req.res} and paid <b>+${fmt(reward)}</b> gold (+10 friendship)!`));
    Sound.play('golden');
    UI.dirty.city = true;
    return true;
  },
});
