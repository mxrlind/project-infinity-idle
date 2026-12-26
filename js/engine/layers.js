// ===== Progressão em Camadas (Roadmap #13) — Ascensão =====
// Uma camada acima do Prestígio: Run → Prestígio → Ascensão. Reseta Essência e Prestígios (além de
// tudo que o Prestígio já reseta) em troca de Pontos de Ascensão (⬟) — permanentes, não voltam nem
// com um novo Prestígio nem com uma nova Ascensão. Reaproveita Game.resetRunState() (prestige.js) em vez
// de duplicar a lógica de reset da run. Config em LAYERS/ASCENSION_* (data/progression.js).

Object.assign(Game, {

  // essência acumulada nesta camada → pontos de ascensão (cresce sublinear, mesmo espírito do prestígio)
  ascensionGain() {
    if (S.essence < ASCENSION_ESSENCE_REQ) return 0;
    return Math.floor(Math.pow(S.essence / ASCENSION_ESSENCE_REQ, 0.5));
  },

  canAscend() { return S.prestiges >= ASCENSION_PRESTIGE_REQ && this.ascensionGain() >= 1; },

  // bônus permanente por ⬟ — aplicado em produção/DPS/essência (ver modifiers.js)
  ascMult() { return 1 + ASCENSION_BONUS_PER_POINT * S.layers.ascPoints; },

  doAscend() {
    if (!this.canAscend()) return false;
    const gain = this.ascensionGain();
    const prevEarned = S.earned;
    S.layers.ascPoints += gain;
    S.layers.ascensions++;
    S.essence = 0;
    S.prestiges = 0;
    this.resetRunState();
    this._gearDirty = true; this._fieldDirty = true;
    this.onPrestigeExt(prevEarned);            // mesmos hooks de reset da Fênix/Memória Persistente
    this.spawnEnemy();
    UI.log(L(`🌌 <b>ASCENSÃO ${S.layers.ascensions}!</b> Você transcende o Prestígio com <b>+${gain} ⬟ Pontos de Ascensão</b> `, `🌌 <b>ASCENSION ${S.layers.ascensions}!</b> You transcend Prestige with <b>+${gain} ⬟ Ascension Points</b> `) +
      L(`(agora ${S.layers.ascPoints} — produção/dano/essência ×${dec(this.ascMult(), 2)}). Essência e Prestígios reiniciam.`, `(now ${S.layers.ascPoints} — production/damage/essence ×${dec(this.ascMult(), 2)}). Essence and Prestiges reset.`));
    UI.toast(L(`⬟ +${gain} Ascensão!`, `⬟ +${gain} Ascension!`), '#b06fd8', true);
    UI.legendaryFlash('#b06fd8', true);
    Sound.play('prestige');
    UI.dirtyAll();
    return true;
  },
});
