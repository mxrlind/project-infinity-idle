# Arquitetura — Project Infinity Idle

Sem framework, sem build step, sem dependências externas: até as fontes ficam no jogo (`css/fonts.css` e `css/fonts/`, licença OFL). Tudo roda com `<script>` tags carregadas em ordem no `index.html`.

> Ver [AUDIT.md](AUDIT.md) para a auditoria técnica/design/produto completa (2026-07-05) — bugs conhecidos, backlog priorizado (🔴 crítico → 🟢 polimento) e plano de evolução curto/médio/longo prazo. O plano de curto prazo já foi executado (ver [CHANGELOG.md](CHANGELOG.md)); o restante é backlog de referência para execução futura.

## Mapa de arquivos

```
index.html      — esqueleto da página e a ÚNICA lista de arquivos, na ordem de carregamento
css/            — base, panel, prod, heroes, base-room, progress, feedback, responsive, forge, world, icons
js/core/        — format (fmt…), state (S + save/load/import), sound (Web Audio)
js/data/        — o conteúdo do jogo por assunto (economy, heroes, gear, guild…), sem regra de jogo
js/engine/      — objeto Game: um arquivo por sistema; core.js cria o objeto, modifiers.js junta os
                  multiplicadores de todos os sistemas e loop.js tem o tick e o offline
js/ui/          — objeto UI: core.js (utilitários e init), tabs.js (registro das abas), story.js (cenas)
                  e uma tela por arquivo
js/main.js      — boot() e o único setInterval
img/            — artes estáticas (ver "Assets visuais")
tools/          — scripts rodados à mão (folha de ícones, manifesto de arte, versão do cache)
tests/          — fórmulas puras e simulador; load-engine.js lê a lista de motor do próprio index.html
```

A ordem importa: `core` → `data` → `engine` → `ui` → `main.js`. Os arquivos são `<script>` clássicos, não
módulos ES, porque o jogo também roda aberto direto do disco (`file://`), onde `import` é bloqueado.
Cada arquivo de `engine/` faz `Object.assign(Game, {…})` e cada um de `ui/`, `Object.assign(UI, {…})`.

## Modelo mental

- **`js/data/`** é puramente declarativo — arrays de objetos (`GENERATORS`, `HEROES`, `ROOMS`, `TALENTS`, `ACHIEVEMENTS`, `WORLD_EVENTS`, `UPGRADES`, `RARITIES`...). Nada ali tem lógica de jogo; é a "planilha de balanceamento".
- **`core/state.js`** define o único objeto de estado mutável, `S`, e funções puras de I/O (`saveGame`, `loadGame`, `exportSave`, `importSave`, `hardReset`). `S` é recriado do zero via `defaultState()` e mesclado com o save salvo via `deepMerge(defaultState(), data)` — recursivo, cobre qualquer subcampo novo em qualquer nível de aninhamento, tolerante a saves de qualquer versão antiga. `SAVE_VERSION` é o ponto de entrada pra uma futura migração que `deepMerge` não resolva sozinho (renomear/remodelar um campo, não só adicionar um novo).
- **`js/engine/`** é o objeto `Game`: todas as fórmulas e mutações de estado. `Game.tick(dt)` (`loop.js`) roda a cada 100ms e chama um passo por sistema. Custos são sempre `{ chave: quantidade }` e passam por `Game.canAfford(cost)` / `Game.pay(cost)`.
- **`js/ui/`** é o objeto `UI`: só lê de `S`/`Game`, nunca decide regra de jogo.
- **`main.js`** é o único lugar com `setInterval`. Ele:
  1. Carrega o save (se existir) e calcula progresso offline.
  2. Agenda o primeiro evento mundial e a primeira moeda dourada.
  3. Roda um loop a 100ms chamando `Game.tick(dt)` → `UI.renderActive()` → `UI.updateDynamic()`.
  4. Verifica conquistas a cada 2s e salva a cada 15s.

## Padrão de renderização (dirty flags)

