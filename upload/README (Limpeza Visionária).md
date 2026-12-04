# Limpeza Visionária — Curso Prático (App Web, versão por tópicos)

Aplicativo de estudo 100% offline (HTML + CSS + JavaScript puro, sem frameworks e sem
dependências externas) baseado no livro didático **Limpeza Visionária v1.0** e na identidade
visual **ALIADA** (diretrizes Violeta & Âmbar, cores sólidas, modo claro e modo escuro).

**Conteúdo: 7 módulos · 37 tópicos · 37 quizzes · 218 flashcards · 37 simulações de cenário.**

O app roda de duas formas — a entrega é a mesma aplicação e o conteúdo vem sempre do
**pacote protegido** (Fase 1 do plano de proteção — nada de JSON cru):

| Modo | Como abrir | De onde vêm os dados |
| --- | --- | --- |
| **Duplo clique** (offline total) | Abrir `index.html` no navegador (`file://`) | Pacote codificado `js/conteudo.js` (`window.LV_DADOS`, decodificado em memória) |
| **Servidor local** | `bun servidor.js` → `http://localhost:3000` | O mesmo pacote `js/conteudo.js`, servido por HTTP |

Se o pacote `js/conteudo.js` estiver ausente ou danificado em qualquer modo, o app mostra uma
tela de erro amigável com botão "Tentar novamente". Os JSONs de `modulos/` são a **fonte de
edição** — nunca são servidos por HTTP nem embutidos em texto plano (Apêndice A, itens A1 e A2
do plano de proteção).

---

## 1. Como executar

```bash
# Servidor local (recomendado) — requer Bun (testado com Bun 1.3.14)
bun servidor.js            # ou: npm start  (ou npm run dev)
# → http://localhost:3000
```

- Porta configurável pela variável de ambiente `PORT_SERVIDOR` (padrão `3000`).
- **Se o servidor não estiver no ar** (o ambiente pode reciclar processos entre
  sessões/comandos — sintoma: a aplicação "não carrega" em `localhost:3000`):
  ```bash
  bash scripts/subir_servidor.sh   # sobe o servidor e espera responder
  ```
  Rode-o antes de qualquer operação que precise do app via HTTP; ele não faz nada se
  o servidor já estiver respondendo.
- **Watchdog opcional** (re-sobe o servidor sozinho enquanto ele rodar, útil em sessões
  longas): `bash scripts/manter_no_ar.sh` — escreve log em `dev.log`.
- **Duplo clique**: abrir `index.html` direto no navegador funciona sem servidor e sem internet.
  **Este é o modo mais resiliente para o usuário final** — não depende de nenhum processo.

## 2. Arquitetura e integração backend ↔ frontend

O backend é um **servidor estático mínimo** (`servidor.js`, ~150 linhas, sem framework HTTP):
só entrega os arquivos do pacote público, sem transformação e sem estado. Toda a lógica do app
é client-side (`js/app.min.js`, bundle minificado gerado de `js/app.js`).

```
navegador (js/app.min.js — bundle minificado)
   │  GET /                          → index.html (favicon + Open Graph + robots noindex)
   │  GET /css/estilos.css           → design system ALIADA (@font-face locais, tokens)
   │  GET /fontes/*.woff2            → Montserrat e Open Sans embutidas (fiel offline)
   │  GET /js/conteudo.js            → pacote de conteúdo codificado (XOR + Base64 em 4 segmentos)
   │  GET /js/app.min.js             → aplicação minificada (SPA, roteamento por hash com aba)
   ▼
servidor.js (Bun, porta 3000)  →  pacote público, no-store; JSONs de edição, obra-fonte e
                                  código-fonte legível → 404 neutro (Fase 1 do plano de proteção)
```

**Único ponto de dados:** `window.LV_DADOS`, decodificado em memória pelo pacote
`js/conteudo.js` (gerado por `scripts/construir_pacote.js` a partir dos JSONs de edição).
Não há APIs dinâmicas, banco de dados nem POST/PUT — o servidor é somente leitura.

### Regras de segurança/robustez do servidor (revisão 2026-11 + Fase 1 da proteção, 2026-12)

