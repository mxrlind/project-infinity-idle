// ===== Dados: conquistas =====


// ---- Conquistas (cada uma: +1% produção global) ----
// check recebe (S, D) => bool  [S = estado, D = derivados]
// progress recebe (S, D) => [valorAtual, valorAlvo]  (usada pelo painel "mais perto de desbloquear")
const ACHIEVEMENTS = [
  // Produção
  { id: 'c1',  cat: 'Produção', name: 'Primeira Moeda',      icon: '🪙', desc: 'Ganhe 1.000 de ouro',        check: (S) => S.allEarned >= 1e3, progress: (S) => [S.allEarned, 1e3] },
  { id: 'c2',  cat: 'Produção', name: 'Pequena Fortuna',     icon: '💰', desc: 'Ganhe 1 milhão de ouro',     check: (S) => S.allEarned >= 1e6, progress: (S) => [S.allEarned, 1e6] },
  { id: 'c3',  cat: 'Produção', name: 'Magnata',             icon: '🎩', desc: 'Ganhe 1 bilhão de ouro',     check: (S) => S.allEarned >= 1e9, progress: (S) => [S.allEarned, 1e9] },
  { id: 'c4',  cat: 'Produção', name: 'Além da Contagem',    icon: '🌌', desc: 'Ganhe 1 trilhão de ouro',    check: (S) => S.allEarned >= 1e12, progress: (S) => [S.allEarned, 1e12] },
  { id: 'c5',  cat: 'Produção', name: 'Absurdo Matemático',  icon: '♾️', desc: 'Ganhe 1 quatrilhão de ouro', check: (S) => S.allEarned >= 1e15, progress: (S) => [S.allEarned, 1e15] },
  { id: 'c6',  cat: 'Produção', name: 'Erro de Ponto Flutuante', icon: '🤯', desc: 'Ganhe 1 sextilhão de ouro', check: (S) => S.allEarned >= 1e21, progress: (S) => [S.allEarned, 1e21] },
  { id: 'g1',  cat: 'Produção', name: 'Empregador',          icon: '📋', desc: 'Possua 10 geradores',        check: (S, D) => D.totalGens >= 10, progress: (S, D) => [D.totalGens, 10] },
  { id: 'g2',  cat: 'Produção', name: 'Industrial',          icon: '🏭', desc: 'Possua 100 geradores',       check: (S, D) => D.totalGens >= 100, progress: (S, D) => [D.totalGens, 100] },
  { id: 'g3',  cat: 'Produção', name: 'Monopólio',           icon: '🐙', desc: 'Possua 300 geradores',       check: (S, D) => D.totalGens >= 300, progress: (S, D) => [D.totalGens, 300] },
  { id: 'g4',  cat: 'Produção', name: 'Você é a Economia',   icon: '🌍', desc: 'Possua 600 geradores',       check: (S, D) => D.totalGens >= 600, progress: (S, D) => [D.totalGens, 600] },
  // Cliques
  { id: 'k1',  cat: 'Produção', name: 'Dedo Curioso',        icon: '👆', desc: 'Clique 100 vezes',           check: (S) => S.clicks >= 100, progress: (S) => [S.clicks, 100] },
  { id: 'k2',  cat: 'Produção', name: 'Tendinite Honrosa',   icon: '🖱️', desc: 'Clique 2.500 vezes',         check: (S) => S.clicks >= 2500, progress: (S) => [S.clicks, 2500] },
  { id: 'k3',  cat: 'Produção', name: 'Máquina de Cliques',  icon: '🤖', desc: 'Clique 10.000 vezes',        check: (S) => S.clicks >= 10000, progress: (S) => [S.clicks, 10000] },
  // Combate
  { id: 'w1',  cat: 'Combate',  name: 'Primeiro Sangue',     icon: '🗡️', desc: 'Derrote 1 monstro',          check: (S) => S.combat.kills >= 1, progress: (S) => [S.combat.kills, 1] },
  { id: 'w2',  cat: 'Combate',  name: 'Exterminador',        icon: '⚔️', desc: 'Derrote 250 monstros',       check: (S) => S.combat.kills >= 250, progress: (S) => [S.combat.kills, 250] },
  { id: 'w3',  cat: 'Combate',  name: 'Lenda do Campo',      icon: '🏆', desc: 'Derrote 2.000 monstros',     check: (S) => S.combat.kills >= 2000, progress: (S) => [S.combat.kills, 2000] },
  { id: 'b1',  cat: 'Combate',  name: 'Caçador de Chefes',   icon: '👑', desc: 'Derrote 1 chefe',            check: (S) => S.combat.bossKills >= 1, progress: (S) => [S.combat.bossKills, 1] },
  { id: 'b2',  cat: 'Combate',  name: 'Pesadelo dos Tronos', icon: '💀', desc: 'Derrote 25 chefes',          check: (S) => S.combat.bossKills >= 25, progress: (S) => [S.combat.bossKills, 25] },
  { id: 'wv1', cat: 'Combate',  name: 'Marcha Implacável',   icon: '🥾', desc: 'Alcance a onda 50',          check: (S) => S.combat.maxWave >= 50, progress: (S) => [S.combat.maxWave, 50] },
  { id: 'wv2', cat: 'Combate',  name: 'Fronteira Sombria',   icon: '🌑', desc: 'Alcance a onda 150',         check: (S) => S.combat.maxWave >= 150, progress: (S) => [S.combat.maxWave, 150] },
  { id: 'h1',  cat: 'Combate',  name: 'Recrutador',          icon: '🤝', desc: 'Contrate seu primeiro herói', check: (S, D) => D.heroCount >= 1, progress: (S, D) => [D.heroCount, 1] },
  { id: 'h2',  cat: 'Combate',  name: 'Companhia Completa',  icon: '🎖️', desc: 'Contrate 6 heróis',          check: (S, D) => D.heroCount >= 6, progress: (S, D) => [D.heroCount, 6] },
  { id: 'h3',  cat: 'Combate',  name: 'Centurião',           icon: '💯', desc: 'Tenha um herói no nível 100', check: (S, D) => D.maxHeroLvl >= 100, progress: (S, D) => [D.maxHeroLvl, 100] },
  // Base
  { id: 'r1',  cat: 'Base',     name: 'Pedra Fundamental',   icon: '🧱', desc: 'Construa sua primeira sala', check: (S, D) => D.totalRooms >= 1, progress: (S, D) => [D.totalRooms, 1] },
  { id: 'r2',  cat: 'Base',     name: 'Arquiteto',           icon: '📐', desc: 'Some 15 níveis de salas',    check: (S, D) => D.totalRooms >= 15, progress: (S, D) => [D.totalRooms, 15] },
  { id: 'r3',  cat: 'Base',     name: 'Cidadela',            icon: '🏯', desc: 'Some 40 níveis de salas',    check: (S, D) => D.totalRooms >= 40, progress: (S, D) => [D.totalRooms, 40] },
  // Talentos
  { id: 't1',  cat: 'Sabedoria', name: 'Estudante',          icon: '📖', desc: 'Aprenda 1 talento',          check: (S, D) => D.totalTalents >= 1, progress: (S, D) => [D.totalTalents, 1] },
  { id: 't2',  cat: 'Sabedoria', name: 'Erudito',            icon: '🎓', desc: 'Some 20 níveis de talentos', check: (S, D) => D.totalTalents >= 20, progress: (S, D) => [D.totalTalents, 20] },
  { id: 't3',  cat: 'Sabedoria', name: 'Onisciente',         icon: '🧠', desc: 'Some 60 níveis de talentos', check: (S, D) => D.totalTalents >= 60, progress: (S, D) => [D.totalTalents, 60] },
  // Prestígio
  { id: 'p1',  cat: 'Prestígio', name: 'Renascido',          icon: '🔄', desc: 'Faça seu primeiro prestígio', check: (S) => S.prestiges >= 1, progress: (S) => [S.prestiges, 1] },
  { id: 'p2',  cat: 'Prestígio', name: 'Ciclo Eterno',       icon: '☸️', desc: 'Faça 3 prestígios',           check: (S) => S.prestiges >= 3, progress: (S) => [S.prestiges, 3] },
  { id: 'p3',  cat: 'Prestígio', name: 'Deus do Recomeço',   icon: '🌅', desc: 'Faça 10 prestígios',          check: (S) => S.prestiges >= 10, progress: (S) => [S.prestiges, 10] },
  { id: 'e1',  cat: 'Prestígio', name: 'Alma Brilhante',     icon: '✦',  desc: 'Acumule 50 de Essência',     check: (S) => S.essence >= 50, progress: (S) => [S.essence, 50] },
  // Eventos
  { id: 'ev1', cat: 'Exploração', name: 'Sorte Grande',      icon: '🌟', desc: 'Colete 1 moeda dourada',     check: (S) => S.goldenClicks >= 1, progress: (S) => [S.goldenClicks, 1] },
  { id: 'ev2', cat: 'Exploração', name: 'Caçador de Estrelas', icon: '💫', desc: 'Colete 25 moedas douradas', check: (S) => S.goldenClicks >= 25, progress: (S) => [S.goldenClicks, 25] },
  { id: 'ev3', cat: 'Exploração', name: 'Abençoado',         icon: '🔮', desc: 'Testemunhe 10 eventos mundiais', check: (S) => S.eventsSeen >= 10, progress: (S) => [S.eventsSeen, 10] },
  // Tempo
  { id: 'tm1', cat: 'Tempo',     name: 'Visitante',          icon: '⏰', desc: 'Jogue por 30 minutos (total)', check: (S) => S.playTime >= 1800, progress: (S) => [S.playTime, 1800] },
  { id: 'tm2', cat: 'Tempo',     name: 'Morador',            icon: '🏠', desc: 'Jogue por 5 horas (total)',    check: (S) => S.playTime >= 18000, progress: (S) => [S.playTime, 18000] },
  { id: 'tm3', cat: 'Tempo',     name: 'Este é meu lar agora', icon: '🛋️', desc: 'Jogue por 24 horas (total)', check: (S) => S.playTime >= 86400, progress: (S) => [S.playTime, 86400] },
  // Segredos (ocultas até desbloquear)
  { id: 's1',  cat: 'Segredos',  name: 'A Resposta',         icon: '🔢', desc: 'Clique no título do jogo 42 vezes', secret: true, check: (S) => S.titleClicks >= 42, progress: (S) => [S.titleClicks, 42] },
  { id: 's2',  cat: 'Segredos',  name: 'Número da Sorte',    icon: '🎰', desc: 'Possua exatamente 77 de um gerador', secret: true, check: (S) => S.luckyNumberSeen, progress: (S) => [S.luckyNumberSeen ? 1 : 0, 1] },
  { id: 's3',  cat: 'Segredos',  name: 'O Vazio Olha de Volta', icon: '🕳️', desc: 'Compre uma Singularidade', secret: true, check: (S) => (S.gens.singular || 0) >= 1, progress: (S) => [S.gens.singular || 0, 1] },
  { id: 's4',  cat: 'Segredos',  name: 'Paciência de Monge', icon: '🧘', desc: 'Fique 10 minutos sem clicar na moeda (com o jogo aberto)', secret: true, check: (S, D) => D.idleTime >= 600, progress: (S, D) => [D.idleTime, 600] },
  // Mascotes
  { id: 'pt1', cat: 'Mascotes',  name: 'Melhor Amigo',        icon: '🐾', desc: 'Tenha seu primeiro mascote',            check: (S) => { for (const k in S.pets.owned) return true; return false; }, progress: (S) => [Object.keys(S.pets.owned).length, 1] },
  { id: 'pt2', cat: 'Mascotes',  name: 'Metamorfose',         icon: '🦋', desc: 'Evolua um mascote (nível 25)',          check: (S) => { for (const k in S.pets.owned) if (S.pets.owned[k].lvl >= 25) return true; return false; }, progress: (S) => { let m = 0; for (const k in S.pets.owned) m = Math.max(m, S.pets.owned[k].lvl); return [m, 25]; } },
  { id: 'pt3', cat: 'Mascotes',  name: 'Alcateia Completa',   icon: '🏞️', desc: 'Tenha os 4 mascotes',                   check: (S) => Object.keys(S.pets.owned).length >= 4, progress: (S) => [Object.keys(S.pets.owned).length, 4] },
  { id: 'pt4', cat: 'Mascotes',  name: 'Banquete',            icon: '🍖', desc: 'Alimente mascotes 50 vezes',            check: (S) => S.pets.fed >= 50, progress: (S) => [S.pets.fed, 50] },
  // Pesquisa
  { id: 'rs1', cat: 'Sabedoria', name: 'Eureka',              icon: '💡', desc: 'Conclua sua primeira pesquisa',         check: (S) => { for (const k in S.research.done) return true; return false; }, progress: (S) => [Object.keys(S.research.done).length, 1] },
  { id: 'rs2', cat: 'Sabedoria', name: 'Renascentista',       icon: '🎨', desc: 'Conclua 10 pesquisas',                  check: (S) => Object.keys(S.research.done).length >= 10, progress: (S) => [Object.keys(S.research.done).length, 10] },
  { id: 'rs3', cat: 'Sabedoria', name: 'Singularidade Mental', icon: '🧠', desc: 'Conclua todas as pesquisas possíveis (ramos exclusivos contam só um lado)', check: (S) => Object.keys(S.research.done).length >= RESEARCH_MAX_COMPLETABLE, progress: (S) => [Object.keys(S.research.done).length, RESEARCH_MAX_COMPLETABLE] },
  // Mercado / Cidade
  { id: 'mk1', cat: 'Exploração', name: 'Primeira Barganha',  icon: '🤝', desc: 'Faça uma transação no Mercado',         check: (S) => S.market.stats.trades >= 1, progress: (S) => [S.market.stats.trades, 1] },
  { id: 'mk2', cat: 'Exploração', name: 'Tubarão do Mercado', icon: '🦈', desc: 'Faça 100 transações no Mercado',        check: (S) => S.market.stats.trades >= 100, progress: (S) => [S.market.stats.trades, 100] },
  { id: 'np1', cat: 'Exploração', name: 'Gente da Cidade',    icon: '🏘️', desc: 'Alcance amizade nível 3 com um morador',    check: (S) => { for (const k in S.npcs.rep) if (S.npcs.rep[k] >= NPC_FRIEND_XP[3]) return true; return false; }, progress: (S) => { let m = 0; for (const k in S.npcs.rep) m = Math.max(m, S.npcs.rep[k]); return [m, NPC_FRIEND_XP[3]]; } },
  { id: 'np2', cat: 'Exploração', name: 'Pilar da Comunidade', icon: '🏆', desc: 'Cumpra 20 missões de moradores',            check: (S) => S.npcs.missionsDone >= 20, progress: (S) => [S.npcs.missionsDone || 0, 20] },
  // Guilda
  { id: 'gu1', cat: 'Exploração', name: 'Porta-Estandarte',   icon: '🚩', desc: 'Funde sua Guilda',                      check: (S) => !!S.guild.banner, progress: (S) => [S.guild.banner ? 1 : 0, 1] },
  { id: 'gu2', cat: 'Exploração', name: 'Pé na Estrada',      icon: '🧭', desc: 'Conclua 10 expedições',                 check: (S) => S.guild.done >= 10, progress: (S) => [S.guild.done, 10] },
  { id: 'gu3', cat: 'Exploração', name: 'Lenda do Norte',     icon: '🏴', desc: 'Leve a Guilda ao nível 10',             check: (S) => S.guild.lvl >= 10, progress: (S) => [S.guild.lvl, 10] },
  // Mundo
  { id: 'wd1', cat: 'Exploração', name: 'As Quatro Estações', icon: '🍥', desc: 'Testemunhe as 4 estações',              check: (S) => Object.keys(S.world.seenSeasons || {}).length >= 4, progress: (S) => [Math.max(0, Object.keys(S.world.seenSeasons || {}).length - 1), 3] },
  { id: 'wd2', cat: 'Exploração', name: 'Sob a Sombra',       icon: '🌑', desc: 'Testemunhe um eclipse',                 check: (S) => !!(S.world.seenWeathers && S.world.seenWeathers.eclipse), progress: (S) => [S.world.seenWeathers && S.world.seenWeathers.eclipse ? 1 : 0, 1] },
  { id: 'lo1', cat: 'Exploração', name: 'Arqueólogo',         icon: '🏺', desc: 'Descubra 5 fragmentos da história',         check: (S) => Object.keys(S.codex.lore).length >= 5, progress: (S) => [Object.keys(S.codex.lore).length, 5] },
  { id: 'lo2', cat: 'Exploração', name: 'A História Completa', icon: '📚', desc: 'Descubra todos os fragmentos da história', check: (S) => Object.keys(S.codex.lore).length >= LORE_ITEMS.length, progress: (S) => [Object.keys(S.codex.lore).length, LORE_ITEMS.length] },
  { id: 'cx1', cat: 'Exploração', name: 'Colecionador Completo', icon: '🗂️', desc: 'Complete 100% do Códex (Heróis, Chefes, Equipamentos, Relíquias, Eventos, Moradores, Histórias, Mascotes, Monstros)', check: (S) => Game.codexCompletion().pct >= 1, progress: (S) => { const c = Game.codexCompletion(); return [c.have, c.total]; } },
  // Novos segredos (nunca dizemos como — desc genérica até desbloquear)
  { id: 's5',  cat: 'Segredos',  name: 'Palavra Mágica',      icon: '🔤', desc: 'Digite o nome de quem sempre esteve com você', secret: true, check: (S) => !!(S.secrets && S.secrets.aldric), progress: (S) => [S.secrets && S.secrets.aldric ? 1 : 0, 1] },
  { id: 's6',  cat: 'Segredos',  name: 'Poeira nos Cantos',   icon: '🕸️', desc: 'Encontre o ponto que ninguém vê',       secret: true, check: (S) => !!(S.secrets && S.secrets.dot), progress: (S) => [S.secrets && S.secrets.dot ? 1 : 0, 1] },
  { id: 's7',  cat: 'Segredos',  name: 'Timing Perfeito',     icon: '⏱️', desc: 'Venda no Mercado com o preço nas alturas (índice ≥ 2,2)', secret: true, check: (S) => !!(S.secrets && S.secrets.highSell), progress: (S) => [S.secrets && S.secrets.highSell ? 1 : 0, 1] },
  { id: 's8',  cat: 'Segredos',  name: 'Coração de Pedra',    icon: '🥶', desc: 'Desmanche uma carta Lendária',          secret: true, check: (S) => !!(S.secrets && S.secrets.scrapLegend), progress: (S) => [S.secrets && S.secrets.scrapLegend ? 1 : 0, 1] },
  { id: 's9',  cat: 'Segredos',  name: 'Caçador Lunar',       icon: '🌖', desc: 'Derrote um chefe sob a Lua Cheia',      secret: true, check: (S) => !!(S.secrets && S.secrets.moonBoss), progress: (S) => [S.secrets && S.secrets.moonBoss ? 1 : 0, 1] },
];