`UI.dirty` tem uma flag por aba (criadas a partir do registro `TABS`), mais `tabs` e `left`. Uma aba só é **reconstruída do zero** (DOM recriado) quando sua flag está `true` — isso acontece ao trocar de aba, comprar algo que muda a lista visível, desbloquear um sistema, etc.

Fora isso, `UI.updateDynamic()` roda a cada tick e só atualiza **texto/classe/largura** dos elementos já existentes (guardados em `UI.R`, o cache de referências da aba ativa) — não recria DOM a cada frame. Isso é o que permite atualizar ouro/produção/HP de inimigo suavemente sem re-render caro.

### Criar uma aba

1. Um arquivo em `js/ui/` com `render<Aba>(c)` (cria o DOM uma vez, guarda referências em `this.R`) e
   `update<Aba>()` (só troca texto/classe/largura; roda a cada tick enquanto a aba está aberta).
2. Uma linha em `TABS` (`js/ui/tabs.js`): em que grupo do menu fica (`group`, um dos `TAB_GROUPS`), quando abre (`unlocked`), quem desenha (`render`/`update`) e,
   opcionalmente, `alert`, que acende o ponto dourado quando há algo para fazer lá.
3. O `<script>` no `index.html`.

Todo `render<Aba>` começa com `UI.tabHeader(c, {title, count, line, more, side})`: título, uma frase e a
explicação longa atrás do "?". Para trocar HTML a cada tick use `UI.put(el, html)`, que só escreve se mudou.

Cartas usam a classe `tile` (`css/world.css`); `tile-on` é a escolhida ou ativa, `tile-ico` o ícone grande e
`bar` a barra de progresso.

### Cenas de história

`UI.showScene({kicker, title, lines, art, reward, cta, onCta})` (`js/ui/story.js`, `css/story.css`). O texto
das fases fica em `PHASE_LORE` (`js/data/story.js`): até 3 frases de 80 letras, e há teste cobrando isso.

`this.R` é zerado a cada render. Referência que precisa sobreviver à troca de aba (painel esquerdo,
topo) não pode morar nele: foi o que congelava os números da lista de Recursos.

## Densidade de tela: a regra das seções

Em Heróis, `UI.sectionsAsPanels(box, key)` transforma as seções em abas internas, uma aberta por vez.
As outras abas com muito conteúdo usam `UI.section(parent, {id, title, summary, open})`, que
devolve o corpo de uma seção recolhível. O contrato:

- O **cabeçalho fechado carrega o número que importa** (`3 melhorias!`, `65% → 80%`, `3/21 ativas`).
  Recolher só é aceitável se nada de decisivo sumir da tela — por isso todo `summary` é atualizado no
  `updateDynamic` via `UI.setSectionSummary(id, html)` quando o valor muda.
- O padrão de `open` segue **uma regra**: a seção nasce aberta apenas quando há uma *decisão pendente*
  (slot vago com alguém no banco, herói contratável agora, carta na bolsa melhor que a equipada,
  relíquia achada com slot livre). Consulta pura nasce fechada.
- O estado fica em `S.ui.sections[id]` e é salvo — recolher algo tem que ser permanente.

Isso não é decoração: a aba Heróis tinha 1841px de altura numa tela de 800, com 452px só de painel de
sinergia (quase todo inativo) entre o combate e os heróis; a Base tinha 667px fixos listando as 21
afinidades possíveis. O objetivo declarado é que o jogo impressione por profundidade conforme se joga,
não por volume de informação simultânea na primeira tela.

## Como adicionar conteúdo novo

Todo o conteúdo é data-driven — normalmente **não é preciso tocar em `engine/` ou `ui/`** para adicionar uma entrada:

