// ===== UI da Árvore do Mundo (Roadmap #12) =====
// Aba própria (mesmo estilo visual do Prestígio/Ascensão, acento verde). Mostra o estágio atual
// (arte por texto/ícone, evolui por nível), custo multi-recurso do próximo nível e botão de crescer
// com seletor 1×/10×/Máx — mesmo padrão de "Comprar" da aba Produção.

Object.assign(UI, {

  wtBuyAmount: 1, // 1 | 10 | 'max' — não precisa persistir no save (preferência de sessão)

  worldTreeCostHtml() {
    const cost = Game.worldTreeCost();
    const names = { essence: L('✦ essência', '✦ essence'), conhecimento: L('📘 conhecimento', '📘 knowledge'), madeira: L('🪵 madeira', '🪵 wood'), cristal: L('💠 cristal', '💠 crystal') };
    return this.costHtml(cost, names, new Set(Object.keys(cost)));
  },

  renderWorldTree(c) {
    const box = this.el('div', 'prestige-box worldtree-box');
    const stage = Game.worldTreeStage();
    const next = Game.worldTreeNextStage();

    box.appendChild(this.el('div', 'prestige-sigil worldtree-sigil', stage.icon));
    box.appendChild(this.el('h2', 'prestige-title worldtree-title', L(`Árvore do Mundo — ${stage.name}`, `World Tree — ${stage.name}`)));
    box.appendChild(this.el('p', 'prestige-text',
      L(`Ela nunca se perde, nem no Prestígio nem na Ascensão. Para crescer, consome <b>Essência</b>, <b>Conhecimento</b>, <b>Madeira</b> e <b>Cristal</b>. `, `It is never lost, neither on Prestige nor on Ascension. To grow, it consumes <b>Essence</b>, <b>Knowledge</b>, <b>Wood</b> and <b>Crystal</b>. `) +
      L(`Cada nível dá <b>+${dec((WORLD_TREE.bonusPerLevel * 100), 0)}% de produção, dano e Essência para sempre</b>. Ao florescer num novo estágio, ela presenteia <b>Pontos de Ascensão ⬟</b>.`, `Each level gives <b>+${dec((WORLD_TREE.bonusPerLevel * 100), 0)}% production, damage and Essence forever</b>. When it blossoms into a new stage, it grants <b>Ascension Points ⬟</b>.`)));

    box.appendChild(this.el('div', 'prestige-current',
      L(`Nível: <b>${fmt(S.worldTree.level)}</b>${Game.worldTreeMaxed() ? L(' (MÁXIMO)', ' (MAX)') : ' / ' + fmt(WORLD_TREE.maxLevel)} — bônus atual ×${dec(Game.worldTreeMult(), 2)}`, `Level: <b>${fmt(S.worldTree.level)}</b>${Game.worldTreeMaxed() ? L(' (MÁXIMO)', ' (MAX)') : ' / ' + fmt(WORLD_TREE.maxLevel)} — current bonus ×${dec(Game.worldTreeMult(), 2)}`)));

    if (next) {
      const pct = Math.min(100, ((S.worldTree.level - stage.at) / (next.at - stage.at)) * 100);
      const bar = this.el('div', 'wt-progress');
      const fill = this.el('div', 'wt-progress-fill');
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      box.appendChild(bar);
      box.appendChild(this.el('div', 'prestige-hint',
        L(`Próximo estágio: ${next.icon} <b>${next.name}</b> no nível ${next.at} (${fmt(Math.max(0, next.at - S.worldTree.level))} níveis restantes).`, `Next stage: ${next.icon} <b>${next.name}</b> at level ${next.at} (${fmt(Math.max(0, next.at - S.worldTree.level))} levels to go).`)));
    } else {
      box.appendChild(this.el('div', 'prestige-hint', L('🌌 A Árvore atingiu seu estágio final.', '🌌 The Tree has reached its final stage.')));
    }

    if (!Game.worldTreeMaxed()) {
      // AUDIT O3: reusa UI.buyAmountBar — esta versão tinha perdido aria-pressed/aria-label
      box.appendChild(this.buyAmountBar(L('Crescer:', 'Grow:'), 'wtBuyAmount', 'worldtree',
        amt => amt === 'max' ? L('Crescer o máximo de níveis possível', 'Grow as many levels as possible') : L(`Crescer ${amt} ${amt > 1 ? L('níveis', 'levels') : L('nível', 'level')} por vez`, `Grow ${amt} ${amt > 1 ? L('níveis', 'levels') : L('nível', 'level')} at a time`),
        'wt-buy-bar'));

      const btn = this.el('button', 'prestige-btn worldtree-btn');
      btn.classList.toggle('disabled', !Game.canGrowWorldTree());
      btn.innerHTML = L(`CRESCER<br><span class="btn-cost">${this.worldTreeCostHtml()}</span>`, `GROW<br><span class="btn-cost">${this.worldTreeCostHtml()}</span>`);
      btn.onclick = () => {
        if (!Game.canGrowWorldTree()) return;
        Game.growWorldTree(this.wtBuyAmount);
        this.dirty.worldtree = true;
        this.renderActive();
      };
      box.appendChild(btn);
    }

    c.appendChild(box);
  },
});
