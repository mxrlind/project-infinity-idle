# Project Infinity Idle

Idle game em HTML/CSS/JS puro (zero dependências, zero build), implementado a partir da documentação de game design "Idle Game Definitivo". Inspirado em Cookie Clicker, Clicker Heroes, AdVenture Capitalist, Idle Mastermind e Idle Wizard.

🎮 **Jogar online:** https://mxrlind.github.io/project-infinity-idle/

## Repositório e deploy

Código versionado em [github.com/mxrlind/project-infinity-idle](https://github.com/mxrlind/project-infinity-idle) (público), publicado via **GitHub Pages** direto da branch `master`, pasta raiz (`/`).

Como o jogo é HTML/CSS/JS estático sem build, o deploy é automático: qualquer `git push` para `master` atualiza o site em produção em ~1 minuto, sem passo manual extra.

```bash
git add -A
git commit -m "sua mensagem"
git push
```

## Rodar

Qualquer servidor estático funciona (precisa de HTTP por causa dos módulos/fetch de fontes; abrir o `index.html` direto também funciona, mas por HTTP é mais confiável):

```bash
npx serve project-infinity-idle
# ou
python -m http.server --directory project-infinity-idle 8000
```

O save é feito em `localStorage`, então ele persiste no mesmo navegador/origem entre sessões.

## Testes

A suíte cobre as fórmulas puras do motor (custos, produção, combate, economia, save) e não precisa de
browser nem de `npm install` — só do Node:

```bash
node tests/run.js
```

Sai com código 1 se algum teste falhar, e roda automaticamente a cada push
(`.github/workflows/tests.yml`). Como `master` publica em produção, **rode antes de qualquer push**.

A mesma suíte também abre no browser em `tests/index.html` (útil pra inspecionar o estado no console),
e `tests/sim.html` roda o simulador de balanceamento — use-o antes de mexer em qualquer número de
`js/data/`.

> Arquivo novo entra só no `index.html`: os testes e o simulador leem a lista de lá.

## Documentação

| Documento | Conteúdo |
|---|---|
| [docs/FEATURES.md](docs/FEATURES.md) | Todas as funcionalidades e sistemas do jogo, com números e fórmulas exatas |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Estrutura dos arquivos, fluxo de dados, como estender o conteúdo |
| [docs/LANCAMENTO.md](docs/LANCAMENTO.md) | O que falta para lançar, em ordem de prioridade |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | Histórico de mudanças e correções |

## Visão geral rápida

| Fase | Sistema desbloqueado | Gatilho (ouro ganho na run atual) |
|---|---|---|
| 1 | Clique, geradores, upgrades | início |
| 2 | Heróis, combate automático, chefes, equipamentos | 2.500 |
| 3 | Base (13 salas) | 200 mil |
| 4 | Talentos (3 árvores) | 10 milhões |
| 5 | Prestígio (Essência permanente) | 500 milhões |
| 6 | Eventos mundiais | 5 bilhões (ou 1º prestígio) |
| 7 | Guilda (estandartes e expedições) | 500 bilhões |

Detalhes completos de cada sistema — geradores, heróis, salas, talentos, conquistas, eventos, fórmulas de custo/produção — estão em [docs/FEATURES.md](docs/FEATURES.md).

## Arquitetura (resumo)

```
index.html      — esqueleto da página e a ÚNICA lista de arquivos, na ordem de carregamento
css/            — base, panel, prod, heroes, base-room, progress, feedback, responsive, forge, world, icons
js/core/        — format (fmt…), state (S + save/load/import), sound (Web Audio)
js/data/        — o conteúdo do jogo por assunto (economy, heroes, gear, guild…), sem regra de jogo
js/engine/      — objeto Game: um arquivo por sistema; core.js cria o objeto, modifiers.js junta os
                  multiplicadores de todos os sistemas e loop.js tem o tick e o offline
js/ui/          — objeto UI: core.js (utilitários e init), tabs.js (registro das abas) e uma tela por arquivo
js/main.js      — boot() e o único setInterval
img/            — artes estáticas (ver "Assets visuais")
tools/          — scripts rodados à mão (folha de ícones, manifesto de arte, versão do cache)
tests/          — fórmulas puras e simulador; load-engine.js lê a lista de motor do próprio index.html
```

Detalhes de como cada peça se conecta e como adicionar novo conteúdo (gerador, herói, sala, talento, conquista, evento) estão em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Segredos

Existem 4 conquistas secretas e outras curiosidades escondidas — não documentadas aqui de propósito. Se quiser a lista completa mesmo assim (ou estiver debugando), ela está em `js/data/achievements.js`, na constante `ACHIEVEMENTS` (`secret: true`).