| Quero adicionar... | Onde | Observação |
|---|---|---|
| Gerador de ouro | array `GENERATORS` em `data/economy.js` | motor e UI iteram o array automaticamente |
| Upgrade | array `UPGRADES` em `data/economy.js` | use `type: 'click' \| 'gen' \| 'global' \| 'clickProd'` |
| Herói | array `HEROES` em `data/heroes.js` | inclua `story` e `lines` (mín. 2-3 falas) para manter a personalidade |
| Sala da Base | array `ROOMS` em `data/base.js` | o *efeito* da sala (o que ela produz/bonifica) ainda precisa ser ligado manualmente em `Game` (ex. `energyBoost()`, `knowledgePerSec()`) — a sala em si (custo, nível, UI) é automática |
| Talento | array `TALENTS` em `data/talents.js`, dentro de uma das 3 árvores (`eco`/`war`/`arc`) | o *efeito* do talento também precisa ser referenciado manualmente em `Game` via `this.talentLvl('id')` |
| Conquista | array `ACHIEVEMENTS` em `data/achievements.js` | `check: (S, D) => bool`; use `secret: true` para escondê-la até desbloquear |
| Evento mundial | array `WORLD_EVENTS` em `data/world.js` | `type: 'instant' \| 'buff' \| 'invasion' \| 'offer'` — cada tipo já tem um handler em `Game.fireWorldEvent()` |
| Fala de tutorial | objeto `ADVISOR_TIPS` em `data/story.js` | referenciada por `Game.updatePhases()` |

Ou seja: geradores, upgrades, heróis e conquistas são **100% plug-and-play**. Salas e talentos precisam de uma linha extra em `Game` para o efeito surtir (mas nunca em `ui/`, que já é genérico).

## Assets visuais (img/)

```
img/bg-texture.jpg     — textura de fundo, aplicada em background do body (css/base.css)
img/gold-coins.jpg     — imagem do #click-coin (css/panel.css)
img/app-192/512.png    — favicon, ícone de tela inicial (manifest.webmanifest)
img/share.jpg          — imagem que aparece ao compartilhar o link
img/icons.webp         — folha única com os ícones pintados (gerada; não editar)
img/_staging/          — artes-fonte da folha; o jogo não carrega
img/heroes/{id}.jpg    — retrato de cada herói (mesmo id de HEROES em data/heroes.js), 7 arquivos
img/enemies/e1.webp…e8.webp — 8 inimigos comuns que se alternam por onda (cb.wave % 8)
img/enemies/boss.webp  — inimigo exibido quando cb.boss === true
```

### Ícones: o emoji é só o nome

No código, um ícone se escreve como emoji (`icon: '⚔️'`). Na tela ele nunca aparece: `UI.initIcons`
(`js/ui/icons.js`) observa a página e troca cada emoji pela arte da folha antes de o navegador pintar.
Também limpa os emojis das dicas (`title`), onde imagem não cabe.

- `js/data/icons.js` liga cada arte aos emojis que ela representa.
- `python tools/gen-icons.py` monta `img/icons.webp` e `js/data/icon-atlas.js`.
- **Emoji novo no código** = uma linha em `js/data/icons.js`. Sem ela, `node tests/run.js` falha.
- **Arte nova** = JPG quadrado de fundo escuro em `img/_staging/<pasta>/`, rodar o script e subir o
  `?v=` de `icons.webp` em `css/icons.css` (o `bump-version.js` não mexe nele).

- **Retratos de herói**: as cartas do time e da reserva usam a arte grande; `UI.renderRecruit()` (`js/ui/heroes.js`) cria uma `<div class="hero-portrait">` por linha de herói com `background-image` apontando para `img/heroes/${def.id}.jpg`; o CSS aplica `filter: grayscale` enquanto o herói não foi contratado (`.hero-locked .hero-portrait`).
- **Inimigos**: o botão `.enemy-box` (painel de combate) contém um `<img class="enemy-img">` cujo `src` é atualizado a cada tick em `UI.updateCombat()` com base em `cb.boss` e `cb.wave % 8`, mapeando para `e1..e8` ou `boss`. Como os PNGs têm fundo transparente, o `drop-shadow` do `.enemy-box` continua funcionando por cima da arte.
- **Convenção de nomes**: ao adicionar um novo herói em `HEROES` (data/heroes.js), o arquivo `img/heroes/{id}.jpg` precisa existir com esse exato `id` — não há fallback automático se faltar.
- **Manifesto de arte** (`js/data/art-manifest.js`): mapeia pasta de `img/` → nomes de arquivo existentes.
  `UI.iconImgHtml()` consulta o manifesto antes de emitir um `<img>`; se não há arte, emite direto o
  emoji (que vira ícone da folha), sem requisição. Sem isso, cada ícone de uma área ainda sem arte (conquistas, talentos, tiers
  da Forja, eventos...) disparava um 404 — eram ~90 por carregamento, com o console vermelho de erro.
  **Ao adicionar ou remover arte, regere o manifesto**: `python tools/gen-art-manifest.py`.
