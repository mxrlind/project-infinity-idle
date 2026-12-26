# Plano de lançamento

Situação em 2026-12-26, versão 1.2.0, publicada no site.

**Resumo:** o jogo está completo e estável o bastante para um teste com gente de fora. Para um
lançamento de verdade faltam decisões (nome, onde publicar, licença) e uma rodada de testes com
jogadores. Nenhum sistema novo é necessário.

## 1. Bloqueia o lançamento

| # | O que falta | Por quê | Quem |
|---|---|---|---|
| 1 | Teste com 5 a 10 pessoas que nunca viram o jogo | O equilíbrio só foi medido com jogador automático (`tests/sim.html`). Ninguém de fora confirmou se o começo é claro ou onde cansa | Você convida; anotar onde cada um trava e quando para |
| 2 | Nome definitivo | "Project Infinity Idle" parece nome provisório e mistura inglês com um jogo em português | Você |
| 3 | Onde publicar | itch.io aceita o jogo como está. Steam pede cadastro, taxa e página de loja. Celular pede empacotar | Você |
| 4 | Licença e direitos das artes | O repositório é público e não tem `LICENSE`. Confirmar os termos de uso comercial das ferramentas que geraram as artes | Você decide; o arquivo é rápido |
| 5 | Ícone próprio no .exe | Usa o ícone padrão do Electron. A arte já existe em `img/app-512.png` | Técnico |

## 2. Importante, mas não bloqueia

- **Fontes no .exe:** vêm do Google Fonts; sem internet o jogo cai na fonte padrão. Guardar os
  arquivos em `css/` resolve.
- **Aviso do Windows:** o .exe não é assinado, então o SmartScreen avisa ao abrir. Certificado é pago.
- **Artes que ainda repetem outra:** broto, trevo, flor, chuva, tempestade, neve, urso polar, mochila,
  alerta, yin-yang, mapa. Usam a arte mais próxima. Gerar as próprias quando houver créditos.
- **Fim de jogo generoso:** a Essência soma +2% por ponto sem limite, e a Ascensão paga bem.
  Medir em `tests/sim.html` antes de mexer.
- **Textos do Prestígio:** usam termos técnicos ("expoente 0.45", "run").
- **Progresso só no aparelho:** limpar o navegador apaga tudo. O Exportar save cobre isso; um lembrete
  periódico ajudaria.
- **Peso dos inimigos:** `img/enemies/` soma 2,5 MB em PNG. Em WebP deve cair bastante.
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
| Cores | Em parte. A paleta está em `css/base.css`, mas há 61 cores escritas direto no CSS |
| Estilos soltos | Em parte. Há 21 `style="` nas telas |

## 4. Feito nesta versão

- Emojis trocados por artes pintadas.
- **Save protegido:** um save ilegível virava jogo novo, e o autosave gravava por cima. Agora o jogo
  volta para a última cópia boa e avisa.
- Salas já construídas dizem "Melhorar"; custos não quebram mais no meio.
- Seção "Sobre" em Ajustes: versão, autor, canal de problemas e privacidade.
- Descrição, imagem de compartilhamento, ícone e manifesto, para o link e a tela inicial do celular.

## 5. Conferido

`node tests/run.js`: 87/87. No navegador: 86/86 (um teste lê arquivos e só roda no Node). As 14 abas em
1280x800 e 390x844: sem emoji, sem erro de JavaScript, sem corte lateral. Códex, calendário,
"bem-vindo de volta" e a confirmação de reset: só no computador.

**Não conferido:** celular físico, Safari/iPhone, leitor de tela, e o .exe com esta versão.

## 6. Ordem sugerida

1. Chamar os testadores para a 1.2.0.
2. Corrigir o que travar mais de uma pessoa.
3. Fechar nome, licença e loja.
4. Ícone do .exe, fontes locais e página da loja.
5. Lançar.