| Situação | Resposta |
| --- | --- |
| Método diferente de GET/HEAD (POST, PUT, DELETE, OPTIONS…) | `405` + header `Allow: GET, HEAD` |
| URL mal-formada (ex.: `/%ZZ`, `%` solto) | `400` limpo (antes da revisão: erro 500 que **expunha código-fonte** via overlay de desenvolvimento do Bun) |
| Erro interno inesperado | `500` enxuto, sem stack trace (handler `error` do `Bun.serve`) |
| Path traversal (`..`, `%2e%2e`, `//etc/passwd`) | `403` |
| Dotfiles/diretórios ocultos (`.env`, `.git/config`, `.hidden`) em qualquer nível | `403` |
| Pastas de ferramentas/trabalho (`scripts/`, `tool-results/`, `download/`, `upload/`, `node_modules/`, `dev.log`) e material-fonte (`docs/`) | `404` — não fazem parte do pacote público |
| **Fase 1** — JSONs de edição (`/modulos/*`) | `404` neutro — a fonte de edição não é publicada |
| **Fase 1** — código-fonte legível (`/js/app.js`, `/js/dados.js`) e documentação (`README.md`, `package.json`) | `404` neutro — só `js/conteudo.js` (codificado) e `js/app.min.js` (minificado) circulam |
| Qualquer arquivo servido | `Cache-Control: no-store` + `X-Content-Type-Options: nosniff` + `X-Frame-Options: DENY` + `Referrer-Policy` + `X-Robots-Tag: noindex, nofollow` + MIME correto (incl. UTF-8 em texto) |

## 3. Resultado da revisão completa e teste de estresse (2026-11)

Bateria executada com `bun scripts/teste_integracao.js` e `bun scripts/teste_estresse.js`
(local, Bun 1.3.14). Ambos saem com código 0 quando tudo passa.

**Integração (antes e depois da correção): ✅ 100%**

- Carregamento igual ao do app (`Promise.all` dos 7 JSONs): **6–7 ms** total, parse OK.
- Contrato de dados validado campo a campo: 37 tópicos, 37 quizzes (alternativa correta
  sempre dentro das letras, justificativa presente), 218 flashcards (frente+verso),
  37 simulações (avaliações restritas a `ideal | atencao | errada`).
- Cabeçalhos corretos (MIME + `no-store`) nos 5 recursos que o app consome.
- **Drift check**: `js/dados.js` é idêntico aos JSONs — a cópia embutida está sincronizada.

**Estresse (após as correções de robustez): ✅ estável, zero 5xx, zero falhas de rede**

| Fase | Carga | Resultado |
| --- | --- | --- |
| Burst misto (uso real ponderado) | 3.000 req, concorrência 200 | **5.112 req/s** · p50 = 7 ms · p95 = 214 ms · max = 443 ms · 200 em 100% |
| Sustentado | 12 s contínuos, concorrência 100 | **158.976 req · 13.148 req/s** · p95 = 29 ms · zero erros |
| Arquivo grande (livro, 212 KB) | 300 req, concorrência 100 | 1.116 req/s (~236 MB/s) · zero falhas |
| Flood mal-formado (16 variedades de URL quebrada/travessia) | 600 req | 400/404/403 rápidos (p95 = 3 ms) · **zero 5xx** (antes: 35× erro 500 com vazamento de código) |
| Saúde pós-estresse | GET / | `200` · RSS do processo 41 → 70 MB (estabilizado, sem sinal de vazamento) |

**Correções aplicadas na revisão de 2026-11** (`servidor.js`): 400 para URL mal-formada (eliminado o
vazamento de stack trace/código-fonte do overlay dev do Bun), handler global de erro 500
enxuto, bloqueio HTTP das pastas de ferramentas (`404`), restrição a GET/HEAD (`405` nos
demais métodos) e header `nosniff`. O app continua servindo exatamente os mesmos arquivos.

**Ciclo de 2026-12**: a suíte foi reexecutada e estendida após o ciclo de melhorias de UX —
integração com 396 verificações (contrato + recursos novos + superfície fechada da Fase 1),
estresse estável (zero 5xx) e três scripts E2E no Chromium real: `teste_e2e_melhorias.js`
(46 verificações das melhorias), `teste_e2e_ajustes.js` (35 verificações dos ajustes rápidos,
na seção 9, incl. o modo duplo clique com fontes offline) e `teste_e2e_protecao.js`
(27 verificações da Fase 1 da proteção). Resultado: 100% verde, zero erros JS.