- Nenhum asset é gerado ou buscado em runtime; todos são arquivos estáticos versionados no repo, então funcionam offline e não dependem de nenhuma API de terceiros.

## Balanceamento: medir, não sentir

`tests/sim.html` + `tests/sim.js` rodam um **jogador automático** sobre o motor real (compra o gerador
de melhor payback, sobe o herói de melhor ouro-por-DPS, constrói salas, gasta talentos) e reportam o
que nenhuma leitura de código revela: quanto tempo até cada fase, a curva de ouro/s, até onde a onda
avança e — o mais importante — **onde a run trava e por quanto tempo**.

```
Sim.run({ minutes: 120, cps: 3 })   // 2h simuladas com 3 cliques/s → { phaseAt, stalls, log }
Sim.paybacks()                      // custo por +1 ouro/s de cada gerador no estado atual
```

Foi assim que se descobriu que o combate divergia permanentemente da curva de HP, que o cristal
terminava uma run de 2h com 2 unidades, e que os geradores de topo tinham payback 3× pior que os
iniciais. Antes de mexer em qualquer número de `js/data/`, rode uma run de referência e compare.

## Fórmulas centrais (referência rápida)

Todas em `js/engine/`. Ver [FEATURES.md](FEATURES.md) para explicação de cada uma em contexto de jogo.

```
genCost(gen, n)      = Σ baseCost × 1.15^(owned+i)  × (1 − 1.5%×Barganha, mín. ×0.5)
genMult(gen)         = Π upgrades_do_gerador × 2^⌊owned/25⌋
goldPerSec()          = (Σ genProd(gen) + Mercado) × globalProdMult()
Mercado               = mín( Σ genProd(gen), nível × enemyGold(maior onda) × 0.4 )
globalProdMult()      = (1+1%×conquistas) × (1+2%×essência) × (1+5%×Ganância)
                         × (1+3%×Harmonia×prestígios) × (1+6%×Cofre-Forte)
                         × Π upgrades_globais × buffMult('prod')
clickPower()          = Π upgrades_de_clique × (1+25%×Mãos Rápidas) × (1+2%×essência)
                         + goldPerSec() × Σ pct_dos_upgrades_clickProd,  × buffMult('click')

heroDps(h)            = baseDps × nível × 2^⌊nível/18⌋ × heroGearMult(h)
teamDps()             = Σ heroDps × (1+10%×Quartel) × (1+10%×Fúria) × (1+1%×conquistas) × buffMult('dps')
enemyMaxHp(onda)       = 15 × 1.45^(onda−1) × (9 se chefe)
enemyGold(onda)        = 4 × 1.42^(onda−1) × (14 se chefe) × (1+8%×Caçador) × (×3 se invasão)

roomCost(sala)         = baseCost × costMult^nível  (por recurso)
knowledgePerSec()      = 0.2×nível(Lab) × (1+15%×Biblioteca) × (1+10%×Sabedoria) × energyBoost()
energyBoost()          = 1 + 8%×nível(Gerador)

talentCost(t)          = ⌈baseCost × 1.9^nível_atual⌉

essenceGain()           = g = (ouro_ganho_na_run / 1e8)^0.45; se g > 100, g = √(100g); ⌊g⌋ × (1+5%×Transcendência),  0 se ouro < 1e8

guilda: estandarte = +10% + 4%×(nível−1);  renome p/ o próximo nível = ⌈25 × nível^1.7⌉

offline: gold/know/materiais = taxa_normal × segundos_offline(máx 12h) × 0.5 × (1+10%×Sonho Lucrativo)
```

## O jogo é 100% client-side — o que isso permite e o que impede

