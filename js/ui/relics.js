// ===== UI de Relíquias (Roadmap #6) =====
// Painel dentro da aba Heróis: RELIC_SLOTS de equipar + inventário de relíquias já encontradas.
// Cada trade-off é colorido (verde = bom pra você, vermelho = custo) a partir de RELIC_EFFECT_META.

Object.assign(UI, {

  RELIC_EFFECT_META: {
    gold:      { label: L('Ouro', 'Gold'),                 kind: 'mult', goodAbove1: true },
    dps:       { label: L('Dano do time', 'Team damage'),          kind: 'mult', goodAbove1: true },
    killGold:  { label: L('Ouro por abate', 'Gold per kill'),       kind: 'mult', goodAbove1: true },
    essence:   { label: L('Ganho de Essência', 'Essence gain'),    kind: 'mult', goodAbove1: true },
    material:  { label: L('Materiais', 'Materials'),            kind: 'mult', goodAbove1: true },
    research:  { label: L('Vel. de pesquisa', 'Research speed'),     kind: 'mult', goodAbove1: true },
    heroCost:  { label: L('Custo de heróis', 'Hero cost'),      kind: 'mult', goodAbove1: false },
    genCost:   { label: L('Custo de geradores', 'Generator cost'),   kind: 'mult', goodAbove1: false },
    roomCost:  { label: L('Custo de salas', 'Room cost'),       kind: 'mult', goodAbove1: false },
    bossHp:    { label: L('Vida dos chefes', 'Boss health'),         kind: 'mult', goodAbove1: false },
    eventFreq: { label: L('Frequência de eventos', 'Event frequency'), kind: 'mult', goodAbove1: true },
    drop:      { label: L('Chance de item', 'Item drop chance'),       kind: 'add',  goodAbove1: true },
  },

  relicEffectChips(def) {
    const out = [];
    for (const key in def.effects) {
      const meta = this.RELIC_EFFECT_META[key];
      if (!meta) continue;
      const val = def.effects[key];
      const above = meta.kind === 'add' ? val > 0 : val > 1;
      const good = above === meta.goodAbove1;
      const text = meta.kind === 'add' ? fmtPct(val) : fmtMult(val);
      out.push({ label: meta.label, text, good });
    }
    return out;
  },

  // painel completo: slots equipados + inventário de relíquias possuídas
  renderRelics(c) {
    const owned = Game.ownedRelicIds();
    const equipped = Game.relicEquippedIds().length;
    // Aberta quando há relíquia achada e slot vago — ou seja, quando há uma DECISÃO a tomar.
    const body = this.section(c, {
      id: 'heroes.relics',
      title: L('Relíquias', 'Relics'),
      summary: owned.length
        ? L(`${equipped}/${RELIC_SLOTS} em uso`, `${equipped}/${RELIC_SLOTS} in use`)
        : L('nenhuma', 'none'),
      open: owned.length > 0 && equipped < RELIC_SLOTS,
    });

    if (!owned.length) {
      body.appendChild(this.el('div', 'empty-hint',
        L('Nenhuma ainda. Chefes a partir da onda 20 guardam relíquias, e o Colecionador da Cidade troca uma por vez.', 'None yet. Bosses from wave 20 on guard relics, and the City\'s Collector trades one at a time.')));
      return;
    }

    const panel = this.el('div', 'relic-panel');

    // slots equipados
    const slots = this.el('div', 'relic-slots');
    for (let i = 0; i < RELIC_SLOTS; i++) {
      const relicId = S.relics.equipped[i];
      const slot = this.el('div', 'relic-slot' + (relicId ? ' filled' : ''));
      if (relicId) {
        const def = Game.relicDef(relicId);
        slot.innerHTML = `${this.iconImgHtml(`img/relics/${def.id}.jpg`, def.icon, 'relic-slot-icon', 'div')}<div class="relic-slot-name">${def.name}</div>`;
        slot.title = def.desc + L('\nClique para desequipar.', '\nClick to unequip.');
        slot.onclick = () => { Game.unequipRelicSlot(i); this.dirty.heroes = true; this.renderActive(); };
      } else {
        slot.innerHTML = L(`<div class="relic-slot-icon relic-slot-empty">✦</div><div class="relic-slot-name">Vaga ${i + 1}</div>`, `<div class="relic-slot-icon relic-slot-empty">✦</div><div class="relic-slot-name">Slot ${i + 1}</div>`);
        slot.title = L('Vazio — equipe uma relíquia do inventário abaixo.', 'Empty — equip a relic from the inventory below.');
      }
      slots.appendChild(slot);
    }
    panel.appendChild(slots);

    // resumo do efeito líquido atual (soma o que está equipado agora)
    const activeIds = Game.relicEquippedIds();
    if (activeIds.length) {
      const seen = {};
      const chips = [];
      for (const id of activeIds) for (const ch of this.relicEffectChips(Game.relicDef(id))) {
        seen[ch.label] = seen[ch.label] || { label: ch.label, good: ch.good, texts: [] };
        seen[ch.label].texts.push(ch.text);
      }
      for (const k in seen) chips.push(seen[k]);
      const net = this.el('div', 'relic-net');
      net.innerHTML = chips.map(ch => `<span class="relic-chip ${ch.good ? 'good' : 'bad'}">${ch.label}: ${ch.texts.join(' ')}</span>`).join('');
      panel.appendChild(net);
    }

    // inventário: relíquias possuídas mas não equipadas
    const inv = owned.filter(id => !activeIds.includes(id));
    panel.appendChild(this.el('h3', 'section-title relic-inv-title', L(`Guardadas <span class="bag-count">${inv.length}</span>`, `Stored <span class="bag-count">${inv.length}</span>`)));
    if (!inv.length) {
      panel.appendChild(this.el('div', 'empty-hint', L('Todas as relíquias encontradas já estão equipadas.', 'All relics found are already equipped.')));
    } else {
      const grid = this.el('div', 'relic-grid');
      for (const id of inv) grid.appendChild(this.relicCard(id));
      panel.appendChild(grid);
    }

    body.appendChild(panel);
  },

  relicCard(relicId) {
    const def = Game.relicDef(relicId);
    const card = this.el('div', 'relic-card' + (this.isNewRow('relic', relicId) ? ' row-enter-sm' : ''));
    const chips = this.relicEffectChips(def).map(ch => `<span class="relic-chip ${ch.good ? 'good' : 'bad'}">${ch.label}: ${ch.text}</span>`).join('');
    card.innerHTML = L(`
      ${this.iconImgHtml(`img/relics/${def.id}.jpg`, def.icon, 'rc-icon', 'div')}
      <div class="rc-name">${def.name}</div>
      <div class="rc-chips">${chips}</div>
      <button class="buy-btn afford rc-equip">Equipar</button>`, `
${this.iconImgHtml(`img/relics/${def.id}.jpg`, def.icon, 'rc-icon', 'div')}
<div class="rc-name">${def.name}</div>
<div class="rc-chips">${chips}</div>
<button class="buy-btn afford rc-equip">Equip</button>`);
    card.title = def.desc;
    card.querySelector('.rc-equip').onclick = () => {
      if (!Game.equipRelicFirstFree(relicId)) { this.toast(L('🔮 Todas as vagas ocupadas — desequipe uma antes.', '🔮 All slots taken — unequip one first.'), '#ff6b5e'); return; }
      this.dirty.heroes = true;
      this.renderActive();
    };
    return card;
  },
});
