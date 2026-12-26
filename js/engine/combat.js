// ===== Combate: inimigos, chefes, dano e recompensas =====

Object.assign(Game, {

  enemyMaxHp(wave, boss) {
    let hp = 15 * Math.pow(1.45, wave - 1) * (boss ? 9 : 1);
    if (boss) hp *= this.extBossHpMult();   // Relíquias (#6): Olho do Dragão / Colar do Vazio
    return hp;
  },

  enemyGold(wave, boss) {
    this.ensureGearBonus();
    let g = 4 * Math.pow(1.42, wave - 1) * (boss ? 14 : 1);
    g *= 1 + 0.08 * this.talentLvl('cacador');
    g *= 1 + this.gearBonus.gold;              // afixo "Cobiça" (ouro por abate)
    g *= 1 + this.teamRoleEffects().gold;      // papel: Bardo em campo (+ouro por abate)
    g *= 1 + this.teamSynergy().gold;          // sinergia de time (faixa 40%)
    if (boss) g *= 1 + ROOMS_BY_ID.arena.perLevel.bossGoldPct * this.roomLvl('arena') * this.baseMult();  // Arena (×Castelo)
    g *= this.extKillGoldMult();               // expansão: Lua Cheia + pesquisa "Caçada Ritual"
    if (S.invasion > 0 && !boss) g *= 3;
    return g;
  },

  // ESTUDO DO INIMIGO: cada tentativa falha no chefe atual dá +15% de DPS contra ELE (só contra
  // chefe, some quando a onda avança). Existe pra resolver o pior momento do jogo: sem isso, falhar
  // num chefe congela a onda por tempo indeterminado — nas medições do simulador a run passava até
  // 28 minutos parada na onda 30, sem nenhuma compra de combate possível e sem nenhum sinal de
  // progresso. Com o estudo, a parede vira contagem regressiva: o time aprende os padrões e a
  // tentativa seguinte é sempre melhor que a anterior. O teto de ×3 é deliberado — não trivializa
  // uma parede grande (que continua exigindo investimento real), só elimina o bloqueio infinito.
  bossStudyMult() {
    if (!S.combat.boss) return 1;
    return Math.min(BOSS_STUDY_MAX, 1 + BOSS_STUDY_PER_TRY * (S.combat.bossTries || 0));
  },

  bossTimeLimit() {
    let t = 30 + 3 * this.talentLvl('paciencia') + ROOMS_BY_ID.arena.perLevel.bossTimeSec * this.roomLvl('arena') + this.teamRoleEffects().bossTime;
    if (this.gearSetLifestealActive()) t += 2;  // Conjunto Sombrio (4pç): sustain = mais tempo de chefe
    return t;
  },

  // O time derruba o próximo chefe a tempo? need ≤ 1: sim. 2,3 = precisa de 2,3× o dano atual.
  // Estimativa: não conta críticos, cliques nem a mecânica do chefe.
  bossForecast() {
    const c = S.combat, wave = Math.ceil(c.wave / 10) * 10;
    const study = Math.min(BOSS_STUDY_MAX, 1 + BOSS_STUDY_PER_TRY * (c.bossTries || 0));
    return { wave, need: this.enemyMaxHp(wave, true) / (this._teamDpsCache * study * this.bossTimeLimit()) };
  },

  spawnEnemy() {
    const c = S.combat;
    const w = this.worldInfo();
    const expectedBoss = c.wave % 10 === 0 && c.bossCooldown === 0;
    c.boss = expectedBoss;
    // Mundo Vivo (#8): Eclipse pode surpreender com um chefe fora do múltiplo de 10
    c.secretBoss = false;
    if (!c.boss && c.bossCooldown === 0 && w.weather && w.weather.id === 'eclipse'
        && Math.random() < ECLIPSE_SECRET_BOSS_CHANCE) {
      c.boss = true;
      c.secretBoss = true;
    }
    // Chefes Inteligentes (#7): sorteia (ou não) uma mecânica pra este chefe. Chefe ESPERADO (múltiplo
    // de 10) reaproveita a mecânica já pré-rolada por AUDIT D4 abaixo, pra bater com o que foi
    // avisado; chefe SECRETO (eclipse) sorteia na hora — é surpresa por natureza, nunca foi previsto.
    c.bossMech = c.boss
      ? (expectedBoss && S.combat.upcomingBossMech !== undefined ? S.combat.upcomingBossMech : this.rollBossMechanic(c.wave))
      : null;
    // AUDIT D4: pré-visualiza a mecânica do PRÓXIMO chefe PREVISÍVEL assim que ela fica determinável
    // (o inimigo que está prestes a spawnar aqui é o último antes dele) — dá ao jogador o tempo de
    // abater ESTE inimigo pra reagir (trocar um herói de papel certo pro campo) antes da mecânica
    // valer, em vez de descobrir só depois que o chefe já apareceu (era exatamente essa a queixa:
    // "o aviso de mecânica chega depois do spawn, tarde demais pra decidir").
    if (c.boss) {
      S.combat.upcomingBossMech = undefined; // consumido; só reaparece quando um spawn não-chefe recalcular abaixo
    } else {
      const nextCooldown = c.bossCooldown > 0 ? c.bossCooldown - 1 : 0;
      const nextWave = c.bossCooldown > 0 ? c.wave : c.wave + 1;
      S.combat.upcomingBossMech = (nextCooldown === 0 && nextWave % 10 === 0) ? this.rollBossMechanic(nextWave) : undefined;
    }
    c.bossShiftPhys = false;
    const mech = this.bossMechDef();
    c.bossShiftT = (mech && mech.shifting) ? mech.shiftEvery : 0;
    if (mech || c.secretBoss) UI.showBossBanner(mech, c.secretBoss);
    // Mundo Vivo (#8): monstro temático por estação/clima (reflavor + leve HP bônus)
    const specialKey = ((w.weather && SPECIAL_ENEMIES[w.weather.id] && w.weather.id) || (SPECIAL_ENEMIES[w.season.id] && w.season.id));
    c.special = (!c.boss && specialKey) ? specialKey : null;
    c.maxHp = this.enemyMaxHp(c.wave, c.boss) * (c.special ? SPECIAL_ENEMIES[c.special].hpMult : 1);
    c.hp = c.maxHp;
    c.bossT = c.boss ? this.bossTimeLimit() : 0;
    c.fightT = 0;   // reseta a fúria do Berserker a cada novo inimigo

    // Roadmap #11: Códex de Monstros — registra o tipo do inimigo que acabou de aparecer
    if (c.secretBoss) S.codex.monsters.eclipse_secreto = true;
    else if (c.boss) S.codex.monsters.chefe = true;
    else if (c.special) S.codex.monsters[SPECIAL_ENEMIES[c.special].id] = true;
    else S.codex.monsters.grunt = true;
  },

  onEnemyKilled() {
    const c = S.combat;
    const wasBoss = c.boss;
    const reward = this.enemyGold(c.wave, wasBoss);
    this.gainGold(reward);
    c.kills++;
    if (S.invasion > 0 && !wasBoss) S.invasion--;

    // materiais em ondas mais altas (afixo "Garimpo" aumenta a chance)
    if (c.wave >= 12 && Math.random() < 0.30 + this.gearBonus.mat) {
      const amt = Math.ceil(c.wave / 10);
      S.res.pedra += amt;
      if (Math.random() < 0.5) S.res.ferro += Math.ceil(amt / 2);
    }
    // Chefes soltam cristal a partir da onda 20 (era 30, com 40% de chance de 1 unidade fixa — cedo
    // demais pra ser útil e raro demais pra sustentar Forja + Árvore do Mundo). Agora a quantidade
    // acompanha a onda, então derrubar chefes continua sendo a fonte "grande" de cristal ao lado do
    // fluxo estável da Mina Profunda.
    if (wasBoss && c.wave >= 20 && Math.random() < 0.5) {
      const amt = 1 + Math.floor(c.wave / 25);
      S.res.cristal += amt;
      UI.log(L(`💠 O chefe soltou <b>${amt} Cristal${amt > 1 ? 'is' : ''}</b>!`, `💠 The boss dropped <b>${amt} Crystal${amt > 1 ? 'is' : ''}</b>!`));
    }

    this.onKillExt(wasBoss);                    // expansão: XP de mascote, missões, segredos
    this.dailyEvent('kill', 1);                 // Metas do Dia ('boss' já vem por missionEvent)

    if (wasBoss) {
      c.bossKills++;
      UI.log(L(`👑 Chefe da onda <b>${c.wave}</b> derrotado! <b>+${fmt(reward)}</b> ouro`, `👑 Wave <b>${c.wave}</b> boss defeated! <b>+${fmt(reward)}</b> gold`));
      // Equipamentos 2.0 (#3): loot temático — o chefe derrotado ainda está em c.bossMech aqui
      const mech = this.bossMechDef();
      if (Math.random() < this.dropChance()) this.awardGear(mech && mech.dropSet);
      c.bossTries = 0;                          // chefe caiu: o Estudo do Inimigo zera para o próximo
      c.wave++;
      c.maxWave = Math.max(c.maxWave, c.wave);
      this.heroChatter();
    } else {
      if (c.bossCooldown > 0) {
        c.bossCooldown--;
        if (c.bossCooldown === 0) UI.log(L('⚔️ O time se reagrupou. Desafiando o chefe novamente!', '⚔️ The team regrouped. Challenging the boss again!'));
      } else {
        c.wave++;
        c.maxWave = Math.max(c.maxWave, c.wave);
      }
    }
    this.spawnEnemy();
  },

  bossFailed() {
    const c = S.combat;
    // Diagnóstico: falhar num chefe congela a progressão de onda (e, com ela, quase todo o combate),
    // então o jogador precisa saber QUANTO faltou — não só que falhou. `need` é o DPS que teria
    // derrubado o chefe dentro do tempo; a razão vira uma meta concreta ("falta ×2,3 de DPS").
    const need = c.maxHp / Math.max(1, this.bossTimeLimit());
    const have = Math.max(1, this.teamDps());
    const short = need / have;
    UI.log(L(`⏳ O chefe da onda <b>${c.wave}</b> resistiu! O time recua para treinar (5 abates).`, `⏳ The wave <b>${c.wave}</b> boss held out! The team falls back to train (5 kills).`));
    UI.log(L(`📊 Faltou <b>×${short < 10 ? dec(short, 1) : fmt(short)}</b> de dano — suba níveis de herói, forje armas ou melhore o Quartel.`, `📊 You were short <b>×${short < 10 ? dec(short, 1) : fmt(short)}</b> damage — level up heroes, forge weapons or upgrade the Barracks.`));
    c.bossTries = (c.bossTries || 0) + 1;
    const study = Math.min(BOSS_STUDY_MAX, 1 + BOSS_STUDY_PER_TRY * c.bossTries);
    if (study < BOSS_STUDY_MAX) {
      UI.log(L(`🔍 <b>Estudo do Inimigo</b>: o time decorou mais um padrão — <b>+${Math.round((study - 1) * 100)}%</b> de dano contra este chefe.`, `🔍 <b>Enemy Study</b>: the team learned another pattern — <b>+${Math.round((study - 1) * 100)}%</b> damage against this boss.`));
    }
    c.bossCooldown = 5;
    this.spawnEnemy();
  },

  // P8 (AUDIT.md PARTE 12): teamDps() já roda 1×/tick dentro de tick() — clicar reaproveita esse
  // valor (até 100ms "velho") em vez de refazer a soma de DPS de todo o time por clique. Um jogador
  // clicando 10×/s dobrava o custo total de CPU do jogo sem isso.
  _teamDpsCache: 0,

  clickAttack() {
    // clicar no monstro causa dano; afixo "Letal" dá chance de crítico ×FORGE_CRIT_MULT
    this.ensureGearBonus();
    let dmg = Math.max(1, this._teamDpsCache * 0.05 + this.clickPower() * 0.5);
    const critCh = Math.min(FORGE_CRIT_CAP, this.gearBonus.crit + this.extCritBonus() + this.teamRoleEffects().crit);  // afixo "Letal" + Lobo + Duelista/Assassino
    const crit = critCh > 0 && Math.random() < critCh;
    if (crit) dmg *= FORGE_CRIT_MULT;
    // Duelista com Espada ideal em campo: chance de ATAQUE DUPLO (dano ×2 no clique)
    const duel = this.fieldSpecial('double');
    const dbl = !!duel && Math.random() < 0.30;
    if (dbl) dmg *= 2;
    this.damageEnemy(dmg);
    return { dmg, crit, dbl };
  },

  // AUDIT B7: dano excedente (overkill) antes só matava 1 inimigo por chamada e descartava o resto —
  // com dt capado em 2s (main.js) e o navegador estrangulando setInterval em aba de fundo pra ~1×/s,
  // um DPS alto ficava com um teto duro de ~1 abate/tick em vez de avançar pelo tempo real decorrido.
  // O excedente agora encadeia pro próximo inimigo (limitado por segurança, não deve ser alcançado
  // na prática — protege contra um HP de onda absurdamente baixo virar um laço longo).
  damageEnemy(dmg) {
    const c = S.combat;
    if (c.hp <= 0) return;
    c.hp -= dmg;
    let chain = 0;
    while (c.hp <= 0 && chain < DAMAGE_ENEMY_MAX_CHAIN) {
      const overkill = -c.hp;
      this.onEnemyKilled();
      chain++;
      c.hp -= overkill;
    }
  },

  // após cada abate (XP de mascote, missões, segredos, portais estelares)
  onKillExt(wasBoss) {
    const xp = (1 + S.combat.wave * 0.04) * (wasBoss ? 6 : 1) * this.extPetXpBuff();
    const active = S.pets.active;
    for (const id of active) this.addPetXp(id, xp / active.length);
    if (wasBoss) {
      this.missionEvent('boss', 1);
      const w = this.worldInfo();
      if (w.weather && w.weather.id === 'luacheia') S.secrets.moonBoss = true;
      if (w.weather && w.weather.id === 'eclipse' && this.hasResearch('portais')) {
        S.essence += 1;
        UI.log(L(`🌀 O portal estelar drenou o chefe: <b>+1 ✦ Essência</b>!`, `🌀 The stellar portal drained the boss: <b>+1 ✦ Essence</b>!`));
        UI.toast(L('🌀 +1 ✦ Essência (eclipse)!', '🌀 +1 ✦ Essence (eclipse)!'), '#b06fd8', true);
      }
      // Relíquias (#6): drop raro de chefe a partir de onda 40 (chance pequena). AUDIT D6: a 1ª
      // relíquia agora é GARANTIDA no primeiro chefe da onda 20+ — antes dependia só da sorte a
      // partir da onda 40, escondendo o sistema inteiro atrás de dezenas de horas; ensinar cedo
      // (enquanto ainda é uma decisão de jogo, não otimização de fim de jogo) vale mais que a raridade.
      if (S.combat.wave >= 20 && !this.ownedRelicIds().length) this.grantRelic();
      else if (S.combat.wave >= 40 && Math.random() < 0.08) this.grantRelic();
    }
  },

  tickCombat(dt) {
    if (!S.unlocked.heroes) return;
    const c = S.combat;
    if (c.hp <= 0 && c.maxHp === 0) this.spawnEnemy();
    if (c.hp > 0 && c.maxHp > 0) c.fightT = (c.fightT || 0) + dt;   // fúria do Berserker

    const dps = this._teamDpsCache = this.teamDps();
    if (dps > 0) this.damageEnemy(dps * dt);

    // execução de inimigos comuns com pouca vida: papel Assassino em campo ou Adaga ideal
    const dagger = this.fieldSpecial('execute');
    const execFrac = Math.max(this.teamRoleEffects().execute, dagger ? 0.08 * dagger.scale : 0);
    if (execFrac > 0 && !c.boss && c.hp > 0 && c.maxHp > 0 && c.hp / c.maxHp < execFrac) this.damageEnemy(c.hp);

    if (c.boss && c.hp > 0) {
      this.tickBossShift(dt);                       // Rei Demônio troca de resistência
      c.bossT -= dt * this.bossTimeDrainMult();     // Necromante drena o tempo mais rápido
      if (c.bossT <= 0) this.bossFailed();
    }
  },
});
