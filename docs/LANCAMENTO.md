# Plano de lançamento

Situação em 2026-12-26: versão 1.3.1, publicada no site.

**Resumo:** o jogo está completo e estável o bastante para um teste com gente de fora. Para um
lançamento de verdade faltam decisões (nome, onde publicar, licença) e uma rodada de testes com
jogadores. Nenhum sistema novo é necessário.

## 1. Bloqueia o lançamento

| # | O que falta | Por quê | Quem |
|---|---|---|---|
| 1 | Teste com 5 a 10 pessoas que nunca viram o jogo | O equilíbrio só foi medido com jogador automático (`tests/sim.html`). Ninguém de fora confirmou se o começo é claro ou onde cansa | Você convida; anotar onde cada um trava e quando para |
| 2 | Nome definitivo | "Project Infinity Idle" parece nome provisório e mistura inglês com um jogo em português | Você |
| 3 | Onde publicar | itch.io aceita o jogo como está. Steam pede cadastro, taxa e página de loja. Celular pede empacotar | Você |
| 4 | ~~Licença e direitos das artes~~ **Resolvido (2026-12-26):** as artes foram geradas com a IA da Canva (confirmado pelo autor). Pelo texto da Canva, imagens geradas por IA ficam fora do Acordo de Licença de Conteúdo e podem ser vendidas para qualquer uso legal, desde que sigam os Termos de Produtos de IA. Pendente: ler os Termos de Produtos de IA (https://www.canva.com/policies/ai-product-terms/) e confirmar que não proíbem jogo vendido; confirmar que os 11 ícones repetidos também são da Canva IA; o repositório segue sem `LICENSE` | Você |
| 5 | Ícone próprio no .exe | Usa o ícone padrão do Electron. A arte já existe em `img/app-512.png` | Técnico |

## 2. Importante, mas não bloqueia

- **Aviso do Windows:** o .exe não é assinado, então o SmartScreen avisa ao abrir. Certificado é pago.
- **Artes que ainda repetem outra:** broto, trevo, flor, chuva, tempestade, neve, urso polar, mochila,
  alerta, yin-yang, mapa. Usam a arte mais próxima. Os créditos do Canva voltam no dia 1º de cada mês
  no plano grátis (31/12 às 21h de Brasília), ou no dia da cobrança no plano pago.
- **Progresso só no aparelho:** limpar o navegador apaga tudo. Há exportação e lembrete quinzenal;
  salvar na nuvem exigiria servidor.
- **Inglês:** o público de idle games é grande fora do Brasil. Os textos estão espalhados no código,
  então traduzir é um projeto próprio.
- **Monetização:** `js/monetization.js` não está ligado e não deve ir para produção como está.

## 3. Está padronizado?

| Item | Situação |
|---|---|
| Código | Sim. Um arquivo por sistema em `data/`, `engine/` e `ui/` |
| Ícones | Sim. Folha única de 163 artes; nenhum emoji na tela |
| Letras | Sim. De 28 tamanhos para 13, com mínimo de 11px |
| Cantos | Sim. De 12 medidas para 6 |
| Custos nos botões | Sim. Todos saem de `UI.costHtml` com os ícones de `COST_ICONS` |
| Textos | Sim. Um vocabulário só, em português; números com vírgula |
| Cores | Em parte. As repetidas são variáveis de `css/base.css`; os tons de uso único seguem no lugar |
| Estilos no HTML | Sim. Só valores calculados (largura de barra, cor da raridade) |

## 4. Feito nesta versão

- Emojis trocados por artes pintadas.
- **Save protegido:** um save ilegível virava jogo novo, e o autosave gravava por cima. Agora o jogo
  volta para a última cópia boa e avisa.
- Salas já construídas dizem "Melhorar"; custos não quebram mais no meio.
- Seção "Sobre" em Ajustes: versão, autor, canal de problemas e privacidade.
- Descrição, imagem de compartilhamento, ícone e manifesto, para o link e a tela inicial do celular.

## 5. Conferido (1.3.1)

- `node tests/run.js`: 91/91. No navegador: 90/90 (um teste lê arquivos e só roda no Node).
- As 14 abas, o Códex, o calendário e o "bem-vindo de volta", em 1280x800, 390x844, 844x390, 768x1024
  e 360x640: sem termo técnico, número fora do padrão, texto cortado, imagem quebrada, botão pequeno ou
  rodapé escondido. Contraste mínimo de 3:1 nos textos (menos nos botões com fundo em degradê, que a
  medição automática não lê, e no "+" decorativo da Base).
- Ritmo no simulador: as 7 fases abrem na primeira hora. Os chefes das ondas 30 e 40 seguram o jogador
  de 10 a 18 minutos. O primeiro renascimento vem por volta de 1h; os seguintes, a cada 5 a 20 minutos
  até 2h45, e depois cada vez mais espaçados.
- Fontes: carregadas do próprio jogo, sem nenhum pedido à internet.

**Não conferido:** celular físico, Safari/iPhone, leitor de tela, e o .exe com esta versão.

## 6. Ordem sugerida

1. Chamar os testadores para a 1.3.1.
2. Corrigir o que travar mais de uma pessoa.
3. Fechar nome, licença e loja.
4. Ícone do .exe e página da loja.
5. Lançar.
