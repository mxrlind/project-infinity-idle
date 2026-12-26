// ===== Aba Prestígio =====

Object.assign(UI, {

  renderPrestige(c) {
    const gain = Game.essenceGain();
    const box = this.el('div', 'prestige-box');
    box.appendChild(this.el('div', 'prestige-sigil', '✦'));
    box.appendChild(this.el('h2', 'prestige-title', 'Transcendência'));
    box.appendChild(this.el('p', 'prestige-text',
      `Abandone este mundo e renasça mais forte. Você perde ouro, geradores, upgrades, heróis e base — mas ganha <b>Essência</b> permanente.<br><br>
       Cada ✦ concede <b>+2% de produção global para sempre</b>.<br>
       Você mantém: conquistas, talentos, essência e sistemas desbloqueados.`));
    box.appendChild(this.el('div', 'prestige-current', `Essência atual: <b>✦ ${fmt(S.essence)}</b> (produção ×${(1 + 0.02 * S.essence).toFixed(2)})`));

    const btn = this.el('button', 'prestige-btn' + (gain >= 1 ? '' : ' disabled'));
    btn.innerHTML = gain >= 1
      ? `RENASCER<br><span class="btn-cost">+${fmt(gain)} ✦ Essência</span>`
      : `RENASCER<br><span class="btn-cost">precisa de mais ouro nesta run (ganho atual: 0 ✦)</span>`;
    btn.onclick = () => {
      if (Game.essenceGain() < 1) return;
      this.confirmModal(`Renascer agora por <b>+${fmt(Game.essenceGain())} ✦</b>?<br><small>Ouro, geradores, heróis e base serão resetados.</small>`, () => {
        Game.doPrestige();
        this.activeTab = 'prod';
        this.dirtyAll();
        this.renderActive();
      });
    };
    box.appendChild(btn);
    box.appendChild(this.el('div', 'prestige-hint', `Ouro ganho nesta run: ${fmt(S.earned)} — a Essência cresce de forma sublinear com o ouro acumulado (expoente 0.45 — dobrar o ouro rende ~1.37× de Essência). Prestígios feitos: ${S.prestiges}`));
    c.appendChild(box);
    this.renderAscension(c); // layers.js
  },
});