**Ciclo de 2026-12 · Fase 1 da proteção de conteúdo** (`download/Plano_de_Protecao_de_Conteudo_Limpeza_Visionaria.pdf`):
JSON cru, obra-fonte e código-fonte legível saíram do ar; o conteúdo circula apenas no pacote
codificado e o app só carrega do bundle minificado. Detalhes na seção 10.

## 4. Estrutura do projeto — arquivo por arquivo

```
/home/z/my-project/
├── index.html                  # app (SPA, roteamento por hash com aba; favicon + OG + tema)
├── favicon.svg                 # ícone da aba (gota da marca, violeta + âmbar)
├── favicon-32.png              # fallback PNG 32 px
├── apple-touch-icon.png        # ícone 180 px (tela de início / favoritos iOS)
├── og-imagem.png               # imagem de pré-visualização Open Graph (1200×630)
├── css/
│   └── estilos.css             # design system ALIADA (@font-face locais, tokens,
│                              #   claro/escuro, tipografia em rem, componentes)
├── fontes/
│   ├── montserrat-var.woff2    # Montserrat variável (100–900) — títulos
│   ├── open-sans-var.woff2     # Open Sans variável (300–800) — corpo
│   └── open-sans-400-italic.woff2 # itálico das citações
├── js/
│   ├── app.js                  # FONTE da lógica (navegação, telas, flashcards 3D, quiz,
│   │                           #   simulador, narração (TTS), tema, busca, backup, foco) —
│   │                           #   não é servida por HTTP (Fase 1); editável pelo time
│   ├── app.min.js              # bundle minificado servido (GERADO pelo build — não editar)
│   └── conteudo.js             # pacote de conteúdo codificado (GERADO pelo build — não editar)
├── modulos/
│   ├── modulo1.json            # M1 — Mentalidade e Fundamentos (3 tópicos) ─ fonte de edição,
│   ├── modulo2.json            # M2 — O Arsenal da Limpeza (4 tópicos) │ nunca servida por
│   ├── modulo3.json            # M3 — Química Aplicada (3 tópicos) │ HTTP; alimenta o build
│   ├── modulo4.json            # M4 — Metodologia e Execução (7 tópicos)
│   ├── modulo5.json            # M5 — Especializações por Ambiente (5 tópicos)
│   ├── modulo6.json            # M6 — Avaliação, Tempo e Segurança (7 tópicos)
│   └── modulo7.json            # M7 — Business (8 tópicos)
├── docs/                       # material-fonte (ver seção 5)
├── servidor.js                 # servidor estático Bun (porta 3000)
├── package.json                # nome do projeto + scripts npm start/dev
├── README.md                   # este arquivo
├── dev.log                     # log de execução do servidor/watchdog
├── scripts/                    # ferramentas de verificação (ver seção 5)
├── tool-results/               # cache de leitura de ferramentas de agente
├── download/                   # capturas de tela + especificação UI/UX (DOCX/PDF)
└── upload/                     # zip original entregue (backup da origem)
```

## 5. O que NÃO pode ser apagado × o que PODE ser apagado

### 🔴 Essenciais — a aplicação para de funcionar se algum for apagado

| Arquivo/pasta | Por quê |
| --- | --- |
| `index.html` | O app em si (esqueleto da página, favicon, Open Graph, tema/tamanho antecipados) |
| `css/estilos.css` | Todo o visual (tokens ALIADA, @font-face locais, claro/escuro, responsividade) |
| `js/app.js` | Toda a lógica (navegação, telas, progresso, TTS, busca, backup) |
| `fontes/montserrat-var.woff2`, `fontes/open-sans-var.woff2`, `fontes/open-sans-400-italic.woff2` | Tipografia da marca — sem elas o texto cai no fallback de sistema no modo offline |
| `favicon.svg` / `favicon-32.png` / `apple-touch-icon.png` / `og-imagem.png` | Identidade na aba do navegador e em compartilhamentos |
| `js/conteudo.js` | Pacote de conteúdo codificado — única fonte de dados do app (HTTP e `file://`). **Gerado pelo build; não editar à mão** |
| `js/app.min.js` | Bundle minificado — o app não carrega sem ele. **Gerado pelo build; não editar à mão** |
| `servidor.js` | Necessário para rodar via HTTP (`npm start`) |
| `package.json` | Define os scripts `npm start` / `npm run build` / `npm run dev` |