Esta é a decisão de arquitetura mais consequente do projeto, e é **deliberada**: sem servidor, o jogo
é um arquivo estático que roda em qualquer lugar, publica com um `git push`, funciona offline e não
custa nada pra manter. Em troca, abre mão de tudo que depende de confiar no cliente.

**O que é verdade hoje:** todo número do jogo mora no `localStorage` e é editável pelo console em
dois segundos. `S.gold = 1e30` funciona. Não há validação de integridade, nem assinatura de save, nem
relógio de autoridade — o próprio `computeOffline()` acredita no relógio do sistema operacional.
Nenhuma dessas coisas é um bug a corrigir: são o contrato de um jogo sem backend.

### A distinção que importa numa revisão de código

Confundir esses dois casos é o erro mais fácil de cometer aqui:

| | Exemplo | É bug? |
|---|---|---|
| **Exploit acidental** | comprar e vender no Mercado em loop inflava `earned` ~8× — dois botões da UI | **Sim, e grave.** O jogador topa nisso jogando, sem intenção de trapacear, e a economia quebra sozinha |
| **Trapaça deliberada** | abrir o console e escrever `S.essence = 1e9` | **Não.** É a natureza da plataforma; blindar exigiria servidor |

O primeiro caso é responsabilidade real do código e deve ter teste de regressão (ver a seção de
integridade de `earned` em `tests/formulas.test.js`). O segundo não vale uma linha de defesa: qualquer
esforço nele é contornável recarregando a página com o devtools aberto.

Corolário prático já aplicado: **regra de desbloqueio vive no motor, não na UI** (`reqPrestige` em
`buyGen`/`hireHero`, `worldTreeUnlocked()` em `canGrowWorldTree`). Isso não é anti-trapaça — é impedir
que a regra exista em um lugar só, onde some se alguém trocar a view.

### O que NÃO pode ser construído em cima disto

Sem servidor de autoridade, estes recursos são impossíveis de fazer com honestidade — não "difíceis",
impossíveis, porque todos dependem de acreditar num número que o jogador controla:

- **Leaderboard / ranking** — a primeira pessoa com o console aberto fica em primeiro lugar para sempre
- **PvP, torneios ou qualquer comparação entre jogadores**
- **Troca ou economia entre contas**
- **Qualquer venda cujo "o jogador possui isto" seja verificado no cliente** — uma lista de cosméticos
  comprados guardada no `localStorage` é uma lista de desejos, não um registro de compra. Cobrar exige
  webhook do provedor de pagamento e o direito de posse resolvido no servidor
- **Conquistas com peso social** ("só 0,1% conseguiu") — o número não significaria nada

Se algum desses virar meta, **a economia precisa ser reconstruída com o servidor como fonte da
verdade** — produção, compras e combate resolvidos lá, com o cliente virando só a tela. Isso é um
projeto à parte, não um refactor incremental do que existe, e vale planejar como tal em vez de tentar
"adicionar segurança" ao modelo atual.

O caminho intermediário barato, se a necessidade for só continuidade entre dispositivos: usar um
backend apenas como **sincronização de save** (guardar o blob, sem validá-lo). Resolve trocar de
aparelho sem prometer integridade que não existe — e sem sustentar nada da lista acima.

## Outras limitações / decisões deliberadas

- **Tick de produção é capado em 2s por chamada** (`Math.min(dt, 2)` em `main.js`) mesmo que a aba fique em segundo plano por mais tempo — o "resto" do tempo é coberto separadamente pelo cálculo de progresso offline no próximo carregamento, não pelo tick em si.
- **Ganho offline é capado em 12h** (`computeOffline`), então sumir por um mês rende o mesmo que sumir por meio dia. É intencional: mantém o retorno relevante sem transformar ausência em estratégia.
- **`enemyMaxHp` estoura o `double`** (vira `Infinity`) em algum ponto entre a onda 1200 e a 2000 — teto matemático inalcançável na prática (a onda 1000 já exige DPS na casa de 1e162), registrado só para não assustar quem topar com isso.
- **Sem migração de save entre dispositivos** além do export/import por código Base64.
