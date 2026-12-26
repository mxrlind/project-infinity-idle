// ===== Dados: talentos =====


// ---- Talentos (3 árvores, custam Conhecimento) ----
const TALENTS = [
  // Economia
  { id: 'ganancia',  tree: 'eco', name: L('Ganância', 'Greed'),        icon: '🤑', max: 20, baseCost: 5,  desc: L('+5% de produção de ouro por nível', '+5% gold production per level') },
  { id: 'maos',      tree: 'eco', name: L('Mãos Rápidas', 'Quick Hands'),    icon: '🖐️', max: 10, baseCost: 4,  desc: L('+25% de poder de clique por nível', '+25% click power per level') },
  { id: 'barganha',  tree: 'eco', name: L('Barganha', 'Haggling'),        icon: '🪙', max: 10, baseCost: 8,  desc: L('-1,5% custo dos geradores por nível', '-1.5% generator cost per level') },
  { id: 'sonho',     tree: 'eco', name: L('Sonho Lucrativo', 'Profitable Dream'), icon: '😴', max: 10, baseCost: 6,  desc: L('+10% de ganho com o jogo fechado por nível', '+10% earnings while the game is closed per level') },
  // Guerra
  { id: 'furia',     tree: 'war', name: L('Fúria', 'Fury'),           icon: '😤', max: 20, baseCost: 5,  desc: L('+10% de dano por nível', '+10% damage per level') },
  { id: 'cacador',   tree: 'war', name: L('Caçador', 'Hunter'),         icon: '🎯', max: 10, baseCost: 6,  desc: L('+8% de ouro de monstros por nível', '+8% monster gold per level') },
  { id: 'paciencia', tree: 'war', name: L('Paciência', 'Patience'),       icon: '🧘', max: 5,  baseCost: 10, desc: L('+3s no tempo de chefes por nível', '+3s boss time per level') },
  { id: 'pilhagem',  tree: 'war', name: L('Pilhagem', 'Plunder'),        icon: '💎', max: 10, baseCost: 8,  desc: L('+4% de chance de item por nível', '+4% item drop chance per level') },
  // Arcano
  { id: 'sabedoria', tree: 'arc', name: L('Sabedoria', 'Wisdom'),       icon: '🦉', max: 10, baseCost: 6,  desc: L('+10% de conhecimento por nível', '+10% knowledge per level') },
  { id: 'transcend', tree: 'arc', name: L('Transcendência', 'Transcendence'),  icon: '🌟', max: 10, baseCost: 12, desc: L('+5% de ganho de Essência por nível', '+5% Essence gain per level') },
  { id: 'fortuna',   tree: 'arc', name: L('Fortuna', 'Fortune'),         icon: '🍀', max: 10, baseCost: 8,  desc: L('Eventos e moedas douradas +10% mais frequentes por nível', 'Events and golden coins +10% more frequent per level') },
  { id: 'harmonia',  tree: 'arc', name: L('Harmonia', 'Harmony'),        icon: '☯️', max: 10, baseCost: 15, desc: L('+3% de produção global por prestígio realizado, por nível', '+3% global production per prestige done, per level') },
  // ---- Trade-offs reais (AUDIT item 8): pares mutuamente exclusivos, 1 nível só — escolher um
  // tranca o outro pra sempre nesta run, mesmo mecanismo `exclusiveWith` do roadmap #5 (Pesquisa),
  // só que decidido bem mais cedo (Talentos custam Conhecimento, disponível desde a Fase 4).
  { id: 'expansao_agressiva', tree: 'eco', name: L('Expansão Agressiva', 'Aggressive Expansion'), icon: '📈', max: 1, baseCost: 40,
    desc: L('−25% custo de geradores · +15% custo de heróis', '−25% generator cost · +15% hero cost'), exclusiveWith: ['tesouro_conservador'] },
  { id: 'tesouro_conservador', tree: 'eco', name: L('Tesouro Conservador', 'Conservative Treasury'), icon: '🪙', max: 1, baseCost: 40,
    desc: L('−15% custo de heróis · +10% custo de geradores', '−15% hero cost · +10% generator cost'), exclusiveWith: ['expansao_agressiva'] },
  { id: 'assalto_total', tree: 'war', name: L('Assalto Total', 'All-Out Assault'), icon: '🗡️', max: 1, baseCost: 50,
    desc: L('+20% de dano · −10% de chance de item', '+20% damage · −10% item drop chance'), exclusiveWith: ['guarda_calculada'] },
  { id: 'guarda_calculada', tree: 'war', name: L('Guarda Calculada', 'Calculated Guard'), icon: '🛡️', max: 1, baseCost: 50,
    desc: L('+15% de chance de item · −8% de dano', '+15% item drop chance · −8% damage'), exclusiveWith: ['assalto_total'] },
];
const TALENTS_BY_ID = byId(TALENTS);

const TALENT_TREES = { eco: { name: L('Economia', 'Economy'), icon: '💰' }, war: { name: L('Guerra', 'War'), icon: '⚔️' }, arc: { name: L('Arcano', 'Arcane'), icon: '🔮' } };

const TALENT_COST_MULT = 1.9;
