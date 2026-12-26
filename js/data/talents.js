// ===== Dados: talentos =====


// ---- Talentos (3 árvores, custam Conhecimento) ----
const TALENTS = [
  // Economia
  { id: 'ganancia',  tree: 'eco', name: 'Ganância',        icon: '🤑', max: 20, baseCost: 5,  desc: '+5% de produção de ouro por nível' },
  { id: 'maos',      tree: 'eco', name: 'Mãos Rápidas',    icon: '🖐️', max: 10, baseCost: 4,  desc: '+25% de poder de clique por nível' },
  { id: 'barganha',  tree: 'eco', name: 'Barganha',        icon: '🪙', max: 10, baseCost: 8,  desc: '-1,5% custo dos geradores por nível' },
  { id: 'sonho',     tree: 'eco', name: 'Sonho Lucrativo', icon: '😴', max: 10, baseCost: 6,  desc: '+10% de ganho com o jogo fechado por nível' },
  // Guerra
  { id: 'furia',     tree: 'war', name: 'Fúria',           icon: '😤', max: 20, baseCost: 5,  desc: '+10% de dano por nível' },
  { id: 'cacador',   tree: 'war', name: 'Caçador',         icon: '🎯', max: 10, baseCost: 6,  desc: '+8% de ouro de monstros por nível' },
  { id: 'paciencia', tree: 'war', name: 'Paciência',       icon: '🧘', max: 5,  baseCost: 10, desc: '+3s no tempo de chefes por nível' },
  { id: 'pilhagem',  tree: 'war', name: 'Pilhagem',        icon: '💎', max: 10, baseCost: 8,  desc: '+4% de chance de item por nível' },
  // Arcano
  { id: 'sabedoria', tree: 'arc', name: 'Sabedoria',       icon: '🦉', max: 10, baseCost: 6,  desc: '+10% de conhecimento por nível' },
  { id: 'transcend', tree: 'arc', name: 'Transcendência',  icon: '🌟', max: 10, baseCost: 12, desc: '+5% de ganho de Essência por nível' },
  { id: 'fortuna',   tree: 'arc', name: 'Fortuna',         icon: '🍀', max: 10, baseCost: 8,  desc: 'Eventos e moedas douradas +10% mais frequentes por nível' },
  { id: 'harmonia',  tree: 'arc', name: 'Harmonia',        icon: '☯️', max: 10, baseCost: 15, desc: '+3% de produção global por prestígio realizado, por nível' },
  // ---- Trade-offs reais (AUDIT item 8): pares mutuamente exclusivos, 1 nível só — escolher um
  // tranca o outro pra sempre nesta run, mesmo mecanismo `exclusiveWith` do roadmap #5 (Pesquisa),
  // só que decidido bem mais cedo (Talentos custam Conhecimento, disponível desde a Fase 4).
  { id: 'expansao_agressiva', tree: 'eco', name: 'Expansão Agressiva', icon: '📈', max: 1, baseCost: 40,
    desc: '−25% custo de geradores · +15% custo de heróis', exclusiveWith: ['tesouro_conservador'] },
  { id: 'tesouro_conservador', tree: 'eco', name: 'Tesouro Conservador', icon: '🪙', max: 1, baseCost: 40,
    desc: '−15% custo de heróis · +10% custo de geradores', exclusiveWith: ['expansao_agressiva'] },
  { id: 'assalto_total', tree: 'war', name: 'Assalto Total', icon: '🗡️', max: 1, baseCost: 50,
    desc: '+20% de dano · −10% de chance de item', exclusiveWith: ['guarda_calculada'] },
  { id: 'guarda_calculada', tree: 'war', name: 'Guarda Calculada', icon: '🛡️', max: 1, baseCost: 50,
    desc: '+15% de chance de item · −8% de dano', exclusiveWith: ['assalto_total'] },
];
const TALENTS_BY_ID = byId(TALENTS);

const TALENT_TREES = { eco: { name: 'Economia', icon: '💰' }, war: { name: 'Guerra', icon: '⚔️' }, arc: { name: 'Arcano', icon: '🔮' } };

const TALENT_COST_MULT = 1.9;