*Observações: `modulos/modulo1..7.json` é a fonte de edição do conteúdo — o app roda sem ela,
mas **não distribua a pasta** (não é servida por HTTP e não deve ir para o pacote público).
`js/app.js` é a fonte editável da lógica — também não é servida; toda mudança exige rodar o
build para regenerar `js/app.min.js`/`js/conteudo.js` (seção 7).*

### 🟡 Recomendado manter — não usado em runtime, mas é material de referência

| Arquivo/pasta | Função |
| --- | --- |
| `docs/Limpeza_Visionaria_Curso_Pratico_Livro_Didatico_v1.0_AppWeb.txt` | Livro didático — fonte de todo o conteúdo dos JSONs (212 KB) |
| `docs/ALIADA — ZELO (Diretrizes de Marca, Cores e Estilo v1.0).txt` | Diretrizes de marca — fonte dos tokens de cor/tipografia do CSS |
| `docs/ALIADA — ZELO (Prompts Como criar curso interativo - Gemini NotebookLM).txt` | Prompts usados na origem do projeto |
| `README.md` | Esta documentação |

Apagar `docs/` **não quebra o app**, mas elimina a referência para futuras revisões de
conteúdo — por isso está na lista "manter".

### 🟢 Pode apagar sem prejuízo — artefatos de agentes/ferramentas de verificação

Nada da aplicação depende destes itens (inclusive estão bloqueados no servidor HTTP):

