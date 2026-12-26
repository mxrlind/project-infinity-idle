# Project Infinity Idle - Prompts para substituir emojis por imagens (grades 3x3)

> **Histórico (2026-12-26):** a troca foi feita. O que vale hoje está em `docs/ARCHITECTURE.md`, "Ícones"; as artes que faltam, em `docs/LANCAMENTO.md`.

**189 icones de conteudo** organizados em **21 grades 3x3**. Cada bloco abaixo e um prompt pronto para colar no ChatGPT (gerador de imagem). Gere uma imagem por grade, depois recorte as 9 celulas.

> Glifos de interface (setas, X, check, menu, som, salvar/exportar) foram deixados de fora a pedido - devem continuar como fonte/CSS.

> ⚠️ **Nota:** as 21 grades abaixo (alvo `img/icons/...`) são um plano genérico antigo que **não está ligado ao jogo atual** — a arte em uso é por-entidade (`img/gens/`, `img/heroes/`, `img/rooms/`, `img/pets/`, `img/npcs/`, `img/materials/`, `img/enemies/`, `img/hero-icons/`). A seção **"⭐ FALTANTES"** logo abaixo é a que corresponde ao jogo de hoje e deve ser priorizada.

---

# ⭐ FALTANTES (arte por-entidade — bate com o jogo atual)

Estas são as únicas imagens que o código referencia e **ainda não existem**. Todas caem no emoji via `onerror` (não quebram), mas ganham arte de verdade quando os arquivos aparecerem. Verificado em 2026-07-19.

## A) Salas da Base faltantes (5) → `img/rooms/<id>.jpg`

