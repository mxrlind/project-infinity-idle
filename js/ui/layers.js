// ===== UI de Ascensão (Roadmap #13 — Progressão em Camadas) =====
// Painel dentro da aba Prestígio (chamado por UI.renderPrestige em prestige.js). Só aparece depois do
// primeiro prestígio, pra não "spoilar" a camada seguinte antes da hora; fica bloqueado com barra
// de progresso até bater ASCENSION_PRESTIGE_REQ prestígios na camada atual.

Object.assign(UI, {

  renderAscension(c) {
    if (S.prestiges < 1 && S.layers.ascensions < 1) return;

    const unlocked = S.prestiges >= ASCENSION_PRESTIGE_REQ;
    const gain = Game.ascensionGain();
    const box = this.el('div', 'prestige-box ascension-box' + (unlocked ? '' : ' locked'));
    box.appendChild(this.el('div', 'prestige-sigil ascension-sigil', '🌌'));
    box.appendChild(this.el('h2', 'prestige-title ascension-title', L('Ascensão', 'Ascension')));
    box.appendChild(this.el('p', 'prestige-text',
      L(`Transcenda o próprio Prestígio: reinicia <b>Essência e Prestígios</b> (junto com ouro, geradores, heróis e base) — mas concede <b>Pontos de Ascensão</b>, permanentes mesmo entre ascensões.<br><br>
       Cada ⬟ concede <b>+${Math.round(ASCENSION_BONUS_PER_POINT * 100)}% de produção, dano e ganho de Essência para sempre</b>.`, `Transcend Prestige itself: resets <b>Essence and Prestiges</b> (along with gold, generators, heroes and base) — but grants <b>Ascension Points</b>, permanent even between ascensions.<br><br>
Each ⬟ grants <b>+${Math.round(ASCENSION_BONUS_PER_POINT * 100)}% production, damage and Essence gain forever</b>.`)));
    box.appendChild(this.el('div', 'prestige-current',
      L(`Pontos de Ascensão: <b>⬟ ${fmt(S.layers.ascPoints)}</b> (bônus ×${dec(Game.ascMult(), 2)}) — Ascensões: ${S.layers.ascensions}`, `Ascension Points: <b>⬟ ${fmt(S.layers.ascPoints)}</b> (bonus ×${dec(Game.ascMult(), 2)}) — Ascensions: ${S.layers.ascensions}`)));

    if (!unlocked) {
      box.appendChild(this.el('div', 'prestige-hint',
        L(`🔒 Bloqueado — requer <b>${ASCENSION_PRESTIGE_REQ} prestígios</b> nesta camada (atual: ${S.prestiges}/${ASCENSION_PRESTIGE_REQ}).`, `🔒 Locked — requires <b>${ASCENSION_PRESTIGE_REQ} prestiges</b> in this layer (current: ${S.prestiges}/${ASCENSION_PRESTIGE_REQ}).`)));
    } else {
      const btn = this.el('button', 'prestige-btn ascension-btn' + (gain >= 1 ? '' : ' disabled'));
      btn.innerHTML = gain >= 1
        ? L(`ASCENDER<br><span class="btn-cost">+${fmt(gain)} ⬟ Ascensão</span>`, `ASCEND<br><span class="btn-cost">+${fmt(gain)} ⬟ Ascension</span>`)
        : L(`ASCENDER<br><span class="btn-cost">precisa de mais Essência (ganho atual: 0 ⬟)</span>`, `ASCEND<br><span class="btn-cost">needs more Essence (current gain: 0 ⬟)</span>`);
      btn.onclick = () => {
        if (!Game.canAscend()) return;
        this.confirmModal(
          L(`Ascender agora por <b>+${fmt(Game.ascensionGain())} ⬟</b>?<br><small>Essência e Prestígios serão reiniciados, junto com ouro, geradores, heróis e base.</small>`, `Ascend now for <b>+${fmt(Game.ascensionGain())} ⬟</b>?<br><small>Essence and Prestiges will be reset, along with gold, generators, heroes and base.</small>`),
          () => {
            Game.doAscend();
            this.activeTab = 'prod';
            this.dirtyAll();
            this.renderActive();
          });
      };
      box.appendChild(btn);
      box.appendChild(this.el('div', 'prestige-hint',
        L(`Essência atual: ${fmt(S.essence)} — para dobrar os Pontos de Ascensão é preciso juntar quatro vezes mais Essência. O mínimo é ${ASCENSION_ESSENCE_REQ}.`, `Current Essence: ${fmt(S.essence)} — doubling Ascension Points takes four times more Essence. The minimum is ${ASCENSION_ESSENCE_REQ}.`)));
    }
    c.appendChild(box);
  },
});
