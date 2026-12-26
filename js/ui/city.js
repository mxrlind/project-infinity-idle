// ===== Aba Cidade =====

Object.assign(UI, {

  renderCity(c) {
    Game.ensureNpcDay();
    const w = Game.worldInfo();
    c.appendChild(this.el('h3', 'section-title', `🏘️ Cidade <span class="bag-count">Dia ${w.day}</span>`));
    c.appendChild(this.el('p', 'tab-intro',
      'Os moradores renovam <b>estoque e missões a cada dia do mundo</b> (20 min reais). ' +
      'Usar ofertas e cumprir missões aumenta a <b>amizade</b> — e amizade destrava vantagens permanentes.'));

    this.R.city = [];
    this.R.cityReq = [];
    for (const def of NPCS) {
      const lvl = Game.npcLevel(def.id);
      const xp = S.npcs.rep[def.id] || 0;
      const nextXp = NPC_FRIEND_XP[lvl + 1];
      const rng = Game._seededRng(w.day * 31 + Game._idSeed(def.id));
      const line = def.lines[Math.floor(rng() * def.lines.length)];

      const card = this.el('div', 'npc-card' + (this.isNewRow('npc', def.id) ? ' row-enter' : ''));
      card.innerHTML = `
        <div class="npc-head">
          ${this.iconImgHtml(`img/npcs/${def.id}.jpg`, def.icon, 'npc-icon', 'span', 'npc-portrait')}
          <div>
            <div class="npc-name"><b>${def.name}</b> <span class="hero-title">${def.title}</span></div>
            <div class="npc-line">"${line}"</div>
          </div>
          <div class="npc-friend" title="${def.perk}">
            <div class="npc-friend-lvl">💛 nv <b>${lvl}</b></div>
            <div class="npc-friend-bar"><div class="npc-friend-fill" style="width:${nextXp ? Math.min(100, (xp - NPC_FRIEND_XP[lvl]) / (nextXp - NPC_FRIEND_XP[lvl]) * 100) : 100}%"></div></div>
          </div>
        </div>
        <div class="npc-perk">⭐ ${def.perk}</div>
        <div class="npc-mission"></div>
        <div class="npc-request"></div>
        <div class="npc-offers"></div>`;

      // missão do dia
      const m = S.npcs.mission[def.id];
      const mBox = card.querySelector('.npc-mission');
      if (m) {
        const mt = NPC_MISSIONS[def.id].text.replace('{n}', m.need);
        if (m.claimed) mBox.innerHTML = `📜 <s>${mt}</s> <span class="mkt-up">✓ concluída</span>`;
        else if (m.done) {
          mBox.innerHTML = `📜 ${mt} — `;
          const claim = this.el('button', 'buy-btn afford npc-claim', 'Coletar recompensa');
          claim.onclick = () => { if (Game.claimMission(def.id)) { this.dirty.city = true; this.renderActive(); } };
          mBox.appendChild(claim);
        } else {
          mBox.innerHTML = `📜 ${mt} <span class="npc-prog">(${fmt(Math.min(m.prog, m.need))}/${m.need})</span>`;
        }
      }

      // Roadmap #10: pedido de recurso do dia (entrega manual, recompensa maior)
      const req = S.npcs.request[def.id];
      const rBox = card.querySelector('.npc-request');
      if (req) {
        const g = MARKET_GOODS_BY_ID[req.res];
        const have = S.res[req.res] || 0;
        const rt = `Quero <b>${fmt(req.need)}</b> ${g ? g.icon + ' ' + g.name : req.res}`;
        if (req.claimed) rBox.innerHTML = `🗒️ <s>${rt}</s> <span class="mkt-up">✓ entregue</span>`;
        else {
          rBox.innerHTML = `🗒️ ${rt} <span class="npc-prog">(${fmt(Math.min(have, req.need))}/${fmt(req.need)})</span> — `;
          const deliver = this.el('button', 'buy-btn npc-claim', 'Entregar');
          this.setAfford(deliver, have >= req.need);
          deliver.onclick = () => { if (Game.claimRequest(def.id)) { this.dirty.city = true; this.renderActive(); } };
          rBox.appendChild(deliver);
          this.R.cityReq.push({ npcId: def.id, btn: deliver, progEl: rBox.querySelector('.npc-prog') });
        }
      }

      // ofertas do dia
      const oBox = card.querySelector('.npc-offers');
      const offers = S.npcs.offers[def.id] || [];
      offers.forEach((_, i) => {
        const info = Game.npcOfferInfo(def.id, i);
        if (!info) return;
        const used = S.npcs.used[def.id] && S.npcs.used[def.id][i];
        const row = this.el('div', 'npc-offer' + (used ? ' used' : ''));
        const costHtml = this.costHtml(info.cost, COST_ICONS, new Set(Object.keys(info.cost)));
        row.innerHTML = `<div class="npc-offer-label">${info.label}</div>`;
        const btn = this.el('button', 'buy-btn npc-offer-btn');
        btn.innerHTML = used ? 'Esgotado hoje' : `Comprar<br><span class="btn-cost">${costHtml}</span>`;
        this.setAfford(btn, !used && Game.canAfford(info.cost));
        btn.onclick = () => { if (Game.useOffer(def.id, i)) { this.dirty.city = true; this.renderActive(); } else Sound.play('error'); };
        row.appendChild(btn);
        oBox.appendChild(row);
        this.R.city.push({ npcId: def.id, i, btn, used });
      });

      c.appendChild(card);
    }
  },

  updateCity() {
    for (const ref of this.R.city) {
      if (ref.used) continue;
      const info = Game.npcOfferInfo(ref.npcId, ref.i);
      if (!info) continue;
      this.setAfford(ref.btn, Game.canAfford(info.cost));
    }
    if (this.R.cityReq) for (const ref of this.R.cityReq) {
      const req = S.npcs.request[ref.npcId];
      if (!req || req.claimed) continue;
      const have = S.res[req.res] || 0;
      this.setAfford(ref.btn, have >= req.need);
      if (ref.progEl) ref.progEl.textContent = `(${fmt(Math.min(have, req.need))}/${fmt(req.need)})`;
    }
  },
});
