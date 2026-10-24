# Project Infinity Idle — instruções para o Claude

Idle game em JS puro, 100% client-side, publicado no GitHub Pages a partir da branch **`master`** (push = produção). Docs: `README.md`, `docs/ARCHITECTURE.md`, `docs/FEATURES.md`, `docs/AUDIT.md`.

## Rodar
- Preview: entrada `infinity-idle` em `.claude/launch.json`. Sem HMR: CSS só atualiza com `window.location.reload()`.

## Testar — antes de qualquer commit/push
- `node tests/run.js` (sai 1 se falhar; é o mesmo que roda no CI `.github/workflows/tests.yml`).
- Mexeu em número de balanceamento? Rode `tests/sim.html` antes.
- Arquivo novo no motor entra **nos dois** carregadores: `tests/index.html` e a lista `ENGINE` de `tests/run.js`.

## Armadilhas
- Nunca mutar `S` / chamar `hardReset` na aba do jogo rodando: o autosave sobrescreve a restauração. Use harness isolado.
- Feche `#modal-layer` antes de screenshot; `#modal-layer` visível já causou o "botão de compra congelado".
- Sistemas novos seguem o par `<sistema>.js` (motor) + `<sistema>-ui.js` (UI).
- `js/monetization.js` não está carregado e **não** deve ir para produção como está.
- Strings vindas de save/import passam por `UI.esc()`.

## Git
- Repo público `mxrlind/project-infinity-idle`. Não pushar sem testes verdes e sem pedido do usuário.