Faltam **mercado, templo, torre, arena, castelo**. Devem casar com as 8 salas que já existem (`quartel`, `cofre`, `serraria`, `mina_r`, `gerador`, `lab`, `biblioteca`, `oficina`): **prédio isométrico em vista 3/4 (top-down)**, arte pintada semi-realista dark-fantasy, pedra/madeira detalhada, brilho quente de tocha/lanterna, alguns baús/moedas de ouro no piso, estandartes azuis quando couber, fundo obsidiana quase preto (#0b0a10), **mesma escala e iluminação** em todos. Imagem quadrada.

**Prompt (grade única — recorte 5 células):**

```
Crie UMA imagem quadrada com uma grade 3x2 (6 células iguais e bem separadas; use as 5 primeiras e deixe a última célula vazia/fundo liso). Cada célula mostra UM edifício de fantasia medieval em vista isométrica 3/4 top-down, todos na MESMA escala, MESMA iluminação e MESMO enquadramento, como peças de um mesmo conjunto de jogo idle. Estilo: arte pintada semi-realista dark-fantasy, pedra e madeira bem detalhadas, brilho quente de tocha/lanterna, alguns baús e moedas de ouro no piso da célula, estandartes azuis quando fizer sentido, luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8), brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nítidas e legíveis em tamanho pequeno. SEM texto, SEM letras, SEM números, SEM legendas, SEM marca d'água. Os 5 edifícios, da esquerda para a direita e de cima para baixo:
1. Mercado — barraca/loja medieval com toldos, tábuas de mercadorias, sacas e caixotes (comércio)
2. Templo — santuário de pedra com portal torii/colunas, braseiros acesos, ar sagrado e sereno
3. Torre Arcana — torre alta e esguia de mago, cristais flutuantes e runas violetas brilhando no topo
4. Arena — coliseu/anfiteatro de pedra em ruína nobre, arquibancadas curvas, portões de combate
5. Castelo — fortaleza grandiosa com torres, muralhas ameadas e estandartes reais (o edifício mais imponente do conjunto)
```

Recorte → `img/rooms/mercado.jpg`, `img/rooms/templo.jpg`, `img/rooms/torre.jpg`, `img/rooms/arena.jpg`, `img/rooms/castelo.jpg` (quadrados ~320px).

## B) Mascote Fênix (1) → `img/pets/fenix.jpg`

Deve casar com os pets existentes (`dragao`, `lobo`, `coruja`): **busto/cabeça da criatura em 3/4**, dramático, arte pintada semi-realista, **anel de aura radial violeta/roxa brilhando atrás**, luz de contorno ouro + brasa, fundo quase preto, moldura fina escura, quadrado.

**Prompt (imagem única):**

```
Crie UMA imagem quadrada: retrato dramático da cabeça/busto de uma FÊNIX (ave de fogo lendária) em vista 3/4, arte pintada semi-realista dark-fantasy de jogo idle. Plumagem em ouro incandescente e vermelho-brasa (#ff6b5e) com penas que parecem chamas vivas, olhar intenso. Atrás dela, um ANEL de aura radial violeta/roxo (#8f6fd8) brilhando, com fagulhas e brasas subindo. Luz de contorno dourada (#e8a33d / #ffd700), fundo obsidiana quase preto (#0b0a10), moldura fina escura na borda. Silhueta nítida e legível em tamanho pequeno. SEM texto, SEM letras, SEM números, SEM legendas, SEM marca d'água.
```

Recorte → `img/pets/fenix.jpg` (quadrado ~400px).

## C) Ícones de herói (9, OPCIONAL) → `img/hero-icons/<id>.jpg`

`hero-icons` são **sobreposições opcionais** que só substituem o emoji do herói quando o arquivo existe — hoje só a Thora tem (`hero-icons/thora.jpg` = machado). Estilo: **arma/símbolo do herói centralizado num tablete de pedra rachada**, com **círculo de runas arcanas violeta brilhando atrás**, rachaduras de energia ouro + brasa, luz de contorno, moldura de pedra esculpida na borda, quadrado. Cada arma segue o emoji do herói.

**Prompt (grade 3x3 — recorte 9 células):**

```
Crie UMA imagem quadrada com uma grade 3x3 (9 células iguais e bem separadas, cada objeto centralizado, todos do mesmo tamanho). Cada célula mostra UM objeto/arma icônico apoiado sobre um tablete de PEDRA rachada escura, com um CÍRCULO de runas arcanas violeta (#8f6fd8) brilhando atrás, rachaduras de energia em ouro (#e8a33d / #ffd700) e vermelho-brasa (#ff6b5e), luz de contorno, e uma moldura de pedra esculpida na borda da célula. Estilo pintado semi-realista dark-fantasy de jogo idle, fundo obsidiana quase preto (#0b0a10). Silhuetas nítidas e legíveis em tamanho pequeno. SEM texto, SEM letras, SEM números, SEM legendas, SEM marca d'água. Os 9 objetos, da esquerda para a direita e de cima para baixo:
1. um escudo de paladino robusto (Bran, tanque)
2. um arco de caça élfico com uma flecha (Lyra, arqueira)
3. uma esfera/orbe de cristal mágico (Magnus, mago)
4. uma adaga curva de assassino (Vex, assassino)
5. um clarão de luz sagrada / estrela cintilante (Seraphine, suporte sagrado)
6. uma caveira arcana (Nyx, necromante)
7. um totem/monólito de pedra rúnica (Io, guardião)
8. um raio/relâmpago cristalizado (Kael, duelista veloz)
9. uma pomba branca estilizada com ramo (Orin, suporte)
```

Recorte → `img/hero-icons/bran.jpg`, `lyra.jpg`, `magnus.jpg`, `vex.jpg`, `sera.jpg`, `nyx.jpg`, `io.jpg`, `kael.jpg`, `orin.jpg` (quadrados ~400px). **Observação:** o arquivo da Seraphine é `sera.jpg` (não `seraphine.jpg`).

---

## Grade 01 - Moedas & Riqueza

| # | icone | representa |
|---|-------|------------|
| 1 | 🪙 | moeda de ouro |
| 2 | 💰 | saco de moedas de ouro |
| 3 | 💵 | maço de cédulas |
| 4 | 💱 | câmbio / troca de moedas |
| 5 | 💎 | gema/diamante lapidado |
| 6 | 💠 | losango de diamante brilhante |
| 7 | 💍 | anel com gema |
| 8 | 🏆 | troféu/taça |
| 9 | 🤑 | rosto com cifrões nos olhos |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. moeda de ouro
2. saco de moedas de ouro
3. maço de cédulas
4. câmbio / troca de moedas
5. gema/diamante lapidado
6. losango de diamante brilhante
7. anel com gema
8. troféu/taça
9. rosto com cifrões nos olhos
```

Sugestao de recorte -> `img/icons/grade01_1.png` ... `grade01_9.png`

---

## Grade 02 - Recursos Brutos

| # | icone | representa |
|---|-------|------------|
| 1 | 🪵 | tora de madeira |
| 2 | 🪨 | pedra/rocha |
| 3 | ⛏ | picareta |
| 4 | ⛓ | correntes pesadas |
| 5 | 🩸 | gota de sangue |
| 6 | 🍖 | carne no osso |
| 7 | 🌾 | feixe de trigo |
| 8 | 🥚 | ovo |
| 9 | 🏺 | ânfora/vaso de argila |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. tora de madeira
2. pedra/rocha
3. picareta
4. correntes pesadas
5. gota de sangue
6. carne no osso
7. feixe de trigo
8. ovo
9. ânfora/vaso de argila
```

Sugestao de recorte -> `img/icons/grade02_1.png` ... `grade02_9.png`

---

## Grade 03 - Ferramentas & Forja

| # | icone | representa |
|---|-------|------------|
| 1 | 🔨 | martelo |
| 2 | 🪓 | machado |
| 3 | 🔧 | chave de boca |
| 4 | 🛠 | martelo e chave cruzados |
| 5 | ⚒ | martelo e picareta cruzados |
| 6 | ⚙ | engrenagem |
| 7 | 🔌 | tomada elétrica |
| 8 | 🧱 | tijolo/parede de tijolos |
| 9 | 🏗 | guindaste de construção |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. martelo
2. machado
3. chave de boca
4. martelo e chave cruzados
5. martelo e picareta cruzados
6. engrenagem
7. tomada elétrica
8. tijolo/parede de tijolos
9. guindaste de construção
```

Sugestao de recorte -> `img/icons/grade03_1.png` ... `grade03_9.png`

---

## Grade 04 - Armas & Combate

| # | icone | representa |
|---|-------|------------|
| 1 | ⚔ | espadas cruzadas |
| 2 | 🗡 | adaga |
| 3 | 🏹 | arco e flecha |
| 4 | 🛡 | escudo |
| 5 | 🥊 | luva de boxe |
| 6 | 🧤 | par de luvas |
| 7 | ✊ | punho cerrado |
| 8 | 🧨 | banca de dinamite/rojão |
| 9 | 🎯 | alvo de dardos |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. espadas cruzadas
2. adaga
3. arco e flecha
4. escudo
5. luva de boxe
6. par de luvas
7. punho cerrado
8. banca de dinamite/rojão
9. alvo de dardos
```

Sugestao de recorte -> `img/icons/grade04_1.png` ... `grade04_9.png`

---

## Grade 05 - Morte & Sombrio

| # | icone | representa |
|---|-------|------------|
| 1 | 💀 | caveira |
| 2 | ☠ | caveira com ossos cruzados |
| 3 | ⚰ | caixão |
| 4 | 👻 | fantasma |
| 5 | 👹 | máscara de ogro/oni |
| 6 | 🗿 | cabeça de pedra moai |
| 7 | 🕳 | buraco escuro |
| 8 | 🕸 | teia de aranha |
| 9 | 🕯 | vela acesa |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. caveira
2. caveira com ossos cruzados
3. caixão
4. fantasma
5. máscara de ogro/oni
6. cabeça de pedra moai
7. buraco escuro
8. teia de aranha
9. vela acesa
```

Sugestao de recorte -> `img/icons/grade05_1.png` ... `grade05_9.png`

---

## Grade 06 - Feras & Criaturas

| # | icone | representa |
|---|-------|------------|
| 1 | 🐉 | dragão |
| 2 | 🐺 | lobo |
| 3 | 🐙 | polvo |
| 4 | 🦈 | tubarão |
| 5 | 🦉 | coruja |
| 6 | 🦋 | borboleta |
| 7 | 🐪 | camelo |
| 8 | 🐕 | cão |
| 9 | 🐎 | cavalo |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. dragão
2. lobo
3. polvo
4. tubarão
5. coruja
6. borboleta
7. camelo
8. cão
9. cavalo
```

Sugestao de recorte -> `img/icons/grade06_1.png` ... `grade06_9.png`

---

## Grade 07 - Personagens

| # | icone | representa |
|---|-------|------------|
| 1 | 🧙 | mago/feiticeiro |
| 2 | 🧝 | elfo |
| 3 | 👷 | trabalhador de obra |
| 4 | 💂 | guarda real |
| 5 | 🧑 | retrato de pessoa |
| 6 | 🚶 | figura caminhando |
| 7 | 🧘 | figura meditando |
| 8 | 🤖 | rosto de robô |
| 9 | 🐾 | pegadas de pata |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. mago/feiticeiro
2. elfo
3. trabalhador de obra
4. guarda real
5. retrato de pessoa
6. figura caminhando
7. figura meditando
8. rosto de robô
9. pegadas de pata
```

Sugestao de recorte -> `img/icons/grade07_1.png` ... `grade07_9.png`

---

## Grade 08 - Rostos & Gestos

| # | icone | representa |
|---|-------|------------|
| 1 | 😴 | rosto dormindo |
| 2 | 😤 | rosto bufando vapor |
| 3 | 🤯 | cabeça explodindo |
| 4 | 🧐 | rosto com monóculo |
| 5 | 🥶 | rosto congelando de frio |
| 6 | 🙏 | mãos em prece |
| 7 | 🤝 | aperto de mãos |
| 8 | 👆 | dedo apontando para cima |
| 9 | 🖐 | mão aberta (cinco dedos) |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. rosto dormindo
2. rosto bufando vapor
3. cabeça explodindo
4. rosto com monóculo
5. rosto congelando de frio
6. mãos em prece
7. aperto de mãos
8. dedo apontando para cima
9. mão aberta (cinco dedos)
```

Sugestao de recorte -> `img/icons/grade08_1.png` ... `grade08_9.png`

---

## Grade 09 - Vestuario & Adornos

| # | icone | representa |
|---|-------|------------|
| 1 | 👑 | coroa |
| 2 | 🎩 | cartola |
| 3 | 🎓 | capelo de formatura |
| 4 | 👢 | bota feminina |
| 5 | 🥾 | bota de trilha |
| 6 | 🎒 | mochila |
| 7 | 🎽 | camisa/faixa de corredor |
| 8 | 📿 | colar de contas/rosário |
| 9 | 💼 | maleta/pasta executiva |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. coroa
2. cartola
3. capelo de formatura
4. bota feminina
5. bota de trilha
6. mochila
7. camisa/faixa de corredor
8. colar de contas/rosário
9. maleta/pasta executiva
```

Sugestao de recorte -> `img/icons/grade09_1.png` ... `grade09_9.png`

---

## Grade 10 - Magia Arcana

| # | icone | representa |
|---|-------|------------|
| 1 | 🔮 | bola de cristal |
| 2 | 🪄 | varinha mágica |
| 3 | ✨ | explosão de brilhos/faíscas |
| 4 | 💫 | estrela cadente girando (tontura) |
| 5 | 🌀 | espiral/ciclone |
| 6 | ⚡ | raio |
| 7 | 🔥 | chama/fogo |
| 8 | 💨 | rajada de vento |
| 9 | 🌠 | estrela cadente |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. bola de cristal
2. varinha mágica
3. explosão de brilhos/faíscas
4. estrela cadente girando (tontura)
5. espiral/ciclone
6. raio
7. chama/fogo
8. rajada de vento
9. estrela cadente
```

Sugestao de recorte -> `img/icons/grade10_1.png` ... `grade10_9.png`

---

## Grade 11 - Amuletos & Simbolos Misticos

| # | icone | representa |
|---|-------|------------|
| 1 | 🧿 | amuleto olho-grego (nazar) |
| 2 | 🪬 | amuleto hamsá (mão) |
| 3 | 🔱 | emblema de tridente |
| 4 | ☯ | yin-yang |
| 5 | ☸ | roda do dharma |
| 6 | ♾ | símbolo do infinito |
| 7 | ♂ | símbolo de Marte/masculino |
| 8 | ⚓ | âncora |
| 9 | 🏵 | roseta/insígnia |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. amuleto olho-grego (nazar)
2. amuleto hamsá (mão)
3. emblema de tridente
4. yin-yang
5. roda do dharma
6. símbolo do infinito
7. símbolo de Marte/masculino
8. âncora
9. roseta/insígnia
```

Sugestao de recorte -> `img/icons/grade11_1.png` ... `grade11_9.png`

---

## Grade 12 - Alquimia & Ciencia

| # | icone | representa |
|---|-------|------------|
| 1 | 🧪 | tubo de ensaio |
| 2 | ⚗ | alambique/destilador |
| 3 | 🧬 | hélice de DNA |
| 4 | 🔬 | microscópio |
| 5 | 🔭 | telescópio |
| 6 | 🧠 | cérebro |
| 7 | 💡 | lâmpada/ideia |
| 8 | ♻ | setas de reciclagem |
| 9 | ☕ | xícara de café |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. tubo de ensaio
2. alambique/destilador
3. hélice de DNA
4. microscópio
5. telescópio
6. cérebro
7. lâmpada/ideia
8. setas de reciclagem
9. xícara de café
```

Sugestao de recorte -> `img/icons/grade12_1.png` ... `grade12_9.png`

---

## Grade 13 - Livros & Conhecimento

| # | icone | representa |
|---|-------|------------|
| 1 | 📖 | livro aberto |
| 2 | 📘 | livro/tomo (capa colorida) |
| 3 | 📕 | livro vermelho |
| 4 | 📚 | pilha de livros |
| 5 | 📜 | pergaminho |
| 6 | 📔 | caderno decorado |
| 7 | 📋 | prancheta |
| 8 | 💌 | carta de amor/envelope selado |
| 9 | 📐 | esquadro/régua triangular |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. livro aberto
2. livro/tomo (capa colorida)
3. livro vermelho
4. pilha de livros
5. pergaminho
6. caderno decorado
7. prancheta
8. carta de amor/envelope selado
9. esquadro/régua triangular
```

Sugestao de recorte -> `img/icons/grade13_1.png` ... `grade13_9.png`

---

## Grade 14 - Escrita & Dados

| # | icone | representa |
|---|-------|------------|
| 1 | 🔤 | letras do alfabeto (ABC) |
| 2 | 🔢 | algarismos (1234) |
| 3 | 📊 | gráfico de barras |
| 4 | 📈 | gráfico de linha ascendente |
| 5 | 🗺 | mapa-múndi |
| 6 | 🗓 | calendário de parede |
| 7 | 📦 | caixa de papelão |
| 8 | 🖱 | mouse de computador |
| 9 | 💯 | símbolo cem pontos (100) |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. letras do alfabeto (ABC)
2. algarismos (1234)
3. gráfico de barras
4. gráfico de linha ascendente
5. mapa-múndi
6. calendário de parede
7. caixa de papelão
8. mouse de computador
9. símbolo cem pontos (100)
```

Sugestao de recorte -> `img/icons/grade14_1.png` ... `grade14_9.png`

---

## Grade 15 - Construcoes

| # | icone | representa |
|---|-------|------------|
| 1 | 🏠 | casa |
| 2 | 🏘 | conjunto de casas |
| 3 | 🏰 | castelo europeu |
| 4 | 🏯 | castelo japonês |
| 5 | 🏭 | fábrica |
| 6 | 🏦 | prédio de banco |
| 7 | 🏪 | loja/mercearia |
| 8 | 🏛 | prédio clássico com colunas |
| 9 | 🗼 | torre alta |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. casa
2. conjunto de casas
3. castelo europeu
4. castelo japonês
5. fábrica
6. prédio de banco
7. loja/mercearia
8. prédio clássico com colunas
9. torre alta
```

Sugestao de recorte -> `img/icons/grade15_1.png` ... `grade15_9.png`

---

## Grade 16 - Locais & Marcos

| # | icone | representa |
|---|-------|------------|
| 1 | ⛩ | portal torii de santuário |
| 2 | 🏟 | estádio/arena |
| 3 | 🎪 | tenda de circo |
| 4 | 🏕 | barraca de acampamento |
| 5 | 🏙 | silhueta de cidade |
| 6 | 🏞 | paisagem de parque natural |
| 7 | ⛰ | montanha |
| 8 | 🌋 | vulcão |
| 9 | 🌍 | globo terrestre |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. portal torii de santuário
2. estádio/arena
3. tenda de circo
4. barraca de acampamento
5. silhueta de cidade
6. paisagem de parque natural
7. montanha
8. vulcão
9. globo terrestre
```

Sugestao de recorte -> `img/icons/grade16_1.png` ... `grade16_9.png`

---

## Grade 17 - Cosmos & Luas

| # | icone | representa |
|---|-------|------------|
| 1 | 🌑 | lua nova (orbe escuro) |
| 2 | 🌕 | lua cheia |
| 3 | 🌖 | lua minguante gibosa |
| 4 | 🌙 | lua crescente |
| 5 | 🌌 | galáxia/via láctea |
| 6 | ☄ | cometa |
| 7 | ⭐ | estrela |
| 8 | 🌟 | estrela reluzente |
| 9 | ☀ | sol radiante |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. lua nova (orbe escuro)
2. lua cheia
3. lua minguante gibosa
4. lua crescente
5. galáxia/via láctea
6. cometa
7. estrela
8. estrela reluzente
9. sol radiante
```

Sugestao de recorte -> `img/icons/grade17_1.png` ... `grade17_9.png`

---

## Grade 18 - Clima & Natureza

| # | icone | representa |
|---|-------|------------|
| 1 | 🌅 | nascer do sol sobre o mar |
| 2 | 🌸 | flor de cerejeira |
| 3 | 🍂 | folhas caídas |
| 4 | 🍀 | trevo de quatro folhas |
| 5 | ❄ | floco de neve |
| 6 | 🌧 | nuvem com chuva |
| 7 | ⛈ | nuvem de tempestade com raio |
| 8 | 🌨 | nuvem com neve |
| 9 | 🪺 | ninho com ovos |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. nascer do sol sobre o mar
2. flor de cerejeira
3. folhas caídas
4. trevo de quatro folhas
5. floco de neve
6. nuvem com chuva
7. nuvem de tempestade com raio
8. nuvem com neve
9. ninho com ovos
```

Sugestao de recorte -> `img/icons/grade18_1.png` ... `grade18_9.png`

---

## Grade 19 - Tempo & Ciclos

| # | icone | representa |
|---|-------|------------|
| 1 | ⏳ | ampulheta com areia caindo |
| 2 | ⌛ | ampulheta finalizada |
| 3 | ⏱ | cronômetro |
| 4 | ⏰ | despertador |
| 5 | 🕰 | relógio de mesa antigo |
| 6 | 💤 | zzz de sono |
| 7 | 🔄 | setas de recarregar/ciclo |
| 8 | 🚩 | bandeira triangular |
| 9 | 🏴 | bandeira preta |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. ampulheta com areia caindo
2. ampulheta finalizada
3. cronômetro
4. despertador
5. relógio de mesa antigo
6. zzz de sono
7. setas de recarregar/ciclo
8. bandeira triangular
9. bandeira preta
```

Sugestao de recorte -> `img/icons/grade19_1.png` ... `grade19_9.png`

---

## Grade 20 - Lazer, Musica & Arte

| # | icone | representa |
|---|-------|------------|
| 1 | 🎲 | dado |
| 2 | 🎰 | caça-níquel |
| 3 | 🎨 | paleta de pintor |
| 4 | 🎵 | nota musical |
| 5 | 🎼 | partitura musical |
| 6 | 🍥 | bolinho de peixe (naruto) |
| 7 | 🛋 | sofá |
| 8 | 🪑 | cadeira |
| 9 | 🕊 | pomba com ramo de oliveira |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. dado
2. caça-níquel
3. paleta de pintor
4. nota musical
5. partitura musical
6. bolinho de peixe (naruto)
7. sofá
8. cadeira
9. pomba com ramo de oliveira
```

Sugestao de recorte -> `img/icons/grade20_1.png` ... `grade20_9.png`

---

## Grade 21 - Emblemas & Status

| # | icone | representa |
|---|-------|------------|
| 1 | ⚖ | balança da justiça |
| 2 | 💞 | corações girando |
| 3 | 🏅 | medalha esportiva |
| 4 | ⚠ | triângulo de alerta |
| 5 | 🔐 | cadeado com chave |
| 6 | 🛃 | selo de alfândega/controle |
| 7 | 🎖 | medalha militar |
| 8 | 🔓 | cadeado aberto |
| 9 | 💛 | coração amarelo |

**Prompt:**

```
Crie UMA imagem quadrada contendo uma grade 3x3 com 9 icones de jogo de fantasia (9 celulas iguais e bem separadas, cada icone centralizado na sua celula, todos do mesmo tamanho). Estilo 'grimorio de obsidiana' de RPG dark-fantasy medieval, combinando com um jogo idle: arte pintada semi-realista, com brilho interno suave e luz de contorno (rim light). Paleta: ouro envelhecido (#e8a33d / #ffd700) e violeta arcano (#8f6fd8) como cores principais, com brilhos vermelho-brasa (#ff6b5e), sobre fundo obsidiana quase preto (#0b0a10). Silhuetas nitidas e legiveis mesmo em tamanho pequeno, textura de grao sutil, acabamento ornamentado porem limpo. SEM texto, SEM letras, SEM numeros, SEM legendas, SEM marca d'agua, SEM moldura decorativa alem da propria grade. Os 9 icones, da esquerda para a direita e de cima para baixo:
1. balança da justiça
2. corações girando
3. medalha esportiva
4. triângulo de alerta
5. cadeado com chave
6. selo de alfândega/controle
7. medalha militar
8. cadeado aberto
9. coração amarelo
```

Sugestao de recorte -> `img/icons/grade21_1.png` ... `grade21_9.png`

---
