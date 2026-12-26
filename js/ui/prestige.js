// ===== Aba Prestígio =====

Object.assign(UI, {

  renderPrestige(c) {
    const gain = Game.essenceGain();
    const box = this.el('div', 'prestige-box');
    box.appendChild(this.el('div', 'prestige-sigil', '✦'));
    box.appendChild(this.el('h2', 'prestige-title', L('Transcendência', 'Transcendence')));
    box.appendChild(this.el('p', 'prestige-text',
      L(`Abandone este mundo e renasça mais forte. Você perde ouro, geradores, melhorias, heróis e base — mas ganha <b>Essência</b> permanente.<br><br>
       Cada ✦ concede <b>+2% de produção global para sempre</b>.<br>
       Você mantém: conquistas, talentos, essência e sistemas desbloqueados.`, `Leave this world and be reborn stronger. You lose gold, generators, upgrades, heroes and base — but gain permanent <b>Essence</b>.<br><br>
Each ✦ grants <b>+2% global production forever</b>.<br>
You keep: achievements, talents, essence and unlocked systems.`)));
    box.appendChild(this.el('div', 'prestige-current', L(`Essência atual: <b>✦ ${fmt(S.essence)}</b> (produção ×${dec(Game.essenceMult(), 2)})`, `Current Essence: <b>✦ ${fmt(S.essence)}</b> (production ×${dec(Game.essenceMult(), 2)})`)));

    const btn = this.el('button', 'prestige-btn' + (gain >= 1 ? '' : ' disabled'));
    btn.innerHTML = gain >= 1
      ? L(`RENASCER<br><span class="btn-cost">+${fmt(gain)} ✦ Essência</span>`, `REBIRTH<br><span class="btn-cost">+${fmt(gain)} ✦ Essence</span>`)
      : L(`RENASCER<br><span class="btn-cost">precisa de mais ouro nesta jornada (ganho atual: 0 ✦)</span>`, `REBIRTH<br><span class="btn-cost">needs more gold this journey (current gain: 0 ✦)</span>`);
    btn.onclick = () => {
      if (Game.essenceGain() < 1) return;
      this.confirmModal(L(`Renascer agora por <b>+${fmt(Game.essenceGain())} ✦</b>?<br><small>Ouro, geradores, heróis e base recomeçam do zero.</small>`, `Be reborn now for <b>+${fmt(Game.essenceGain())} ✦</b>?<br><small>Gold, generators, heroes and base start from zero.</small>`), () => {
        Game.doPrestige();
        this.activeTab = 'prod';
        this.dirtyAll();
        this.renderActive();
      });
    };
    box.appendChild(btn);
    box.appendChild(this.el('div', 'prestige-hint', L(`Ouro ganho nesta jornada: ${fmt(S.earned)} — quanto mais você junta, mais Essência ganha, mas cada ponto custa mais que o anterior. Vale renascer quando o ganho chegar perto do que você já tem. Prestígios feitos: ${S.prestiges}`, `Gold earned this journey: ${fmt(S.earned)} — the more you gather, the more Essence you get, but each point costs more than the last. It's worth being reborn when the gain gets close to what you already have. Prestiges done: ${S.prestiges}`)));
    c.appendChild(box);
    this.renderAscension(c); // layers.js
  },
});
