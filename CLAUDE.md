# Project Infinity Idle — instruções para o Claude

Idle game em JS puro, 100% client-side, publicado no GitHub Pages a partir da branch **`master`** (push = produção). Docs: `README.md`, `docs/ARCHITECTURE.md`, `docs/FEATURES.md`, `docs/AUDIT.md`, `docs/LANCAMENTO.md` (o que falta para lançar).

## Rodar
- Preview: entrada `infinity-idle` em `.claude/launch.json`. Sem HMR: CSS só atualiza com `window.location.reload()`.

## Testar — antes de qualquer commit/push
- `node tests/run.js` (sai 1 se falhar; é o mesmo que roda no CI `.github/workflows/tests.yml`).
- Mexeu em número de balanceamento? Rode `tests/sim.html` antes.
- Arquivo novo entra só no `index.html` (com `?v=N`): testes e simulador leem a lista de lá (`tests/load-engine.js`).

## Armadilhas
- Nunca mutar `S` / chamar `hardReset` na aba do jogo rodando: o autosave sobrescreve a restauração. Use harness isolado.
- Feche `#modal-layer` antes de screenshot; `#modal-layer` visível já causou o "botão de compra congelado".
- Sistema novo = `js/data/<s>.js` + `js/engine/<s>.js` + `js/ui/<s>.js`; aba nova = uma linha em `TABS`, com o `group` do menu (`js/ui/tabs.js`).
- `UI.R` é zerado a cada render de aba: não guardar nele nada do painel esquerdo ou do topo.
- Scripts clássicos, nunca módulos ES: o .exe portátil abre o jogo por `file://`.
- `js/monetization.js` não está carregado e **não** deve ir para produção como está.
- Emoji no código é só o nome do ícone: emoji novo = uma linha em `js/data/icons.js` (arte nova: `python tools/gen-icons.py`). Detalhes em ARCHITECTURE, "Ícones".
- Texto na tela: **sempre nos dois idiomas**, `L('português', 'english')` (`js/core/i18n.js`). Nunca passar por `L()` id, chave, caminho de arquivo ou valor comparado. Vocabulário (dano, vida, item, melhoria, vaga, jornada, morador); decimal via `dec()`/`num()`/`fmt()` (vírgula em PT, ponto em EN); `toFixed()` puro só em CSS.
- Versão que o jogador vê: `GAME_VERSION` em `js/core/state.js`, junto com o CHANGELOG.
- Strings vindas de save/import passam por `UI.esc()`.

## Git
- Repo público `mxrlind/project-infinity-idle`. Não pushar sem testes verdes e sem pedido do usuário.