| Item | O que é | Quando apagar |
| --- | --- | --- |
| `scripts/*.py`, `scripts/auditoria_contraste.js`, `scripts/verificar_*.js`, `scripts/parse_runtime.py` | Auditorias pontuais de contraste/layout/acordeão/toast feitas durante o desenvolvimento | Quando não forem mais úteis |
| `scripts/teste_integracao.js`, `scripts/teste_estresse.js` | Suíte de teste de integração e estresse deste README | Opcional — **recomendo manter** para re-testar após mudanças |
| `scripts/teste_e2e_melhorias.js` | 46 verificações E2E no Chromium (Playwright) das melhorias de 2026-12; também regenera as capturas 15–18 de `download/uiux-exame/` | Opcional — **recomendo manter** |
| `scripts/teste_e2e_ajustes.js` | 35 verificações E2E dos ajustes rápidos de 2026-12 (trilha com etapa, flashcards sem rolagem, textos do quiz/Sobre) + prova do modo duplo clique com fontes fiéis offline | Opcional — **recomendo manter** |
| `scripts/teste_e2e_protecao.js` | 27 verificações E2E da Fase 1 da proteção (sem fetch de conteúdo cru, 404 dos URLs diretos, user-select seletivo, rodapé e marca d'água) | Opcional — **recomendo manter** |
| `scripts/construir_pacote.js` | **Build da Fase 1**: valida o contrato, gera `js/conteudo.js` (XOR+Base64) e `js/app.min.js` (minificado) a partir de `modulos/` e `js/app.js` | Essencial para editar conteúdo/código |
| `scripts/gerar_imagens_marca.js` | Regenera favicon-32.png, apple-touch-icon.png e og-imagem.png a partir do favicon.svg | Opcional (só se alterar a marca) |
| `scripts/sincronizar_dados.js` | Compatibilidade: delega para `construir_pacote.js` (o pacote agora é `js/conteudo.js`) | Opcional |
| `scripts/subir_servidor.sh` | Sobe o servidor se a porta 3000 estiver morta | Opcional — **recomendo manter** (ressuscita o app em 1 comando) |
| `scripts/manter_no_ar.sh` | Watchdog do servidor | Opcional (só se não usar o watchdog) |
| `tool-results/` (8 arquivos `.txt`) | Cache interno de leitura de ferramentas | Pode apagar sempre |
| `download/` (`verificacao/*.png`, `README.md`) | 13 capturas de tela das rodadas de verificação visual | Pode apagar sempre |
| `dev.log` | Log de execução (recriado automaticamente) | Pode apagar sempre |
| `upload/Limpeza_Visionaria_App.zip` | Zip original da entrega (289 KB) — a pasta já está extraída | Apagar se não precisar do backup do zip |

Regra prática para limpeza futura: **apagar `tool-results/`, `download/` e `dev.log` é sempre
seguro**; `scripts/` e `upload/` podem ser removidos inteiros se não forem mais reutilizados.

## 6. Formato dos JSONs (por módulo)

```json
{
  "id": 1,
  "titulo": "Mentalidade e Fundamentos da Profissão",
  "resumo": "…",
  "icone": "alvo",
  "fonte": "Limpeza Visionária v1.0, Módulo 1 (Aulas 1.1 a 1.3).",
  "topicos": [
    {
      "id": "1.1",
      "titulo": "…",
      "objetivos": ["…"],
      "conteudo": [ { "t": "p|h|ul|ol|table|quote|cards", … } ],
      "glossario": [ { "termo": "…", "definicao": "…" } ],
      "frasesChave": ["…"],
      "atividade": [ … blocos … ],
      "flashcards": [ { "frente": "termo", "verso": "definição" } ],
      "quiz": [ { "pergunta": "…", "alternativas": [ { "letra": "A", "texto": "…" } ],
                 "correta": "B", "justificativa": "…" } ],
      "simulacao": { "cenario": "…", "pergunta": "…",
                     "opcoes": [ { "texto": "…", "consequencia": "…",
                                   "avaliacao": "ideal|atencao|errada" } ] }
    }
  ]
}
```

## 7. Editando o conteúdo

1. Altere os JSONs em `modulos/` e **rode o build do pacote protegido** (a Fase 1 retirou o
   JSON cru do ar — o app não lê mais os JSONs direto):
   ```bash
   bun scripts/construir_pacote.js       # regenera js/conteudo.js + js/app.min.js
   ```
2. Abra o app **via servidor** (`bun servidor.js`) e recarregue (o servidor usa `no-store`).
3. Confira a integridade (o teste decodifica o pacote e compara com os JSONs):
   ```bash
   bun scripts/teste_integracao.js       # contrato + drift check + superfície fechada
   node scripts/teste_e2e_protecao.js    # validação da Fase 1 no navegador real
   ```
4. Mudou também a **lógica** (`js/app.js`)? O mesmo build regenera o bundle minificado;
   reexecute os E2E (`teste_e2e_melhorias.js`, `teste_e2e_ajustes.js`) como regressão.
5. Após qualquer mudança em `servidor.js`, reexecute a integração e o estresse
   (`bun scripts/teste_estresse.js baseline`) para garantir estabilidade.

## 8. Etapas de cada tópico (telas do app)

- **Trilha do tópico** — acima do título, mostra a rota completa com a etapa ativa:
  `Início > Módulo 1 · … > Tópico 1.1 > Quiz` (e Teoria/Flashcards/Simulador de cenário
  conforme a aba; o segmento atual não é link, com `aria-current="page"`).
- **Teoria** — abre com o sumário do tópico (chips-âncora para Teoria, Frases-chave, Glossário e
  Atividade, com rolagem suave e foco na seção), conteúdo completo do livro, glossário em
  acordeão, frases-chave com botão de copiar, atividade prática, botão "Ouvir conteúdo"
  (narração) e marcação da etapa de leitura.
- **Flashcards** — cartas que viram ao toque; o contador atualiza no ato da virada, inicializa
  com o progresso salvo e retoma na primeira carta não vista. **Anterior/Próxima trocam a
  carta sem rolar a página** — a posição de leitura é preservada (e o foco fica no controle
  pressionado); a rolagem ao topo acontece só na navegação entre tópicos ("Próximo: 1.2").
- **Quiz avaliativo** — resposta correta em verde, incorreta em vermelho, opções travadas e
  explicação de cada alternativa. Nota de reinício: "Para recomeçar este quiz é necessário
  'Reiniciar todo o progresso' — vá ao menu Ajustes."
- **Simulador de cenário** — situação real do livro com três decisões possíveis e consequências
  (ideal / atenção / errada).

A vista **Ajustes** traz tema, tamanho de texto, narração, backup do progresso e a seção
**Sobre** com a apresentação da Formação Limpeza Visionária, os 7 Módulos Estratégicos e o
ecossistema ALIADA-ZELO (incl. as limitações da plataforma).

A vista **Módulos e tópicos** abre com a **Busca no curso**: filtra por título de tópico,
módulo e termo/definição de glossário (sem acentos/caixa); resultados de glossário abrem o
tópico já rolando até o termo e o abrindo.

O painel **Início** acompanha a etapa de leitura geral (37 tópicos) e a do módulo atual, além
do desempenho nos quizzes por módulo.

**Progresso salvo no aparelho** (localStorage, tudo offline):

| Chave | Guarda |
| --- | --- |
| `lv_v2_progress` | Leitura/quiz/simulador/flashcards concluídos por tópico |
| `lv_v2_expandido` | Módulos abertos no acordeão lateral |
| `lv_v2_ultimo` / `lv_v2_ultimo_aba` | Último tópico visitado e a última aba — o botão "Continuar de onde parei" retoma na etapa de saída |
| `lv_v2_voz` / `lv_v2_voz_on` | Voz de narração escolhida e liga/desliga |
| `lv_v2_fonte` | Tamanho do texto: pequeno (14 px) / normal (16 px) / grande (18 px) |
| `aliada_theme_preference` | Tema: sistema / claro / escuro (Ajustes ou botão do topo) |

**Backup do progresso**: em Ajustes, **Exportar progresso** baixa um arquivo JSON
(`limpeza-visionaria-progresso-AAAA-MM-DD.json`) com todo o estado acima; **Importar
progresso** lê um backup válido e restaura tudo (com validação e mensagens de erro claras).

## 9. Ciclo de melhorias de UX (2026-12) — itens de Prioridade Alta e Média

Implementação dos itens 1 a 10 do plano priorizado da especificação
(`download/Especificacao_UI_UX_Limpeza_Visionaria.pdf`, seções 13–15). Os itens de prioridade
Baixa (folha de impressão — estrutura apenas reservada no CSS, PWA, narração estendida,
atalhos de teclado) permanecem planejados.

| # | Melhoria implementada | Onde ficou |
| --- | --- | --- |
| 1 | Contador de flashcards atualiza no ato da virada e inicializa com o progresso salvo (retomada na primeira carta não vista) | `js/app.js` — `registrarCartaVista`, `atualizarContadorCartas`, semente em `painelFlash` |
| 2 | Toasts limpos na troca de rota; nas telas de tópico aparecem na base (nunca cobrem trilha/título) | `navegar()` (limpeza) + `estilos.css` (`body.com-faixa .toasts`) |
| 3 | Montserrat e Open Sans embutidas em woff2 locais (fontes variáveis + itálico); Google Fonts removido | `fontes/*.woff2` + `@font-face` no `estilos.css` |
| 4 | Aba do tópico na rota (`#/topico/1.1/quiz`) com retrocompatibilidade e retomada fiel no "Continuar" | `navegar()` + chaves `lv_v2_ultimo_aba` |
| 5 | Armadilha de foco (Tab) e restauração de foco no modal de reinício e na gaveta lateral | `js/app.js` — `focaveis`, `prenderFoco`, `abrirModal/fecharModal`, `abrirGaveta/fecharGaveta` |
| 6 | Exportar/Importar progresso (JSON validado) em Ajustes | `js/app.js` — `exportarProgresso`, `importarProgresso` |
| 7 | Tamanho de texto 14/16/18 px via token `--lv-tamanho-texto` (tipografia em rem) | `estilos.css` (rem) + Ajustes + script antecipado no `index.html` |
| 8 | Sumário do tópico com âncoras (Teoria/Frases/Glossário/Atividade) com rolagem + foco | `painelTeoria` + `irSecao` |
| 9 | Busca no curso (tópicos + glossário, sem acentos/caixa) com deep link ao termo | `vistaModulos` + `buscarNoCurso`, `irTermo` |
| 10 | Favicon (SVG + PNG + apple-touch) e metadados Open Graph/Twitter Card + theme-color | `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-imagem.png`, `index.html` |

**Validação do ciclo** (todos os comandos saem com código 0):

```bash
bun scripts/teste_integracao.js        # 396 verificações (contrato + recursos + Fase 1)
bun scripts/teste_estresse.js baseline # estresse estável, zero 5xx
node scripts/teste_e2e_melhorias.js    # 46 verificações E2E no Chromium real (requer servidor no ar)
node scripts/teste_e2e_protecao.js     # 27 verificações E2E da Fase 1 (proteção)
```

### Ajustes rápidos de 2026-12-01 (marco 2)

Refinamentos aplicados após a revisão do ciclo acima; capturas 19–21 em `download/uiux-exame/`.

| # | Ajuste implementado | Onde ficou |
| --- | --- | --- |
| 1 | Trilha do tópico com a etapa ativa no fim (`Tópico 1.1 > Quiz`), não-link e `aria-current="page"` | `js/app.js` — `ROTULO_ABA_TRILHA` em `vistaTopico` + `.trilha-atual` no CSS |
| 2 | Flashcards: Anterior/Próxima re-renderizam só o painel, sem rolar ao topo; foco devolvido ao controle | `js/app.js` — `atualizarPainelFlash` (a rolagem ao topo ficou exclusiva da troca de tópico) |
| 3 | Texto do quiz: "Para recomeçar este quiz é necessário 'Reiniciar todo o progresso' — vá ao menu Ajustes" | `js/app.js` — `painelQuiz` |
| 4 | Sobre em Ajustes: apresentação da Formação (acelerador de resultados, "Ordem de Ouro", R$ 3.000,00), 7 Módulos Estratégicos, ecossistema ALIADA-ZELO e limitações da plataforma | `js/app.js` — `vistaAjustes` |

**Validação do marco 2**:

```bash
node scripts/teste_e2e_ajustes.js      # 35 verificações — incl. modo duplo clique (file://)
                                       # com ZERO requisições externas e as 3 fontes locais
```

## 10. Proteção de conteúdo — Fase 1 implementada (2026-12)

Execução do checklist do **Apêndice A** do plano aprovado
(`download/Plano_de_Protecao_de_Conteudo_Limpeza_Visionaria.pdf`): fechar o acesso trivial ao
conteúdo sem backend. O que mudou, item por item:

| Item | O que foi feito | Onde |
| --- | --- | --- |
| A1 | JSONs de edição (`modulos/`) e obra-fonte (`docs/`) fora do pacote público: `404` neutro para qualquer requisição | `servidor.js` |
| A2 | `js/dados.js` **removido**; substituído por `js/conteudo.js` — payload XOR + Base64 em 4 segmentos, decodificado só em memória (`window.LV_DADOS` + metadados `LV_CONTEUDO_META` com o hash do pacote) | `scripts/construir_pacote.js` → `js/conteudo.js` |
| A3 | App sem `fetch` de JSONs (em HTTP e em `file://` carrega o pacote embutido); lógica minificada pelo build (`js/app.min.js`, Bun.build: whitespace + identifiers + syntax) | `js/app.js` + build |
| A4 | `<meta name="robots" content="noindex, nofollow">`; rodapé de direitos autorais ao fim de cada tela ("© 2026 ALIADA · Formação Limpeza Visionária — Conteúdo protegido. Distribuição proibida."); markup referenciando só o pacote protegido | `index.html` + `js/app.js` |
| A5 | `user-select: none` nos blocos de conteúdo com seleção **liberada** em campos de formulário e resultados da busca; menu de contexto bloqueado apenas sobre o conteúdo (nunca sobre campos; nenhum atalho de teclado interceptado — WCAG AA mantida); ponto de inserção da marca d'água (`.marca-dagua`, identificador do pacote — por conta na Fase 3) | `css/estilos.css` + `js/app.js` |
| A6 | Servidor mantém as proteções anteriores (400/403/405, nosniff, no-store) e ganhou `X-Frame-Options: DENY`, `Referrer-Policy`, `X-Robots-Tag` em todas as respostas | `servidor.js` |
| A7 | Suíte estendida: integração valida o pacote decodificado (contrato completo), os 404s neutros, a ausência de texto plano em rede/disco e o drift vs fonte de edição; novo E2E de proteção no Chromium real | `scripts/teste_integracao.js`, `scripts/teste_e2e_protecao.js` |

**Critério de aceite atendido**: com o app no ar, nenhuma requisição devolve conteúdo
pedagógico em texto plano (verificação automática na suíte — seção 4 da integração e grupos
A–C do E2E de proteção). O modo duplo clique continua funcionando integralmente offline
(validado pelo E2E de ajustes: zero requisições externas, 3 fontes locais).

**Limites honestos (do plano §5.4)**: quem executa o app recebe o conteúdo decodificado em
memória — a cifra do pacote é trava contra extração casual (curl, scraper, URL direta, cache
aberto), não DRM. A proteção decisiva segue na Fase 2 (conta/licença — será implementada como
a última fase, quando esta aplicação virar módulo da aplicação-mãe que já possui autenticação),
e a identificação por conta na Fase 3 (marca d'água/canary por conta).

```bash
bun scripts/construir_pacote.js        # build obrigatório após editar modulos/ ou js/app.js
bun scripts/teste_integracao.js        # 396 verificações (incl. superfície fechada)
node scripts/teste_e2e_protecao.js     # 27 verificações E2E da proteção no Chromium
```
