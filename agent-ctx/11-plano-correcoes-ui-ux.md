# Plano de Correções UI/UX — ALIADA · ZELO

**Arquivo único de planos de correção | Formato: changelog | Sempre `.md` (nunca `.pdf`/`.doc`/`.docx`)**

Documentos de referência: PRD v1.00 Canônica, Documento UI/UX, Diretrizes de Marca/Cores/Estilo (v1.0/v2.0), ADENDO (fonte única de omissões e erros da documentação original).

Legenda de prioridade: **P0** = impede uso; **P1** = falha visível de UI/UX relatada ou normativa; **P2** = padronização/polimento.

---
## [2.30.0] — 2026-12-04 · Trigésima terceira passada (verificação E2E da Academia em navegador real — módulos, motor, salvamento local, progresso, retomada, certificado no banco, validação pública, travas de plano, tema e desempenho do primeiro login; zero defeito)

Pedido do produto: testar o curso da Academia navegando pelos módulos, conferir o motor em execução, o salvamento local, os cálculos de progresso, o registro de onde o usuário parou, a geração do certificado de conclusão com o código de verificação salvo no banco ALIADA e a lentidão de carregamento após o primeiro login. Verificação conduzida em navegador Chromium real (agent-browser), com quatro contas de demonstração (Marta/Renata/Ana/Juliana), no dev (localhost:3000) e no build de produção standalone (localhost:3001). **Zero defeito P0/P1/P2 — nenhum código alterado**; registro C169 documenta a bateria completa. Log integral em `download/evidencia-169/verificacao-e2e-academia.txt`.

### Registros da passada

#### C169. Verificação E2E funcional da Academia — fluxo completo conforme projetado (P2 — verificação sem defeito)
- **Onde**: motor `public/academia/` (app.min.js + conteudo.js), porteiro/frame (`src/app/aliada/academia/page.tsx`, `src/components/academia-frame.tsx`), regras de plano (`src/lib/academia.ts`), API CRUD (`src/app/api/certificados/…`), banco (`db/custom.db` via Prisma), página pública (`/publica/validar-certificado`).
- **Como estava / Como ficou (resultados)**: (1) **Navegação** — 7 módulos/37 tópicos listados, tópico abre com as 4 abas (Teoria/Flashcards/Quiz/Simulador), "Próximo" encadeia, breadcrumb/sumário presentes; (2) **Motor** — pacote XOR+Base64 decodificado em memória e renderizado, iframe integrado sem contêiner (AD-56), postMessage config/pronta bidirecional; (3) **Salvamento local** — chaves por usuária `aliada_academia_progresso_pro_marta` etc. com estado granular (`lido`, `quizzes[]`, `quizLetras[]`, `quizTextos[]`, `sim`, `cards`), persiste após reload, progressos de contas diferentes não se misturam; (4) **Progresso** — ponderação 40/30/20/10 validada ao vivo (1 tópico lido → 2%; 5 tópicos → 12%; completo → 100% com 37/37 tópicos, 111/111 quizzes, 37/37 simuladores, 218/218 flashcards), média de quiz = round(acertos/respondidos×100)/10 (2/3 → 6,7 "Bom"); (5) **Onde parou** — `aliada_academia_ultimo_<id>` + `aliada_academia_ultimo_aba_<id>` gravados a cada navegação/aba; "Continuar de onde parei" devolve ao tópico **e à aba** exatos (Ana → `#/topico/2.2/quiz`); (6) **Certificado** — conclusão integral navega automaticamente a #/certificado ("Parabéns, Marta!"), emissão via POST `/api/certificados` (201) com código gerado NO SERVIDOR (`LV-2026-LMMK63`), registro confirmado NO BANCO (SQLite/Prisma — nome completo, CPF formatado, média 10, pct 100, data), re-POST idempotente (200, `jaEmitido:true`, mesmo código, dados originais preservados), consulta na reentrada sem duplicação (banco permanece com 2 registros), botão PDF abre `/aliada/certificado` com dados do banco; (7) **Validação pública** — código em minúsculas normalizado e validado ("Autêntico") com CPF mascarado; código inválido → "Certificado não encontrado."; (8) **Travas de plano** — Renata (LIVRE): M2–M7 com selo "Plano pago", sem navegação ao conteúdo travado; Juliana (sobrescrita): faixa "Acesso em conferência" e progresso recalculado só com módulos liberados ("0 de 3 tópicos"); (9) **Nível 3** — Marta (já nível 3 por reputação) não teve motivo sobrescrito (promoção nunca rebaixa); (10) **Tema** — botão sol/lua do curso alterna a ALIADA e o quadro acompanha ao vivo (`data-theme="escuro"`, fundo #15101E ↔ claro) com preferência salva; (11) **Console** — zero erro de página/console na sessão inteira.
- **Lentidão após o primeiro login (medida, não defeito)**: no **dev** a primeira visita a cada rota compila sob demanda (login→/aliada/hoje ~1,3 s com 44 chunks; 1ª chamada `/api/certificados` 540 ms; academia 1ª visita ~1,4 s) — comportamento do Next.js dev, não da aplicação. No **build de produção standalone** (mesmo stage do deploy): "Ready in 67 ms", `/` e login 217 ms, frame da academia 98 ms, `conteudo.js` 51 ms, API certificados 5,4 ms frio/3,4 ms quente — em produção **não há lentidão** e nenhum ajuste de código é necessário.
- **Status**: verificado ao vivo em navegador real (dev + produção), zero defeito; artefatos de teste documentados (2 certificados no banco — Marta/Ana; progressos de Marta 100% e Ana 12% no localStorage; "Recriar dados" limpa o estado local, certificados permanecem por serem emissão única canônica); documentos sincronizados (README, espelho `agent-ctx/11-plano-correcoes-ui-ux.md`); **zero diff em `src/`**.

### Verificação da passada — navegador real (dev 3000 + produção standalone 3001)

| Verificação | Resultado |
|---|---|
| Login ×4 contas (hub + `/aliada/entrar` real) → sessão correta por ambiente | ok |
| Navegação de módulos/tópicos/abas (M1–M7, 37 tópicos) | ok |
| Flashcards, Quiz (média 6,7 = 2/3), Simulador ("ideal") salvos granularmente | ok |
| Progresso ponderado: 2% (1 tópico) · 12% (5 tópicos) · 100% (completo) | ok |
| "Continuar de onde parei" → `#/topico/2.2/quiz` (tópico + aba) | ok |
| Certificado: emissão 201, código no banco, idempotência, consulta sem duplicação | ok |
| Página formal `/aliada/certificado` com dados do banco | ok |
| Validação pública: minúsculas ok · inválido → "não encontrado" · CPF mascarado | ok |
| Travas: Renata M2–M7 sem navegação · Juliana "0 de 3 tópicos" | ok |
| Tema bidirecional pai↔quadro com preferência persistida | ok |
| Produção: login 217 ms · frame 98 ms · API 5,4 ms — sem lentidão (dev compila sob demanda) | ok |
| Console: zero erros | ok |

Evidência: `download/evidencia-169/verificacao-e2e-academia.txt`.

## [2.29.0] — 2026-12-04 · Trigésima segunda passada (arquitetura de pastas examinada a pedido do produto — `conteudos-academia/` e `public/` permanecem nos locais canônicos; verificação de acesso integral ao vivo)

Pedido do produto em três pontos: (1) examinar se `conteudos-academia/` (na raiz) deveria morar em `src/app/…`; (2) examinar se o conteúdo de `public/` deveria migrar para `src/app/publica/…`; (3) se as novas localizações forem mais adequadas, mover com atualização de todas as referências e testar o acesso; manter os documentos atualizados. A auditoria concluiu que **não são mais adequadas** — a decisão fica fixada como definição canônica no **AD-62**; nenhuma pasta foi movida e nenhum código foi alterado. Registro abaixo.

### Registros da passada

#### C168. Auditoria de arquitetura de pastas — `conteudos-academia/` (raiz) e `public/` (estáticos) permanecem; AD-62 fixa os locais canônicos (P2 — pedido do produto; inclusão no ADENDO)
- **Onde**: `download/ADENDO.md` (AD-62 novo), `README.md` (árvore de pastas com notas AD-62 em `public/` e `conteudos-academia/`; mapa de documentos atualizado para AD-1–AD-62 e [1.0.0] a [2.29.0]/C1–C168 — resíduo de [2.28.0] corrigido), `download/Planilha-Mestre-Rotas.xlsx` (aba renomeada "ADENDO AD-1–AD-62", cabeçalho interno da aba e linha AD-62), espelhos re-sincronizados (`agent-ctx/10-adendo-ui-ux.md`, `agent-ctx/11-plano-correcoes-ui-ux.md`) e evidência `download/evidencia-168/`.
- **Como estava**: `public/` = 17 arquivos, todos consumidos por URL raiz — `src/app/layout.tsx` (manifest `/manifest-aliada.webmanifest`, ícone `/icon.svg`), `src/lib/seed.ts` (`/fotos/pro-*.svg`), iframe da ACADEMIA (`src/components/academia-frame.tsx` → `/academia/index.html`) e `/robots.txt`; `src/app/publica/` já é namespace de ROTAS públicas (7 páginas + layout, incl. `/publica/validar-certificado`, AD-60/AD-61); `conteudos-academia/` = 16 arquivos (1,4 MB) com **zero consumo em runtime** (nenhum import ou fs em `src/`) — só o pipeline próprio da AD-55 (editar JSON → `construir_pacote.js` → copiar para `public/academia/js/`) e exclusão do ESLint.
- **Como ficou**: **nenhuma movimentação** — as localizações propostas degradam a arquitetura: (1) arquivos dentro de `src/app/` não são servidos pelo Next.js 16 (só os arquivos especiais de rota); servir `logo.svg`/`fotos` a partir daí exigiria route handler próprio, mudaria todas as URLs (`/logo.svg` → `/publica/logo.svg` — quebrando manifest, seed, iframe e o cache imutável) e colidiria com o namespace de rotas `/publica/*` já ocupado; (2) `conteudos-academia/` em `src/app/` viraria rota — **publicando o JSON cru do curso**, exatamente o que a AD-55 proíbe — ou pasta privada (`_…`) sem benefício algum; na raiz é o padrão para área de edição com build próprio e não viaja para produção; (3) verificação ao vivo: **14 acessos HTTP 200** (raiz, robots.txt, 2 manifestos, 3 marcas, foto do seed, 4 arquivos do pacote `/academia/*`, `/publica/validar-certificado`, porteiro `/aliada/academia`) e o **JSON cru em 404** (`/conteudos-academia/modulos/modulo1.json`) — nenhum conflito, nenhuma referência quebrada.
- **Status**: examinado, verificado ao vivo e registrado; AD-62 entra no ADENDO como definição canônica; documentos sincronizados; **zero diff em `src/`** (nenhuma referência precisou mudar — os locais atuais já são os corretos).

### Verificação da passada — acesso ao vivo (localhost:3000, Next.js 16.1.3)

| Acesso | Resultado |
|---|---|
| `/` (hub de entrada) | 200 |
| `/robots.txt` | 200 |
| `/manifest-aliada.webmanifest` · `/manifest-zelo.webmanifest` | 200 · 200 |
| `/icon.svg` · `/icon-zelo.svg` · `/logo.svg` | 200 · 200 · 200 |
| `/fotos/pro-marta.svg` (consumido pelo seed) | 200 |
| `/academia/index.html` · `/academia/css/estilos.css` | 200 · 200 |
| `/academia/js/app.min.js` · `/academia/js/conteudo.js` | 200 · 200 |
| `/publica/validar-certificado` (rota pública, AD-60) | 200 |
| `/aliada/academia` (porteiro da ACADEMIA, AD-55) | 200 |
| `/conteudos-academia/modulos/modulo1.json` (fonte crua) | **404 — não publicado** |

Evidência: `download/evidencia-168/testes-acesso-localhost-3000.txt`.

## [2.28.0] — 2026-12-04 · Trigésima primeira passada (renomeação da planilha de rotas — removido o número "156-" do nome do arquivo, a pedido do produto, e publicação da versão consolidada no GitHub)

Pedido do produto em três pontos: (1) **alterar o nome do arquivo de rotas removendo o número "156-" do nome**; (2) **atualizar todos os conteúdos que mencionam o arquivo** (README, ADENDO e demais documentos); (3) **subir a última versão para o GitHub**. Implementação abaixo.

### Registros da passada

#### C167. Planilha de rotas renomeada para `Planilha-Mestre-Rotas.xlsx` — o número "156-" sai do nome (P2 — pedido do produto)
- **Onde**: `download/` (arquivo renomeado, conteúdo preservado), aba "Fases 0–10" da própria planilha (célula E15 — autorreferência ao nome), `README.md` (mapa de documentos), `AGENTS-CONV.md` (mapa de documentos), `download/Plano-de-Revisao-Completa.md` (fechamento da Fase 10), `download/Relatorio-Integral-Revisao-Completa.md` (3 menções), este plano (3 menções históricas) e espelho `agent-ctx/11-plano-correcoes-ui-ux.md`.
- **Como estava**: o nome carregava o número "156-" desde a consolidação da Fase 10 ([2.9.0]), quando a planilha somava 156 rotas; o conteúdo vivo já superou a marca (161 rotas, defeitos C1–C166, ADENDO AD-1–AD-61 — conferência [2.27.0]) e o README ainda registrava a nota "nome do arquivo preservado como identidade do documento". Com o número fixo no nome, cada conferência que ampliou a planilha aumentou a divergência nome ↔ conteúdo.
- **Como ficou**: arquivo renomeado para `download/Planilha-Mestre-Rotas.xlsx` — 11 menções textuais atualizadas + 1 célula interna da planilha; a nota do README passa a registrar a renomeação. A contagem de rotas fica só no CONTEÚDO (onde é atualizada a cada conferência) e não mais no nome. **ADENDO inalterado**: a documentação original (PRD/UI-UX/Marca) nunca mencionou o arquivo e a referência genérica à "planilha de rotas" (AD-55) permanece válida como está — nada a emendar.
- **Status**: implementado — varredura final confirma ZERO referências restantes ao nome antigo no repositório; publicação da versão consolidada no GitHub (commits locais acumulados desde [2.20.0]) executada ao fim desta passada.

## [2.27.0] — 2026-12-04 · Trigésima passada (ciclo de revisão visual comparativo ALIADA ↔ ACADEMIA — claro/escuro × desktop/celular — com a faixa do ZELO ajustada ao âmbar para identidade 100%, e conferência/atualização da planilha de rotas)

Pedido do produto em três pontos: (1) **ciclo de revisão visual comparativo ALIADA ↔ ACADEMIA** (claro/escuro × desktop 1440×900 / celular 390×844) sobre o produto em execução, para validar a padronização dos menus ([2.26.0]/C163); (2) **ajustar o matiz da faixa do ZELO (rosado) para o âmbar** — identidade 100% inclusive nisso; (3) **verificar se a planilha de rotas (`Planilha-Mestre-Rotas.xlsx`) está atualizada**. Emenda no ADENDO: faixa âmbar única nos três ambientes (revê a exceção do ZELO no AD-22/AD-61); implementação abaixo.

### Registros da passada

#### C166. Faixa de 2 px do menu única nos três ambientes — ZELO passa do rosado ao âmbar (P1 — pedido do produto; emenda ao AD-22/AD-61)
- **Onde**: `src/components/shell.tsx` (`AppHeader` e `Sidebar` — as duas faixas), `src/app/globals.css` (token novo `--faixa-menu`), `download/ADENDO.md` (AD-22 linha "Cor" e AD-61 emendados).
- **Como estava**: a padronização [2.26.0]/C163 permitia uma única diferença visual — o matiz da faixa por ambiente (âmbar `rgb(232,184,106)` na ALIADA, idêntico ao da ACADEMIA; rosado no ZELO: `rgb(217,76,124)` no claro e `rgb(232,107,154)` no escuro, via `--magenta`), padrão AD-22 do texto original. Medidas ao vivo desta passada confirmaram os três valores.
- **Como ficou**: o produto optou por identidade 100% inclusive no matiz — as duas faixas (cabeçalho do conteúdo e cabeçalho da marca na lateral) usam o token único `--faixa-menu: #e8b86a`, âmbar nos dois modos e nos três ambientes. Token próprio (e não `--amber`) porque o ZELO re-declara `--amber` como rosado (AD-51) — esse rosado permanece nos DEMAIS acentos de marca do ZELO (selos, pills, badges `bg-magenta`/`--magenta`), que não mudam. A Administração mantém o neutro institucional (AD-22, fora do escopo deste comparativo).
- **Status**: implementado e verificado ao vivo — ZELO claro e escuro com faixa `rgb(232,184,106)` no cabeçalho e na lateral (desktop e mobile); ALIADA e ACADEMIA inalterados (`rgb(232,184,106)`); badges rosado do ZELO intactos; `eslint`/`tsc` limpos nos arquivos alterados.

### Verificação da passada (passo 5) — ciclo comparativo ALIADA ↔ ACADEMIA

Método: medidas `getComputedStyle` lado a lado nos dois ambientes + capturas em `download/evidencia-166/` (17 arquivos), com sessão real (Marta — ALIADA/ACADEMIA; Carlos — ZELO) e alternância de tema pelos botões do produto (inclusive o do quadro da Academia, que sincroniza os dois lados sem recarregar — [2.25.0]/C156).

| Verificação | ALIADA | ACADEMIA | ZELO |
|---|---|---|---|
| Largura da lateral (desktop) | 264 px | 264 px | 264 px |
| Cabeçalho da marca (altura) | 58 px | 58 px | 58 px |
| Faixa de 2 px (claro E escuro) | `rgb(232,184,106)` | `rgb(232,184,106)` | `rgb(217,76,124)`/`rgb(232,107,154)` → **`rgb(232,184,106)` após C166** |
| Itens (altura mínima/fonte/peso/raio) | 48 px · 15 px · 600 · 8 px | 48 px · 15 px · 600 · 8 px | 48 px · 15 px · 600 · 8 px |
| Ícone (tamanho/traço) | 22 px · 1.8 | 22 px · 1.8 | 22 px · 1.8 |
| Títulos de grupo (fonte/peso/caixa/espaçamento) | 12 px · 600 · caixa alta · 0.72 px | 12 px · 600 · caixa alta · 0.72 px | 12 px · 600 · caixa alta · 0.72 px |
| Fundo da lateral (claro/escuro) | `rgb(243,241,247)` / `rgb(42,31,61)` | idênticos | idênticos |
| Gaveta mobile (largura/topo/fundo/duração) | 320 px · 58 px · elevado · 200 ms | idênticos | idênticos |
| Cortina da gaveta (claro/escuro) | `rgba(30,21,42,0.5)` | idênticos | idênticos |
| Diferença restante entre os menus | — | somente os itens de navegação | somente os itens de navegação |

Resultados por quadrante: desktop claro/escuro e celular claro/escuro nos três ambientes — zero divergência de desenho além dos itens de navegação; capturas comparativas em `evidencia-166` (`166-aliada-*`, `166-academia-*`, `166-zelo-*-antes/depois`). Tema sincronizado nos dois lados do quadro da Academia (tema escuro → `data-theme="escuro"` + `html.dark` no pai, e o inverso, sem recarregar).

### Planilha de rotas — conferência e atualização

- **Conferência**: `Planilha-Mestre-Rotas.xlsx` estava parada no fechamento da Fase 10 ([2.9.0], 2026-11-21, com retoques até [2.12.0]) — 156 rotas, defeitos até C118, ADENDO até AD-48. Diferença notacional esclarecida: a planilha lista rotas com instâncias do seed (`/aliada/acordo/ac_1`) e o aplicativo usa segmentos dinâmicos (`/aliada/acordo/[id]`) — mesmas rotas. **Cinco rotas de produto reais estavam ausentes**: `/aliada/academia` (AD-55), `/aliada/certificado` (C158), `/publica/validar-certificado` (C160), `/api/certificados` e `/api/certificados/[codigo]` (C161). A rota de andaime `src/app/api/route.ts` ("Hello, world!", sem função de produto) existe no código e NÃO entra no mapa de rotas de produto — registrada aqui como fato.
- **Atualização** (mesmo arquivo, nome preservado como identidade do documento): aba Mestre com título e linha Total atualizados (161 rotas — 156 da campanha Fases 0–10 + 5 acrescidas pós-Fase 10, cada uma com a verificação realmente executada: F6 CRUD por curl nas duas rotas de API; revisão ao vivo nas três páginas); aba Resumo com contagens por ambiente e totais 156→161, defeitos C1–C166, ADENDO AD-1–AD-61 e nota da atualização; aba Defeitos completada com C119–C166 (48 registros, extraídos do changelog) e as linhas C115–C118 realinhadas ao cabeçalho (estavam deslocadas em uma coluna); aba ADENDO completada com AD-49–AD-61 e título corrigido (61 definições); aba Fases com linha consolidada [2.11.0]–[2.26.0] e linha [2.27.0]; aba Evidências com as pastas `evidencia-151/152/158/161/166`.

---
## [2.26.0] — 2026-12-04 · Vigésima nona passada (menus laterais de ALIADA/ZELO idênticos aos da ACADEMIA em todas as telas, navegação do certificado garantida nos dois ambientes, validação sem QR Code e emissão do certificado via API CRUD em banco — AD-61)

Pedido do produto em cinco pontos: (1) verificar que todas as modificações, correções e implementações novas estão registradas no ADENDO e no README.md — a conferência encontrou a definição **AD-60** citada pelo changelog [2.25.0] mas ausente do ADENDO, e o README parado em [2.20.0]/AD-54; os dois foram completados (AD-60 definida abaixo, com o registro apontando para a passada que a implementou; README atualizado para a versão corrente); (2) **padronizar os menus laterais de ALIADA e ZELO em todos os tamanhos de tela** para ficarem idênticos aos menus laterais da ACADEMIA — mesma aparência, cabeçalho e demais medidas, diferindo somente nos itens de navegação de cada ambiente; (3) **garantir itens de navegação para a página de certificado** no ambiente ALIADA e no ambiente ACADEMIA; (4) **remover o uso de QR Code — a única validação é pelo código único** (verificação factual: nenhuma superfície gera ou exibe QR Code; as únicas menções são as notas que afirmam a ausência); (5) **verificar que a criação do código de conclusão é registrada no BD através de API CRUD** — o certificado não é dado para viver no localStorage junto com a progressão do curso: agora nasce no servidor, na API `/api/certificados` (SQLite via Prisma), sem cópia na base local. Definição no ADENDO: AD-61 (emenda ao AD-60 e à AD-55/AD-56; inclui a definição AD-60 que faltava); implementação abaixo.

### Registros da passada

#### C161. Certificado como dado canônico: emissão via API CRUD em banco (SQLite/Prisma) — fim do registro local (P1 — pedido do produto; AD-61)
- **Onde**: `prisma/schema.prisma` (modelo `Certificado` novo; `bun run db:push`), `src/lib/prisma.ts` (novo), `src/app/api/certificados/route.ts` (novo — GET/POST), `src/app/api/certificados/[codigo]/route.ts` (novo — GET/PUT/DELETE), `src/lib/certificado.ts` (clientes da API e gerador de código executado no servidor), `src/components/academia-frame.tsx`, `conteudos-academia/js/app.js` (+ pacote regenerado), `src/lib/types.ts`/`store.ts`/`seed.ts` (coleção `certificados` **removida**; **DB_VERSION 8→9**), `src/app/aliada/certificado/page.tsx` e `src/app/publica/validar-certificado/page.tsx`.
- **Como estava**: o código nascia no quadro (gerado no navegador contra um "registro público" em localStorage), o certificado era gravado em `db.certificados` — na MESMA base local dos dados de progressão do curso — e publicado numa segunda chave local (`aliada_certificados`) para a validação online.
- **Como ficou**: a emissão é EXCLUSIVA pela API — o quadro solicita por postMessage (`aliada-academia-certificado-solicitar`), a ALIADA faz o POST e o **código único nasce NO SERVIDOR** (alfabeto sem I/O/0/1, unicidade conferida no banco) e o registro é gravado no banco (nome completo, CPF formatado 000.000.000-00, curso, média, % de acertos, data de conclusão, emissão). O POST é **idempotente por conta** (`profissionalId` único): registro existente volta intacto (`jaEmitido: true`) — a emissão única por conta continua garantida, agora pelo banco. CRUD completo: **GET** por código (via da validação pública), GET por conta, **PUT** (correção de registro) e **DELETE** (revogação). A base local deixa de ter a coleção — e o resíduo de bases persistidas ≤ v8 é descartado no merge do store; o quadro recebe o registro de volta **só em memória** (`aliada-academia-certificado-registrado`) e consulta a API a cada entrada (`aliada-academia-certificado-consulta`); a página formal `/aliada/certificado` e a validação pública `/publica/validar-certificado` leem da API. Sem resposta da API, nada é emitido pela metade: o quadro segue sem certificado e a próxima solicitação reabre a via. A promoção ao **Nível 3** permanece no ato da emissão como atributo do CADASTRO (base da ALIADA), não do certificado.
- **Status**: implementado; CRUD verificado por curl (POST/POST repetido/GET/PUT/DELETE) e fluxo completo verificado ao vivo no navegador (emissão → banco → parabéns → nível 3 → validação pública → página formal).

#### C162. Navegação do certificado garantida em ALIADA e ACADEMIA (P1 — pedido do produto; AD-61)
- **Onde**: `src/components/shell.tsx` (item **"Certificado da Academia"** sempre presente no grupo Assinatura — sidebar desktop e gaveta mobile), `src/app/aliada/mais/page.tsx` (paridade AD-14 — linha nova no grupo Assinatura), `public/academia/index.html` + `conteudos-academia/js/app.js` (item **"Certificado"** no menu lateral do curso — abaixo de "Ajustes", antes de "ALIADA" — e no menu do rodapé mobile, 4º item; estado ativo na própria rota, sem o espelho antigo para "Início"; pacote regenerado e redeployado).
- **Como estava**: o item da ALIADA só aparecia quando já existia certificado emitido (condicional); a ACADEMIA não tinha item do certificado em nenhum menu — a rota `#/certificado` só era alcançável pelo cartão "Formação concluída" do início (ou na hora da conclusão).
- **Como ficou**: o destino do certificado é alcançável **a qualquer momento nos dois ambientes** — na ALIADA (sidebar, gaveta e Mais; sem emissão, a página formal mostra o estado factual com o caminho para a Academia) e na ACADEMIA (lateral e rodapé; sem emissão, a rota mostra "Certificado ainda não emitido"). Nenhum item novo na barra do rodapé da ALIADA/ZELO (TabBar segue 5 itens).
- **Status**: implementado; verificado ao vivo nos dois ambientes, com emissão (Ana) e sem emissão (Juliana, sobrescrita de 1 módulo).

#### C163. Menus laterais de ALIADA e ZELO idênticos aos da ACADEMIA em todos os tamanhos de tela (P1 — pedido do produto; AD-61)
- **Onde**: `src/components/shell.tsx` (`AppHeader`, `Sidebar`, `GavetaMobile`, `ListaNav`, `AppShell`).
- **Como estava**: as cores já eram as da ACADEMIA ([2.24.0]/C153) e a gaveta funcionava ([2.25.0]/C157), mas com medidas próprias — sidebar de 240 px, cabeçalho da marca com filete cinza de 1 px + faixa separada (59 px), itens de 44 px com texto 14 px, ícone de 20 px com traço 1.5, raio do ambiente (12 px na ALIADA; 16 px no ZELO), gaveta de 288 px sobre fundo surface, cobrindo o cabeçalho, sem animação, com cabeçalho interno e botão X.
- **Como ficou** (medidas **idênticas** ao menu lateral da ACADEMIA — `.lateral`/`.lateral-marca`/`.lateral-item`/`.lateral-secao` — conferidas ao vivo nos dois lados):
  - **Largura 264 px** (`--largura-lateral` da ACADEMIA; o conteúdo compensa `ml-[264px]`).
  - **Cabeçalho da marca com 58 px totais**: linha de 56 px com a faixa de 2 px na cor de marca como **borda inferior direta** (sem filete cinza de 1 px acima), na mesma linha horizontal do cabeçalho do conteúdo — o mesmo desenho de `.lateral-marca`/`.topo` da ACADEMIA (o AppHeader ganhou o mesmo acabamento, para as faixas continuarem alinhadas).
  - **Itens**: altura mínima 48 px, texto 15 px semibold, ícone 22 px com traço 1.8, raio 8 px (`--raio-btn`), hover na cor da superfície (visível na gaveta, sobre o fundo elevado — o mesmo comportamento da ACADEMIA nos dois contextos), item ativo em pílula `--menu-ativo` com texto primário no claro e âmbar no escuro; itens empilhados sem folga vertical.
  - **Títulos de grupo**: 12 px/600/caixa alta/espaçamento 0.06 em (0.72 px medidos — o mesmo de `.lateral-secao`) com ritmo de 16 px entre grupos.
  - **Rolagem**: 16/12/24 px na lateral; folga para o TabBar na base da gaveta (análogo ao espelho do rodapé do curso).
  - **Gaveta mobile idêntica à da ACADEMIA**: desliza da esquerda (transform 200 ms `cubic-bezier(0.4,0,0.2,1)`), posicionada **abaixo do cabeçalho fixo** (topo 58 px), com **320 px** (85 vw no máximo), **fundo elevado**, borda direita e a mesma **cortina violeta translúcida rgba(30,21,42,0.5)** abaixo do cabeçalho; **sem cabeçalho interno e sem botão X** — o cabeçalho fixo permanece visível acima, como no curso; o **hambúrguer alterna** (abre/fecha, com `aria-expanded`), e a gaveta fecha na cortina, no Esc ou ao escolher um destino; o foco entra no primeiro item, volta ao hambúrguer ao fechar e o Tab fica preso na gaveta (mesma mecânica de foco da ACADEMIA).
  - **O que diferencia**: somente os itens de navegação de cada ambiente; a faixa de marca do cabeçalho mantém o matiz do ambiente (âmbar na ALIADA — idêntico ao da ACADEMIA; rosado no ZELO), padrão AD-22 do produto. **O menu do rodapé (TabBar) permanece inalterado** e as páginas não mudam de composição.
- **Status**: implementado; medidas obtidas por `getComputedStyle` nos dois ambientes e na ACADEMIA (264 px; 58 px com borda 2 px `rgb(232,184,106)`; itens 48 px/15 px/8 px; tracking 0.72 px) — capturas na evidência da passada.

#### C164. Validação exclusivamente pelo código único — verificação da ausência de QR Code (P2 — pedido do produto; AD-61)
- **Verificação factual**: varredura de `src/`, `public/` e `conteudos-academia/` — **nenhuma superfície gera, renderiza ou recebe QR Code**. As únicas ocorrências do termo são as NOTAS que afirmam a ausência (quitações de acordo/atendimento de ALIADA e ZELO: "ZERO QR Code"; FAQ do ZELO; campo "Chave de pagamento" do perfil: "sem QR Code e sem string de copia-e-cola"). O certificado e a página pública de validação nunca tiveram QR: a validação é e continua sendo **exclusivamente pelo código único** digitado na página pública (normalizado em maiúsculas e sem espaços das bordas). Nada a remover; o registro fica como garantia do produto e a página formal/validação seguem enunciando a via única.

#### C165. Ícone do botão de tema do curso com a polaridade do ThemeToggle da ALIADA (P2 — padronização de cabeçalho; AD-61)
- **Onde**: `public/academia/css/estilos.css` (regras `.ico-sol`/`.ico-lua`).
- **Como estava**: o curso mostrava o ícone do modo ATUAL (sol no claro, lua no escuro) — o oposto do `ThemeToggle` da ALIADA, que mostra o modo SEGUINTE (lua no claro, sol no escuro). Com os cabeçalhos padronizados, os dois botões lado a lado indicavam coisas diferentes.
- **Como ficou**: claro mostra a **lua** (a ação ativa o escuro) e escuro mostra o **sol** (a ação ativa o claro) — o mesmo gesto e o mesmo significado nos três ambientes.
- **Status**: implementado; conferido ao vivo nos dois modos.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Medidas da sidebar ALIADA = ACADEMIA: 264 px, cabeçalho 58 px com faixa 2 px âmbar `rgb(232,184,106)`, itens 48 px/15 px/raio 8 px, tracking 0.72 px | ok (medidas ao vivo nos dois lados) |
| ZELO: mesma estrutura com faixa rosado `rgb(217,76,124)` (matiz do ambiente) | ok |
| Gaveta mobile ALIADA/ZELO: topo 58 px, 320 px, fundo elevado, slide 200 ms, cortina `rgba(30,21,42,0.5)`, hambúrguer alterna com `aria-expanded`, fecha por cortina/Esc/destino, foco no primeiro item e retorno ao hambúrguer | ok (capturas `161-gaveta-*`) |
| Gaveta SEM cabeçalho interno/botão X — idêntica à gaveta da ACADEMIA | ok (captura comparativa `161-gaveta-academia-escuro`) |
| Item "Certificado da Academia" sempre presente na ALIADA (sidebar + gaveta + Mais) | ok |
| Item "Certificado" na lateral e no rodapé da ACADEMIA, com estado ativo na própria rota | ok |
| Sem emissão: `/aliada/certificado` e `#/certificado` mostram estado factual; sobrescrita de 1 módulo (Juliana) não emite | ok |
| API CRUD: POST gera código no servidor e grava no banco; POST repetido devolve o registro intacto (`jaEmitido`); GET por código e por conta; PUT atualiza; DELETE remove | ok (curl) |
| Emissão ao vivo pela Academia (Ana — 37/37 tópicos · 111/111 quizzes · 37/37 simuladores · 218/218 flashcards · média 10,0): solicitação do quadro → API → parabéns com código `LV-2026-8VW7NN`, CPF formatado, data e média | ok (capturas `161-academia-*`) |
| Reentrada do quadro SEM navegação forçada (resposta de emissão já existente volta como consulta) e com o cartão "Formação concluída" | ok |
| `/aliada/nivel`: nível 3 com motivo factual citando o código emitido | ok |
| `/publica/validar-certificado`: código válido → nome, CPF mascarado, curso, data e aproveitamento; código inexistente → mensagem factual | ok |
| Base local: coleção `certificados` removida (DB_VERSION 9); resíduo ≤ v8 descartado no merge; zero referências a `db.certificados` em `src/` | ok |
| QR Code: nenhuma geração/exibição em `src/`, `public/` e `conteudos-academia/` — validação só pelo código único | ok |
| Ícone do tema do curso com polaridade da ALIADA (claro→lua, escuro→sol) | ok |
| `eslint` e `tsc --noEmit` nos arquivos alterados | ok (0 erros em `src/`) |
| Pacote protegido regenerado e redeployado (`bun scripts/construir_pacote.js` → `js/app.min.js` + `js/conteudo.js`) | ok |
| Evidência da passada | capturas em `download/evidencia-161/` |

---


## [2.25.0] — 2026-12-04 · Vigésima oitava passada (botão de tema no cabeçalho da ACADEMIA, hambúrguer mobile em ALIADA/ZELO e conclusão da formação com certificado, código único, nível 3 e validação online — AD-60)

Pedido do produto em três pontos: (1) o cabeçalho da página ACADEMIA mantém a semelhança com o cabeçalho das páginas ALIADA, agora **com o botão/ícone de modo claro e modo escuro**; (2) nos ambientes internos ALIADA e ZELO, na exibição mobile, **ícone/botão hambúrguer chamando o menu lateral**, semelhante ao da ACADEMIA — o menu do rodapé permanece como está e as páginas seguem como estão; (3) na ACADEMIA, quando a profissional conclui o último módulo com **ao menos 90% das questões** (módulos e tópicos, Quizzes, Simuladores e Flashcards) e **média excelente superior a 7**: gerar **código único de conclusão**, abrir **página interna dedicada de parabéns e de geração de certificação** com nome completo, CPF, código de verificação e data de conclusão, com **botão para download do certificado em PDF**, **promover a conta ALIADA para o nível três do cadastro** e disponibilizar **página pública de validação online** do certificado pelo código único. Definição no ADENDO: AD-60 (emenda ao AD-56/AD-59 — tema visível na ACADEMIA); implementação abaixo.

### Registros da passada

#### C156. Botão de tema claro/escuro no cabeçalho da ACADEMIA (P1 — pedido do produto; AD-60)
- **Onde**: `public/academia/index.html`, `conteudos-academia/js/app.js` (+ pacote público regenerado), `src/components/academia-frame.tsx`.
- **Como estava**: o cabeçalho do curso já seguia o padrão da ALIADA (C155), mas o botão de tema ficava `hidden` dentro da ALIADA (AD-56) — o tema só mudava pelo alternador do ambiente.
- **Como ficou (AD-60)**: o botão sol/lua fica VISÍVEL no cabeçalho do curso, no mesmo padrão do `ThemeToggle` da ALIADA (ícone 24 px em botão de 44 px, à direita das ações, com a faixa âmbar de 2 px abaixo). Dentro da ALIADA o botão NÃO grava tema local: envia `aliada-academia-tema-pedido` por postMessage e o quadro alterna a classe `dark` no `<html>` e grava `aliada_theme_preference` (exatamente a mesma via do alternador da ALIADA) — a autoridade do tema continua na ALIADA e o novo tema volta ao quadro pelo canal `aliada-academia-tema`, sem recarregar. Fora da ALIADA (uso direto, bloqueado na prática) o comportamento autônomo anterior se mantém. A nota de "Aparência" em Ajustes passa a apontar para o botão do cabeçalho.
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C157. Hambúrguer + gaveta do menu lateral no mobile de ALIADA e ZELO (P1 — pedido do produto)
- **Onde**: `src/components/shell.tsx` (`AppHeader` com `onMenuAbrir`; novos `useGruposNav`, `ListaNav` e `GavetaMobile`).
- **Como estava**: no mobile (<1024px) a ALIADA e o ZELO tinham só o menu do rodapé (TabBar) e a tela "Mais" — não havia caminho à lista completa de navegação sem trocar de tela, enquanto a ACADEMIA tinha gaveta própria.
- **Como ficou**: o cabeçalho ganha o botão hambúrguer (44 px, `lg:hidden`) que abre a **gaveta à esquerda com a MESMA lista da sidebar desktop** — os grupos foram extraídos para `useGruposNav` (badges, ausências estruturais e estado ativo idênticos) e são renderizados pela `ListaNav` compartilhada pelos dois caminhos. Fechamento por cortina, Esc ou escolha de destino (mesmo padrão da gaveta da Administração, C146). **O menu do rodapé (TabBar) permanece inalterado e as páginas não mudam de composição** (a gaveta é overlay). No desktop (≥1024px) nada muda — sidebar fixa como antes.
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C158. Conclusão da formação: código único, página de parabéns e certificado com download em PDF (P1 — pedido do produto)
- **Onde**: `conteudos-academia/js/app.js` (elegibilidade, emissão, rota `#/certificado`, cartão "Formação concluída" no início), `public/academia/css/estilos.css` (herói de parabéns + cartão do certificado), `src/components/academia-frame.tsx` (registro via postMessage), `src/lib/types.ts`/`store.ts`/`seed.ts` (coleção nova `certificados`; **DB_VERSION 7→8**), `src/lib/certificado.ts` (novo), `src/app/aliada/certificado/page.tsx` (novo), `package.json` (`jspdf` 4.2.1) e rotas em `src/lib/routes.ts`.
- **Critério do produto implementado** (conferido a cada etapa, na importação de progresso e na entrada do quadro): os **7 módulos** liberados; **todos os tópicos** com leitura registrada, **simulador respondido** e **flashcards completos**; **100% dos quizzes respondidos** com **≥90% de acertos** nas questões (111 perguntas no curso); **média geral > 7** (a classificação "excelente" do próprio curso). Plano que corta módulos (LIVRE/sobrescrita) não conclui — sem emissão.
- **Como ficou**: cumprido o critério, o curso gera o **código único** `LV-<ano>-XXXXXX` (alfabeto sem I/O/0/1; unicidade conferida no registro público), grava o certificado por conta e abre a página dedicada `#/certificado`: herói de parabéns + cartão do certificado com **nome completo, CPF (000.000.000-00), curso, data de conclusão, média e código de verificação com botão de copiar**, e o botão **"Baixar certificado em PDF"** — que abre a página formal `/aliada/certificado` em nova aba (postMessage `aliada-academia-certificado-pdf`), onde o **PDF A4 paisagem é gerado no próprio aparelho com jsPDF** (moldura dupla violeta/âmbar da marca, mesmos dados do documento, selo da Academia e a linha de validação online). Emissão **ÚNICA** por conta: revisitar, reimportar progresso ou reenvio da mensagem não regenera código nem data. O início ganha o cartão "Formação concluída" como caminho de volta ao documento.
- **Banco canônico**: o quadro recebe o certificado (`aliada-academia-certificado`) e grava em `db.certificados` (coleção nova; bancos persistidos preenchem a coleção vazia no merge do store). O item **"Certificado da Academia"** aparece no menu (grupo Assinatura, desktop e gaveta mobile) somente quando o certificado existe.
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C159. Promoção automática da conta para o Nível 3 do cadastro (P1 — pedido do produto)
- **Onde**: `src/components/academia-frame.tsx` (atualização do registro da profissional), exibida em `/aliada/nivel`.
- **Como ficou**: no ato da emissão, a conta recebe `nivel: 3` com `nivelMotivo` factual ("Formação Limpeza Visionária concluída na Academia ALIADA — certificado <código>") — o **critério objetivo de mérito** previsto na página de Nível e selos ("assinatura paga somada a critério objetivo de mérito ou atribuição manual auditada"). Idempotente: contas já no Nível 3 não são tocadas; a promoção não altera conferência documental (atributos independentes, A-49).
- **Status**: implementado; verificado ao vivo com a conta demonstrativa Ana (PRO Mensal, nível 2 → nível 3 com o motivo registrado).

#### C160. Página pública de validação online do certificado (P1 — pedido do produto)
- **Onde**: `src/app/publica/validar-certificado/page.tsx` (novo; `PublicShell`), `src/lib/certificado.ts` (registro público `aliada_certificados` em localStorage, leitura tolerante), link **"Validar certificado"** no rodapé público (`PublicShell`), rota registrada.
- **Como ficou**: **sem sessão**, qualquer pessoa informa o código (normalizado: maiúsculas/minúsculas e espaços nas bordas) e a página confirma — **"Certificado válido · Autêntico"** com nome completo, curso, data de conclusão, aproveitamento e **CPF mascarado** (`***.123.456-**`, privacidade na exibição pública); código inexistente recebe mensagem factual ("Certificado não encontrado"), sem erro de aplicação. O registro público é gravado no ato da emissão (upsert por código) e também alimenta a checagem de unicidade na geração.
- **Escopo factual**: a validação cobre o aparelho/navegador em que o certificado foi emitido (armazenamento local — o aplicativo não tem backend); a página enuncia exatamente o que o serviço confirma (somente certificados da Academia ALIADA).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Botão de tema visível no cabeçalho da ACADEMIA (mobile e desktop), padrão ThemeToggle da ALIADA | ok (capturas `158-academia-desktop-claro-v2`, `158-academia-escuro-mobile`) |
| Toque no botão dentro do quadro alterna o tema nos dois lados (iframe `data-theme` + `html.dark` + preferência gravada), sem recarregar | ok (claro→escuro e escuro→claro, desktop e mobile) |
| Hambúrguer visível no mobile de ALIADA e ZELO; oculto no desktop (display none ≥1024px) | ok |
| Gaveta com a mesma lista da sidebar (grupos, badges, Academia; "Certificado da Academia" quando existe); fecha por cortina, Esc ou escolha | ok (capturas `158-gaveta-aliada-mobile`, `158-gaveta-zelo-mobile`) |
| Menu do rodapé (TabBar, 5 itens) e composição das páginas inalterados | ok |
| Conclusão dentro do critério (37/37 lidos · 111/111 quizzes com 100% de acertos · 37/37 simuladores · 218/218 flashcards · média 10,0) abre a página de parabéns automaticamente | ok (captura `158-parabens-certificado-mobile`) |
| Certificado com nome completo, CPF formatado, curso, data de conclusão, média e código `LV-2026-CR2WE4` com botão de copiar | ok |
| "Baixar certificado em PDF" gera PDF A4 paisagem (jsPDF) com moldura violeta/âmbar, dados e selo | ok (arquivo `certificado-limpeza-visionaria-LV-2026-CR2WE4.pdf`, 1 página, texto conferido) |
| Promoção no ato da emissão: nível 2 → 3 com motivo factual na página "Nível e selos" | ok |
| "Certificado da Academia" aparece no menu somente com certificado emitido | ok |
| `/aliada/certificado`: prévia formal + dados + download; estado vazio factual sem certificado | ok (capturas `158-certificado-react-claro2`) |
| `/publica/validar-certificado`: código válido (inclusive em minúsculas) → válido com CPF mascarado; código inexistente → mensagem factual | ok (capturas `158-validar-valido`, `158-validar-invalido`) |
| Regressão C147 (clique nos módulos alterna os tópicos) e tópico abre com trilha | ok |
| `eslint` e `tsc --noEmit` nos arquivos alterados | ok (0 erros em `src/`) |
| Pacote protegido regenerado e redeployado (`construir_pacote.js`; pacote `41227fef`) | ok |
| Seed canônico preservado (DB_VERSION 8 — coleção `certificados` nova e vazia no seed; bancos persistidos preenchem no merge) | ok |
| Evidência da passada | capturas em `download/evidencia-158/` |

---

## [2.24.0] — 2026-12-04 · Vigésima sétima passada ("Excluir conta" para a página Dados da conta, cores do menu lateral = ACADEMIA, fontes padronizadas verificadas e ACADEMIA com os cabeçalhos da ALIADA — AD-59)

Pedido do produto em quatro pontos: (1) nos menus dos ambientes ALIADA e ZELO, o item "Excluir conta" sai dos menus e passa a viver na página "Dados da conta"; (2) os menus laterais de ALIADA e ZELO passam a usar as mesmas cores do menu lateral da ACADEMIA, no claro e no escuro; (3) verificar que ALIADA, ZELO e ACADEMIA usam fontes padronizadas e iguais; (4) a ACADEMIA passa a usar o cabeçalho fixo de menu e o cabeçalho de página da ALIADA (tanto no menu lateral quanto na página), com o texto "Limpeza Visionária / Academia ALIADA · Curso Prático · Nível 1" movido para o topo da página, abaixo do cabeçalho, antes de "Bem-vinda…". Definição no ADENDO: AD-59 (emenda ao AD-56, cabeçalhos da ACADEMIA); implementação abaixo.

### Registros da passada

#### C152. "Excluir conta" fora dos menus de ALIADA e ZELO — item passa a viver na página "Dados da conta" (P2 — pedido do produto)
- **Onde**: `src/components/shell.tsx` (grupos "Conta" das sidebars ALIADA e ZELO), `src/app/aliada/mais/page.tsx`, `src/app/zelo/mais/page.tsx`, `src/app/aliada/conta/page.tsx`, `src/app/zelo/conta/page.tsx`.
- **Como estava**: "Excluir conta" (fluxo C-19) aparecia como último item do grupo "Conta" no menu lateral dos dois ambientes **e** na lista da página "Mais" — dois caminhos de menu para um fluxo destrutivo de confirmação alta.
- **Como ficou**: o item saiu dos dois menus (lateral e "Mais"); a página "Dados da conta" (C-18a) ganha, como último cartão, o bloco "Excluir conta" com descrição factual do que o pedido faz (protocolo, saída imediata da busca, o que permanece e por quanto tempo) e o botão de contorno em cor destrutivo que abre `/aliada/excluir-conta` (e `/zelo/excluir-conta` no contratante). O fluxo C-19 em si não muda; a rota segue existindo (o item só muda de lugar).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C153. Menu lateral de ALIADA e ZELO com o esquema de cores do menu lateral da ACADEMIA — claro e escuro (P2 — pedido do produto)
- **Onde**: `src/components/shell.tsx` (`Sidebar`), `src/app/globals.css` (token novo `--menu-ativo`).
- **Como estava**: a sidebar usava fundo `--elevated` (branco/#3d2e57), itens inativos em `--muted-foreground` e o item ativo como **pílula sólida** `bg-primary-forte` com texto branco — diferente do menu da ACADEMIA, que usa fundo `--superficie`, itens no texto cheio e ativo em **pílula suave** com texto primário no claro e **dourado no escuro** (`[data-theme="escuro"] .lateral-item.ativo`).
- **Como ficou**: fundo da sidebar `bg-surface` (`#f3f1f7` claro / `#2a1f3d` escuro — mesmos valores da ACADEMIA), itens inativos no texto cheio (`text-foreground`) com hover em `bg-elevated` (na ACADEMIA o hover é `--superficie`, invisível sobre o próprio fundo da lateral; o elevada é o equivalente visível na mesma paleta — é o fundo da gaveta mobile da própria ACADEMIA), item ativo em `bg-menu-ativo` (token novo `--menu-ativo`: `#ede7f5` claro / `#35294d` escuro — os valores exatos de `--cor-primaria-suave` da ACADEMIA) com texto `text-primary` no claro e `text-amber` no escuro (`#e8b86a` — o mesmo dourado da regra escura da ACADEMIA; valores medidos ao vivo: `rgb(53,41,77)` no fundo e `rgb(232,184,106)` no texto). O cabeçalho da marca na sidebar segue no padrão AD-22 (fundo, borda e faixa de marca), igual ao novo cabeçalho da lateral da ACADEMIA (C155). Cada ambiente mantém seu matiz de marca no texto ativo (ALIADA violeta #6b4c9a; ZELO #8b6bc4), como o restante do tema por ambiente (AD-51).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C154. Fontes dos três ambientes verificadas — Montserrat (títulos) + Open Sans (corpo) iguais em ALIADA, ZELO e ACADEMIA (registro de verificação)
- **Onde**: `src/app/layout.tsx` (carregamento @fontsource), `src/app/globals.css` (pilha `--font-sans`/`--font-heading`), `public/academia/css/estilos.css` (`--fonte-titulo`/`--fonte-corpo` + woff2 locais).
- **Verificação**: os três ambientes já usam a mesma dupla da marca — Montserrat para títulos e Open Sans para corpo. ALIADA/ZELO carregam `@fontsource/montserrat 500/600/700` e `@fontsource/open-sans 400/600` com pilha `"Open Sans", ui-sans-serif, system-ui` / `"Montserrat", ui-sans-serif, system-ui`; a ACADEMIA carrega as versões variáveis woff2 da pasta `fontes/` com pilha `"Montserrat", "Segoe UI", system-ui` / `"Open Sans", "Segoe UI", system-ui`. Os pesos usados na base (400/500/600/700) estão cobertos nos dois carregamentos; a base não usa itálico nem serif/mono fora de códigos (`font-mono` em dados). Conferência ao vivo: `computed font-family` do corpo e dos títulos em ALIADA, ZELO e ACADEMIA = Open Sans / Montserrat nos três. **Nenhuma divergência de família; nenhuma alteração de código necessária nesta frente** — o ajuste de tamanho de texto da ACADEMIA (14/16/18 px em Ajustes) é recurso do curso, não diferença de fonte.
- **Status**: verificado (sem mudança de código).

#### C155. ACADEMIA com o cabeçalho fixo de menu e o cabeçalho de página da ALIADA — marca do curso movida para o topo da página (P1 — pedido do produto; AD-59)
- **Onde**: `public/academia/index.html` (estrutura do topo e da lateral), `public/academia/css/estilos.css` (topo, marca, lateral, tipografia de página), `conteudos-academia/js/app.js` (selo do curso na página inicial) e pacote público regenerado (`app.min.js`/`conteudo.js` via `construir_pacote.js`).
- **Como estava**: o curso mantinha cabeçalhos próprios — topo fixo roxo (`--cor-primaria-solida`, 64 px) com o símbolo e o texto "Limpeza Visionária / Academia ALIADA · Curso Prático · Nível 1"; lateral iniciando direto nos itens de navegação (sem cabeçalho de marca, `sticky` abaixo do topo); h1 de página em 28 px.
- **Como ficou (AD-59)**:
  - **Cabeçalho fixo de menu**: topo no padrão AppHeader da ALIADA — fundo `var(--fundo)`, linha de 56 px, marca **"ALIADA"** em texto na cor primária (só no mobile; oculta no desktop), hambúrguer só no mobile e **faixa de 2 px âmbar `#E8B86A`** (AD-51). Botão de tema segue oculto dentro da ALIADA (AD-56).
  - **Menu lateral**: no desktop fica **fixo em altura integral** (padrão AD-14) com o **cabeçalho da marca "ALIADA"** no topo (mesmo padrão AD-22 da sidebar da ALIADA — mesma altura 56 px + faixa, fundo do ambiente, alinhado na mesma linha horizontal do cabeçalho do conteúdo); o topo passa a cobrir somente a coluna de conteúdo (`left: var(--largura-lateral)`). Na gaveta mobile o cabeçalho de marca não se repete (o topo já exibe a marca).
  - **Cabeçalho de página**: h1 no padrão ScreenTitle (Montserrat 700, 24 px mobile / 30 px ≥768px) e descrições no padrão Caption (14 px, cor secundária). O texto "Limpeza Visionária / Academia ALIADA · Curso Prático · Nível 1" virou o **selo do curso** (`.curso-selo`) no topo da página inicial, abaixo do cabeçalho e antes de "Bem-vinda…".
  - **Ajustes estruturais decorrentes**: `--altura-topo` 64→58 px (56 px de linha + 2 px de faixa); a faixa de progresso dos tópicos fica confinada à coluna de conteúdo (`left: var(--largura-lateral)` no desktop) e **não empurra mais a lateral** (removido o ajuste `body.com-faixa .lateral` do desktop); `.estrutura` compensa a largura da lateral fixa (`padding-left`).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| "Excluir conta" ausente do menu lateral ALIADA e do "Mais" (sessão profissional) | ok (`menuSemExcluir=true`; página "Mais" sem o item, com "Dados da conta" e "Sair" presentes) |
| "Excluir conta" ausente do menu lateral ZELO e do "Mais" (sessão contratante) | ok |
| Cartão "Excluir conta" na página "Dados da conta" ALIADA com botão de contorno destrutivo abrindo o fluxo C-19 | ok (captura `24-conta-aliada`; fluxo C-19 abre na etapa 1) |
| Cartão "Excluir conta" na página "Dados da conta" ZELO | ok (captura `24-zelo-conta`) |
| Sidebar ALIADA claro: fundo `#f3f1f7`, ativo em pílula `#ede7f5` com texto violeta `#6b4c9a` | ok (visual) |
| Sidebar ZELO escuro: valores computados = ACADEMIA (`rgb(42,31,61)` fundo, `rgb(53,41,77)` pílula, `rgb(232,184,106)` texto dourado) | ok (medido via `getComputedStyle`) |
| Fontes: corpo e títulos em ALIADA, ZELO e ACADEMIA = Open Sans / Montserrat (computed) | ok (sem alteração de código) |
| ACADEMIA desktop claro: topo com fundo do ambiente + faixa âmbar, marca só na lateral (AD-22), lateral fixa em altura integral | ok (captura `24-academia-claro`) |
| ACADEMIA escuro: cabeçalhos e tema sincronizados com a ALIADA ao vivo | ok (captura `24-academia-escuro`) |
| Selo "Limpeza Visionária / Academia ALIADA · Curso Prático · Nível 1" acima de "Bem-vinda, Marta" | ok (desktop e mobile — capturas `24-academia-claro`, `24-movel-claro`) |
| h1 no padrão ScreenTitle (24/30 px) e descrições no padrão Caption | ok |
| Faixa de progresso confinada à coluna de conteúdo no desktop; lateral não desloca | ok (captura `24-academia-topico-faixa`) |
| Clique nos módulos segue alternando os tópicos (regressão C147) | ok (toggle abre 3 tópicos e fecha) |
| Gaveta mobile da ACADEMIA sem marca duplicada e com todos os módulos acessíveis | ok (captura `24-movel-gaveta`) |
| Porteiro: contratante ZELO em `/aliada/academia` vê a mensagem factual (AD-50) | ok |
| Guarda de papel: sessão profissional em rota ZELO aguarda redirecionamento (comportamento pré-existente, não alterado nesta passada) | ok (observado; RequireAuth inalterado) |
| `eslint` e `tsc --noEmit` nos arquivos alterados | ok (0 erros) |
| Seed canônico preservado (versão 7; exames usam perfis de navegador descartáveis) | ok |
| Evidência da passada | capturas em `download/evidencia-152/` |

---

## [2.23.0] — 2026-12-04 · Vigésima sexta passada (ciclo de revisão visual da Academia integrada — claro/escuro × desktop/celular — validação da experiência final)

Pedido do produto após [2.22.0]: reiniciar o servidor de desenvolvimento e realizar o ciclo de revisão visual em `/aliada/academia` — claro e escuro, desktop e celular — para validar a experiência final; o que incomodar fica registrado para uma próxima passada. Registro C151 (verificação visual dos quatro quadrantes com as contas demonstrativas) e um item de polimento registrado para futuro. Nenhuma alteração de código nesta passada — a validação confirmou o estado entregue em [2.21.0]/[2.22.0].

### Registros da passada

#### C151. Ciclo de revisão visual da Academia integrada — quatro quadrantes (claro/escuro × desktop 1440×900 / celular 390×844) com as contas demonstrativas (registro de verificação)
- **Onde**: `/aliada/academia` ao vivo (servidor de desenvolvimento reiniciado antes do ciclo; Chromium real via agente de navegador; contas Marta — PRO Anual — e Renata — LIVRE; alternância de tema pela classe `dark` no `<html>`, mesma via usada pelo alternador da ALIADA).
- **Método**: percorrer os quatro quadrantes (desktop claro, desktop escuro, celular claro, celular escuro) verificando apresentação e comportamento; incluir o plano LIVRE no celular para validar o porteiro visualmente; conferir o rodapé do curso (marca d'água), a gaveta do hambúrguer (conteúdo e rolagem), o clique nos módulos (C147), o tópico aberto e a volta à gestão (C148) em ambos os temas.
- **Resultado**: **todos os quadrantes ok, zero erros de console/página em todo o ciclo** — página integrada full-bleed sem contêiner da ALIADA nos dois temas e nas duas larguras; menu lateral Início › Módulos e tópicos › Ajustes › **ALIADA** e rodapé mobile Início › Módulos › Ajustes › **ALIADA**; rodapé do curso "© 2026 ALIADA · Formação Limpeza Visionária — Conteúdo protegido. Distribuição proibida." **sem marca d'água** "LV-1 · 41227fef"; tema sincroniza ao vivo dentro da moldura (classe `dark` → `data-theme="escuro"` na hora, sem recarregar); clique em M1 expande os tópicos 1.1–1.3 (estado "Não lido") e o tópico abre com trilha, abas Teoria/Flashcards/Quiz/Simulador e leitura legível no escuro; botão "ALIADA" devolve à gestão (`/aliada/hoje`) sem novo login; plano LIVRE no celular: faixa factual "Seu plano atual libera o Módulo 1…" com "Ver planos", motor recebendo somente M1 ("3 tópicos em 1 módulo"; contagens 0/3 · 0/9 · 0/3 · 0/25), módulos 2–7 com cadeado e selo "Plano pago" na gaveta, cartão bloqueado "Este módulo está disponível para planos pagos da ALIADA." e "Ver planos" navegando por postMessage a `/aliada/assinatura`; gaveta do hambúrguer rola internamente até M7 (857px de conteúdo em 651px de gaveta, `overflow-y: auto`).
- **Status**: implementado (validação integral; o ciclo não encontrou defeito que impeça uso — um item de polimento ficou registrado abaixo).

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Desktop claro: moldura ocupa a viewport inteira, sem cabeçalho/título/contêiner da ALIADA ao redor | ok (captura `desktop-claro`) |
| Desktop claro: lateral Início › Módulos e tópicos › Ajustes › ALIADA, imediatamente antes de "Módulos do curso" | ok |
| Desktop claro: rodapé do curso sem marca d'água "LV-1 · 41227fef" | ok ("© 2026 ALIADA · Formação Limpeza Visionária — Conteúdo protegido. Distribuição proibida.") |
| Desktop escuro: tema alternado ao vivo alcança a Academia dentro da moldura sem recarregar | ok (classe `dark` no `<html>` → `data-theme="escuro"`; cartões, progresso e leitura com contraste correto) |
| Clique no módulo abre os tópicos (C147) e o tópico 1.1 abre com trilha e abas, legível no escuro | ok (1.1–1.3 com "Não lido"; Teoria/Flashcards/Quiz/Simulador) |
| Botão "ALIADA" (lateral) volta à gestão sem novo login | ok (postMessage → `/aliada/hoje`) |
| Celular claro: rodapé mobile Início › Módulos › Ajustes › ALIADA; hambúrguer abre a gaveta com a mesma navegação + módulos | ok (capturas `movel-claro`, `movel-claro-menu`) |
| Celular escuro: rodapé e gaveta com o tema sincronizado | ok (captura `movel-escuro`) |
| Gaveta rola internamente até o último módulo com M1 expandido | ok (`.lateral-rolagem` 857px/651px, `overflow-y: auto`; M7 alcançado por rolagem) |
| Plano LIVRE no celular: faixa factual + "Ver planos" do porteiro | ok (capturas `livre-claro`, `livre-menu-fim`) |
| Plano LIVRE: motor recebe somente M1 ("3 tópicos em 1 módulo"; contagens 0/3 · 0/9 · 0/3 · 0/25) | ok |
| Plano LIVRE: módulos 2–7 com cadeado, selo "Plano pago" na gaveta e cartão de bloqueio com "Ver planos" funcional | ok ("Ver planos" do cartão → postMessage → `/aliada/assinatura`) |
| Erros de console/página durante todo o ciclo (4 quadrantes + plano LIVRE) | ok (zero) |
| Evidência da passada | capturas em `download/evidencia-151/` (desktop claro + rodapé, desktop escuro + tópico, celular claro + gaveta, celular escuro, LIVRE claro + cartão bloqueado + gaveta no fim) |
| Servidor de desenvolvimento reiniciado antes do ciclo e deixado em execução ao final | ok (`.zscripts/dev.sh`, porta 3000) |

### Fora do escopo desta rodada (registrado para futuro)
- **Gaveta mobile sem indício visual de rolagem (P2)** — com M1 expandido, o fim da lista (M7) fica abaixo da dobra da gaveta e a rolagem interna funciona, porém sem qualquer sugestão visual de continuação (sem degradê/sombra na borda inferior); em telas mais baixas (ex.: 667px) uma parte maior da lista fica encoberta pelo rodapé mobile sem indício de que há mais conteúdo. Sugestão para a próxima passada: indício visual de continuação na borda inferior da gaveta quando houver conteúdo além da dobra, e/ou rolar a gaveta até o item ativo ao abrir (hoje ela abre no topo). Não incomoda o uso — o rodapé mobile e a página "Módulos e tópicos" cobrem os mesmos destinos — razão do registro como polimento, não como defeito.

---

## [2.22.0] — 2026-12-04 · Vigésima quinta passada (menus do curso com rótulo "ALIADA" abaixo de "Ajustes" — AD-58 — e exame completo da Academia: clique nos módulos restaurado e reinício com URL sincronizada)

Pedido do produto em quatro pontos sobre a Academia integrada ([2.21.0]/AD-56) e exame completo solicitado: (1) nos menus do ambiente ACADEMIA o texto deve ser **"ALIADA"** (não "Gestão ALIADA") e o item do menu lateral deve ficar **abaixo do item "Ajustes"**; (2) ao navegar pelos módulos — pelos menus laterais/gaveta e pela página "Módulos e tópicos" — **clicar nos módulos não abria os tópicos**; (3) conta demonstrativa de plano PRO não conseguia acessar tópicos de nenhum módulo (o Módulo 1 deve estar acessível sempre para todos os planos — LIVRE, PRO Mensal e PRO Anual — e os módulos 2 a 7 somente para PRO Mensal e PRO Anual); (4) exame completo de funcionalidades, contagens, registro de onde o usuário parou, botões, ações e registros. Definição no ADENDO: AD-58 (emenda ao AD-56, menus do curso); implementação abaixo.

### Registros da passada

#### C147. `ReferenceError` no clique dos módulos — nenhum módulo expandia e os tópicos ficavam inalcançáveis (P1 — relato do produto; exame)
- **Onde**: fonte de edição `conteudos-academia/js/app.js` (manipulador `data-acao="modulo-toggle"`) e pacote público `public/academia/js/app.min.js` (rebuild).
- **Como estava**: o manipulador do clique gravava o acordeão com `salvar(K_EXP, EXPANDIDOS)` — **`K_EXP` não existe** no escopo (as chaves de armazenamento usam as funções `kProg()/kExp()/kUlt()/kUltAba()`, com sufixo da usuária). Cada clique em cabeça de módulo lançava `ReferenceError: K_EXP is not defined`, abortava o manipulador antes de `renderLateral()`/`render()` e **nenhum módulo expandia** — nem no acordeão da vista "Módulos e tópicos", nem no menu lateral (desktop) nem na gaveta (mobile): os tópicos ficavam inalcançáveis pelo caminho principal de navegação, em qualquer plano (inclusive PRO com os 7 módulos liberados). As rotas por hash (`#/modulo/N`, `#/topico/x.y`) não eram afetadas porque usam `kExp()` — o botão "Começar pelo Módulo 1"/"Abrir módulo" funcionava, mascarando o defeito do clique direto.
- **Como ficou**: `salvar(kExp(), EXPANDIDOS)` — o clique alterna o módulo, persiste a expansão na chave por usuária (`aliada_academia_expandido_pro_<id>`) e re-renderiza a vista/lateral; rebuild do pacote protegido regenerou `app.min.js` sem a referência quebrada (`K_EXP` com zero ocorrências no bundle implantado).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C148. Rótulo e posição do item de volta à gestão nos menus do curso — "ALIADA" e abaixo de "Ajustes" (P1 — pedido do produto; AD-58, emenda ao AD-56)
- **Onde**: `public/academia/index.html` (menus lateral e mobile do rodapé do curso).
- **Como estava** (após [2.21.0]/C143): o item de volta à gestão tinha o rótulo **"Gestão ALIADA"** e ficava como **primeiro item** do menu lateral interno, acima de "Início"; no rodapé mobile era o 4º item com o mesmo rótulo longo.
- **Como ficou** (AD-58): rótulo curto **"ALIADA"** nos dois itens; no menu lateral o item passa a ficar **abaixo de "Ajustes"** — ordem final: Início › Módulos e tópicos › Ajustes › **ALIADA** (4º item, imediatamente antes da seção "Módulos do curso"); no rodapé mobile mantém-se o 4º item (Início › Módulos › Ajustes › **ALIADA**). Comportamento inalterado (`data-acao="ir-aliada"` → postMessage `aliada-academia-navegar` → `/aliada/hoje` sem novo login) e visibilidade somente quando aberta pela ALIADA. O cabeçalho do topo do curso continua só com a marca e o botão de tema (oculto dentro da ALIADA).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C149. Reinício do progresso deixava URL e vista dessincronizadas — item "Ajustes" do menu deixava de responder (P2 — exame)
- **Onde**: fonte de edição `conteudos-academia/js/app.js` (manipulador `#modal-confirmar`) e pacote público (rebuild).
- **Como estava**: ao confirmar "Reiniciar todo o progresso" a partir de **#/ajustes**, a vista voltava ao Início por `render()` direto, mas a **URL continuava `#/ajustes`** — clicar em "Ajustes" no menu não disparava `hashchange` (mesma URL) e a tela não mudava; recarregar também reabria Ajustes com a vista dessincronizada da posição real.
- **Como ficou**: o reinício sincroniza a URL sem disparar `hashchange` (`history.replaceState(null, '', '#/inicio')` antes do `render()`) — URL e vista voltam juntas ao Início (especificação §7.4), e o menu volta a responder normalmente.
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C150. Exame completo da Academia com as contas demonstrativas — bateria de 152 verificações (registro de verificação)
- **Onde**: scripts de verificação `scripts/exame_academia_a.mjs`, `scripts/exame_academia_b.mjs`, `scripts/exame_academia_c.mjs` (Playwright/Chromium real contra o servidor local) e capturas `scripts/capturas_exame.mjs`.
- **O que cobre**: contrato do pacote decodificado (7 módulos · 37 tópicos · 111 perguntas de quiz (3 por tópico) · 218 flashcards · 37 simulações; correta dentro das letras; justificativa; avaliações `ideal|atencao|errada`); regra de planos ponta a ponta (Marta PRO Anual e Ana PRO Mensal → 7 módulos; Renata LIVRE → somente Módulo 1 com 6 cadeados, "Ver planos" → `/aliada/assinatura`, deep link `#/topico/2.1` → visão de bloqueio sem renderizar conteúdo e sem registrar retomada; Juliana → nota factual de conferência + somente Módulo 1; visitante → `/aliada/entrar?next=`; contratante ZELO → mensagem factual sem troca de ambiente); página integrada (moldura ocupando a viewport inteira, sem sidebar/tabbar/header da ALIADA); menus (Início › Módulos e tópicos › Ajustes › ALIADA; rodapé mobile idem; item "Academia" da ALIADA imediatamente abaixo de "Solicitações"); ciclo completo de tópico (leitura com toast e desmarque, flashcards com contador no ato e retomada na carta não vista, quiz com caminhos de erro (50) e de acerto (100) — nota final 10,0 "Excelente" — e simulador com melhor decisão e "Explorar outra decisão"); fórmula de progresso 40/30-15/20/10 validada contra o percentual exibido (faixa fixa, lateral e cartões); contagens do início (0/37, 0/111, 0/37, 0/218 → 3/111 após os acertos); registro de onde o usuário parou (`kUlt`/`kUltAba`) com "Continuar de onde parei" retomando o último tópico **na última aba** e flashcards inicializando com o progresso salvo; sequência linear cruzando módulos (1.3 → 2.1; 7.8 → "Concluir jornada"); trilha com etapa ativa (`aria-current`); busca no curso com deep link de glossário abrindo o termo; Ajustes dentro da ALIADA (tema é autoridade da ALIADA — sem rádios próprios; tamanho de texto 18 px persistido; exportar/importar progresso com tema `null` no backup; reinício com modal, foco em Cancelar, Escape e toast); tema ao vivo (ALIADA escura/clara → Academia segue na hora); volta à gestão pelo item "ALIADA" no desktop e no rodapé mobile; Administração (sidebar fixa, hambúrguer mobile com 22 rotas do SuperAdmin, rodapé preservado, Escape fecha); **zero erros de console/página em toda a bateria**.
- **Resultado**: **152/152 verificações ok** (72 + 50 + 30), 0 falhas; marca d'água "LV-1 · 41227fef" ausente de toda a UI; `LV_CONTEUDO_META` preservado para rastreabilidade; `eslint` sem erros.
- **Status**: implementado (execução integral registrada na tabela abaixo).

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Pacote decodificado: 7 módulos · 37 tópicos · 111 perguntas · 218 flashcards · 37 simulações; correta dentro das letras; justificativa presente; avaliações válidas | ok (decodificação XOR+Base64 no exame, igual ao runtime) |
| Bundle sem a referência quebrada (`K_EXP` = 0 ocorrências) | ok (grep no `app.min.js` implantado) |
| Clique nos módulos abre os tópicos (acordeão, lateral e gaveta) e a expansão persiste por usuária | ok (Marta: módulo 2 expande com 4/4 tópicos; `aliada_academia_expandido_pro_marta` = [2] → [3]; alternar abre/fecha persistido) |
| Conta PRO acessa os tópicos de todos os módulos | ok (Marta PRO Anual e Ana PRO Mensal: 0 bloqueados, 37 tópicos em 7 módulos) |
| Regra de planos: LIVRE → somente Módulo 1 (6 cadeados, bloqueio sem renderizar conteúdo, sem retomada); sobrescrita Juliana → M1 + nota de conferência | ok (Renata e Juliana verificadas ponta a ponta) |
| Menus do curso: Início › Módulos e tópicos › Ajustes › ALIADA (lateral) e Início › Módulos › Ajustes › ALIADA (rodapé 375px) | ok (ordem medida no DOM; rótulo "ALIADA" sem "Gestão" em qualquer tela) |
| Volta à gestão sem novo login (lateral desktop e rodapé mobile) | ok (postMessage → `/aliada/hoje`; sessão preservada) |
| "Academia" na navegação da ALIADA imediatamente abaixo de "Solicitações" | ok (Solicitações › Academia adjacente no DOM) |
| Página integrada sem contêiner (moldura 1280×800 = viewport; sem sidebar/tabbar/header; PRO sem faixa) | ok (geometria medida; captura 01) |
| Ciclo do tópico 1.1 completo: leitura (toast), flashcards (contador no ato; cards=1), quiz (50 e 100), simulador (decisão + explorar) | ok (todos os registros em `aliada_academia_progresso_pro_marta`) |
| Fórmula de progresso 40/30-15/20/10 igual ao exibido (faixa fixa e lateral) | ok (2% calculado = 2% exibido com o estado do tópico) |
| Quiz: caminho de erro (50, explicação vermelha) e de acerto (100, "Concluído com acerto", média 10,0 Excelente) | ok (50 na Parte A; 100×3 na Parte C por tentativas adaptativas) |
| Retomada: "Continuar de onde parei" abre o último tópico na última aba (2.2/flash); flashcards retomam na carta não vista com as viradas salvas | ok (antes e depois de recarregar a página) |
| Sequência linear: 1.3 → Próximo = 2.1; 7.8 → "Concluir jornada"; trilha com `aria-current` | ok |
| Busca no curso: tópicos e glossário; termo abre o tópico com o `details` aberto | ok ("Mentalidade" e "Limpeza Visionária") |
| Ajustes: sem rádios de tema dentro da ALIADA; fonte 18px persistida; exportar (JSON datado, tema null) / importar (restaura 1.1); reinício com modal (foco em Cancelar, Escape, toast) | ok |
| Reinício sincroniza URL e vista (hash `#/inicio` com Início renderizado; menu "Ajustes" volta a responder) | ok (hash e vista medidos após o reset) |
| Tema ao vivo: ALIADA escura → frame `data-theme="escuro"`; clara → `"claro"` | ok |
| Porteiro: visitante → `/aliada/entrar?next=`; contratante ZELO → mensagem factual sem troca de ambiente | ok |
| Administração: sidebar `position: fixed`, cabeçalho visível após rolar; mobile com hambúrguer (gaveta com 22 rotas do SuperAdmin) e rodapé de 5 itens preservado; Esc fecha | ok (capturas 05–07) |
| Marca d'água "LV-1 · 41227fef" ausente da UI; `LV_CONTEUDO_META` preservado em `conteudo.js` | ok |
| Erros de console/página em toda a bateria | ok (zero) |
| `eslint` nos arquivos da base | ok (0 erros) |
| Evidência da passada | `scripts/exame_academia_{a,b,c}.mjs` — **152/152 verificações, 0 falhas**; capturas em `/tmp/render/` (01-academia-integrada-desktop, 02-modulos-acordeao-desktop, 03-academia-mobile-375, 04-academia-gaveta-mobile, 05-admin-mobile-topo, 06-admin-gaveta-mobile, 07-admin-desktop-sidebar) |
| Seed canônico restaurado ao final da verificação | ok (exames rodam em contextos de navegador descartáveis; o armazenamento real do usuário não é tocado) |

---

## [2.21.0] — 2026-12-04 · Vigésima quarta passada (Academia como página integrada da ALIADA — AD-56 — e Administração com menu lateral fixo + hambúrguer mobile — AD-57)

Pedido do produto em cinco pontos sobre a Academia integrada em [2.20.0]/AD-55 e a navegação da Administração: (1) a página `/aliada/academia` mostrava o curso dentro de um contêiner visual (cabeçalho do app + título + moldura com borda dentro da largura do conteúdo) — a Academia deve ser a página integrada, sem contêiner; (2) o botão "Gestão ALIADA" do cabeçalho do topo do curso deve ir para o menu lateral e para o menu mobile do rodapé do curso; (3) o código de rastreio do pacote "LV-1 · 41227fef" (marca d'água estrutural) aparecia na base da tela e deve sair da UI; (4) no ambiente ALIADA, o item de navegação "Academia" deve ficar abaixo de "Solicitações"; (5) na Administração, o cabeçalho do menu lateral deveria ficar fixo na rolagem e o menu mobile precisava de acesso às demais rotas via hambúrguer no topo, sem remover o menu do rodapé. Definições no ADENDO: AD-56 (emenda ao AD-55) e AD-57 (inclusão à §A1.3); implementação abaixo.

### Registros da passada

#### C142. Página `/aliada/academia` dentro de contêiner visual — Academia não era a página integrada (P1 — pedido do produto; AD-56)
- **Onde**: `src/app/aliada/academia/page.tsx`, `src/components/academia-frame.tsx`.
- **Como estava**: a página renderizava `AppHeader` (cabeçalho da ALIADA com tema), bloco de título ("Academia") + legenda, cartões de aviso e a moldura do curso como `iframe` com `rounded-xl border border-border` e altura calculada (`calc(100dvh-13rem)`) dentro de `max-w-5xl` — o curso aparecia como uma caixa dentro da página, não como a página.
- **Como ficou** (AD-56): coluna única em altura de tela (`h-dvh`) — faixa compacta do porteiro (aviso de assinatura rebaixada em `bg-amber-soft` ou nota de plano em `bg-surface`, com botão "Ver planos" quando aplicável) e, abaixo, a moldura ocupando o restante exato da viewport (`min-h-0 flex-1` + iframe `block h-full w-full border-0`), sem cabeçalho, título, bordas nem margens. Porteiro mantido integralmente: sessão, guarda ZELO (mensagem factual em página centrada), regra de plano, módulos e tema por postMessage. A mensagem da guarda ZELO também saiu do contêiner (página centrada sem `AppHeader`).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C143. Botão "Gestão ALIADA" no cabeçalho do topo do curso — movido para o menu lateral e para o menu mobile do rodapé do curso (P1 — pedido do produto; AD-56)
- **Onde**: `public/academia/index.html`, `public/academia/css/estilos.css`, fonte de edição `conteudos-academia/js/app.js` (rebuild do pacote: `app.min.js`).
- **Como estava**: o acesso de volta à gestão era um botão (`#btn-gestao-aliada`, `.btn-gestao`) no cabeçalho do topo do curso, exibido pela configuração postMessage; menus lateral e do rodapé tinham só destinos internos do curso (Início, Módulos, Ajustes).
- **Como ficou** (AD-56): botão removido do cabeçalho (o topo do curso fica só com marca e menu) e o acesso passa a existir como dois itens com o mesmo rótulo e comportamento (`data-acao="ir-aliada"` → postMessage `aliada-academia-navegar` → `/aliada/hoje` sem novo login): **item fixo "Gestão ALIADA" como primeiro item do menu lateral interno** e **item "Gestão ALIADA" como 4º item do menu mobile do rodapé**. Os dois nascem `hidden` e aparecem somente quando a Academia abre pela ALIADA (removidos os `hidden` em `aplicarConfigAliada`, que agora trata `lateral-gestao-aliada` e `inferior-gestao-aliada`); fora da ALIADA permanecem escondidos (aviso de origem mantido). CSS: reset de `button` para os padrões `.lateral-item`/`.inferior-item` (fundo transparente, borda 0, largura integral, fonte do corpo) e regra `[hidden] { display: none }` para os itens; bloco `.btn-gestao` removido.
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C144. Marca d'água "LV-1 · 41227fef" renderizada na base da tela — removida da UI (P2 — pedido do produto; AD-56)
- **Onde**: `public/academia/index.html`, `public/academia/css/estilos.css`, fonte `conteudos-academia/js/app.js` (rebuild).
- **Como estava**: o bloco de proteção Fase 1 preenchia `#marca-dagua` com `LV-<fase> · <pacote>` ("LV-1 · 41227fef"), fixo no canto inferior (`opacity 0.55`, não selecionável).
- **Como ficou** (AD-56): elemento, regra CSS (`.marca-dagua`) e bloco de preenchimento em `app.js` removidos da fonte de edição e do pacote público — o identificador do pacote segue embutido em `js/conteudo.js` (`window.LV_CONTEUDO_META`) para rastreabilidade, sem renderização. Camadas de proteção restantes intocadas (rodapé de direitos autorais, bloqueio de seleção/contexto sobre o conteúdo, pacote codificado, sem interceptação de teclado — WCAG AA mantida).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C145. Item "Academia" do conjunto de navegação da ALIADA no grupo errado — movido para abaixo de "Solicitações" (P2 — pedido do produto; AD-56)
- **Onde**: `src/components/shell.tsx` (sidebar desktop), `src/app/aliada/mais/page.tsx` (página Mais).
- **Como estava**: o item "Academia" ficava no grupo "Assinatura" da sidebar (ao lado de "Minha Assinatura") e no grupo "Assinatura" da página Mais.
- **Como ficou** (AD-56): **sidebar** — item no grupo **"Núcleo"**, imediatamente abaixo de "Solicitações" (Hoje, Agenda, Orçamentos, Clientes, Solicitações, Academia); **Mais** — item no grupo **"Solicitações e reputação"**, abaixo de "Caixa de solicitações" e antes de "Avaliações" (paridade sidebar ↔ Mais do padrão AD-14). Rótulo "Academia" e ícone capelo mantidos; visibilidade para toda profissional logada inalterada.
- **Status**: implementado; verificação ao vivo na tabela abaixo.

#### C146. Administração: cabeçalho do menu lateral rolava com a página e o mobile não acessava as demais rotas — sidebar fixa + hambúrguer no topo (P1 — pedido do produto; AD-57)
- **Onde**: `src/components/shell.tsx` (`AdminShell` + novo `AdminListaRotas`).
- **Como estava**: a sidebar da Administração participava do fluxo de rolagem (`md:flex` no fluxo flex) — rolar o conteúdo levava o cabeçalho "Administração" para fora da tela; no mobile, só o menu do rodapé (5 destinos fixos) — as demais rotas do papel (conferência/licenças para além da fila, moderação, catálogo, portão, financeiro, cache, incidentes, mural, administradores…) ficavam inalcançáveis em celular, sem filtro por papel no rodapé.
- **Como ficou** (AD-57): **sidebar fixa** — `md:fixed md:inset-y-0 md:left-0 md:z-30` (altura integral, padrão AD-14) com rolagem interna (`min-h-0 flex-1 overflow-y-auto`) e conteúdo compensando a coluna (`md:ml-64`); o cabeçalho "Administração" fica permanentemente visível. **Hambúrguer mobile** — botão no topo do cabeçalho (`md:hidden`, `aria-expanded`/`aria-controls`) abre gaveta (`fixed inset-0 z-50`, cortina `bg-black/50` como no Modal do kit) com **todas as rotas visíveis ao papel**: Painel + grupos §A1.3 + "Sair", renderizadas por um componente único (`AdminListaRotas`) compartilhado com a sidebar — mesma visibilidade por papel (itens sem permissão não renderizados, 404 na rota) e mesmo estado ativo. Fecha ao escolher destino, no Esc (listener de teclado) e na cortina; **o menu do rodapé permanece inalterado**. No desktop (≥768px) a gaveta não existe.
- **Status**: implementado; verificação ao vivo na tabela abaixo.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Academia: moldura ocupa a página inteira (x=0, y=0, 1440×900; sem borda/cantos; `header` da ALIADA ausente no DOM) | ok (geometria medida ao vivo, Marta PRO Anual) |
| Academia: "Gestão ALIADA" como 1º item do menu lateral interno e 4º do rodapé mobile (375×812, item ≥44px) | ok (`lateral-gestao-aliada` oculto→visível pela config, ordem 0; `inferior-gestao-aliada` ordem 3; itens do rodapé: Início, Módulos, Ajustes, Gestão ALIADA) |
| Academia: botão do cabeçalho do topo removido do DOM e do CSS | ok (`#btn-gestao-aliada` inexistente; `.btn-gestao` sem regra; topo só com marca) |
| Academia: "LV-1 · 41227fef" ausente da UI | ok (`#marca-dagua` removido; "41227fef" ausente do texto do frame; bundle regenerado sem o bloco; `LV_CONTEUDO_META` segue em `conteudo.js`) |
| Academia: clique em "Gestão ALIADA" (lateral) volta a `/aliada/hoje` sem novo login | ok (postMessage → navegação; sessão preservada) |
| Academia: "Ver planos" de módulo bloqueado segue a `/aliada/assinatura` (Renata LIVRE — 6 módulos com cadeado) | ok (postMessage `ver-planos` → `/aliada/assinatura`) |
| Academia: faixa factual do porteiro + moldura preenchem o restante exato | ok (Renata: faixa "Nota de plano" 61px + iframe 839px = 900px; Marta: iframe 900px sem faixa) |
| Academia: guarda ZELO factual sem troca de ambiente e sem abrir o curso | ok (Carlos: h1 "Área exclusiva para profissionais ALIADA.", iframe não abre) |
| Academia: tema do porteiro chega ao quadro (claro/escuro ao vivo) | ok (preferência dark → frame `data-theme="escuro"`, fundo rgb(21,16,30); claro → `data-theme="claro"`) |
| ALIADA: sidebar Núcleo = Hoje, Agenda, Orçamentos, Clientes, Solicitações, Academia (adjacente, sem item em Assinatura) | ok (ordem medida no DOM: iSol=4, iAca=5) |
| ALIADA: Mais — Academia abaixo de "Caixa de solicitações", antes de "Avaliações" | ok (grupo "Solicitações e reputação" = solicitacoes, academia, avaliacoes) |
| Admin: sidebar `position: fixed` altura 900=vh; após rolar 2000px, cabeçalho "Administração" visível (y=14) | ok (desktop 1440×900) |
| Admin mobile: hambúrguer no topo abre gaveta com 22 rotas do SuperAdmin (Painel + grupos + rotas fora do rodapé) | ok (`aria-controls="menu-admin-mobile"`; inclui Conferência documental, Licenças, Denúncias, Catálogo, Mural, Administradores…) |
| Admin mobile: menu do rodapé preservado e funcional (clique em "Filas" → `/admin/filas/conferencia`) | ok (Painel, Filas, Atend., Trilha, Comercial) |
| Admin: gaveta fecha ao escolher destino (navegou a `/admin/incidentes` e fechou), no Esc e na cortina; desktop sem gaveta, conteúdo compensa a coluna (x=256) | ok |
| Regressão: 10 rotas tocadas → 200 (hoje, mais, academia, agenda, assinatura, buscar ZELO, admin dashboard/incidentes/filas, academia/index.html); dev.log sem erros | ok (10/10) |
| `tsc --noEmit` e `eslint` nos arquivos alterados | ok (0 erros em `src/`; erros pré-existentes fora de `src/` apenas) |
| Pacote protegido regenerado da fonte e sincronizado | ok (`bun scripts/construir_pacote.js` em `conteudos-academia/`: contrato 7·37·111·218·37; `app.min.js` e `conteudo.js` idênticos ao implantado) |
| Evidência da passada | `scripts/auditoria-contraste/verificacao-academia-admin-221.tsv` — **20/20 verificações, 0 falhas**; capturas em `/tmp/render/` (academia-integrada-desktop, academia-integrada-mobile, academia-escuro, academia-guarda-zelo, admin-mobile-topo, admin-mobile-gaveta) |
| Seed canônico restaurado ao final da verificação | ok (armazenamento do navegador de teste limpo; próximo visitante recebe o seed v7 do código) |

---

## [2.20.0] — 2026-11-28 · Vigésima terceira passada (links "Esqueci minha senha" e "Criar conta" no cartão de formulário da entrada ZELO — espelho C-01/C-02, item em aberto aprovado pelo produto)

Pedido do produto: revisar as capturas de evidência de [2.18.0] (`download/evidencia-218`) e seguir para o item ainda em aberto registrado no plano — os links "Esqueci minha senha" e "Criar conta" no cartão de formulário do ZELO, que aguardavam decisão. As capturas revisadas confirmam a diferença: o cartão da ALIADA exibe os dois links entre o botão "Entrar" e a legenda de sessão; o cartão do ZELO vai do botão direto à legenda, sem os links. Método: espelho do bloco de links do C-01 no ZELO (rotas `/zelo/recuperar` e `/zelo/cadastro` já existentes e funcionais). Registro C141; nenhum ajuste no ADENDO — os documentos de origem já definem o item (C-01 lista os links e o C-02 espelha "idem"), e a estrutura do cartão de formulário já foi canônica no AD-53 ("links próprios do ambiente").

### C141. Cartão de formulário da entrada ZELO sem os links "Esqueci minha senha" e "Criar conta" (P2 — espelho C-01/C-02; AD-53)
- **Onde**: `src/app/zelo/entrar/page.tsx`.
- **Como estava**: o C-01 define "Criar conta" e "Esqueci minha senha" na entrada ALIADA e o C-02 define a entrada ZELO como espelho ("idem"); a ALIADA exibia os dois links entre o botão "Entrar" e a legenda de sessão, mas o ZELO não — da entrada do contratante não havia caminho visível para criar conta nem para recuperar senha, embora as rotas `/zelo/cadastro` e `/zelo/recuperar` existissem e fossem funcionais (a oferta do cartão âmbar C-15/AD-54 já apontava para `/zelo/recuperar`). Registrado como pendente em [2.18.0] ("aguarda decisão").
- **Como ficou**: bloco de links idêntico ao da ALIADA (mesma marcação, tipografia `text-sm font-semibold underline`, alvo de toque de 44px, justificados nas extremidades): "Esqueci minha senha" (→ `/zelo/recuperar`) à esquerda e "Criar conta" (→ `/zelo/cadastro`) à direita, entre o botão "Entrar" e a legenda de sessão — as duas telas de entrada com o mesmo padrão, estilo, contêineres e objetos.
- **Status**: implementado; verificação ao vivo na tabela abaixo.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| ZELO: links presentes no cartão de formulário, entre o botão "Entrar" e a legenda de sessão | ok (ordem no DOM: botão → bloco de links → legenda) |
| ZELO: destinos corretos — "Esqueci minha senha" → `/zelo/recuperar`, "Criar conta" → `/zelo/cadastro` | ok (cliques ao vivo navegaram para as duas rotas) |
| ZELO: tipografia e alvo de toque idênticos à ALIADA (`text-sm font-semibold underline`, 44px) | ok (classes e `min-height: 44px` medidos no DOM nos dois links) |
| ZELO: acento base do topo (AD-52) preservado nos dois cartões da tela | ok (2px `rgba(232, 107, 154, 0.4)` medido ao vivo) |
| ZELO: regressão dos contêineres de [2.18.0] — aviso Termos/Privacidade, contêiner demo com botões + texto de credenciais, nota de separação | ok (todos presentes, nas posições canônicas do AD-53) |
| ZELO: modo escuro com os dois links visíveis e legíveis (AD-51 — tonalidade clara sobre cartão escuro) | ok (captura `zelo-entrar-escuro-full.png`) |
| ALIADA regressão: links intactos, posição inalterada, acento dourado no topo | ok (2px `rgba(232, 184, 106, 0.4)` medido ao vivo) |
| `tsc --noEmit` e `eslint` no arquivo alterado | ok (0 erros em `src/`; erros pré-existentes fora de `src/` apenas) |
| Evidência da passada | `scripts/auditoria-contraste/verificacao-entradas-220.tsv` — **13/13 verificações, 0 falhas**; capturas `download/evidencia-220/*.png` (4: ZELO e ALIADA, claro e escuro, página inteira) |
| Seed canônico restaurado ao final da verificação | ok (perfil de teste limpo; `version: 7` confirmado) |

---

## [2.19.0] — 2026-11-28 · Vigésima segunda passada (checagem antecipada de documento duplicado no cadastro ZELO, com cartão âmbar equivalente ao da ALIADA — funcionalidade aprovada pelo produto)

Funcionalidade pendente herdada de [2.17.0], aprovada pelo produto nesta data. O cadastro ZELO aceitava silenciosamente um documento (CPF do contratante/responsável legal, CNPJ da empresa) já registrado em outra conta de contratante — a tela "Documento duplicado" (C-15) existia só na ALIADA. Método: definição do critério no AD-54 (ADENDO) e implementação espelhada do C-15 nos passos de documento do cadastro ZELO. Registro C140; definição AD-54 no ADENDO.

### C140. Cadastro ZELO sem checagem de documento duplicado — conta com documento repetido era criada silenciosamente (P1 — funcionalidade aprovada; AD-54)
- **Onde**: `src/app/zelo/cadastro/page.tsx`.
- **Como estava**: os três passos de documento (identificação PF; empresa e responsável legal PJ) validavam apenas o formato matemático (C-130) e a maioridade; `concluir()` criava a conta sem nenhuma checagem de duplicidade — duas contas de contratante podiam carregar o mesmo CPF ou o mesmo CNPJ. O cartão âmbar "Já existe conta com este documento" (C-15: oferta de recuperação, avanço bloqueado) existia só no cadastro ALIADA; a checagem antecipada em passo próprio era implementação exclusiva da ALIADA (registrado em C135 como funcionalidade pendente).
- **Como ficou** (AD-54): checagem antecipada nos passos de documento — CPF da conta PF e do responsável legal PJ conferido contra `contratantes` e `users` de papel contratante; CNPJ da empresa conferido contra `contratantes` PJ. Documento duplicado **bloqueia o avanço** com erro no campo ("Um documento por conta de contratante. Recupere o acesso à conta original ou informe outro documento.") e exibe, no topo do passo, o cartão âmbar `highlight="amber"` (3px plena, §6.2/AD-52) com título "Já existe conta com este documento", oferta de recuperação pelo e-mail confirmado da conta original (link válido por 15 minutos) e os botões "Recuperar a conta original" (→ `/zelo/recuperar`) e "Usar outro documento"; editar o campo limpa o estado. A duplicidade só é avaliada quando o formato é válido; overlap com perfil de profissional permanece permitido (trava anti-autocontratação C-05 intocada — WarningCard existente inalterado). Estrutura do wizard inalterada (PF 6 passos, PJ 7).
- **Status**: implementado; verificação ao vivo na tabela abaixo.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| PF: CPF de contratante duplicado (Carlos, seed v7) bloqueia o avanço no passo de identificação | ok — permanece "Passo 1 de 6"; erro no campo "Um documento por conta de contratante. Recupere o acesso à conta original ou informe outro documento."; cartão âmbar 3px rgb(232, 107, 154) com título "Já existe conta com este documento" |
| Cartão âmbar: botões e oferta de recuperação | ok — "Recuperar a conta original" e "Usar outro documento" medidos no DOM; link do botão → `/zelo/recuperar`; clique navega para a página de recuperação |
| Editar o campo limpa o estado do cartão | ok — troca do CPF remove o cartão imediatamente |
| Overlap com perfil de profissional permanece permitido (trava anti-autocontratação C-05 intocada) | ok — CPF de profissional: aviso explicativo exibido, cadastro avança (Passo 2 de 6) |
| PJ: CNPJ da empresa duplicado e CPF do responsável legal duplicado bloqueiam com o mesmo cartão | ok — "Passo 1 de 7" e "Passo 2 de 7"; cartão 3px rosado nos dois casos (CNPJ válido injetado na conta PJ do seed em estado apenas de teste — o CNPJ canônico tem 11 dígitos (C130) e cai na validação de formato; estado restaurado ao final) |
| Modo escuro: destaque forte 3px dourado rgb(232, 184, 106), conteúdo legível | ok (captura `zelo-cadastro-pf-duplicado-escuro.png`) |
| Regressão ALIADA: checagem C-15 do cadastro profissional intacta | ok — cartão 3px dourado rgb(232, 184, 106), erro "Um documento por conta de profissional…" no campo |
| `tsc --noEmit` e `eslint` no arquivo alterado | ok (0 erros em `src/`; erros pré-existentes fora de `src/` apenas) |
| Evidência da passada | `scripts/auditoria-contraste/verificacao-doc-duplicado-219.tsv` — **19/19 verificações, 0 falhas**; capturas `download/evidencia-219/*.png` (5: PF claro, PF escuro, PJ CNPJ claro, PJ responsável claro, regressão ALIADA) |
| Seed canônico restaurado ao final da verificação | ok (`version: 7` confirmado após limpeza do perfil de teste) |

---

## [2.18.0] — 2026-11-28 · Vigésima primeira passada (padronização das telas de entrada: contêiner "Contas de demonstração" idêntico nos dois ambientes + blocos de navegação e separação do espelho C-01/C-02)

Pedido do produto: a entrada ZELO tem botões de acesso direto às contas demonstrativas e a ALIADA não (era preciso copiar ou digitar e-mail e senha); a ALIADA tem o texto com os dados de acesso e o ZELO não; o ZELO está sem o aviso "Termos de Uso e Aviso de Privacidade" e sem a nota de separação de aplicações; e a nota de separação da ALIADA descreve o ZELO em vez da ALIADA. Resultado esperado: as duas telas de entrada com botões demonstrativos e, abaixo deles, o texto com os dados de acesso — padrão, estilo, contêineres e objetos semelhantes. Método: definição da estrutura canônica no AD-53 (ADENDO) e implementação espelhada nas duas telas. Registros C136–C139; definição AD-53 no ADENDO.

### C136. Contêiner "Contas de demonstração" da ALIADA sem botões de entrada direta (P2 — AD-53)
- **Onde**: `src/app/aliada/entrar/page.tsx`.
- **Como estava**: o contêiner trazia só o parágrafo com as credenciais (marta@demo.com.br e renata@demo.com.br, senha demo1234); para explorar a ALIADA era obrigatório preencher e-mail e senha, enquanto o ZELO oferecia um botão por conta de demonstração.
- **Como ficou**: um botão de entrada direta por conta de demonstração do seed (Marta Oliveira — PRO Anual, Renata Souza — LIVRE, Ana Lima — PRO Mensal, Juliana Ferraz — PRO Anual), rotulado `nome — plano canônico` (espelho do padrão ZELO `nome — pessoa física/jurídica`); descrição "Um toque para explorar o fluxo do profissional com dados de exemplo."; o texto de credenciais passou a listar as quatro contas e ficou **abaixo dos botões** ("Para explorar a ALIADA, entre com marta@demo.com.br, renata@demo.com.br, ana@demo.com.br ou juliana@demo.com.br. Senha: demo1234.").
- **Status**: implementado; entrada direta verificada ao vivo (botão Marta → sessão profissional → `/aliada/hoje`).

### C137. Contêiner "Contas de demonstração" do ZELO sem o texto de credenciais (P2 — AD-53)
- **Onde**: `src/app/zelo/entrar/page.tsx`.
- **Como estava**: três botões de entrada direta (Carlos Mendes, Beatriz Nunes, Residencial Solar) e nenhum texto com os dados de acesso — quem preferisse digitar e-mail e senha não tinha onde consultar os dados demonstrativos.
- **Como ficou**: abaixo dos botões, "Para explorar a ZELO, entre com carlos@demo.com.br, beatriz@demo.com.br ou contato@solardemo.com.br. Senha: demo1234." — mesmo padrão de tipografia do par ALIADA (e-mails e senha em destaque).
- **Status**: implementado.

### C138. Tela de entrada ZELO sem o aviso de Termos/Privacidade e sem a nota de separação (P2 — espelho C-01/C-02)
- **Onde**: `src/app/zelo/entrar/page.tsx`.
- **Como estava**: o §A5 define a entrada ZELO como espelho da ALIADA ("espelho com identidade ZELO — idem"), mas a tela não tinha o aviso fixo "Termos de Uso e Aviso de Privacidade: Termos · Privacidade" (links para `/publica/termos` e `/publica/privacidade`) nem a nota de separação de aplicações — ambos presentes na ALIADA.
- **Como ficou**: os dois blocos na mesma posição do par — aviso fixo entre o cartão de formulário e o contêiner de demonstração; nota "O ZELO é o aplicativo do contratante, com conta e sessão próprias." após o contêiner de demonstração.
- **Status**: implementado.

### C139. Nota de separação da ALIADA descrevia o aplicativo errado (P2 — erro de texto)
- **Onde**: `src/app/aliada/entrar/page.tsx`.
- **Como estava**: "O ZELO é o aplicativo do contratante, com conta e sessão próprias. Nada é trocado automaticamente entre os dois aplicativos." — na tela de entrada da ALIADA, a nota descrevia o ZELO.
- **Como ficou**: "A ALIADA é o aplicativo dos prestadores de serviços residenciais, com conta e sessão próprias." — espelho fiel da nota ZELO (C138).
- **Status**: implementado.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Entrada ALIADA ao vivo: 4 botões demonstrativos com entrada direta (Marta → `/aliada/hoje`, Renata, Ana, Juliana) e, abaixo deles, o texto com os 4 e-mails + senha | ok (botões medidos no DOM: "Marta Oliveira — PRO Anual", "Renata Souza — LIVRE", "Ana Lima — PRO Mensal", "Juliana Ferraz — PRO Anual"; credencial após a grade de botões; clique em Marta → `/aliada/hoje`) |
| Entrada ZELO ao vivo: 3 botões demonstrativos mantidos e, abaixo deles, o texto com os 3 e-mails + senha | ok (botões mantidos; texto "Para explorar a ZELO, entre com carlos@demo.com.br, beatriz@demo.com.br ou contato@solardemo.com.br. Senha: demo1234." após os botões; clique em Carlos → `/zelo/buscar`) |
| Espelho C-01/C-02: aviso fixo "Termos de Uso e Aviso de Privacidade" e nota de separação presentes nas duas telas, na mesma posição | ok (aviso fixo entre o cartão de formulário e o contêiner demo; nota após o contêiner demo, nas duas telas) |
| Texto da nota de separação correta em cada ambiente (ZELO contratante / ALIADA prestadores) | ok ("O ZELO é o aplicativo do contratante…" só no ZELO; "A ALIADA é o aplicativo dos prestadores…" só na ALIADA; nota antiga ausente na ALIADA) |
| Acento base do topo (AD-52) presente nos cartões novos/movidos das duas telas | ok (medido ao vivo: 2px `rgba(232,184,106,0.4)` ALIADA e 2px `rgba(232,107,154,0.4)` ZELO nos dois cartões de cada tela, nos dois modos) |
| `tsc --noEmit` e `eslint` nos arquivos alterados | ok (exit 0; erros pré-existentes fora de `src/` apenas) |
| Capturas claro + escuro das duas telas de entrada conferidas visualmente | ok (`download/evidencia-218/*.png` — 4 capturas página inteira: botões, credenciais, aviso e nota renderizados; acento do topo visível) |
| Seed canônico preservado (headless usa perfil próprio; estado do produto intacto) | ok (`localStorage` do perfil de teste limpo ao final; `version: 7` confirmado após limpeza — evidência `scripts/auditoria-contraste/verificacao-entradas-218.tsv`, 17/17 verificações) |

### Fora do escopo desta rodada (registrado para futuro)
- **Checagem antecipada de documento duplicado no cadastro ZELO com cartão âmbar equivalente ao da ALIADA** — funcionalidade pendente herdada de [2.17.0]; detalhamento enviado ao produto nesta data para aprovação antes da implementação. **Aprovada e implementada na passada seguinte — [2.19.0], C140.**
- **Links "Esqueci minha senha" e "Criar conta" no cartão de formulário do ZELO** — a ALIADA os tem (C-01) e as rotas `/zelo/recuperar` e `/zelo/cadastro` existem; o espelho C-02 ("idem") sugere a inclusão, mas o produto não a pediu nesta rodada — aguarda decisão. **Aprovada e implementada na passada seguinte — [2.20.0], C141.**
- Cartões de item de lista (mensagens, mural, notificações, resultados) poderiam futuramente carregar uma variação ainda mais sutil de agrupamento visual — hoje ficam no acento base, por serem itens, não contêineres de página (herdado de [2.17.0]).

---

## [2.17.0] — 2026-11-28 · Vigésima passada (critério da borda superior dos contêineres: acento base universal em todo cartão + paridade de destaque forte entre ambientes)

Pedido do produto: identificar nos documentos originais o critério da leve borda de cor no topo dos contêineres, verificar se os demais contêineres deveriam também ter o detalhe e corrigir os que não têm (o produto considerou inaceitável uma mesma página com um contêiner acentuado e os demais sem o detalhe, nos ambientes ALIADA e ZELO). Método: auditoria mecanizada dos 738 usos de cartão em 142 arquivos (`scripts/auditoria-contraste/ad52-audita-acento.py`), cruzamento com a Diretriz de Marca §6.2 e com a tabela de substituição de degradê, definição do critério no AD-52 e correção do kit mais os pares de telas assimétricos. Registros C133–C135; definição AD-52 no ADENDO.

### C133. Contêineres sem destaque ficavam sem nenhum detalhe de cor no topo (P2 — AD-52)
- **Onde**: `src/components/kit.tsx` (componente `Card` — único ponto de passagem de todos os cartões do produto) e `src/app/globals.css` (novo token `--acento-topo`).
- **Como estava**: a borda superior de cor existia só nos 59 usos com `highlight` (de 738 cartões em 142 arquivos auditados); os 679 demais não tinham nada no topo. O documento original (Diretriz §6.2) define o estilo da borda para "se houver destaque", mas nenhum documento define quando há destaque nem o que os contêineres restantes carregam no topo — daí a página com um contêiner acentuado e os demais "pelos", nos dois ambientes.
- **Como ficou**: dois níveis canônicos (AD-52) — **acento base universal** (2px no topo, acento de marca do ambiente a 40%: dourado `#e8b86a66` ALIADA/públicas, rosado `#e86b9a66` ZELO, via token `--acento-topo` no componente `Card`, herdado por todos os cartões) e **destaque forte** inalterado (3px plena, `highlight="amber|primary"`). A Administração permanece neutra (`--acento-topo: var(--border)`) — o acento de marca não entra em superfícies de dados. O acento base é decorativo (a delimitação do cartão segue na borda de 1px `--border`), e o dourado/rosado é o mesmo nos dois modos, coerente com o AD-51 (acento de marca único entre os temas).
- **Status**: implementado e verificado ao vivo nos dois modos nos quatro ambientes (capturas `ad52-*.png`; cartões com e sem destaque convivendo na mesma página, todos com o detalhe no topo; Administração sem cor de marca no topo).

### C134. Paridade de destaque forte entre telas equivalentes dos dois ambientes (P2 — AD-50 + AD-52)
- **Onde**: `src/app/zelo/atendimento/[id]/page.tsx`, `src/app/aliada/solicitacoes/[id]/page.tsx`, `src/app/aliada/solicitacoes/[id]/aceitar/page.tsx`, `src/app/aliada/solicitacoes/[id]/recusar/page.tsx`, `src/app/aliada/solicitacoes/[id]/contrapropor/page.tsx`, `src/app/aliada/checklist-acordo/[id]/page.tsx`, `src/app/aliada/checklist-privado/[id]/page.tsx`, `src/app/zelo/conversa/[id]/page.tsx`.
- **Como estava**: o atendimento da ALIADA abria com destaque violeta no cartão principal e o atendimento do ZELO não destacava nada (paridade AD-50 violada); a solicitação do ZELO destacava o cartão de resposta e a ALIADA não destacava nenhum dos seus cartões; as telas de resposta da ALIADA (aceitar, recusar, contrapropor) ficavam sem cartão focal; as checklists usavam classes avulsas fora do padrão do kit (`border-amber` nas quatro laterais no cartão de alertas; `border-t-2` neutra no topo da seção secundária) — com o acento base do kit, virariam dois padrões convivendo; a conversa do ZELO usava `div` manual em vez do `Card` do kit e ficaria fora do acento base.
- **Como ficou**: cartão focal com `highlight="primary"` nos pares equivalentes — "Ciclo do atendimento" (ZELO, espelho do atendimento ALIADA) e o resumo que abre a solicitação da ALIADA com as três telas de resposta ("Resumo do que será confirmado", "Recusar solicitação", estado da contraproposta); o cartão "alertas" da checklist do acordo passa a `highlight="amber"` (3px âmbar no topo, padrão §6.2) e a marcação neutra da seção secundária é aposentada (o acento base cobre todos os cartões); o contêiner da conversa ZELO convertido a `Card` (`className="flex-1 space-y-3"` preservado).
- **Status**: implementado e verificado ao vivo (Marta: solicitação, respostas e checklist; Carlos: atendimento e conversa — destaque forte só no cartão focal, demais cartões com acento base).

### C135. Casos verificados sem correção — diferença semântica, não inconsistência (registro de decisão)
- **Conta**: ALIADA destaca "Plano e cobrança" (gestão de plano é da profissional); o ZELO não tem cartão semântico equivalente — diferença mantida, ambos os cartões carregam o acento base.
- **Perfil**: ALIADA destaca os cartões de link público (recurso da assinatura paga da profissional); o perfil ZELO é formulário multi-seção (sem destaque forte pelo critério AD-52).
- **Cadastro**: o cartão âmbar de documento duplicado existe só na ALIADA porque a checagem antecipada em passo próprio é implementação da ALIADA; o ZELO trava documento no envio (mudança funcional, fora do escopo desta rodada de estilo).
- **Widgets internos não são cartões**: `Estrelas`, `ConsentBlock`, linhas de lista, sub-painéis e cartões de item (agenda, orçamentos, resultados, mensagens internas) permanecem sem acento — só contêineres de cartão (`Card`) carregam o detalhe de topo.
- **Status**: decisão documentada no AD-52 (paridade com ressalva semântica); nenhum ajuste aplicado.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Auditoria do kit: componente `Card` com acento base universal (2px `--acento-topo`) e destaques 3px intactos | ok (C133) |
| Capturas ao vivo claro + escuro: ALIADA (hoje, conta, solicitação), ZELO (conta, atendimento, conversa), Administração, pública/landing — todo cartão com o detalhe no topo; Administração neutra | ok (`ad52-*.png`) |
| Paridade de destaque forte: atendimento ALIADA×ZELO, solicitação e respostas ALIADA×ZELO, checklists no padrão do kit | ok (C134) |
| ZELO com acento rosado `#e86b9a66` e ALIADA com dourado `#e8b86a66` no topo, nos dois modos | ok (medido ao vivo) |
| `tsc --noEmit` e `eslint` nos arquivos alterados | ok (exit 0) |
| Seed canônico restaurado ("Recriar dados") ao final | ok (version 7, sessões limpas) |

### Fora do escopo desta rodada (registrado para futuro)
- Checagem antecipada de documento duplicado no cadastro ZELO com cartão âmbar equivalente ao da ALIADA (C130 corrigiu a validação; a checagem em passo próprio é funcionalidade nova, não estilo) — **aprovada pelo produto e implementada em [2.19.0], C140 (AD-54).**
- Cartões de item de lista (mensagens, mural, notificações, resultados) poderiam futuramente carregar uma variação ainda mais sutil de agrupamento visual — hoje ficam no acento base, por serem itens, não contêineres de página.

---

## [2.16.0] — 2026-11-28 · Décima nona passada (revisão visual completa da interface sob a matriz AD-51 — 50 telas dos quatro ambientes nos dois modos + remoção integral dos códigos de documentação da Administração e da página pública + contraste de objeto gráfico da estrela de preferido)

Pedido do produto: prosseguir com a revisão das capturas apontando qualquer superfície fora do padrão, com a matriz de tonalidade AD-51 consolidada como regra permanente para qualquer cor nova. Método: 50 capturas (ALIADA Marta 16, Renata 4 refeitas após defeito de captura, ZELO Carlos 11, Residencial Solar 2, Administração 11, públicas 6) montadas em grades 2×3 e inspecionadas visualmente nos dois modos, contra três critérios — tonalidade texto×fundo (AD-51), semântica de cor (verde=confirmação, vermelho=não confirmado/erro, dourado claro=atenção, roxo=marca) e paridade entre ambientes. Registros C131–C132; decisão AD-51 reafirmada.

### C131. Códigos de referência da documentação renderizados na Administração e na página pública (P1 — generalização do C126)
- **Onde**: 19 arquivos — `admin/_admin/guard.tsx` (TEXTO_BLOQUEIO_PUBLICACAO e RodapeInterdicoes), `admin/{mural,catalogo,pesos}/page.tsx` (toasts "(§70.3)"), `admin/cache` e `admin/dashboard` ("(AD-18)"), `admin/planos` (5 ocorrências: "(base §51.3)", "(A-50)" ×2, "base do PRD §51.3", "tabela base do PRD §51.1", "tabela base do PRD"), `admin/page.tsx` ("(AD-02)", "(AD-19)"), `admin/nivel-destaque` ("(PRD §9.2)"), `admin/financeiro` ("(PRD §51.3)"), `admin/autonomia-agregado` ("(§70.3)" ×2, "(§70.1, bloco 3)", "(§70.1)", "(§70.2)"), `admin/atendimento` ("§56.2" ×2, "(AD-10)", "(AD-14)"), `admin/administradores` ("(AD-24)"), `admin/_admin/incident-card.tsx` (descrição do incidente `inc_1` do seed com "(§60.2)"/"(§70.3)"), `aliada/orcamentos/[id]` ("(§22.8)"), `aliada/exportar-dados` (motivo da trilha com "(§1844)"/"(§1885)"), `src/app/page.tsx` (página pública: "ausência estrutural do PRD §3").
- **Como estava**: a regra C126 removeu os códigos do catálogo (D1–D4, E7/E9, A3) dos dois ambientes, mas a varredura visual da Administração e da página pública revelou a mesma classe de vazamento em avisos, toasts, títulos, legendas e placeholders — o administrador e o visitante público viam "PRD §51.3", "(AD-10)", "(§70.3)" e afins sem qualquer significado no produto.
- **Como ficou**: todas as 27 ocorrências reescritas com nomes e termos do domínio ("bloqueio de publicação vigente", "tabela base canônica", "gestão de planos e conciliação financeira", "aviso prévio de 30 dias"…). Para o texto que nasce do seed canônico v7 (descrição de `inc_1`) a correção é na camada de exibição: novo `semCodigosDoc()` em `src/lib/utils.ts` higieniza parênteses de referência ("(§…)", "(PRD §…)", "(AD-nn)", "(A-nn)") na renderização do IncidentCard — o dado gravado permanece intacto. Únicas exceções deliberadas: o artefato TXT canônico do Painel de Autonomia (conteúdo definido pelo PRD §70, mantido verbatim, como os demais TXT canônicos) e comentários de código. Varredura final de §/(PRD/(AD-nn/(A-nn em texto renderizado: zero ocorrências.
- **Status**: implementado e verificado ao vivo — as 10 telas da Administração alteradas, planos, incidentes, atendimento, página pública e `/aliada/orcamentos/orc_1`, `/aliada/exportar-dados` conferidas com `indexOf("§")/(AD-/PRD/(A-50)` sobre `body.innerText`: todas limpas; descrição do incidente renderiza higienizada ("Violação de indicador-zero: bloqueia nova publicação até a correção."). `tsc` exit 0; `eslint` exit 0 nos 20 arquivos alterados.

### C132. Estrela "Cliente Preferido" com contraste de objeto gráfico insuficiente (P2 — WCAG 1.4.11)
- **Onde**: `src/app/aliada/carteira/page.tsx` e `src/app/aliada/carteira/[id]/page.tsx` (ícone `Star` de preferido).
- **Como estava**: estrela preferida com `fill-amber text-amber` — dourado claro #e8b86a sobre card branco = 1.76:1, abaixo do mínimo de 3:1 para objeto gráfico significativo (WCAG 1.4.11); registrado como "fora do escopo" em rodadas anteriores e agora resolvido a pedido da revisão visual.
- **Como ficou**: `fill-amber text-warning-texto` — corpo dourado da marca (#e8b86a) com contorno bronze (#7d5c20 no claro, 5.7:1 sobre branco; #f4c542 no escuro, ≥5:1 sobre o card violeta): a estrela ganha definição nos dois modos sem mudar a cor de marca. Medido ao vivo: `fill=rgb(232,184,106) stroke=rgb(125,92,32)`.
- **Status**: implementado e verificado ao vivo nos dois temas (carteira de Marta). As estrelas de leitura (`EstrelasLeitura` com `text-warning-texto`) e as interativas (`bg-amber text-ink`) já conformes — mantidas.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Revisão visual AD-51 de 50 telas (4 ambientes × 2 modos, grades 2×3): tonalidade texto×fundo, semântica e paridade | ok — 2 achados (C131, C132); nenhuma violação de tonalidade ou semântica nas demais superfícies; recaptura da Renata confirmou "Identidade não confirmada" vermelho sólido #b8324a + texto branco e plano LIVRE conformes |
| Varredura de códigos de documentação em texto renderizado (§, PRD, AD-nn, A-nn, D1–D4, E7–E9) nos 4 ambientes | ok (C131 — zero ocorrências; exceções deliberadas: artefato TXT canônico do Painel de Autonomia e comentários de código) |
| Incidente `inc_1` renderizado sem códigos (sanitização de exibição, seed intacto) | ok (C131 — captura `evid-216-admin-incidentes.png`; seed v7 com descrição canônica preservada) |
| Estrela preferida com contorno ≥3:1 nos dois modos | ok (C132 — medido ao vivo: bronze #7d5c20 sobre branco) |
| Re-auditoria de contraste AO VIVO pós-correção: 12 rotas Admin × SuperAdmin + 6 rotas ALIADA/pública × Marta, dois temas | ok — 0 falhas em 36 combinações (`ad51c-pos216-admin.tsv`, `ad51c-pos216-aliada.tsv`) |
| `tsc --noEmit` e `eslint` nos 20 arquivos alterados | ok (exit 0) |
| Seed canônico restaurado ("Recriar dados") ao final | ok (version 7, sessões limpas) |

### Fora do escopo desta rodada (registrado para futuro)
- Conteúdo do artefato TXT exportável do Painel de Autonomia mantém as referências "(§70.1/§70.2)" porque o documento é canônico do PRD §70 (mesma decisão das demais exportações TXT). Se o produto quiser o artefato sem referências, é uma mudança de especificação do documento, não de UI.
- Rótulos "BLOCO 1/BLOCO 2" da página pública Entenda nossos Selos são agrupamentos de conteúdo (sem código de referência) — mantidos; se o produto preferir outro nome de agrupador, é decisão de redação.

---

## [2.15.0] — 2026-11-27 · Décima oitava passada (regra de tonalidade texto×fundo com dourado único nos dois modos + remoção de referências de documentação na UI + Emergência no ambiente certo + Bairro-base opcional nos dois cadastros + CPF visível na própria conta + auditoria de contraste ao vivo na Administração)

Pedido do produto: (1) a verificação anterior das cores foi incompleta — card "Fase 2" em Minhas Recomendações (ZELO) com texto escuro em dourado escuro e texto que pertence à documentação; "Confirmado" em Dados da conta (ALIADA) com texto escuro em fundo escuro; cards dourado-escuro com texto escuro em outras páginas; exigência de **o mesmo dourado claro com texto escuro nos dois modos** (exemplo ruim: Mural de Avisos claro; exemplo bom: o mesmo Mural no escuro); regra geral explicitada — texto claro em fundo de tonalidade escura e texto escuro em fundo de tonalidade clara, no claro **e** no escuro, em todos os ambientes; (2) códigos do catálogo ("D1 a D4" em Serviços e capacidades) não devem aparecer na interface de nenhum ambiente — só nomes e termos; (3) a página Emergência está no menu do ZELO mas pertence à ALIADA, que deve ganhar botões de ligação 190 · 192 · 181 e ainda 193 no topo; (4) Bairro-base faz sentido junto de Cidade e UF no cadastro de contratante, e **ambos os cadastros** devem poder incluir o dado, opcional; (5) o usuário deve ver o próprio CPF nos dados da conta — bloqueio só para as outras partes — em ambos os ambientes; (6) rodar a auditoria de contraste ao vivo (script pronto) sobre as telas da Administração, único ambiente ainda não amostrado. Registros C124–C130; definição AD-51 no ADENDO.

### C124. Regra de tonalidade texto×fundo violada pelos fills dourados no modo claro (P1 — AD-51)
- **Onde**: `src/app/globals.css` (tokens `--amber` e `--warning` do modo claro, `--amber` do ZELO claro, bloco `.dark[data-app="zelo"]`), `src/app/aliada/hoje/page.tsx`, `src/app/aliada/agenda/page.tsx`, `src/components/shell.tsx` (TabBar).
- **Como estava**: no modo claro o `--amber` era `#d4a04a` (dourado escuro) e o `--warning` `#a67c2e` (bronze escuro) — ambos recebiam `text-ink` (texto escuro) em pills/badges de mural, solicitações, acordo, carteira e atendimentos ("Não lido", "Aguardando", "Em execução", "Em análise", "Aceita"…), exatamente o Mural de Avisos claro apontado como exemplo ruim; no escuro os mesmos fills eram claros (`#e8b86a`/`#f4c542`) com o mesmo texto escuro — o problema existia só no claro. O ZELO claro sobrescrevia `--amber` para o rosado escuro `#dd5886`. Além disso, a auditoria ao vivo encontrou texto pequeno com `text-primary` sobre card (`#8b6bc4` × `#3d2e57` = 2.89:1 no escuro): rótulos "Cliente ZELO/Cliente próprio" dos cards "Serviço de Hoje" e "Próximos Compromissos", chip "Hoje" da grade da agenda e item ativo da TabBar mobile (4.44:1 no escuro).
- **Como ficou** (AD-51): os fills que recebem **texto escuro** têm a **mesma tonalidade clara nos dois modos** — `--amber: #e8b86a` no claro (igual ao escuro; 9.61:1 com ink) e `--warning: #f4c542` no claro (igual ao escuro; 10.80:1 com ink); ZELO `--amber: #e86b9a` no claro (igual ao escuro; 5.85:1) e o bloco `.dark[data-app="zelo"]` removido por redundante. Texto pequeno sobre fundo claro nunca usa `primary` no escuro: rótulos de origem e chip "Hoje" migram para `text-primary-texto` (5.08:1 no escuro, 6.69:1 no claro) e o item ativo da TabBar idem (7.8:1). Verificação numérica dos pares em uso nos 4 ambientes×modo (`scripts/auditoria-contraste/ad-51-verifica.py`): **0 falhas**.
- **Status**: implementado e verificado ao vivo — auditoria de contraste AO VIVO (`scripts/auditoria-contraste/ao-vivo.py`) medindo cada elemento com texto renderizado (cor do texto × fundo efetivo resolvido com composição de alfa) em **176 combinações rota×tema** (cobertura ampliada por pedido do produto: `main` + **cabeçalhos, rodapés e menus laterais**): ALIADA 35 rotas (Marta) × 2 temas, ZELO 22 rotas (Carlos) × 2, Administração 19 rotas (SuperAdmin) × 2, públicas 12 rotas × 2 — **0 falhas <4.5:1** após as correções. As pills "Confirmado" (Dados da conta) e "Ativa" (Aparelhos ativos) conferidas ao vivo nos dois temas com cores medidas: verde escuro sólido com texto branco (padrão AD-50) — no claro #2f7d5c e no escuro #22845c, texto rgb(255,255,255). Varredura de preenchimentos dourados em uso (`varredura-dourado-215.py`, 19 rotas × 2 temas): só dourados claros (#e8b86a/#f4c542) nos dois modos, nenhum dourado escuro. Capturas: mural claro/escuro com o mesmo dourado claro (exemplo ruim do produto corrigido). Evidências: `ad51c-*.tsv`, `verificacao-pontos-215.tsv`, `evid-215-*.png`.

### C125. Selo "Fase 2" na interface — referência à documentação, não ao produto (P2)
- **Onde**: `src/app/zelo/_components/kit-extra.tsx` (componente `BadgeFase2`, fill `bg-warning` com texto ink — o dourado escuro do relato), `src/app/zelo/recomendacoes/page.tsx`, `src/app/zelo/pedidos-abertos/page.tsx` (selo no título e "Fase 2 — função posterior da especificação" ao pé), `src/app/zelo/buscar/resultados/relaxamento/page.tsx`.
- **Como estava**: "Fase 2" é numeração da documentação de desenvolvimento (PRD/UI-UX) e aparecia como selo ao lado do título de Minhas Recomendações e Pedidos em aberto, como badge ao pé da lista de recomendações e na frase "é função da fase posterior da especificação" — vocabulário interno exposto ao contratante.
- **Como ficou**: componente `BadgeFase2` apagado e os três usos removidos; a frase do relaxamento reescrita no tom do produto ("é uma alternativa à busca direta. Esta é uma sugestão informativa, não uma oferta ativa."); as informações úteis dos textos removidos (publicação sujeita à avaliação cega e moderação) já existem nas legendas canônicas das próprias telas. Varredura por "Fase 2"/"fase posterior": zero ocorrências visíveis (restam só comentários de código).
- **Status**: implementado e verificado ao vivo (Minhas Recomendações sem selo junto ao título e sem badge ao pé; Pedidos em aberto idem).

### C126. Códigos do catálogo (D1–D4, E7/E9, A3) expostos na interface (P2)
- **Onde**: `aliada/perfil/servicos` (legenda "capacidades D1 a D4", erros "chave D2", "declaração D3", erro de licença com prefixo de código), `aliada/perfil` ("Capacidades técnicas (D1–D4)" e "capacidades técnicas D1–D4"), `aliada/perfil/limites` ("declaração D2", "capacidade D3"), `aliada/orcamentos/novo/detalhado` e `simplificado` (travas "A3 exige…(D4)", "declaração D2", "capacidades D1 a D4", "capacidade D2" no item), `aliada/orcamentos/[id]` e `[id]/clonar` ("declaração D2/D4 não está ativa"), `zelo/buscar` ("capacidade D4 declarada"), `zelo/buscar/resultados/criterios` ("Capacidades D1 a D4").
- **Como estava**: os códigos internos do catálogo do PRD apareciam em legendas, erros de salvamento, travas rígidas e avisos nos dois ambientes — o usuário vê "D2"/"D4"/"A3"/"E7" sem saber que são referências do documento técnico.
- **Como ficou**: todos os textos visíveis passam a usar os nomes e termos do domínio — "capacidades técnicas", "declaração de trabalho em altura", "declaração de remoção de resíduo de obra", "declarar que você opera enceradeira ou vaporizador", "Este serviço regulado exige declaração de habilitação e licença conferida", "Pós-obra e pós-mudança exigem a capacidade declarada de remoção de resíduo de obra". Os identificadores permanecem apenas em chaves de estado e nas tabelas do catálogo (`lib/catalog.ts`), nunca renderizados.
- **Status**: implementado; varredura de códigos visíveis (D1–D4/E7/E9/A3) em `src/app`: zero ocorrências em texto renderizado (sobram só identificadores internos e comentários).

### C127. Emergência no ambiente errado e sem botões de ligação (P1)
- **Onde**: `src/components/shell.tsx` (menus laterais), `src/app/zelo/mais/page.tsx`, `src/app/zelo/denuncia/page.tsx`, `src/lib/routes.ts`, `src/app/zelo/emergencia/` (rota removida), `src/app/aliada/emergencia/page.tsx`.
- **Como estava**: a navegação e a página Mais do ZELO apontavam para a tela de Emergência, que é tela da ALIADA (a profissional que trabalha no imóvel do cliente é quem precisa do acesso rápido); a página da ALIADA trazia os números só em texto puro, sem botão de discagem, e a lista "O que a plataforma faz e não faz" negava botão de discagem.
- **Como ficou** (paridade AD-50 aplicada à navegação): item "Emergência" no menu Segurança da **ALIADA**; removido do menu lateral e da página Mais do **ZELO**; rota `/zelo/emergencia` apagada e a entrada correspondente retirada do mapa de rotas; o link do fim da denúncia ZELO foi substituído por legenda com os quatro serviços oficiais (sem travessia de ambiente). A página ALIADA ganha, **no topo**, quatro botões de ligação (`tel:`) — Polícia Militar 190, SAMU 192, Bombeiros 193 e Disque Denúncia 181 — com legenda honesta ("O botão abre o discador do seu aparelho com o número do serviço oficial — a ligação é sua, direta e gratuita") e a lista reescrita ("Não existe alerta de emergência automático nem promessa de socorro; os botões acima só abrem o discador").
- **Status**: implementado e verificado ao vivo (menu ALIADA com o item e ZELO sem ele; `/zelo/emergencia` → 404 estrutural; página com os 4 botões renderizados, 0 falhas de contraste nos dois temas).

### C128. Bairro-base ausente no cadastro de contratante e obrigatório no cadastro de profissional (P2)
- **Onde**: `src/lib/types.ts` (campo `bairroBase?` em `User`), `src/app/zelo/cadastro/page.tsx` (passo Cidade e UF), `src/app/zelo/cidade-uf/page.tsx`, `src/app/aliada/cadastro/page.tsx` (passo 4), `src/app/aliada/perfil/area/page.tsx`, resumos de privacidade dos dois cadastros.
- **Como estava**: só o cadastro de profissional coletava bairro-base — e como **obrigatório**; o contratante não tinha o campo em nenhuma superfície. O bairro exato sempre foi do imóvel (`Imovel.bairro`), mas a referência de região faltava no lado contratante; e o dado não justifica caráter obrigatório no cadastro (o raio é definido depois, no perfil).
- **Como ficou**: **bairro-base opcional nos dois cadastros**, junto de Cidade e UF — no ZELO com ajuda honesta ("Referência da região onde você costuma contratar — cada imóvel tem o próprio bairro no cadastro do imóvel. Pode ficar em branco aqui."), gravado em `contratantes`/`users`; na ALIADA deixa de exigir o campo (ajuda passa a dizer que pode ficar em branco) e a Área de atendimento continua editando o valor. A página Cidade e UF do ZELO ganha o campo para edição posterior, com os três valores sincronizados **após a hidratação** — inicializar os estados a partir de `contratante` antes da hidratação deixava os campos vazios e um salvar descuidado apagaria o valor gravado (defeito adjacente corrigido; toast ajustado para "Cidade, UF e bairro-base atualizados").
- **Status**: implementado e verificado de ponta a ponta ao vivo: cadastro ZELO completo (6 passos) com CPF válido aceito, conta criada, `bairroBase: "Pinheiros"` persistido, Dados da conta e Cidade e UF exibindo os valores corretos.

### C129. CPF do próprio usuário invisível nos dados da conta (P1)
- **Onde**: `src/lib/utils.ts` (novo `formatarCPF`), `src/app/aliada/conta/page.tsx`, `src/app/zelo/conta/page.tsx`, `src/app/zelo/perfil/page.tsx`.
- **Como estava**: o CPF completo só existia como campo do cadastro; Dados da conta mostrava e-mail e telefone, sem CPF em nenhum ambiente; o perfil ZELO exibia o número mascarado para o próprio dono com a legenda "O número completo nunca aparece nas telas" — bloqueio que a diretriz do produto desfaz para o próprio usuário ("manter bloqueio de exibição para outros, mas não para o próprio usuário").
- **Como ficou**: card **"CPF da conta"** nos Dados da conta dos dois ambientes com o número completo formatado (ALIADA: "529.982.247-25"; ZELO rotula "CPF do responsável legal" para conta PJ) e legenda honesta: "Seu número completo aparece só nas telas da sua própria conta e nunca é compartilhado com contratantes/profissionais; para as outras partes ele aparece sempre mascarado." O perfil ZELO passa a exibir o número completo ao próprio dono com legenda equivalente; o mascaramento entre partes (`mascararCPF`) permanece intacto.
- **Status**: implementado e verificado ao vivo nos dois ambientes (número completo exibido com `aria-label`; superfícies entre partes continuam mascaradas).

### C130. Validação de CPF recusava todos os CPFs válidos e CNPJ recusava CNPJ válido (P0 adjacente — encontrado no teste interativo do cadastro)
- **Onde**: `src/lib/utils.ts` (`validarCPF`, `validarCNPJ` — pesos do módulo 11).
- **Como estava**: o `mod11` ciclava a lista de pesos `[2..9]` para o CPF — o DV1 exige pesos 2–10 e o DV2 pesos 2–11; resultado: **0/8 CPFs válidos de referência aceitos** (52998224725, 11144477735, 39053344705, 12345678909, 98765432100…), o que tornava os dois cadastros inutilizáveis para CPFs reais (o teste interativo do C128 travou no passo de identificação com o CPF canônico 529.982.247-25). O CNPJ tinha o problema invertido: o DV2 usava pesos `[2..9,10,11]` onde o canônico é o ciclo `[2..9]` — o CNPJ canônico 11444777000161 era recusado. Descoberta adjacente da auditoria de contraste ao vivo (metodologia AD-49): a varredura visual levou ao teste interativo do cadastro, que travou na validação.
- **Como ficou**: `validarCPF` usa pesos `[2,3,4,5,6,7,8,9,10]` no DV1 e `[2,3,4,5,6,7,8,9,10,11]` no DV2; `validarCNPJ` usa o ciclo `[2..9]` no DV1 e no DV2. Massa de teste (`scripts/testa-cpf-massa.mjs` + `testa-cpf-aleatorio.mjs`): 8/8 CPFs canônicos aceitos, 6/6 inválidos recusados, **100/100 CPFs válidos aleatórios aceitos**, **100/100 com DV corrompido recusados**, CNPJ canônico aceito e CNPJ com DV trocado recusado. Cadastro ZELO concluído de ponta a ponta com CPF canônico após a correção.
- **Status**: implementado e verificado. Observações registradas para o futuro (fora do escopo — alterariam o seed canônico): os CPFs de `con_beatriz` (49653899051) e `con_solar`/responsável (79612491510) no seed v7 não passam na validação matemática canônica, e o `cnpjEmpresa` de `con_solar` tem 11 dígitos (não 14); como a validação só roda nos formulários de cadastro (nunca sobre registros existentes), nenhum fluxo atual quebra — mas dados novos dessas contas em formulários que revalidam o documento falhariam.

### Verificação da passada (passo 5) — reexecutada e concluída contra o app ao vivo

A verificação desta passada havia ficado inconclusiva na rodada anterior (sessão encerrada antes do passo 5 rodar contra o servidor). Foi reexecutada por completo nesta rodada, com cobertura ampliada — agora incluindo **cabeçalhos, rodapés e menus laterais** (pedido explícito do produto) e varredura de preenchimentos dourados em uso:

| Verificação | Resultado |
|---|---|
| Auditoria de contraste AO VIVO (`scripts/auditoria-contraste/ao-vivo.py`): cada elemento com texto × fundo efetivo (composição de alfa), WCAG 1.4.3, dois temas, **agora sobre `main` + `header` + `footer` + `nav`** | ok — **176 combinações rota×tema, 0 falhas** (ALIADA 35 rotas × Marta; ZELO 22 rotas × Carlos; Administração 19 rotas × SuperAdmin; públicas 12 rotas; evidência `ad51c-aliada.tsv`, `ad51c-zelo.tsv`, `ad51c-admin.tsv`, `ad51c-publicas.tsv`) |
| Verificação pontual com cores medidas dos 7 relatos do produto (`verifica-pontos-215.py`): "Confirmado" (Dados da conta), dourado do Mural (claro×escuro), "Ativa" (Aparelhos ativos), códigos PRD, menu/rota Emergência, CPF na própria conta, "Fase 2" | ok — **14/14**: "Confirmado" e "Ativa" medidos com texto branco sobre verde sólido (#2f7d5c claro / #22845c escuro) nos dois temas; Mural medido com dourado claro #f4c542 + texto ink **idêntico nos dois temas**; zero códigos D1–D4/E7–E9/A3 em texto renderizado; menu ALIADA contém "Emergência" e ZELO não contém; `tel:190/192/193/181` presentes no topo; CPF completo visível nos dois ambientes; "Fase 2" ausente (evidência `verificacao-pontos-215.tsv`) |
| Varredura de TODOS os preenchimentos dourados em uso (`varredura-dourado-215.py`, 19 rotas-chave × 2 temas, fundo efetivo com composição de alfa) | ok — paleta encontrada: claro {#e8b86a, #f4c542, #f7ecd9}, escuro {#e8b86a, #f4c542} — **mesmo dourado claro nos dois modos; nenhum dourado escuro (#d4a04a/#a67c2e) em qualquer superfície** (evidência `ad51c-dourado.tsv`) |
| Capturas de evidência (modo claro): Mural claro/escuro idênticos no dourado; Dados da conta com "Confirmado" verde+branco e card "CPF da conta"; Segurança da conta com "Ativa" verde+branco no modo claro; Emergência com os 4 botões de ligação; Serviços e capacidades sem códigos | ok (`download/evid-215-*.png` — 6 capturas conferidas visualmente) |
| Rótulos "Cliente ZELO"/"Hoje" e TabBar ativa sem `text-primary` em texto pequeno | ok (C124 — `text-primary-texto`; coberto pela auditoria ao vivo sem falhas) |
| Verificação numérica dos pares em uso nos 4 ambientes×modo | ok (`ad-51-verifica.py` — 0 falhas; pares não usados não avaliados) |
| Selo "Fase 2" removido das três superfícies + frase "fase posterior" reescrita | ok (C125 — reconfirmado ao vivo em Minhas Recomendações) |
| Códigos D1–D4/E7/E9/A3 fora da interface (nomes no lugar), nos dois ambientes | ok (C126 — reconfirmado ao vivo em Serviços e capacidades; identificadores só em chaves de estado) |
| Emergência: item no menu ALIADA; removido do menu/Mais/rota ZELO; 4 botões de ligação (190/192/193/181) no topo da página ALIADA | ok (C127 — reconfirmado ao vivo; `/zelo/emergencia` → 404 estrutural) |
| Bairro-base opcional no cadastro ZELO (novo) e no cadastro ALIADA (deixou de ser obrigatório); edição em Cidade e UF ZELO | ok (C128 — verificado de ponta a ponta na rodada de implementação; `bairroBase` persistido; campos sincronizados após hidratação) |
| CPF completo visível na própria conta (ALIADA e ZELO) e no perfil próprio ZELO; máscara entre partes intacta | ok (C129 — reconfirmado ao vivo: "529.982.247-25" ALIADA / CPF do responsável ZELO, com legenda honesta) |
| `validarCPF`/`validarCNPJ`: 8/8 canônicos, 100/100 aleatórios válidos, 100/100 DV corrompido recusado, CNPJ canônico aceito | ok (C130 — `testa-cpf-massa.mjs`/`testa-cpf-aleatorio.mjs`) |
| `tsc --noEmit`: 0 erros em `src/` | ok (reexecutado nesta rodada, exit 0) |
| Seed canônico restaurado ("Recriar dados" ao final da verificação): 4 profissionais, 3 contratantes, 4 orçamentos, 3 acordos, sessões e sessão admin limpas | ok (`version: 7` confirmado no estado persistido) |
| ADENDO: AD-51 (tonalidade texto×fundo nos dois modos, dourado/rosado único, códigos fora da interface, dados próprios visíveis ao dono) | ok (presente em `download/ADENDO.md`) |

### Fora do escopo desta rodada (registrado para futuro)
- **Dados do seed v7**: CPFs de `con_beatriz` e `con_solar` (responsável) com DV inválido pela matemática canônica e `cnpjEmpresa` de `con_solar` com 11 dígitos — corrigi-los alteraria o seed canônico; nenhum fluxo atual valida documentos de registros existentes. Correção sugerida somente se/ quando o produto autorizar mudança de seed.
- Estrelas de avaliação/preferido continuam com `fill-amber` (#e8b86a no claro, 1.76:1 sobre card branco como componente não-textual; o par texto×fundo das estrelas com glifo `text-ink` passa 9.61:1). Pendências anteriores permanecem (K11 espelho de validação no servidor; K10 contadores de caracteres).

---

## [2.14.0] — 2026-11-27 · Décima sétima passada (cores semânticas de confirmação/erro + paridade ZELO×ALIADA + travessia residual + tom dos avisos de acordo e carteira)

Pedido do produto: (1) corrigir o card "Identidade confirmada" do perfil público — texto escuro sobre fundo rosado (o token `--amber` do ZELO) e semântica invertida: confirmação deve ser fundo verde com texto claro, e só a identidade NÃO confirmada deve usar fundo vermelho com texto branco; (2) varrer contêineres, botões e cards de páginas públicas e internas para equilíbrio texto×fundo (texto escuro em fundo claro, texto claro em fundo escuro) e fixar isso como padrão de estilo para impedir recorrência; (3) alinhar a padronização UI do ambiente ZELO ao padrão ALIADA (margens, bordas, alinhamento, cores, títulos/subtítulos, cabeçalho/rodapé, menus laterais) — incluindo o rodapé do menu ZELO, que ainda exibia "Outra aplicação, outra conta…" + "Sou profissional (ir para a ALIADA)" já removidos do lado ALIADA (C33); (4) varredura de tom nos FixedNotice das telas de acordo e carteira (metodologia AD-49). Diretriz de produto registrada: **correções gerais de cores/estilo/padronização refletem nos itens similares entre ambientes** (ZELO↔ALIADA e vice-versa). Registros C121–C123; definição AD-50 no ADENDO.

### C121. Selo de identidade com semântica e contraste invertidos (P1 — AD-50)
- **Onde**: `src/app/globals.css` (tokens), `src/components/kit.tsx` (Badge, FactualLabel, DocumentSeal, StatusPill, CapacidadeToggle), estrelas em `aliada/_kit4b/compartilhado.tsx`, `zelo/_components/estrelas.tsx`, `zelo/_components/kit-extra.tsx`.
- **Como estava**: o selo "Identidade confirmada" (`Badge verificacao` e `DocumentSeal`) usava `bg-amber text-ink` — no ZELO o token `--amber` é sobrescrito para o rosado `#dd5886`, exibindo **texto escuro sobre fundo rosado/avermelhado** para um fato de confirmação (semântica de erro onde deveria haver confirmação). A identidade não confirmada era apenas um parágrafo cinza, sem sinal de cor. As estrelas de avaliação usavam `bg-amber text-white` — no âmbar da ALIADA o branco caía a 2.18:1 (WCAG 1.4.3 falha). Todos os pills verdes de confirmação usavam `bg-success text-ink` (5.01:1 — passa, mas com texto escuro sobre verde médio, invertendo o princípio de tom).
- **Como ficou** (AD-50): novos tokens `--success-forte` (#2f7d5c claro / #22845c escuro) e `--on-success` (branco nos dois modos) — verde sólido com **texto claro** em AA nos dois modos (4.99/4.64:1); "Identidade confirmada" (`Badge variant="confirmado"` e `DocumentSeal`) no verde sólido com texto branco; identidade não confirmada recebe pill vermelho `bg-destructive-forte text-white` **com texto branco** (5.84/4.64:1) mantendo o parágrafo factual como legenda honesta; "Conferência em análise" recebe pill âmbar `bg-warning text-ink`; todos os pills/badges de fato confirmado (Confirmada, Convertida em acordo, Confirmado, Concluído, Avaliado, Confirmado por ambos, Ativa, Conferida, Badge ativo, toggle "Faz") unificados em `bg-success-forte text-on-success`; estrelas selecionadas com `bg-amber text-ink` (8.04:1 ALIADA / 4.86:1 ZELO). O acento de marca (`verificacao` âmbar/rosado) permanece para selos informativos, nunca para confirmação.
- **Status**: implementado e verificado ao vivo (`verificar-214.sh` → `verificacao-214.tsv`): selo verde 4.99:1 claro / 4.64:1 escuro no perfil público; pill vermelha "Identidade não confirmada" 5.84:1 claro / 4.64:1 escuro nos cartões de resultado; pills "Conferida"/"Concluído"/"Faz" verdes com texto branco 4.99:1; badge "Canal dedicado" (verificacao) permanece âmbar 8.04:1. Auditoria de pares token×texto nos 6 ambientes (`scripts/auditoria-contraste/ad-50-contraste.py`): zero par em uso abaixo de 4.5:1 (as 17 falhas restantes são pares não usados no app ou na biblioteca `ui/` não importada).

### C122. Travessia residual no menu ZELO — paridade com a correção C33 (P1 — AD-50)
- **Onde**: `src/components/shell.tsx` (Sidebar, seção "Travessia entre aplicações" + `CaptionNav`) e `src/app/zelo/mais/page.tsx` (seção de travessia com botão destacado).
- **Como estava**: a correção C33 (AD-21) removeu as quatro superfícies de travessia dentro da ALIADA, mas o lado ZELO manteve o rodapé do menu com "Outra aplicação, outra conta. Sua sessão não é trocada automaticamente." + link "Sou profissional (ir para a ALIADA)", além do bloco equivalente na página Mais do ZELO — o produto reportou a assimetria: a correção não tinha refletido no ambiente ZELO.
- **Como ficou** (AD-50, diretriz de paridade): seção de travessia removida do menu lateral ZELO (Sidebar) e da página `zelo/mais`; nenhum ambiente convida a abrir o outro. A separação de contas continua informada de modo factual nas telas de entrada (`aliada/entrar`, `zelo/entrar`) e no aceite público, sem link/botão de travessia. Texto residual "Sou profissional"/"Outra aplicação" varrido: zero ocorrências em interface (resta apenas o CTA de cadastro da página pública de Termos, fora do escopo da travessia entre contas).
- **Status**: implementado e verificado ao vivo: `/zelo`, `/zelo/mais` e `/aliada/mais` com `souProf:false`, `outraAp:false`, `travessia:false` (`verificacao-214.tsv`, bloco A).

### C123. Tom dos avisos internos dos cartões (FixedNotice) das telas de acordo e carteira (P2 — AD-49)
- **Onde**: `aliada/acordo/[id]` (aviso de aceite pendente), `aliada/acordo/[id]/nova-versao`, `aliada/acordo/[id]/divergencia`, `aliada/aceite` (aviso sem sessão), `zelo/acordo/[id]` (paridade do aviso de aceite pendente); carteira ALIADA (`carteira`, `carteira/exportar`) e canônicos TXT conferidos.
- **Como estava**: quatro resíduos de tom no corpus verificado: redundância de versão ("o conteúdo alterado **da versão v3** aguarda" — o número já está no contexto e no pill), jargão de infraestrutura ("os aceites anteriores **são zerados**"), repetição em cadeia ("**Aviso** após 48 horas: se a divergência permanecer por mais de **48 horas**… recebem **aviso**") e construção obscura ("Este aceite pertence a uma **sessão de profissional**"). Além disso, o aviso "Falta aceite bilateral nesta versão" existia só na ALIADA — o acordo do ZELO não declarava o aceite pendente (assimetria contrária à diretriz de paridade).
- **Como ficou** (AD-49): "Falta aceite bilateral nesta versão. Até o novo aceite das duas partes, o conteúdo alterado aguarda confirmação." · "Ao criar a nova versão, os aceites anteriores **perdem a validade** e um novo aceite bilateral se torna necessário…" · "Se a divergência permanecer depois de 48 horas, ambas as partes recebem aviso com orientação de composição direta." · "O aceite de Termos e Privacidade é registrado na conta da profissional. Entre na sua conta para registrar." · ZELO passa a exibir o mesmo aviso de aceite pendente (condição `!aceiteProfissional || !aceiteContratante`, posição idêntica à A-09). Os demais avisos de acordo e carteira conferidos e mantidos — são verbatim do PRD §22.12 ou já conformes (naoCustodia, semAmbientePagamento, instrucaoQuitacao, avisoQuitacaoFaixa, carteiraContador, carteiraCheia, cadastroClienteProprio, acessoAcordo, imagens, checklist ×2, cancelamento ZELO, divergência ZELO, exportar). "você será avisada" (checklist) mantido — o produto trata a profissional no feminino.
- **Status**: implementado; verificado ao vivo (`verificacao-214.tsv`): texto novo presente em nova-versão (texto antigo ausente); avisos canônicos intactos no acordo dos dois ambientes; aviso de aceite pendente condicional (ausente no seed com aceites completos — correto).

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Selo "Identidade confirmada": verde sólido + texto branco, claro e escuro, perfil público ZELO | ok (C121 — 4.99/4.64:1 medidos ao vivo) |
| Identidade não confirmada: vermelho sólido + texto branco, nos cartões de resultado | ok (C121 — 5.84/4.64:1) |
| Unificação dos pills de confirmação em verde sólido + texto claro (8 estados + toggle "Faz") | ok (C121 — 4.99:1) |
| Estrelas `bg-amber text-ink` (3 componentes, falha 2.18:1 eliminada) | ok (C121) |
| Auditoria de contraste token×texto nos 6 ambientes: 0 pares em uso < 4.5:1 | ok (`ad-50-contraste.py`) |
| Travessia removida do menu ZELO e da página Mais ZELO (paridade C33) | ok (C122 — `souProf:false`/`outraAp:false`) |
| Varredura de tom dos FixedNotice de acordo/carteira: 4 reescritos, canônicos mantidos | ok (C123) |
| Padrão AD-48 (título/subtítulo) no ZELO: 0 desvios na revarredura | ok |
| `tsc --noEmit`: 0 erros em `src/` (4 pré-existentes fora do domínio); `eslint` exit 0 nos 12 arquivos alterados | ok |
| Modo escuro conferido por captura (selo verde, pills, cartões legíveis) | ok (`ad50-marta-escuro.png`) |
| Seed canônico restaurado ("Recriar dados"): versão 7, 4 profissionais, 3 contratantes, 4 orçamentos, 3 acordos, carteira 6, 3 solicitações, `inc_1` aberto | ok |
| ADENDO: AD-50 criado (cores semânticas, paridade entre ambientes, princípio de contraste) | ok |

### Fora do escopo desta rodada (registrado para futuro)
- Biblioteca `ui/` (shadcn scaffold, sem importação por páginas): `bg-primary text-primary-foreground` em `button/checkbox/calendar/input` cai a 4.20:1 no modo escuro e no ZELO — sem efeito hoje; se algum dia for importada, trocar para `primary-forte` (padrão AD-50).
- Pendências anteriores permanecem (K11 espelho de validação no servidor; K10 contadores de caracteres).

---

## [2.13.0] — 2026-11-27 · Décima sexta passada (tom dos subtítulos novos em uso real + espaçamentos, contêineres e botões da página pública)

Pedido do produto: (1) prosseguir com a sugestão de próximo passo — varrer os subtítulos novos em uso real (ex.: Hoje, acordo, quitação) e ajustar ao tom do produto os textos que não o respeitam; (2) melhorar os espaçamentos e margens da página pública (landing `/`) — seus contêineres, botões e demais elementos. Varredura integral dos 44 subtítulos `Caption` do padrão AD-48 (mais as exceções do AD-48) contra o tom canônico; auditoria de espaçamentos da landing medida ao vivo antes/depois. Registros C119–C120; definição AD-49 no ADENDO.

### C119. Tom e redação dos subtítulos novos em uso real (P2)
- **Onde**: `aliada/perfil`, `aliada/carteira/arquivados`, `aliada/acordo/[id]/nova-versao`, `aliada/orcamentos/novo`, `aliada/orcamentos/novo/simplificado`, `aliada/checklist-acordo/[id]`, `aliada/conferencia` (ALIADA); `zelo/mais`, `zelo/atendimento/[id]/quitacao` (ZELO).
- **Como estava**: nove dos 44 subtítulos padronizados em C117 tinham resíduos de redação contra o tom canônico do produto: objeto faltante ("a prévia de como o contratante vê" — ver sem complemento), jargão de infraestrutura ("Nenhum registro é apagado **fisicamente**"), gerúndio pendente após imperativo ("Reformule data, janela ou valores **gerando** uma nova versão"), palavra fora do dicionário do produto ("**toda saída** é faixa" — duas telas; e "faixa mínima–**máximo**", sem concordância), escopo estreito ("destinos do seu **perfil**" numa página que cobre a conta inteira, divergindo do par ALIADA), repetição de preposição ("para a sessão, **para** marcar"), termo divergente do canônico ("**ciclo anual pago**" onde o produto diz "plano anual" — TXT.conferenciaLivre e kit usam "plano anual") e construção pretenciosa ("declaratório **por natureza**", na quitação ZELO). As telas citadas pelo produto (Hoje, acordo, quitação) foram verificadas: acordo (A-09) e quitação (A-13) já em conformidade — mantidos; Hoje segue a exceção AD-48 (eyebrow de data; legenda final revisada e mantida).
- **Como ficou** (AD-49): "Seu link público, a prévia de como o contratante vê **seu perfil** e atalhos de edição." · "Clientes ocultos da lista ativa. Nenhum registro é apagado." · "Reformule data, janela ou valores **e gere** uma nova versão do acordo." · "**Todo resultado é faixa mínima–máxima**, sempre editável…" (novo) e "Nada aqui é imposto: **todo resultado** é faixa editável." (simplificado) · "Itens combinados para a sessão **— marque** durante o trabalho." · "Validação documental estática básica, exclusiva do **plano anual pago**." · "Todos os destinos **da sua conta**, agrupados por tema." (ZELO, paridade com ALIADA) · "Pagamento direto entre as partes; **a declaração de quitação é mútua**." Os outros 35 subtítulos conferidos e mantidos (autonomia, relatórios, faixas, limites, avaliação cega, aceites, divergência, não comparecimento, carteira, exportar, agenda, conversas, mais, perfil — todos em conformidade).
- **Status**: implementado e verificado ao vivo (`auditar-subtitulos-213.sh` → `auditoria-213.tsv`): 9/9 rotas renderizando o texto novo com `textoNovo:true`, gap 24 px preservado em todas, zero transbordo; Hoje mantém a exceção AD-48 com gap 24 px.

### C120. Página pública (landing `/`) — ritmo único de espaçamentos, contêineres e botões (P2)
- **Onde**: `src/app/page.tsx` (hero, grade ALIADA/ZELO, grade de três cartões, caixa "Limites desta versão").
- **Como estava**: medido ao vivo a 1440 px: o hero encostava na grade ALIADA/ZELO (**gap 0** — contêineres se tocando), o rótulo "Plataforma de demonstração" encostava no título (**gap 0**), três ritmos convivendo entre seções (0 / 24 px / 32 px), `main` com `py-8`, hero com `p-6`, caixa de limites com `p-4` colada ao fim por `mt-8`, listas internas com `space-y-1`.
- **Como ficou** (AD-49): ritmo único — as quatro seções separadas por `space-y-6 md:space-y-8` (**32/32/32 px** no desktop, 24/24/24 em 375 px); `main` com `py-10 md:py-12`; hero com `p-6 md:p-8`, rótulo a 8 px do título e subtítulo a 6 px (mesmo padrão AD-48 das páginas internas); listas dos cartões com `space-y-1.5`; cartões da grade de três com `gap-3` (antes `gap-2`); caixa de limites com `p-5 md:p-6` e parágrafo `leading-relaxed` a 8 px do título. Botões mantêm o par lado a lado nos cartões ALIADA/ZELO e âncora inferior (`mt-auto`) nos três cartões — alturas uniformes por grade, sem texto cortado.
- **Status**: implementado e verificado ao vivo: gaps 32/32/32 a 1440 e 768 px, 24/24/24 a 375 px, transbordo 0 em ambas; rótulo→título 8 px e título→subtítulo 6 px medidos; modo escuro conferido por captura.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Varredura de tom: 44 subtítulos `Caption` + exceções AD-48 (Hoje, 404, aceites, perfil público) — 9 reescritos, 35 mantidos, exceções conferidas | ok (C119) |
| Auditoria ao vivo dos 9 textos novos: `textoNovo:true`, gap 24 px, `ov:0` em todas as rotas | ok (`auditoria-213.tsv`) |
| Landing antes/depois: hero→grade 0→32 px; rótulo→título 0→8 px; seções 0/24/32→32/32/32 px | ok (medidas + `landing-antes-1440.png` / `landing-depois-1440.png`) |
| Landing 375 px: seções 24/24/24 px, transbordo 0; 768 px: 32/32/32 px, transbordo 0 | ok (`auditoria-213.tsv`) |
| Modo escuro (768 px): hero, cartões, botões e caixa de limites legíveis e sem encostamento | ok (`landing-depois-768-escuro.png`) |
| `tsc --noEmit`: 0 erros em `src/` (4 pré-existentes fora do domínio: examples/websocket ×2, script de diagnóstico, skill); `eslint` exit 0 nos 10 arquivos alterados | ok |
| Seed canônico restaurado ("Recriar dados"): versão 7, 4 profissionais, 3 contratantes, 4 orçamentos, 3 acordos, carteira 6, 3 solicitações, `inc_1` aberto | ok |
| ADENDO: AD-49 criado (tom dos subtítulos + ritmo da página pública) | ok |

### Fora do escopo desta rodada (registrado para futuro)
- Nenhum item novo; pendências anteriores permanecem (K11 espelho de validação no servidor; K10 contadores de caracteres).

---

## [2.12.0] — 2026-11-27 · Décima quinta passada (revisão dos avisos novos em uso real + padronização de títulos, subtítulos e espaçamentos)

Pedido do produto: (1) revisar o texto dos avisos novos em uso real; (2) verificar que as páginas exibem título no cabeçalho **e** no topo do conteúdo, que há páginas com e sem subtítulo, títulos que tocam o contêiner abaixo e espaçamentos sem padronização — verificar, corrigir, padronizar. Auditoria de base ao vivo (111 rotas × papel de sessão, script `auditar-ao-vivo-212.sh`): **71 rotas com título duplicado** (header + conteúdo), **25 com o título tocando o contêiner** (21 com gap 0), **33 sem subtítulo**. Registros C116–C118; definições AD-47/AD-48 no ADENDO (com emendas ao AD-45).

### C116. Título repetido no cabeçalho e no topo da página (P1)
- **Onde**: `src/components/shell.tsx` (`AppHeader` — linha 223 renderizava `tituloDaRota(pathname)` em toda tela não-raiz; `PublicShell` exibia `titulo` recebido de 6 páginas públicas).
- **Como estava**: após o N9/C115 (título visível em todas as páginas), o header repetia o título em 71 telas não-raiz de ALIADA/ZELO e nas 6 públicas — o usuário relata: "as páginas estão com título no cabeçalho e no topo da página abaixo do cabeçalho".
- **Como ficou**: o título único visível é o `ScreenTitle` do conteúdo — padrão C31 (Administração) estendido a ALIADA, ZELO e shell público (AD-47, que revisa o AD-8 do ADENDO UI/UX mantendo o princípio "nada se repete visualmente"). O header exibe marca (mobile), Voltar quando aplicável, ações e tema. `PublicShell` perde o prop `titulo`; as 6 páginas públicas deixam de passá-lo.
- **Status**: implementado; re-auditoria ao vivo: **0 rotas com duplicação** (71 → 0).

### C117. Cabeçalho de página padronizado — subtítulos e espaçamentos (P1)
- **Onde**: 76+ páginas de `src/app` (migrador `scripts/revisao-fases/migrar-cabecalho-212.py` + corretor de imports `corrigir-import-caption.py`) e edições manuais em `aliada/orcamentos`, `aliada/solicitacoes/[id]`, `zelo/solicitacoes/[id]`, `zelo/acordo/[id]`, `zelo/imoveis/[id]`, `zelo/conversa/[id]`, `publica/privacidade`, landing `page.tsx` e `not-found.tsx`.
- **Como estava**: três escolas de espaçamento convivendo (título encostado no contêiner em 25 telas — p.ex. "Aceitar e propor" tocando o primeiro Card; 16 px em 48; 24 px em 38), subtítulo às vezes como `Caption`, às vezes `<p className="text-sm text-muted-foreground">` cru, e 33 páginas sem subtítulo (entre elas toda a família acordo/atendimento/checklist da ALIADA).
- **Como ficou** (AD-48): título `ScreenTitle` sem margens; subtítulo `Caption` a 6 px do título e 24 px do primeiro contêiner; página sem subtítulo → `ScreenTitle className="mb-6"`; em linhas flex (título + ação/pill) a margem de 24 px fica na linha, nunca no subtítulo interno (margens em itens flex não colapsam — 40 px medidos antes da correção); wrappers `space-y-1` ao redor do título viram `mb-6` (a especificidade de `space-y` sobrescreveria as margens do subtítulo). **31 páginas ganharam subtítulo novo** (família acordo/atendimento/checklist/conversa/agenda/cota/perfil/mais/aceites/privacidade), 65 normalizaram o existente; `not-found.tsx` abandona o `<h1>` cru pelo `ScreenTitle` do kit. Exceções documentadas: A-01 Hoje (eyebrow de data), 404 (gap-4 centrado), aceites (wordmark no lugar do subtítulo), perfil público Z-10 (bloco de marca próprio).
- **Status**: implementado; auditoria final ao vivo (111 rotas): **109 com bloco a 24 px**, 404 a 16 px (exceção), 0 com gap<16, **0 sem subtítulo fora das exceções**; transbordo 0 em varredura 375/768 × claro/escuro de 8 rotas reestruturadas (32 combinações, `ov:0/ovEl:0` em todas).

### C118. Revisão dos avisos novos em uso real — resíduos do N5 e formatação (P1/P2)
- **Onde**: `aliada/acordo/[id]/quitacao` (A-13), `aliada/acordo/[id]` (A-09), `zelo/acordo/[id]` (Z-11), `components/aliada-blocos.tsx` (cláusula 4), `zelo/solicitacoes/[id]` (Z-15) e `zelo/solicitacoes` (caixa), `aliada/solicitacoes/[id]/aceitar` (toast).
- **Como estava**: (i) a **A-13 ficou de fora do N5-iv** — a quitação da profissional exibia "Transfira exatamente este valor" **junto de uma faixa** (a contradição exata que o N5 resolveu só no lado ZELO) e mostrava "R$ 480,00 – R$ 520,00" com min=max no regime único; (ii) a tela do acordo A-09 mostrava sempre "min – max" com legenda "Faixa total combinada" mesmo quando min=max (o novo padrão do N5); (iii) a cláusula 4 do Acordo Digital redigia "Valor total combinado: R$ X a R$ X" no regime único; (iv) valores crus fora do padrão pt-BR de C64: cláusula 2 do Z-15 ("R$ 340" sem centavos), destaque da faixa em Z-15 ("R$ 180–230"), valor do acordo Z-11 ("R$ 190"), faixas da caixa de pedidos ZELO e da linha "faixa pretendida"; (v) toast ambíguo "Proposta enviada. **Ela** aguarda o aceite do contratante."
- **Como ficou**: (i) A-13 espelha o N5-iv — valor único → `MoneyHighlight` único + `TXT.instrucaoQuitacao`; faixa → faixa + `TXT.avisoQuitacaoFaixa` (AD-45 emendado para A-13/Z-20); (ii) A-09/Z-11 exibem valor único quando min=max, com legenda "Valor combinado · meio de pagamento…" (e "Faixa total combinada" quando faixa); (iii) cláusula 4 redige "Valor combinado: R$ 340,00." no regime único e "Valor total combinado: de R$ X a R$ Y." com nota de confirmação do valor exato no regime faixa (AD-45 emendado); (iv) `brl()` em todas as superfícies citadas; (v) toast: "Proposta enviada. Sua proposta aguarda o aceite do contratante." Textos canônicos de AD-45 (`TXT.avisoConversaoFaixa`, `TXT.avisoQuitacaoFaixa`, checkbox do aceite, Mural de Avisos, Próximos Compromissos, "Também faz", slug personalizado) conferidos verbatim e mantidos.
- **Verificado ao vivo, dois regimes**: fluxo completo sol_1 → aceitar (pré-preenchido 340, help "R$ 300,00 a R$ 380,00") → proposta → simulação de aceite → acordo min=max com legenda "Valor combinado · meio de pagamento: Pix · quitação única ao término da sessão" → quitação "Transfira exatamente este valor" sem aviso de faixa; ac_1 (faixa 480–520) → quitação com faixa + "Este acordo registra faixa" e SEM "exatamente"; ac_2 (Z-11) com valor brl. Nota técnica: os valores monetários renderizados por `Intl`/`toLocaleString` contêm espaço não-quebrável (U+00A0) após "R$" — padrão tipográfico correto, sem ação.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Auditoria de base ao vivo (111 rotas × papéis): duplicação 71, gap<16 em 25, sem subtítulo 33 | base documentada (`auditoria-ao-vivo-212.tsv`) |
| Re-auditoria final (mesmas 111 rotas): duplicação **0**; gaps 109×24 px, 404×16 px (exceção), 0<16; subtítulo ausente **0** fora das exceções | ok (`auditoria-ao-vivo-212-pos3.tsv`) |
| Regime valor único ponta a ponta (sol_1 → 340 → acordo min=max → quitação): help do campo, legenda "Valor combinado", quitação com "exatamente" e sem aviso de faixa | ok |
| Regime faixa (ac_1): quitação com faixa + aviso honesto, sem "exatamente"; acordo com legenda "Faixa total combinada" e "R$ 480,00 – R$ 520,00" | ok |
| Cláusulas do acordo: cláusula 4 redige "Valor combinado" (único) / "Valor total combinado: de X a Y" + nota (faixa); cláusula 2 do Z-15 com brl | ok (código + build; renderização conferida nas telas do acordo) |
| Varredura responsiva 375/768 × claro/escuro, 8 rotas reestruturadas: zero transbordo (ov:0/ovEl:0 em 32/32) | ok |
| `tsc --noEmit`: 0 erros em `src/` (4 pré-existentes fora do domínio); `eslint` exit 0; guarda N9 145/145 | ok |
| Seed canônico restaurado ("Recriar dados"): 3 solicitações, 3 acordos, 1 incidente com bloqueio | ok |
| ADENDO: AD-47/AD-48 criados; AD-45 emendado (A-13/Z-20; telas do acordo e cláusula 4) | ok |

### Fora do escopo desta rodada (registrado para futuro)
- Infra do sandbox: o servidor dev (`next dev` + Turbopack) sofreu OOM recompilando 76 páginas alteradas (limite de 4 GB compartilhado com o Chromium das varreduras); as auditorias desta passada rodaram contra o **build de produção** (`next build` + `npm start`), memória estável. Pendências anteriores permanecem (K11 espelho de validação no servidor; K10 contadores de caracteres).
- Arquitetura `AppHeader`: os props `voltar`/`acoes` permanecem na API sem chamador atual — eliminados em futura simplificação, se desejado.

---

## [2.11.0] — 2026-11-26 · Décima quarta passada (execução integral do plano aprovado — observações 1–9 do produto)

Estado: **EXECUTADA E VERIFICADA** — plano aprovado pelo proponente ("Plano aprovado! Execute o plano completo, sem interromper para confirmações") e implementado por inteiro nas escolhas-padrão da proposta (N7-iii atalho renomeado só no tile da página Hoje; N5-i ponto médio pré-preenchido; N1-i sem reclassificação do seed; N8 título "Clientes"). Registros C111–C115; omissões definidas AD-44–AD-46 no ADENDO; planilha mestre atualizada (abas "Defeitos C1–C115" e "ADENDO AD-1–AD-46"). N2, N3 e N6 eram verificações sem correção (confirmando o proposto).

### Síntese da verificação inicial (o que o código mostrava) — conserva o rastro da análise

| # | Observação | Achado da verificação |
|---|---|---|
| 1 | Filtro Técnico — rígido × flexível | Motor em 3 camadas (`src/lib/search.ts`): bloqueios rígidos, avisos de divergência, ordenação neutra. Catálogo classifica cada item como `rigido`/`avisavel`/`ordenavel` (`src/lib/catalog.ts`). Travas rígidas: serviço não declarado, capacidades D1–D4 (altura >2 m, casa de madeira, máquina de piso, pós-obra), piso C1–C3 por duas vias, produtos não usados, limites físicos (área/banheiros/quartos/andar/escadas/peso), animais/condomínio/vaga, raio/região, janela+data. Avisos (flexíveis): fornecimento de insumos, equipamento de piso, duração, faixa pretendida abaixo da publicada, crianças/idosos, deslocamento. Relaxamento §31 em 4 passos; passo 4 mantém só itens `rigido`; diagnóstico de escassez (top-5 motivos, linguagem comum) já implementado (`explicacaoEscassez`) |
| 2 | Lado oposto — compatibilidade rigorosa | VERIFICADO: a Camada 1 é exatamente essa busca (piso, acesso/andar/escadas/vaga, animais, raio); a página "Critérios aplicados" (Z-06) documenta os 8 grupos de travas como "Inajustável". PRD §1217 veda relaxar limites físicos e política de animais em qualquer passo |
| 3 | Painel de Autonomia Exportável | VERIFICADO: página A-52 (`/aliada/autonomia`, PRD §70.1–70.3) — 14 blocos, exportação em um toque (.txt), sem custo em qualquer plano; contagens de solicitações (aceitas/recusadas/expiradas, janela de 90 dias) aparecem na tela mas **nunca** entram no artefato exportado; agregado no Admin (`/admin/autonomia-agregado`) |
| 4 | Slug do Link Público | Sanitização correta (`slugifyNome`: minúsculas, remove acentos, só `a-z0-9` e hífen). Mas: (a) **não há personalização** de slug; (b) o slug gerado persiste só no `localStorage` do navegador — cada navegador gera sufixo diferente; resolve-se por mapa determinístico do seed + fallback de prefixo do nome (`/zelo/p/[slug]`), com risco de ambiguidade entre profissionais de mesmo nome de exibição |
| 5 | Faixas × valor específico | Solicitação carrega faixa pretendida; contraproposta é por faixa (PRD, fluxo F02); a proposta/aceite da profissional cria o acordo com `valorTotalMin`/`valorTotalMax` **como estiver** — não há exigência nem recomendação de valor único; a cláusula 4 do acordo aceita faixa ou valor único (quando min=max); a quitação exibe "Transfira exatamente este valor" **junto de uma faixa** quando min≠max — contradição real; nenhum aviso de conversão existe no orçamento |
| 6 | Acordo Digital | VERIFICADO: 13 cláusulas estruturais, aceite eletrônico **bilateral** com data/hora, origem de rede, aparelho, versão e código (resumo sha256), download do texto por 5 anos |
| 7 | Página Hoje | "Serviço de Hoje" é o 2º bloco (abaixo da saudação); "Mural de Avisos" é o 5º e **condicional** (só com não lidos); não existe "Próximos Compromissos"; atalho com texto exato "Agenda" |
| 8 | Carteira → Clientes | Rótulo "Carteira" em 2 pontos de navegação (Sidebar e TabBar do shell), título da página (`/aliada/carteira`) e mapa de rotas. ZELO/Admin não usam o rótulo |
| 9 | Padronização de títulos | 145 páginas examinadas: padrão do kit (`ScreenTitle`) respeitado por apenas 27 (todo o Admin); 53 páginas com `<h1>` direto em 6 "escolas" de tamanho; ~64 com título só `sr-only` (invisível); 1 página com `<h2>` como título; wordmarks maiores que o h1 nas telas de aceite; 0 páginas sem heading semântica |

### Itens executados

#### N1 · Filtro Técnico — motor honra a classificação + visibilidade do que a profissional também faz
- **Onde**: `src/lib/catalog.ts` (novo `catEfetiva`), `src/lib/search.ts`, `src/app/zelo/_components/resultado-card.tsx`.
- **Como ficou**: (i) a seção "Serviço declarado" do motor distingue três casos — `"faz"` nunca bloqueia; `"nao_faz"` explícito bloqueia sempre (prevalência de "não faz", qualquer classe — vale para A/E, os únicos itens que bloqueavam por declaração); **não declarado bloqueia somente quando a classificação EFETIVA é rígida**. A classificação efetiva inclui a reclassificação do painel do Admin (`catEfetiva` lê `admin_catalogo_overrides` com cache por conteúdo — antes, a reclassificação era visível apenas na tela do catálogo e nunca chegava ao motor). Item classificado **avisável** e não declarado vira **aviso** na Camada 2: "Ela não declara este serviço (X); combinem antes." — extensão registrada durante a implementação: item avisável com **"não faz" explícito** em extras B/C (que nunca bloquearam por declaração) recebe aviso honesto "Ela não faz este serviço (X); combinem antes." (§1080 — divergência avisável informa antes do envio). Nenhum item do seed mudou de classe: travas rígidas (D1–D4, piso, produtos, regulados, limites físicos, animais/vaga/condomínio, raio, janela) intocadas e fluxos verificados idênticos (diagnóstico do motor: Marta e Renata elegíveis para o pedido-censo; bloqueios `vaga`/`janela_data`/`piso`/`D2` inalterados). (ii) `ResultadoCard` exibe "Também faz: …" com até 3 serviços declarados da profissional nos mesmos blocos do pedido, não marcados pelo contratante, classificação não-rígida — apenas informativo, sem alterar filtragem nem ordenação.
- **Sobre área/limites físicos** (pergunta da observação): permanecem **rígidos** — PRD §1217 (vinculante) veda relaxá-los; protege a autonomia da profissional; a dor de busca restritiva demais já é mitigada pelo relaxamento §31 e pelo diagnóstico de escassez existentes — sem mudança aqui.
- **Verificado ao vivo**: caminho avisável exercitado com item de teste local (`admin_catalogo_overrides`: B15 Piscina → Avisável, catálogo do seed intocado): Renata aparece com "Ela não declara este serviço (Piscina)…", Marta (que declara "não faz") com "Ela não faz este serviço (Piscina)…", Ana/Juliana permanecem bloqueadas pela janela — rígidos intocados. "Também faz: Faxina detalhada…" nos dois cartões (A3, rígido, corretamente excluído). O painel do Admin recusa alteração sob o bloqueio de publicação do seed (§70.3 — guarda intacta). Item de teste removido ao fim.

#### N2 · Busca por Compatibilidade Técnica Rigorosa — verificado, sem correção
- Camada 1 do motor é exatamente essa busca (piso, acesso/andar/escadas/vaga, animais, raio/cidade — C75) e a página "Critérios aplicados" (Z-06) documenta os 8 grupos como "Inajustável" — recontado ao vivo: 8 menções. PRD §1217 respeitado. Nada a fazer.

#### N3 · Painel de Autonomia Exportável — verificado, sem correção
- A-52 (`/aliada/autonomia`, §70.1–70.3): 14 blocos, exportação .txt em um toque, sem custo em qualquer plano; contagens de solicitações ficam na tela e **fora** do artefato (§70.2); agregado no Admin. Nada a fazer.

#### N4 · Slug personalizado, estável entre navegadores e sem caracteres especiais (C111 — AD-44)
- **Onde**: `src/lib/types.ts` (`slugPersonalizado?`), `src/lib/utils.ts` (`slugProfissional` com precedência ao personalizado; `SLUGS_RESERVADOS`; `SLUGS_SEED_MAPA`; `slugPersonalizadoDisponivel`), `src/app/aliada/link/page.tsx` (card "Personalizar endereço (opcional)" no plano pago), `src/app/zelo/p/[slug]/page.tsx` (resolução 1–2–3), chamadores de `slugProfissional` (favoritos, resultado-card, perfil) passam `slugPersonalizado`.
- **Como ficou**: campo de edição com sanitização ao vivo (mesmo `slugifyNome`), mínimo de 3 caracteres, unicidade contra as demais profissionais + reservados (`admin`, `api`, `publica`, `zelo`, `aliada`) + slugs determinísticos do seed; botão "Usar sugerido (nome-slug)"; persistência no registro da profissional (independente de navegador); o endereço ativo mostra o modo ("personalizado" × "automático, com sufixo aleatório"); slug automático continua como padrão de quem não personaliza; seed canônico sem slug personalizado.
- **Verificado ao vivo**: digitação "Marta Oliveira Ateliê! 2026" → `marta-oliveira-atelie-2026`; "admin" → erro de reserva; "ab" → erro de mínimo; slug válido → badge "Disponível" → salvo → `/zelo/p/atendimento-marta` resolveu exatamente o perfil (h1 "Marta Oliveira"). Regressão F12: `/zelo/p/marta-oliveira-x7k2` 3/3 e `/zelo/p/renata-souza-k9q4` 5/5 cargas frias resolvem pelo mapa; prefixo por nome intacto. Observação registrada: em UMA carga fria durante a sessão de testes (imediatamente após gravação + navegação imediata, dev) a rota exibiu "Perfil não encontrado" uma vez, não reproduzível em 8 cargas frias subsequentes — corrida de hidratação pré-existente à passada (a ordem de resolução mudou; o padrão de reexecução do memo não); monitorado, sem ação.

#### N5 · Valor combinado único no aceite + avisos de conversão da faixa (C112 — AD-45b)
- **Onde**: `src/app/aliada/solicitacoes/[id]/aceitar/page.tsx`, `src/app/zelo/solicitacoes/[id]/page.tsx`, `src/app/zelo/atendimento/[id]/quitacao/page.tsx`, `src/app/aliada/orcamentos/[id]/page.tsx`, `src/app/aliada/orcamentos/novo/detalhado/page.tsx`, `src/app/aliada/orcamentos/novo/simplificado/page.tsx`, `src/lib/constants.ts` (`TXT.avisoQuitacaoFaixa`, `TXT.avisoConversaoFaixa`).
- **Como ficou** (sem mudança estrutural de banco — campos `valorTotalMin`/`Max` reaproveitados): (i) na aceitação, campo primário **"Valor combinado (R$)"** pré-preenchido com o ponto médio da faixa pretendida, com legenda que mostra a faixa de origem; botão "Registrar como faixa (excepcional)" abre o par mín/máx e exige checkbox de confirmação ("esta negociação ainda não fechou em um valor único") — envio bloqueado sem ele; a mensagem da proposta diz "valor combinado de R$ X" ou "faixa de R$ X a R$ Y" conforme o regime; (ii) a confirmação do contratante destaca **"Valor combinado"** em título de 2xl quando min=max (e "Faixa da proposta" quando não); o acordo nasce min=max por padrão e a cláusula 2 diz "Valor combinado: R$ X." no caso único; (iii) os três orçamentos recebem o aviso obrigatório "A faixa final é estimativa de pesquisa. O valor do serviço deve ser convertido em valor único, aceito por ambas as partes no Acordo Digital."; (iv) a quitação exibe "Transfira exatamente este valor" **somente** com min=max; acordos legados com faixa recebem "Este acordo registra faixa. Confirme o valor exato com a outra parte antes de transferir." (tone warning); (v) recomendação de produto (prestador definir mínimo = máximo) registrada no ADENDO, materializada pela tela (i) sem mudança de banco.
- **Verificado ao vivo, dois cenários completos**: sol_1 (Carlos→Marta, faixa 300–380): pré-preenchimento **340** ✓ → proposta valor único ✓ → Z-15 exibe "Valor combinado R$ 340,00" ✓ → aceite → acordo com "Valor combinado: R$ 340." (min=max) ✓ → quitação "R$ 340,00" + "Transfira exatamente este valor" ✓. sol_2 (Beatriz→Renata, faixa 180–230): toggle faixa ✓ → checkbox trava envio ✓ (habilita só após confirmação) → proposta faixa ✓ → Z-15 exibe "Faixa da proposta R$ 180–230" ✓ → aceite → acordo por faixa ✓ → quitação "R$ 180,00 – R$ 230,00" SEM "exatamente" e COM o aviso honesto ✓. F02/F03 reexercidos ponta a ponta nas duas pontas.

#### N6 · Acordo Digital — verificado; melhoria de valor único coberta por N5
- 13 cláusulas + aceite eletrônico bilateral (data/hora, origem de rede, aparelho, versão, resumo, código) + download por 5 anos — confirmado na verificação da N5 (acordos criados nas duas rodadas). Nada além de N5.

#### N7 · Página Hoje — Mural acima do Serviço de Hoje, Próximos Compromissos, atalho renomeado (C113 — AD-45a)
- **Onde**: `src/app/aliada/hoje/page.tsx`.
- **Como ficou**: card **"Mural de Avisos"** permanente como primeiro bloco após a saudação (contagem "Há X avisos não lidos" quando houver, "Sem avisos não lidos" quando não, botão "Abrir o Mural"); a faixa âmbar condicional foi incorporada ao card (sem duplicação); card **"Próximos Compromissos"** imediatamente abaixo de "Serviço de Hoje" — acordos ativos e compromissos próprios com data futura, seletor **7/15/30 dias** (padrão 7, `aria-pressed`), ordem cronológica, cada linha com data curta, hora, janela, cliente e imóvel, estado vazio informativo com ação para a agenda; atalho da página renomeado para **"Agenda e Compromissos"** (navegação lateral/TabBar mantêm "Agenda", conforme escolha-padrão aprovada). Restrições da A-01 preservadas: zero progresso/tempo/ocupação, ordem cronológica do Serviço de Hoje, textos canônicos intactos; legenda final atualizada ("o serviço de hoje e os próximos compromissos").
- **Verificado ao vivo**: ordem renderizada Saudação → Mural ("Há 2 avisos não lidos") → Serviço de Hoje → Próximos Compromissos → atalho "Agenda e Compromissos" ✓; seletor 7→15→30 re-renderiza a lista (2 compromissos do seed dentro de 7 dias: acordo Carlos 29/11 + compromisso próprio Rafael 02/12, em ordem cronológica) ✓; varredura 375/768/1440 × claro/escuro sem transbordo ✓.

#### N8 · Rótulo "Carteira" → "Clientes" (C114 — AD-46)
- **Onde**: `src/components/shell.tsx` (Sidebar + TabBar ALIADA), `src/app/aliada/carteira/page.tsx` (título), `src/lib/routes.ts` (L61).
- **Como ficou**: navegação e título visível = **"Clientes"**; legenda da página e semântica de domínio "carteira" preservadas (limites por plano, exportação, preferidos — ocorrências restantes de "Carteira" no produto são de domínio/código, conforme o plano).
- **Verificado ao vivo**: Sidebar exibe "Clientes"; título da página "Clientes"; ZELO e Admin inalterados.

#### N9 · Padronização de títulos de página (C115 — AD-46)
- **Onde**: todas as `page.tsx` de `src/app` (145 páginas; ~105 alteradas), `src/app/aliada/perfil/page.tsx` (h2 → `SectionTitle`), telas de aceite, novo script `scripts/revisao-fases/checar-padrao-titulos.py` (guarda) e migrador `scripts/revisao-fases/migrar-titulos-n9.py`.
- **Como ficou**: toda página tem `ScreenTitle` visível no padrão do kit (font-heading, text-2xl → md:text-3xl, bold, leading-tight): 67 `<h1>` diretos migrados para `ScreenTitle` (ZELO/ALIADA, /publica e outliers); 50 títulos `sr-only` de ramo principal tornaram-se visíveis (os `sr-only` de ramos vazios/skeleton/not-found permanecem — exceção documentada); outliers normalizados (`aliada/hoje` saudação → ScreenTitle, `aliada/agenda` text-base → ScreenTitle, `aliada/solicitacoes/[id]` font-bold → ScreenTitle, `zelo/p/[slug]` nome da profissional → ScreenTitle, `aliada/perfil` título visível + h2 de seção → `SectionTitle`); nas telas de aceite (ALIADA e ZELO) o h1 passou a ser o título da etapa e a wordmark perdeu o destaque concorrente (2xl bold → lg semibold) nos três ramos; textos dos títulos preservados. Guarda de regressão nova: `checar-padrao-titulos.py` — varre as 145 pages, exige ScreenTitle visível fora das exceções e veta `<h1>` direto fora do kit.
- **Verificado**: guarda 145/145 OK; varredura ao vivo de 21 rotas × 3 larguras (375/768/1440) × 2 temas por papel de sessão (Marta/Beatriz/anônimo + admin): 168/168 com `ov:0`, `ovEl:0`, `h1:1` e título correto por rota (as 6 linhas de `/zelo/p/renata-souza-k9q4` renderizam o ramo "Link direto indisponível" — EmptyState sem h1, exceção de ramo vazio documentada); amostragem de títulos ao vivo: "Olá, Marta Oliveira", "Clientes", "Link de divulgação", "Agenda", "Perfil público", "Painel de Autonomia", "Caixa de solicitações", "Orçamentos", "Exportar carteira", "Mais", "Encontre a profissional ideal", "Critérios aplicados nesta busca", "Marta Oliveira", "Termos e Privacidade", "Seus imóveis", "Termos de Uso", "Catálogo de serviços", "Autonomia — agregado", tagline da raiz.

### Pendências de aprovação (decididas com a aprovação integral do plano)
1. N7-iii — "Agenda" mantido na navegação lateral/TabBar; só o atalho da página Hoje virou "Agenda e Compromissos" (proposta atual).
2. N5-i — valor único pré-preenchido com o **ponto médio** da faixa pretendida (proposta atual).
3. N1-i — nenhum item do seed reclassificado; o caminho avisável nasce exercitável via reclassificação no Admin (proposta atual) e foi demonstrado com item de teste local removido ao fim.
4. N8 — título da página "Clientes" (proposta atual).

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| Motor de busca: seed inalterado (bloqueios `vaga`/`janela_data`/`piso`/`D2`/raio idênticos ao pré-passada no diagnóstico `diag-motor-n1.ts`); caminho "avisável" exercitado com item de teste local (B15→Avisável: Renata aviso "não declara", Marta aviso "não faz", Ana/Juliana bloqueadas por janela); catálogo do Admin recusa alteração sob bloqueio de publicação (§70.3 intacto); varredura busca/critérios 375/768/1440 × 2 temas — zero transbordo | ok (N1/N2) |
| Link público: sanitização ao vivo ("Marta Oliveira Ateliê! 2026" → `marta-oliveira-atelie-2026`), reservado ("admin"), mínimo ("ab"), disponibilidade, salvamento, modo do endereço; resolução exata → mapa → prefixo; regressão F12 (Marta 3/3, Renata 5/5 cargas frias; Renata em "Link direto indisponível" canônico — plano gratuito) | ok (N4) |
| Aceite: valor único padrão (340 pré-preenchido), faixa excepcional com confirmação bloqueando envio; acordo nasce min=max com cláusula "Valor combinado: R$ 340."; quitação coerente nos dois regimes ("exatamente" só no único); aviso de conversão nos 3 orçamentos; F02/F03 reexercidos nas duas pontas | ok (N5/N6) |
| Hoje: ordem Mural → Serviço de Hoje → Próximos Compromissos (7/15/30, padrão 7, cronológico); atalho "Agenda e Compromissos"; zero métrica proibida; varredura 375/768/1440 × 2 temas | ok (N7) |
| Navegação: "Clientes" na Sidebar e TabBar ALIADA; título da página "Clientes"; ZELO/Admin inalterados | ok (N8) |
| Títulos: guarda `checar-padrao-titulos.py` 145/145; varredura ao vivo 21 rotas × 3 larguras × 2 temas por papel + admin (`sweep-2110-v2.tsv`, 172 linhas): zero transbordo, 1 h1/tela, título correto por rota; wordmark demoted nos aceites | ok (N9) |
| `tsc --noEmit`: 0 erros em `src/` (restam os pré-existentes fora do domínio: `examples/websocket`, `skills/image-edit`); `eslint` exit 0 em toda a árvore alterada; seed canônico restaurado via "Recriar dados" e verificado ao vivo (sol_1 em_conversa, sol_2 enviada, 3 acordos do seed, orc_1 420–480, 1 incidente com bloqueio, sem `slugPersonalizado`) | ok (transversal) |
| ADENDO atualizado (AD-44, AD-45, AD-46 — fonte única de omissões, tudo `.md`, nunca PDF/DOC); planilha mestre com C111–C115, abas renomeadas ("Defeitos C1–C115", "ADENDO AD-1–AD-46") e evidência da varredura registrada | ok (transversal) |

### Fora do escopo desta rodada (registrado para futuro)
- Corrida de hidratação observada uma única vez em carga fria de `/zelo/p/[slug]` (não reproduzível em 8 tentativas; padrão pré-existente à passada) — monitorar.
- Pendências anteriores permanecem as registradas nas passadas 1.6.0/1.7.0 (K11 espelho de validação no servidor; K10 contadores de caracteres).

---

## [2.10.1] — 2026-11-21 · Re-verificação ao vivo do C80 após queda/reinicio do servidor + correção de infraestrutura de fontes

O servidor de desenvolvimento caiu e, ao reiniciar, toda página retornava **HTTP 500**: o `next/font/google` não consegue baixar Montserrat/Open Sans nesta rede (busca externa de fontes quebrada), o que abortava a compilação de `src/app/layout.tsx`. Nenhum defeito de aplicação ou de documento nesta passada; **ADENDO inalterado**.

### Correção de infraestrutura (tipografia preservada)
- **Onde**: `src/app/layout.tsx` e `src/app/globals.css` (+ dependências `@fontsource/montserrat` e `@fontsource/open-sans`).
- **Como estava**: fontes via `next/font/google` — dependente de rede externa; sem acesso, o build quebrava com `next/font/google queries have exactly one entry` e a aplicação inteira ficava fora do ar (500 em todas as rotas). Além disso, o token `--font-heading` em `@theme inline` referenciava a si mesmo (ciclo silencioso mascarado pela classe do `next/font`).
- **Como ficou**: as mesmas famílias e pesos passam a ser servidos **localmente** via `@fontsource` (Montserrat 500/600/700; Open Sans 400/600 — idênticos ao import anterior), com os tokens `--font-sans` ("Open Sans") e `--font-heading` ("Montserrat") definidos diretamente nos tokens do tema, eliminando o ciclo. Tipografia visual inalterada; nenhum comportamento de aplicação alterado.

### Re-verificação ao vivo do C80 após o restart (passo 5 do fluxo)
| Verificação | Resultado |
|---|---|
| Rotas compilando sem erro de fonte: `/`, `/admin`, `/aliada/cadastro`, `/zelo/buscar`, `/publica/selos` | ok — 200 em todas |
| Evidências da passada [2.10.0] conferidas (`revisao-c80-verificacao.tsv` / `revisao-c80-f05-regressao.tsv`) | ok — 58/58 e 116/116, zero falha real (linhas de grupo são cabeçalhos com timestamp) |
| Código do C80 íntegro (`proximasDatasCompativeis` + reaplicação pós-hidratação em `[id]/page.tsx`) | ok — parser/tsc/eslint confirmam; nota: o canal de exibição do terminal engole o par de caracteres `[h` (sanitização ANSI), o que chegou a simular um erro de sintaxe inexistente — desfecho pela leitura hex |
| Recontratação ao vivo (`/zelo/favoritos/recontratar/pro_marta`): h1 único; default **2026-11-24 (terça, manhã)** = primeira data compatível com a grade declarada (seg/23 fora da grade; antecedência em horas ok); botão de envio habilitado sem ajuste manual | ok |
| Varredura de overflow/h1 na rota do C80: 375 px claro/escuro e 768 px — `scrollWidth − clientWidth` | ok — 0 px; h1 = 1 |
| `tsc --noEmit` | ok — 0 erros em `src/`; 3 pré-existentes fora do app (`examples/`, `skills/`) |
| `eslint src` | ok — limpo |
| Seed canônico preservado ao fim (localStorage limpo após o teste; nenhuma solicitação criada) | ok |

**Pendências da revisão: zero** (C80 segue encerrado desde a [2.10.0]).

---

## [2.10.0] — 2026-11-21 · Próxima passada de ZELO — C80 corrigido (encerra a última pendência da revisão)

Execução da pendência única registrada na Fase 10: **C80 (P2)**, planejado como "próxima passada de ZELO". Nenhum defeito novo de aplicação nesta passada; **ADENDO inalterado** (nenhuma omissão ou erro de documento).

### C80. Recontratação com data default fora da grade quebra a promessa de "dois toques" (P2 — D3, corrigido nesta passada)
- **Onde**: `src/app/zelo/favoritos/recontratar/[id]/page.tsx` (data inicial fixa `addDays(hoje, 2)`).
- **Como estava**: o default hoje+2 podia cair em dia sem janela declarada (ex.: domingo com o seed canônico) → a revalidação § bloqueava o envio já na chegada e o contratante precisava escolher data e janela antes do primeiro envio possível — mais de "dois toques" (§ favoritos). O próprio roteiro do fluxo F05 contornava o defeito ajustando a data manualmente para uma quarta-feira compatível.
- **Como ficou**: o default agora honra a grade semanal declarada, nesta ordem: (1) a data do último acordo, quando ainda futura e coberta pela grade para a janela pretendida (`dataTemJanela`); (2) a próxima data compatível com a grade, via `proximasDatasCompativeis` (varredura estrita a partir de amanhã — mesma antecedência prática do default anterior), escolhendo a primeira candidata que também passa pela revalidação de submissão no momento da abertura (`validarSubmissao`); (3) a primeira candidata compatível, mesmo que a revalidação precise explicar o motivo; (4) o fallback histórico hoje+2 quando não há grade declarada. **Descoberta de execução**: em carga direta (deep link) o store hidrata DEPOIS da primeira renderização (o db nasce vazio), de modo que o default dependente do db é (re)aplicado uma única vez quando a hidratação termina — exceto se a pessoa já tiver ajustado data ou janela (`tocouHorario`; intenção explícita sempre vence o default). A revalidação obrigatória (`bloqueiosRigidos` + `validarSubmissao`) permanece intacta para qualquer escolha.
- **Status**: implementado e verificado ao vivo. `revisao-c80-verificacao.tsv`: **58 checagens, 0 falha** — C80-FUNC (20): default = primeira data compatível elegível com o seed, envio sem NENHUM ajuste manual → solicitação criada **com a data default** e conversa aberta; ramo acordo-futuro compatível mantém a data do acordo; ramo acordo-fora-da-grade (domingo) não vira default e o envio fica habilitado; ramo grade vazia preserva o fallback hoje+2 com a revalidação bloqueando o envio. C80-SWEEP (28): `favoritos/recontratar` em 375/768 px × claro/escuro — h1 único, foco visível, sem overflow horizontal, default correto e envio habilitado. C80-SEED (10): retorno ao seed canônico verificado ao vivo. Regressão E2E: fluxo **F05** re-executado nas 4 configurações (1440/375 × claro/escuro) — `revisao-c80-f05-regressao.tsv`: **116 checagens, 0 falha**. `tsc --noEmit`: 0 erros em `src/`; `eslint` limpo; seed canônico restaurado e verificado ao vivo ao fim (7 usuários, 6 admin, 3 acordos, 4 orçamentos, 3 solicitações, 1 conversa, carteira 6, trilha 2, `inc_1` aberto, versão 7).

### Nota de transparência (correção de referência no Relatório Integral)
A recomendação 1 do Relatório Integral citava "fluxos F08/F10" para a regressão do C80 por erro de referência — o fluxo E2E da recontratação é o **F05** (Fase 5, §6 do plano); F08 (inscrição/conferência) e F10 (plano e cobrança) não tocam a recontratação. O relatório foi corrigido no ato desta passada.

### Verificação da passada (passo 5)

| Verificação | Resultado |
|---|---|
| C80 implementado (pré-seleção compatível + reaplicação do default pós-hidratação) | ok |
| Verificação funcional + varredura 375/768 px × 2 temas (`revisao-c80-verificacao.tsv`) | ok — 58/58 |
| Regressão E2E F05 nas 4 configurações (`revisao-c80-f05-regressao.tsv`) | ok — 116/116 |
| `tsc --noEmit` sem erros novos em `src/` | ok (0 erros; 3 pré-existentes fora do app) |
| `eslint` limpo nos arquivos alterados | ok (0 avisos) |
| Seed canônico restaurado e verificado ao vivo ao fim (regra permanente) | ok (7 usuários, 6 admin, 3 acordos, 4 orçamentos, 3 solicitações, 1 conversa, carteira 6, trilha 2, `inc_1` aberto, versão 7) |
| ADENDO único e Plano único em changelog (nunca PDF/DOC/DOCX) | ok — ADENDO inalterado |
| Pendências da revisão | **zero** — C80 era a última |

---

## [2.9.0] — 2026-11-21 · Fase 10 da Revisão Completa (consolidação final — §5 do plano)

Consolidação final da revisão completa (Fase 10 do `Plano-de-Revisao-Completa.md`). **Nenhum defeito novo de aplicação nesta fase** — a fase consolida os achados das Fases 1–9 e fecha os critérios de aceite §12. Entregáveis: **`Planilha-Mestre-Rotas.xlsx`** (7 abas: Mestre 156 rotas — inventário batizado 71 ALIADA + 5 pré-login + 44 ZELO + 5 pré-login + 23 Admin + 8 Pública; Resumo; Fases 0–10; Defeitos C1–C110 = 106 itens com escopo e estado; ADENDO AD-1–AD-43; Critérios de aceite §12 — 7/7 ATENDIDO; Evidências), **`Relatorio-Integral-Revisao-Completa.md`** (veredito, sumário executivo, método, resultados por fase, defeitos, fechamento §12, pendências, mapa de evidências e notas de transparência) e esta passada. Verificações de fechamento: `tsc --noEmit` — 0 erros em `src/` (3 pré-existentes fora do app, em `examples/` e `skills/`); `eslint src` — limpo; seed canônico re-verificado ao vivo ao fim da fase (7 usuários, 6 admin, 4 orçamentos, 3 acordos, carteira 6, trilha 2, `inc_1` aberto, versão 7). A planilha passou pelo pipeline de integridade (recalc, audit, scan, validate — 0 problemas). Contagens medidas nos TSVs consolidados registradas com transparência na aba Evidências e no relatório (seção 11): cobertura D7/D8 de 156/156 rotas, incluindo a normalização da rota `/aliada/compartilhar-chegada/comp_1` (registrada sem query nas varreduras) e as 12 medições pré-fix do arquivo interativo, resolvidas por C88–C96 e re-verificadas (`neg=0` em 312/312). **ADENDO inalterado** — nenhuma omissão ou erro de documento na Fase 10. Pendência única mantida: **C80 (P2) planejado com data — próxima passada de ZELO**.

### Verificação da passada (passo 5)

| Item | Resultado |
|---|---|
| Planilha mestre das 156 rotas gerada e validada (recalc/audit/scan/validate) | ok — 0 problemas |
| Critérios de aceite §12 fechados item a item com evidência | ok — 7/7 ATENDIDO |
| `tsc --noEmit` sem erros novos em `src/` | ok (0 erros; 3 pré-existentes fora do app) |
| `eslint src` limpo | ok (0 avisos) |
| Seed canônico restaurado e verificado ao vivo ao fim da fase (regra permanente) | ok (7 usuários, 4 orçamentos, trilha 2, carteira 6, `inc_1` aberto) |
| ADENDO único e Plano único em changelog (nunca PDF/DOC/DOCX) | ok |
| Relatório integral ao usuário com mapa de evidências | ok (`Relatorio-Integral-Revisao-Completa.md`) |

---

## [2.8.0] — 2026-11-21 · Fase 9 da Revisão Completa (integridade, persistência e "backend" — §5 do plano, D4/D9/D10)

Execução da Fase 9 do `Plano-de-Revisao-Completa.md` (§5 — integridade, persistência e "backend"). O "backend" da demonstração é o próprio store (`zustand` + `persist`, seed canônico); a fase audita seis grupos: G1 seed/merge, G2 integridade referencial, G3 consistência entre superfícies, G4 exportação e exclusão (LGPD), G5 trilha imutável, G6 fronteira de códigos de serviço. Evidência consolidada: `scripts/revisao-fases/revisao-f9-integridade.tsv` — **117 checagens de caso (G1:24, G2:20, G3:25, G4:28, G5:10, G6:10) e 0 falha** + `revisao-f9-posfix.tsv` (44 checagens pós-fix das telas alteradas, 2 temas × 2 larguras + asserts do blob). Scripts `f9-g1.sh`…`f9-g6.sh` + biblioteca `f9-lib.sh` (validador referencial `valref` de 31 relações, captura de blob de exportação, bancos de teste de versão antiga). Três defeitos de aplicação foram encontrados e corrigidos (C108–C110). A exceção canônica documentada do validador: as avaliações de acordos anteriores à demonstração (`av_4`/`av_5` → `ac_x`/`ac_y`) são referências intencionalmente aceitas — as telas exibem a avaliação sem lookup do acordo e não há navegação quebra.

### C108. Exportação de dados omitia a carteira, a agenda e o registro da exportação (P1 — D10/§5-G4, PRD §1844/§1885/§2130)
- **Onde**: `src/app/aliada/exportar-dados/page.tsx` (função `exportar`).
- **Como estava**: o arquivo continha apenas painel de autonomia, perfil (sem senha), acordos e orçamentos. A própria tela prometia, na nota fixa, "dados de clientes próprios entram integralmente" — e a carteira não entrava; o PRD §1885/§2130 garante aos clientes próprios exportação integral (inclusive endereço privado) e §1844 faz da exportação um direito integral sobre os próprios dados; além disso, o §1885 exige "com registro da exportação" — nada era registrado na trilha.
- **Como ficou**: o arquivo passa a conter `carteira` (integral, com endereço privado e observações — são dados dela), `agenda` (compromissos com clientes próprios + listas de tarefas privadas) e o botão registra a exportação como entrada append-only na trilha de ações (autor, data/hora, alvo, contagens, motivo §1844/§1885). A lista "O que vem no arquivo" foi atualizada para prometer exatamente o que o arquivo contém.
- **Status**: implementado e verificado ao vivo — G4: blob com 6 clientes, 2 compromissos, 1 lista privada, registro de trilha presente, senha ausente, CPF de terceiro ausente; pós-fix 12/12 combinações limpas (1440/375 × claro/escuro).

### C109. Exclusão de conta do contratante não aplicava desfecho nenhum aos dados (P1 — D10/§5-G4, PRD §401/§66.1 + AD-43)
- **Onde**: `src/app/zelo/excluir-conta/page.tsx` (função `excluir`).
- **Como estava**: a tela declarava "Perfil, imóveis, favoritos e preferências são eliminados do produto", mas o handler apenas gravava protocolo e encerrava a sessão — o perfil seguia íntegro (nome, e-mail, telefone, CPF), os imóveis ativos, os favoritos preservados e o contador público de clientes atendidos das profissionais (§401) jamais refletia a saída do contratante.
- **Como ficou**: desfecho aplicado no ato da confirmação, conforme **AD-43** do ADENDO [2.8.0]: perfil anonimizado ("Conta excluída", contatos e CPF limpos, e-mail desconfirmado — na ponta users e contratantes); imóveis próprios em exclusão lógica (§66.1 — `ativo=false`, endereço e observações limpos, registro preservado para acordos sob guarda); favoritos e entradas de lista de espera removidos; §401 — para cada profissional com acordo concluído com o excluído, o contador público `clientesAtendidos` decresce uma unidade, preservando o registro interno do acordo.
- **Status**: implementado e verificado ao vivo — G4: perfil anonimizado, imóvel desativado, registro interno de denúncia preservado; cenário §401 com contratante com acordo concluído: contador 12→11 e acordo permanece no banco.

### C110. Exclusão de conta da profissional não eliminava carteira, orçamentos nem listas privadas (P1 — D10/§5-G4 + AD-43)
- **Onde**: `src/app/aliada/excluir-conta/page.tsx` (função `executarExclusao`).
- **Como estava**: a etapa 1 declarava "Carteira de clientes próprios, orçamentos salvos e listas de tarefas privadas são eliminados", mas o handler apenas marcava `oculto` e desconfirmava o e-mail — orçamentos (com trilhas de precificação de 5 anos), carteira e listas privadas permaneciam íntegros e agregáveis pelo Painel de Autonomia.
- **Como ficou**: além de `oculto` + e-mail desconfirmado (perfil fora da busca imediato), os produtos da conta são eliminados no ato: orçamentos salvos, carteira de clientes próprios, compromissos com clientes próprios e as listas de tarefas privadas vinculadas a eles. Acordos, trilha e aceites permanecem pelos prazos legais da lista nominal da própria tela.
- **Status**: implementado e verificado ao vivo — G4: orçamentos de Renata eliminados após a confirmação; validador referencial pós-exclusões sem nenhum órfão novo (31 relações).

### Notas de execução (harness e ambiente — não são defeitos de aplicação)
1. **Contagens do validador (`valref`)**: o seed canônico contém exatamente duas referências de acordos históricos (av_4→ac_x, av_5→ac_y) — acordos anteriores ao recorte da demonstração, sem lookup nas telas (exibição standalone). Registradas como exceção canônica; nenhuma outra relação de 31 está órfã.
2. **G1/G2/G3**: os cliques de "Sair" ficam na navegação lateral (fora de `main`); o botão "Marcar todas como lidas" é o controle canônico da bandeja; a resposta de avaliação usa o card cujo título termina em "· ac_x" — o card de av_3 está em período cego (sem box de resposta, comportamento correto da avaliação cega) e o card de av_4 é o par público sem resposta.
3. **G4**: o banco antigo de teste usa o envelope `version:0` do persist (config sem migrate) e `db.version:6` interno — a versão canônica do merge C1 é a interna. O cenário §401 usa contratante sintético `con_tst` com acordo concluído (o seed não tem contratante com acordo concluído e livre de pendências); o estado sintético é restaurado pela regra permanente.
4. **G5**: os 8 controles da seção da trilha são botões de ordenação de leitura por coluna (tabela de auditoria) — nenhum cria/edita/exclui; verificado que ordenar não altera a ordem armazenada (append-only). Varredura estática: zero `remove/update/updateWhere("trilha")` em `src`; quatro `add("trilha")` (aceite ALIADA/ZELO, cidade-uf, consultas do guard).
5. **G6**: os scans canônicos produzem JSON com aspas escapadas; a contagem normaliza `tr -d '\\'` antes do casamento de padrões (lição do E15 da Fase 8).

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| G1–G6 na TSV: 117 checagens, 0 falha | ok (`revisao-f9-integridade.tsv`) |
| C108 re-executado verdes: blob completo (carteira 6, agenda 2+1, trilha 1), senha/terceiros ausentes | ok (G4 + posfix) |
| C109 re-executado verdes: anonimização, exclusão lógica de imóveis, favoritos/lista removidos, §401 12→11 | ok (G4) |
| C110 re-executado verdes: carteira/orçamentos/compromissos/listas eliminados, perfil oculto | ok (G4) |
| Validador referencial após todas as escritas e exclusões: zero órfão novo (exceção canônica documentada) | ok (G2.20, G4.28) |
| Pós-fix das 3 telas alteradas: 44/44 (2 temas × 2 larguras × 3 métricas + asserts do blob) | ok (`revisao-f9-posfix.tsv`) |
| `tsc`: apenas os erros pré-existentes fora do domínio (`examples/`); lint sem erros novos nos 3 arquivos alterados | ok |
| Seed canônico restaurado ao fim (7 usuários, 4 orçamentos, trilha 2, carteira 6) | ok |

## Fora do escopo desta rodada (registrado para futuro)
- Nenhum item novo; pendências anteriores permanecem as registradas nas passadas anteriores (K11 espelho de validação no servidor; K10 contadores de caracteres).

---

## [2.7.0] — 2026-11-21 · Fase 8 da Revisão Completa (estresse e caos — §10, dimensão D9, E01–E15)

Execução da Fase 8 do `Plano-de-Revisao-Completa.md` (§10 — catálogo de estresse e caos). Os 15 cenários E01–E15 cobrem volumes, strings/valores extremos, duplo envio, abas simultâneas, recarga no meio do fluxo, storage cheio, banco corrompido/antigo, relógio alterado, concorrência de estado, navegação rápida, deep links inválidos e papéis cruzados. Evidência consolidada: `scripts/revisao-fases/revisao-f8-estresse.tsv` — **360 checagens de caso (E01:10, E02:11, E03:11, E04:10, E05:23, E06:15, E07:8, E08:9, E09:10, E10:10, E11:16, E12:13, E13:8, E14:65, E15:141) e 0 falha**; scripts `f8-e01.sh`…`f8-e15.sh` + biblioteca `f8-lib.sh` (injeção de volume, `conta_db`, `cliques_rapidos`/`cliques_gap` same-tick, abas t1/t2/b2, métricas D8, tempo de rolagem rAF, captura de blob de exportação, relógio emulado por `--init-script`). Sete defeitos de aplicação foram encontrados e corrigidos (C97, C102–C107); os códigos C98–C101 não foram utilizados (nota 1).

### C97. Faixa mín>máx era salvável no modo detalhado (P1 — §10/E05, validação de faixa §22)
- **Onde**: `src/app/aliada/orcamentos/novo/detalhado/page.tsx` (função `salvar`).
- **Como estava**: a checagem "O máximo não pode ser menor que o mínimo." existia apenas em `avancar()`; no último passo do wizard o botão é "Salvar orçamento", que chama `salvar()` **sem** a checagem. Com faixa 500–300 o registro era criado com faixa invertida, gravada e exibida nas listas (E05 confirmou: registro criado e navegação para o modelo inválido).
- **Como ficou**: `salvar()` replica a checagem de `avancar()`; o alerta (`role=alert`) impede o salvamento, nenhum registro é criado e não há navegação.
- **Status**: implementado e verificado ao vivo — E05 completo: 23/23, faixa 500–300 bloqueada com alerta, contador inalterado, permanência na própria rota.

### C102. Paridade de aria-live ausente na conversa ZELO (P2 — D7/§10/E03)
- **Onde**: `src/app/zelo/conversa/[id]/page.tsx` (container da lista de mensagens).
- **Como estava**: a ponta ALIADA da conversa declara `aria-label="Mensagens da conversa"` e `aria-live="polite"`; a ponta ZELO (Carlos) não declarava nenhum dos dois — novas mensagens não eram anunciadas para leitores de tela.
- **Como ficou**: mesmos atributos da ponta ALIADA (paridade completa entre ambientes).
- **Status**: implementado e verificado ao vivo — E03: 11/11 com 100 balões renderizados.

### C103. Nome extremo transbordava a ficha do cliente da carteira (P1 — D8/§10/E04)
- **Onde**: `src/app/aliada/carteira/[id]/page.tsx` (CardTitle com o nome).
- **Como estava**: nome de cliente com 300 caracteres sem espaços + RTL + emoji tornava a ficha 3.197 px mais larga que o documento (ov=3197, ovM=3285, ovEl=2) — `break-words` não afeta o min-content de um item flex.
- **Como ficou**: `[overflow-wrap:anywhere]` + `min-w-0` no título — o token quebra em qualquer ponto e o item flex encolhe. Ficha com ov=0, ovEl=0; a lista já estava íntegra (truncate).
- **Status**: implementado e verificado ao vivo — E04: 10/10.

### C104. Duplo envio criava registros duplicados (P1 — §10/E06)
- **Onde**: `salvar()` do detalhado e do simplificado (`src/app/aliada/orcamentos/novo/*/page.tsx`); modal "Salvar cliente" (`src/app/aliada/carteira/page.tsx`).
- **Como estava**: três cliques no mesmo tick criavam **três registros** — as validações passavam com o mesmo estado fechado e o `set` do zustand não re-renderiza a tempo de desabilitar o botão.
- **Como ficou**: guarda por ref antes do `add()` (`salvandoRef` / `salvandoClienteRef`), liberada no próximo tick (`setTimeout 0`) — cliques same-tick adicionais retornam cedo; o envio legítimo seguinte continua funcionando.
- **Status**: implementado e verificado ao vivo — E06: exatamente 1 registro por ação nas três superfícies (o botão "Enviar" da conversa já era íntegro e segue 1 mensagem).

### C105. Duplo envio em ações de administração duplicava a trilha (P1 — §10/E06)
- **Onde**: `resolver()` em `src/app/admin/incidentes/page.tsx`; `publicar()` em `src/app/admin/pesos/page.tsx`.
- **Como estava**: três cliques gravavam três entradas de trilha (resolver) e podiam multiplicar publicações de pesos (três entradas + múltiplos agendamentos).
- **Como ficou**: guarda por ref — `resolvendoRef` por id de incidente (um resolve por incidente e tick) e `publicandoRef` (uma publicação e uma entrada de trilha por tick), ambas liberadas no próximo tick.
- **Status**: implementado e verificado ao vivo — E06: 1 entrada de trilha por ação; versão PESOS-2026-2 sem salto; C67 (motivo fiel do bloqueio remanescente) preservado.

### C106. Storage cheio quebrava o handler da ação (P1 — §10/E09)
- **Onde**: `src/lib/store.ts` (adaptador de persistência); `src/components/shell.tsx` (`Providers`); `src/components/kit.tsx` (`toast.aviso`).
- **Como estava**: `createJSONStorage(() => localStorage)` direto — com `setItem` lançando QuotaExceededError, a exceção escapava pelo `set()` e interrompia o handler no meio: o modal de cliente não fechava, a navegação não ocorria, nenhum aviso era exibido (contrário do critério §10: app em memória + aviso + sem crash).
- **Como ficou**: adaptador de storage com try/catch em `getItem`/`setItem`/`removeItem` — o estado segue em memória e o handler completa (modal fecha, navegação ocorre); a falha de escrita emite o evento `aliada:storage-indisponivel` (throttle de 15 s) e `Providers` exibe o aviso canônico definido no **AD-40** do ADENDO [2.7.0]. Recarga é honesta: a escrita não persistida não reaparece.
- **Status**: implementado e verificado ao vivo — E09: 10/10 (main renderiza, estrela ativa em memória, modal fecha, navegação à ficha ocorre, aviso exibido, recarga sem registro fantasma).

### C107. Banco persistido corrompido deixava a página em branco (P1 — §10/E10)
- **Onde**: `src/lib/store.ts` (`getItem` do adaptador de persistência).
- **Como estava**: JSON inválido no `aliada_zelo_db` → `JSON.parse` explodia na rehidratação → página em branco, seed não aplicado, tela de login indisponível (nenhuma recuperação sem limpar o storage manualmente).
- **Como ficou**: `getItem` valida o JSON antes de devolver; conteúdo corrompido vira "sem estado persistido" e o merge do C1 aplica o seed canônico — definido no **AD-41** do ADENDO [2.7.0]. Banco antigo válido (versão anterior/sem coleções novas) continua respeitado e preenchido pelo merge.
- **Status**: implementado e verificado ao vivo — E10: 10/10 (JSON inválido: página renderiza, 7 usuários do seed, login disponível; versão anterior: histórico respeitado; banco sem usuários: seed reaplicado).

### Notas de execução (harness e ambiente — não são defeitos de aplicação)
1. **C98–C101 não utilizados**: as demais falhas do primeiro ciclo do E05 (reclassificação §22.5, avisos AD-37 em −10%/−100% e horas 0 no simplificado) eram artefatos do harness — `set_num` busca por `aria-label`, que os campos de custo e de horas não têm; substituído pelo `campo_label` (por `htmlFor`, do f6-lib) com linha de diagnóstico própria, e o cenário re-executado 23/23.
2. **E07**: a ternária do check "rota própria" estava invertida (exigia conteúdo de Carteira na aba B); trocada por leitura direta de `location.pathname` + ausência de conteúdo conflitante; convergência bidirecional t1↔t2 verificada com recarga.
3. **E08**: a degradação canônica do wizard sem serviço selecionado é "Passo 1 de 2" (serviços + custos) — as expectativas do harness foram corrigidas de "1 de 4"; nada parcial é gravado em nenhum ponto de recarga.
4. **E11**: a grade mensal só existe na aba "Mês" (Segmented) — o harness agora seleciona a aba antes de medir; com relógio +1 ano, "hoje −10 dias" cai no mesmo mês visível, então 2 células bloqueadas é o comportamento honesto; no −1 ano, os prazos absolutos do seed expiram com honestidade (C83) e a tela reflete o estado canônico ("Expirada"/vazio).
5. **E12**: o marcador de liberação passou a ser semântico (ausência de "há incidente aberto", texto exclusivo do aviso canônico §70.3) em vez de `button.disabled`, que também depende do formulário (parecer/aviso/vigência resetam na recarga); na variante remanescente, o harness passou a resolver o card do `inc_1` especificamente — a fila ordena por `criadoEm` desc e o incidente injetado era o `b[0]`.
6. **E13**: a checagem de seleção única foi movida para o passo 1 com seleção ativa — o chip só existe no primeiro passo do wizard.
7. **E15**: o parser do `r404` não casava com as aspas escapadas que o `j()` devolve — as 57 "violações" eram todas artefatos de parse; normalizado com `tr -d '\\'` e a matriz completa verificada: 81 combinações permitidas renderizam conteúdo, 57 negadas respondem com o 404 estrutural canônico e sem stack (o `AdminGuard`/`verificarAcessoAdmin` está fiel à matriz `AD_GRUPOS`).
8. **E14**: contador do harness atualizado de 31 para 62 deep links (família completa de ids inexistentes nas duas pontas e públicas) — 62/62 com 404/estado canônico e sem stack.

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| E01–E15 na TSV: 360 checagens de caso, 0 falha | ok (`revisao-f8-estresse.tsv`) |
| Os 7 defeitos (C97, C102–C107) re-executados verdes nos seus cenários após a correção | ok |
| Duplo envio: 1 registro/1 entrada de trilha por ação em Salvar (2 modos), cliente, Resolver e Publicar | ok (E06) |
| Abas simultâneas e concorrência de estado: convergência bidirecional, bloqueio §70.3 coerente nas duas pontas, trilha íntegra | ok (E07/E12) |
| Storage cheio e banco corrompido: app em memória com aviso canônico / seed reaplicado, sem crash e sem página em branco | ok (E09/E10) |
| Relógio ±1 ano: rótulos "Hoje", grade mensal, bloqueios absolutos, prazos C83 honestos | ok (E11) |
| Deep links inválidos: 62 rotas com 404/estado canônico, sem stack | ok (E14) |
| Papéis cruzados: matriz 138/138 (81 permitidas, 57 negadas com 404 estrutural) | ok (E15) |
| `tsc`: apenas o erro pré-existente fora do domínio (script de skill); lint sem erros novos nos arquivos alterados | ok |
| Seed canônico restaurado ao fim de cada grupo (regra permanente) | ok |

## Fora do escopo desta rodada (registrado para futuro)
- Nenhum item novo; pendências anteriores permanecem as registradas nas passadas anteriores (K11 espelho de validação no servidor; K10 contadores de caracteres).

---

## [2.1.0] — 2026-11-20 · Fase 2 da Revisão Completa (ZELO completa, rotas × Carlos/Beatriz/Solar)

Execução da Fase 2 do `Plano-de-Revisao-Completa.md` (dez dimensões D1–D10). Evidências: `scripts/revisao-fases/` — `revisao-f2-zelo-varredura.tsv` (Carlos 46 rotas × 375/768/1440 px × 2 temas; Beatriz 37 rotas e Solar 30 rotas × 375/1440 px × 2 temas; visitante sem sessão — ~550 combinações), `revisao-f2-posfix.tsv` (9 rotas alteradas × 2 temas, 18/18 limpas), `f2-interacoes.tsv` (~200 checagens interativas nos grupos G1–G8 + personas/guardas), `f2-f0.sh` (reset + conferência de inventário).

**Inventário (Fase 0)**: o plano listava 39 rotas ZELO; o disco tem **44** (rotas compartilhadas fora do inventário: `cadastro`, `conta`, `conta-suspensa`, `entrar`, `recuperar`, `aparelho-novo` — todas entram na planilha, regra da Fase 0). Zero rota do plano ausente em disco (D6 ok). O acordo dinâmico `ac_3` (Carlos↔Marta, concluído) não constava do inventário dinâmico e foi incluído na varredura.

### C75. Relaxamento da busca cruzava cidade/UF — "Ampliamos em até 15 km" exibia profissional de outro estado (P1 — D1/D4)
- **Onde**: `src/lib/search.ts` (função `bloqueiosRigidos`, regra 7 — raio).
- **Como estava**: para cidade/UF diferentes do imóvel, `distanciaCentroide` retorna o placeholder 25 km (fora do raio típico), mas no passo 1 do relaxamento o bloqueio de raio era simplesmente **ignorado** (`relaxRaio`) — um pedido em "Centro, Manaus/AM" recebia **Marta Oliveira (São Paulo — SP)** como resultado do passo "Ampliamos a busca em até 15 km", com geografia factualmente falsa.
- **Como ficou**: cidades/UF diferentes permanecem bloqueadas **em todos os passos** do relaxamento (o +15 km só amplia o raio dentro da mesma cidade/UF). Verificado ao vivo: Manaus → zero em todos os passos → lista de espera acessível (§31, nunca tela vazia preservada).
- **Status**: implementado e verificado ao vivo; varredura pós-fix das rotas de busca com zero transbordo/léxico/códigos.

### C76. Contagem de resultados com plural fixo — "1 profissional elegíveis" (P2 — D1)
- **Onde**: `src/app/zelo/buscar/resultados/page.tsx`.
- **Como estava**: `{resultados.length} {resultados.length === 1 ? "profissional" : "profissionais"} elegíveis` — o adjetivo permanecia no plural no singular ("1 profissional elegíveis").
- **Como ficou**: `{resultados.length === 1 ? "1 profissional elegível" : "N profissionais elegíveis"}`.
- **Status**: implementado e verificado ao vivo (1 resultado → "1 profissional elegível para o seu pedido").

### C77. Campo de data sem rótulo programático no perfil público (P1 — WCAG 1.3.1/4.1.2)
- **Onde**: `src/app/zelo/p/[slug]/page.tsx` (passo 4 do formulário de pedido pelo link).
- **Como estava**: o `DatePicker` do kit vinha dentro de um `div` (com o `WindowPicker`) — o `Field` não associa rótulo a filho não-nativo → `input[type=date]` sem `id`/`htmlFor`/`aria-label` (`lb:1` em todas as 6 combinações medidas, inclusive para visitante; C70 da passada 2.0.0 não cobriu esta tela).
- **Como ficou**: troca por `Input type="date" aria-label="Data pretendida"` (mesmo controle interno, rótulo programático próprio).
- **Status**: implementado; pós-fix com `lb:0` em `/p/marta`, `/p/ana` e `/p/renata`.

### C78. Select "Tipo de limpeza" sem rótulo associado no primeiro passo da busca (P1 — WCAG 1.3.1/4.1.2)
- **Onde**: `src/app/zelo/buscar/page.tsx` (passo 1 do wizard).
- **Como estava**: o `Field` "Tipo de limpeza" tinha **dois filhos** (`Select` + `Caption`) — o `React.Children.only` falha, o `Field` não injeta o `id` e o select nativo ficava sem rótulo (`lb:1` em 48 combinações medidas: todas as personas, larguras e temas).
- **Como ficou**: o `Caption` movido para fora do `Field` (irmão seguinte) — filho nativo único, `id` injetado e `htmlFor` associado.
- **Status**: implementado; pós-fix com `lb:0` em `/zelo/buscar` (375 px, claro e escuro).

### C79. Cláusula 2 do Acordo exibia códigos de serviço crus (P1 — D10/§4)
- **Onde**: `src/app/zelo/_components/clausulas.ts` (montagem do texto da cláusula 2).
- **Como estava**: "Escopo combinado: A3, B8 (6), C2" — os códigos internos do catálogo vazavam para a interface das duas pontas (o §4 reserva códigos ao backend; a regra transversal do plano exige zero `[ABCDE][1-9]` visível).
- **Como ficou**: o nome canônico do catálogo substitui o código (`cat(i.codigo)?.nome ?? i.codigo`) — "Escopo combinado: Pós-obra ou pós-mudança, Vidros, janelas e blindex (6), Revitalização de piso interno".
- **Status**: implementado e verificado ao vivo em `/zelo/acordo/ac_1` (Carlos) — zero códigos crus; os aceites continuam exibindo o código de confirmação do aceite (não é código de serviço — canônico).

### C80. Recontratação com data default fora da grade quebra a promessa de "dois toques" (P2 — D3, registrado, sem correção nesta passada)
- **Onde**: `src/app/zelo/favoritos/recontratar/[id]/page.tsx` (data inicial `addDays(hoje, 2)`).
- **Como está**: o default hoje+2 pode cair em dia sem janela declarada (ex.: domingo) → a revalidação § bloqueia o envio na chegada e o contratante precisa escolher data e janela antes do primeiro envio possível — mais de "dois toques" (§ favoritos).
- **Sugestão (com data: próxima passada de ZELO)**: pré-selecionar a próxima data compatível com a grade da profissional via `proximasDatasCompatices` (helper já existente), mantendo a revalidação obrigatória. A revalidação em si funciona corretamente e foi verificada (bloqueio exibido com motivo factual; envio habilitado com data na grade → solicitação criada com `origem: "favoritos"`).
- **Resolução ([2.10.0])**: implementada e verificada — pré-seleção da próxima data compatível com a grade (com preferência pela data do último acordo quando futura e coberta) e reaplicação do default após a hidratação em carga direta; detalhes, evidências (58/58 + F05 116/116) e decisão de desenho na passada [2.10.0].

### Notas de execução da Fase 2 (sem item de correção)
1. **Notificação de nova solicitação (§773)**: a criação de solicitação não gera registro na bandeja `notificacoes` — modelo canônico do PRD: a solicitação "aparece na caixa" no primeiro momento elegível de notificação; a demo sem simulação de tempo exibe o evento via seed (`n1`, nova_solicitacao para Marta). Não é defeito.
2. **Excluir conta**: com acordo/pedido em curso a tela bloqueia com texto canônico ("encerre ou aguarde o desfecho"); sem pendências, o fluxo registra a solicitação com protocolo em `faleConosco`, encerra a sessão e redireciona (dupla confirmação no modal) — guardas legais de retenção preservados. Verificado com a conta Solar.
3. **Guardas (C69 re-verificado em ZELO)**: sem sessão → `/zelo/entrar?next=…`; profissional em rota ZELO → app próprio; deep link de entidade de outra conta ou inexistente → estado canônico ("não encontrado/outra conta") sem stack trace (sol_zzz, ac_zzz, imo_3 para Carlos, sol_2 para Carlos).
4. **Fluxo completo medido pela UI**: wizard de busca (4 passos com verificação de `Passo N de 4`) → resultados → seleção (máx 3) → revisão → aceite de prioridades → envio → solicitação gravada + conversa criada + redirecionamento, com recarga entre passos de gravação.

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Varredura métrica ~550 combinações (3 personas × rotas × larguras × temas): zero transbordo, zero texto cortado, zero imagem quebrada, 1 `h1`/tela | ok (`revisao-f2-zelo-varredura.tsv`) |
| Léxico proibido §4 e códigos de serviço: zero ocorrência em 537 linhas ZELO | ok |
| Guardas de sessão e papel + deep links canônicos (9 rotas de visitante + 4 deep links) | ok |
| G1 busca completa pela UI (wizard → envio → persistência com recarga) | ok |
| G2 imóveis CRUD (criar/editar/desativar/reativar + guarda entre contas) | ok |
| G3 pedidos/solicitações (filtros por estado, desistir com zero penalidade, contraproposta demo → responder) | ok |
| G4 acordo/atendimento/quitação/divergência/cancelamento/avaliar (estados canônicos do seed) | ok |
| G5 favoritos + recontratação (revalidação + origem favoritos) | ok |
| G6 `/p/[slug]` visitante/cliente/oculto (§48: LIVRE → "Link direto indisponível"; oculto → "Indisponível no momento") | ok |
| G7 conversa em duas pontas (ZELO↔ALIADA) + mural + notificações | ok |
| G8 compartilhadas (direitos C-13, fale-conosco com protocolo, denúncia com motivo tipificado, nunca-SMS, excluir-conta) | ok |
| Varredura pós-fix das 9 rotas alteradas × 2 temas: 18/18 limpas | ok (`revisao-f2-posfix.tsv`) |
| `tsc --noEmit`: apenas erros pré-existentes fora do domínio (`skills/`); lint sem erros novos | ok |
| Estado da demo restaurado ao seed canônico ao fim de cada grupo (regra permanente) | ok |

---

## [2.2.0] — 2026-11-20 · Fase 3 da Revisão Completa (Admin, 23 telas × 6 papéis)

Execução da Fase 3 do `Plano-de-Revisao-Completa.md`. Evidências: `scripts/revisao-fases/` — `f3-interacoes.tsv` (matriz de papel 138 combinações + filas humanas + moderação + publicação/AD-38/C67 + comercial/conformidade — ~260 checagens), `revisao-f3-admin-varredura.tsv` (23 rotas × 375/1440 px × 2 temas com SuperAdmin).

### Notas de execução (sem item de correção — nenhum defeito de aplicação encontrado na Fase 3)
1. **Matriz de papel 138/138**: para as 6 contas (ad_1/ad_2 SuperAdmin, ad_3 Admin, ad_4 Gestor, ad_5 Suporte, ad_6 Financeiro) × 23 rotas: 100% das rotas permitidas renderizam conteúdo e 100% das negadas respondem **404 estrutural** ("Página não encontrada", nunca botão desabilitado). Menu lateral por papel: 21/6/14/4/3 itens visíveis — itens fora do papel não são renderizados (gabarito `AD_GRUPOS` em `shell.tsx`). Dois ajustes de **gabarito do teste** durante a execução (não são defeitos): `cache` é Admin/SuperAdmin (não Financeiro) e `incidentes` é Gestor/SuperAdmin — o aplicativo negou corretamente.
2. **AD-38/C67 estado completo verificado ao vivo**: com inc_1 aberto o bloqueio vigente aparece em pesos/catálogo/mural; medição de cache 7 s (> 5 s) abre segundo incidente nomeado automaticamente (K69); resolver o primeiro mantém o bloqueio e a trilha registra "permanece vigente: N incidente(s)"; resolver o último libera e a trilha registra "liberado após verificação"; o painel §70.3 reflete 2/Sim → 1/Sim → 0/Não; a nova publicação reabre com o aviso AD-38 removido e o aviso AD-23 (soma=100% · parecer · aviso 30 dias) permanecendo — canônico.
3. **Fila de conferência (K70)**: documento + foto lado a lado, prazos 24/48 h, recusa com motivo tipificado e reenvio em um toque; taxa de rejeição com portão de capacidade. **Licenças**: declaração + conferência de existência, sem certificação de competência.
4. **Moderação**: denúncia den_1 com bloqueio cautelar bilateral gravado; encerramento exige resposta escrita (mín. 10 caracteres) enviada às duas partes sem conteúdo de conversa; avaliações com crítica legítima não removível e motivos tipificados.
5. **Imutabilidade da trilha**: zero controles de edição/exclusão/reordenação na tela (guarda de 5 anos preservada).
6. **Falsos positivos do detector de léxico em Admin** (documentados para as próximas varreduras): o rodapé `RodapeInterdicoes` cita "jornada"/"prontidão" para **negar** as práticas; "cobertura declarada" é texto canônico do AD-24; "escalar a aquisição" (verbete de negócio) dispara a fronteira de "escala". Nenhuma violação real — 92/92 linhas analisadas uma a uma.

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Matriz de papel: 6 contas × 23 rotas = 138 combinações (conteúdo ↔ 404 estrutural) | ok (`f3-interacoes.tsv`) |
| Varredura métrica SuperAdmin: 23 rotas × 2 larguras × 2 temas — zero transbordo/clip/img; léxico só com os falsos positivos documentados | ok (`revisao-f3-admin-varredura.tsv`) |
| Filas humanas: conferência (prazos, motivo tipificado) + licenças (declaração/existência) | ok |
| Moderação: denúncias (cautelar bilateral, resposta escrita) + avaliações (crítica legítima, motivos) | ok |
| Catálogo/coeficientes/pesos/auditoria: classificação obrigatória, parecer 30 dias, soma ≠ 100%, reconstrução amostrada | ok |
| C67 completo: 2 incidentes → 1 resolvido (permanece) → último (libera) → §70.3 2/Sim→1/Sim→0/Não → pesos reabre | ok |
| Planos/portão/financeiro: cupons, estados, condições do portão, 35%/40% | ok |
| Conformidade: §70.3 (parecer trimestral, manual puro, guarda-corpo), trilha imutável, registro protegido com vínculo, demanda anônima, mural com limites, nível com motivo, administradores com 2FA/aprovação conjunta | ok |
| Estado da demo restaurado ao seed canônico ao fim de cada grupo (regra permanente) | ok |

---

## [2.3.0] — 2026-11-20 · Fase 4 da Revisão Completa (Pública e raiz, 8 rotas × visitante)

Execução da Fase 4 do `Plano-de-Revisao-Completa.md`. Evidências: `scripts/revisao-fases/` — `revisao-f4-publica.tsv` (8 rotas: `/`, 404 real, Termos, Privacidade, Encarregado, Lista de espera, Selos, Direitos × 1440/768/375/320 px × 2 temas = **48 combinações**, todas limpas: h1 único, zero transbordo, zero corte, zero léxico proibido, zero código de serviço) e `revisao-f4-interacoes.tsv` (**100 checagens interativas** nos grupos G1–G10).

### Notas de execução (sem item de correção — nenhum defeito de aplicação encontrado na Fase 4)
1. **Home (raiz)**: h1 único, conteúdo canônico ("Plataforma de demonstração", "Gestão para profissionais autônomas", "Limites desta versão", "persistência local"), sem exigência de login (interdição), foco visível no primeiro controle, rodapé legal com 5 links `/publica/`.
2. **Recriar dados**: restaura o seed canônico (420 registros) e persiste após recarga; entrada como Marta leva a `/aliada/hoje` com sessão `pro_marta`.
3. **404 real**: rota inexistente responde HTTP 404 com h1 canônico e ação de saída para a raiz.
4. **Conteúdo canônico integral** em Termos (v2.1 — vigente desde 01/11/2026; ausência de vínculo; autodeclarações; conta/exclusão; lei brasileira — nas duas pontas), Privacidade (prazos 90 dias/30 dias/5 anos; links para encarregado e canal), Encarregado (canal dedicado, 3 dias úteis, 15 dias, vedação de contato a telefone de terceiro), Lista de espera (resumo do pedido, janelas 8h–20h, desativação no próprio canal, sem prioridade artificial; id inexistente não expõe resumo de terceiro), Selos (pesos 35/30/20/15; critérios vedados; "Não garante qualidade"; sem custódia de dinheiro; sem fotos de imóveis; sem consulta a órgãos; sem biometria) e Direitos (comprovação de vínculo, fila humana, 15 dias, 5 solicitações/dia; validação com 3 erros, e-mail inválido rejeitado, protocolo gerado e pedido gravado no banco após recarga).
5. **Selos linkado das três superfícies** (PRD §12): perfil público, rodapé da busca (Carlos) e tela de assinatura (Marta).
6. **Tema escuro** aplicado na raiz e nas públicas; nenhuma rota exige sessão.

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Varredura métrica: 8 rotas × 1440/768/375/320 px × 2 temas = 48 combinações limpas | ok (`revisao-f4-publica.tsv`) |
| Interações G1–G10: conteúdo canônico, Recriar dados, 404, validações, selos linkado, tema | ok — 100/100 (`revisao-f4-interacoes.tsv`) |
| Seed canônico restaurado ao fim da fase (regra permanente) | ok (420 registros) |

---

## [2.5.0] — 2026-11-20 · Fase 6 da Revisão Completa (CRUD integral por entidade, §7)

Execução da Fase 6 do `Plano-de-Revisao-Completa.md` (§7). Para cada uma das 16 entidades: criar → ler → atualizar → arquivar/excluir/restaurar quando aplicável → **recarga obrigatória após toda escrita** (o db da demonstração é client-side) → conferência de persistência no banco → conferência de consistência entre todas as superfícies que exibem a entidade (lição C65), nas duas pontas quando há par (Carlos↔Marta, contratante↔Admin). Evidência consolidada: `scripts/revisao-fases/revisao-f6-crud.tsv` — **16 grupos (E01–E16), 259 checagens, zero falha**; scripts `f6-e01.sh`…`f6-e16.sh` + biblioteca `f6-lib.sh` (`campo_label` com suporte a textarea, `clica_btn`, `clica_dialog_exato` para confirmos de ConfirmDanger, `radio_native`, `valor_campo`, `dbq_ls`). D7/D8 (temas, larguras, acessibilidade) permanecem escopo da Fase 7.

### C85. Orçamento: estado "arquivado" inalcançável — profissional LIVRE travada no teto de 10 modelos (P1 — D1/D6/PRD §22.8)
- **Onde**: `src/app/aliada/orcamentos/[id]/page.tsx`.
- **Como estava**: o tipo `OrcamentoEstado` inclui `"arquivado"`, o `StatusPill` tem o rótulo "Arquivado", a lista e os gates de criação/clonagem filtram `estado !== "arquivado"` e três superfícies instruem a profissional ("Arquive um modelo…", no QuotaNotice da lista, no gate do novo e no FixedNotice do clonar, que também desabilita a cópia) — mas **nenhuma tela produzia o estado**: a LIVRE com 10 modelos era mandada arquivar sem ter o controle, ficando impedida de criar e clonar indefinidamente.
- **Como ficou**: a tela de detalhe ganha "Arquivar modelo" (ConfirmDanger canônico: sai do contador de modelos ativos do plano gratuito — {K.orcamentosLivre} vagas — e continua na lista para consulta, com a pill "Arquivado") e "Reativar modelo" quando arquivado. O texto dos avisos existentes passa a corresponder a um controle real.
- **Status**: implementado e verificado ao vivo no E01 — arquivar persiste (estado + pill na lista), contador LIVRE cai de 1/10 para 0/10, gate de criação reabre, reativar restaura 1/10; Marta (PRO) arquivou/reativou o modelo próprio sem tocar no contador.

### C86. Solicitação "aceita" (A-04): proposta sem valores estruturados e sem confirmação do contratante — estado sem saída (P1 — D1/D4/Z-15)
- **Onde**: `src/app/aliada/solicitacoes/[id]/aceitar/page.tsx`, `src/app/zelo/solicitacoes/[id]/page.tsx`.
- **Como estava**: "Aceitar e propor" gravava apenas `estado: "aceita"` e o texto da proposta como mensagem na conversa — os números (faixa) não eram persistidos em estrutura alguma — e o detalhe Z-15 do contratante não tinha nenhum controle para o estado `aceita` (o cartão de contraproposta exige `cp` + `respondida|em_conversa`): a proposta da profissional jamais se convertia em acordo pela UI (só pelo botão demo na tela da profissional).
- **Como ficou**: o envio grava também o objeto estruturado `contraproposta` (mesma forma da A-05: rodada, data, janela, faixaMin/Max, mensagem, momento) no estado `aceita`; o Z-15 exibe o cartão "Proposta da profissional recebida" com **Aceitar proposta/Recusar proposta/Desistir**, reutilizando a conversão canônica existente (acordo + pagamento + conversa + `convertida`).
- **Status**: implementado e verificado ao vivo no E05 — proposta enviada pela Marta → Carlos vê a proposta com valores → "Aceitar proposta" cria o acordo (solicitação `convertida`) e ambas as pontas exibem o cancelamento subsequente.

### C87. Avaliação cega: a do primeiro avaliador nunca se tornava pública na paridade (P1 — D1/PRD §avaliação cega)
- **Onde**: `src/app/zelo/avaliar/[id]/page.tsx`, `src/app/aliada/avaliacoes/avaliar/page.tsx`.
- **Como estava**: cada parte grava a própria `publicadaEm` quando a outra já avaliou, mas **nenhum dos dois caminhos atualizava a avaliação anteriormente enviada**: a do primeiro avaliador ficava com `publicadaEm: undefined` para sempre (não havia varredura de paridade) — contradizendo a regra publicada "fica pública quando ambas as partes avaliam".
- **Como ficou**: ao publicar por paridade, o remetente também marca a avaliação do par (`updateWhere` por acordoId + papel oposto sem `publicadaEm`), nos dois sentidos (contratante→profissional e profissional→contratante).
- **Status**: implementado e verificado ao vivo no E07 — Carlos envia (cega) → Marta envia → ambas ficam `publicadaEm` definidas; a ponta Carlos exibe "publicada em {data}" e a lista ALIADA exibe "Publicada".

### Retro-registro de itens implementados em passadas anteriores sem entrada no plano
- **C83. Expiração canônica de solicitação (PRD §21.3)**: `varrerExpiracoes` no store (`src/lib/store.ts`) aplica `estado: "expirada"` sem penalidade na carga das listas, com janelas canônicas por período e pausa 21h–8h. Implementado e verificado na Fase 5 (F02 — ramo de expiração) e na Fase 6 (E04, estados dos ramos). Registrado aqui apenas para alinhar a numeração já referenciada em comentários do código.
- **C84. Contraproposta estruturada persistida (Z-15)**: a A-05 grava o objeto `contraproposta` (rodada, data, janela, faixa, mensagem, momento) além da mensagem na conversa, habilitando o aceite/recusa na ponta do contratante. Implementado e verificado ao vivo na Fase 6 (E04 — persiste `contraproposta.faixaMin` após recarga). Registrado para alinhar a numeração já referenciada em comentários do código.

### Notas de execução (harness e ajustes do §7 — não são defeitos de aplicação)
1. **§7, linha "Avaliação"**: a coluna "Telas que exibem" citava "Mural ×2" — os murais exibem **avisos** administrativos, não avaliações; avaliações publicadas aparecem na tela de avaliar (2 pontas), na lista ALIADA e nos agregados do perfil. Linha corrigida no §7.
2. **§7, linha "Mensagem"**: as páginas "Mensagens" dos dois ambientes exibem **protocolos de suporte** (Fale Conosco), não as conversas; as conversas vivem nas telas próprias, acessíveis a partir de solicitação/atendimento. "Ler/não ler" não é definido no PRD e não existe na UI. Linha corrigida no §7.
3. **§7, linha "Imóvel"**: a exclusão canônica do PRD (§66.1) é **desativação lógica** com ConfirmDanger + reativação (nunca apagar a ficha). Linha corrigida no §7.
4. **§7, linha "Administrador"**: papel e 2FA são definidos na criação (com aprovação conjunta e 2FA obrigatório para topo) e não possuem edição posterior; a desativação é lógica com motivo tipificado. Linha corrigida no §7.
5. **Excluir conta (ZELO)**: o comportamento canônico da demonstração é **marcar para exclusão** (protocolo no canal de privacidade + logout imediato + guarda legal preservando o vínculo), não apagar o registro na hora — verificado no E16 e coerente com a F11.
6. **Autonomia (C65 do orçamento)**: o Painel de Autonomia exibe contagens e blocos; as faixas por orçamento entram no **artefato exportável** (mesma fonte: `db.orcamentos`, sem cópia local) — a exportação foi disparada ao vivo no E01.
7. **Cadastros (E16)**: wizard ZELO (pf, 6 passos) percorrido ponta a ponta pela UI, incluindo códigos demo de e-mail/telefone lidos da tela, CPF validado pela própria regra matemática da aplicação e consentimentos com rolagem obrigatória; o cadastro ALIADA (8 passos) foi integralmente exercido nas interações da Fase 1.

### Verificação da passada (passo 5)
| Grupo | Entidade | Cobertura verificada | Resultado |
|---|---|---|---|
| E01 | Orçamento | criar (simplificado), ler (lista/detalhe/autonomia), atualizar (custos+faixa→trilha §22.7), clonar sanitizado, **arquivar/reativar (C85)**, contador LIVRE ↔ gate de criação (C65) | ok (26) |
| E02 | Cliente da carteira | criar (modal), ler (lista/ficha), atualizar (telefone, preferido ↔ estrela), arquivar/restaurar, C65 sessão privada + clonar | ok (24) |
| E03 | Imóvel | criar, ler (lista/ficha/contador), atualizar, desativar/reativar com contador e seção Desativados (C65) | ok (17) |
| E04 | Solicitação | criar via busca, ler nas 2 pontas, contraproposta (C84) → aceite → acordo, recusa com motivo privado, desistência, C65 dos estados | ok (18) |
| E05 | Acordo | ler (2 pontas), nova versão (v2 + histórico + aceite), quitação declaratória, divergência + desfecho, não comparecimento + contestação, cancelamento em acordo novo (conversa somente leitura), guardas de terminal, **C86** | ok (25) |
| E06 | Agenda | ler (compromissos/grade), criar janela, editar, remover, regras (antecedência/limite/dia bloqueado ↔ grade mensal), sessão privada → compromisso, conclusão e cancelamento | ok (21) |
| E07 | Avaliação | quitação mútua, avaliação cega nas 2 pontas, **paridade publica ambas (C87)**, recomendação criar/revogar, imutabilidade | ok (17) |
| E08 | Favorito | ler, remover, criar via resultados, recontratar (2 toques + revalidação §48, origem favoritos) | ok (14) |
| E09 | Mensagem | ler (conversas ×2 + protocolos), criar nas 2 pontas, C65 das mensagens, restrição "só texto", sem exclusão | ok (11) |
| E10 | Denúncia | criar nos 2 ambientes (ciência no ALIADA), fila única do admin, alternar bloqueio cautelar, responder e encerrar, remanescente permanece (C67) | ok (17) |
| E11 | Incidente | criar por medição 7 s, §70.3 reflete, resolver com remanescente (C67), liberação AD-38, imutável | ok (11) |
| E12 | Trilha | criar por ação (portão), persistência, imutabilidade (nenhum controle), linhas anteriores intactas, trilha §22.7 do orçamento | ok (7) |
| E13 | Pesos/coeficientes/catálogo | publicar nova versão de pesos (versão + trilha), parecer de coeficientes, alteração de item do catálogo com override persistente, auditoria | ok (12) |
| E14 | Plano/cupom | criar plano (publicado no comparativo), criar cupom persistente, portão/financeiro (leitura), C65 assinatura/benefícios | ok (13) |
| E15 | Administrador | criar (papel Admin), guardas (topo sem aprovação conjunta bloqueado; autodesativação recusada), desativar/reativar com motivo tipificado | ok (12) |
| E16 | Conta | cadastro ZELO completo pela UI (códigos demo, CPF, consentimentos), atualizar perfil e cidade/UF, excluir-conta com protocolo + logout + guarda legal, leitura estrutural ALIADA | ok (14) |
| Total | 16 entidades | **259 checagens, zero falha** (`revisao-f6-crud.tsv`) | ok |
| Lint dos arquivos alterados (C85/C86/C87) | zero erros | ok |
| Seed canônico restaurado ao fim de cada grupo (regra permanente) | ok |

---

## [2.6.0] — 2026-11-20 · Fase 7 da Revisão Completa (não-funcionais por tela — D7 acessibilidade §8 + D8 responsividade/temas §9, todas as rotas)

Execução da Fase 7 do `Plano-de-Revisao-Completa.md` — acessibilidade (WCAG 2.1 AA) e responsividade/temas aplicados a **todas as 156 rotas** do inventário batizado contra `src/app/**` (ALIADA 71 × Marta; ZELO 44 × Carlos; Admin 23 × ad_1; pública 8 e pré-login 10 × visitante — inclui as rotas pré-login fora do inventário das fases 1–4 e a família ac_3), sem amostragem. Evidências em `scripts/revisao-fases/`: **`revisao-f7-acessibilidade.tsv`** (156 rotas × 2 temas = **312 checagens**: h1 único AD-8, inventário de tabulação, rótulos `htmlFor`/`aria-label`, referências aria quebradas, ids duplicados, regiões `role=alert`/`aria-live`, contraste amostrado por texto real, zoom 200% 640×360 WCAG 1.4.4, `prefers-reduced-motion` emulado WCAG 2.3.3) + pós-fixes (`revisao-f7-acessibilidade-posfix-*`, `posfix2-publica`); **`revisao-f7-responsivo.tsv`** (156 × 9 larguras 320/375/640/768/834/900/1024/1280/1440 × 2 temas = **2.808 combinações**: transbordo document/main, elementos fora do viewport, folhas de texto cortadas, imagens quebradas, captura png quando qualquer métrica aponta) + pós-fix faixas (18/18); **`revisao-f7-interativo.tsv`** (**76 telas**: 53 de formulário + 23 por sorteio estratificado ≥1 a cada 5 — interação obrigatória a 375 e 768 px (lição C68), caminhada real de Tab por todo o ciclo com análise de paradas (pontos 2/3 do §8), tentativa de envio inválido com verificação de `role=alert`); **`f7-contraste-tokens-evidencia.txt`** (17 pares canônicos × 6 temas app/claro-escuro, com resolução de `var()` — **0 falhas**); capturas `f7-d8-*.png` / `f7-int-*.png` / `f7-verif-guardedqueue-*.png`. Scripts: `f7-lib.sh`, `f7-d7.sh`, `f7-d8.sh`, `f7-interativo.sh`, `f7-analisa-walk.py`, `f7-chunk.sh`, `f7-contraste-tokens.py`, `f7-inventario.py`, `f7-monta-rotas.py`, `f7-extrai-forms.py`, `f7-fix-contraste.py`, `f7-fix-d7.py`.

**Inventário (batizado nesta fase)**: o disco tem 47+5 rotas estáticas ALIADA, 27+5 ZELO, 23 Admin, 8 Pública; com as instâncias dinâmicas canônicas das fases 1–2 (22 ALIADA, 12+4 ZELO) fecha em **156 rotas** — nenhuma rota em disco fora da varredura (D6 ok).

### C88. Botões/elementos interativos em `bg-primary` com texto branco — 4,20:1 no ZELO claro e nos temas escuros (P1 — D7/WCAG 1.4.3 + AD-29)
- **Onde**: `src/components/ui/button.tsx`, `badge.tsx`, `tooltip.tsx`, `src/components/shell.tsx` (item ativo da navegação), `src/app/aliada/perfil/page.tsx` (Segmented "Público"), `src/app/{aliada,zelo}/conversa/[id]/page.tsx` (bolha própria), `src/app/zelo/mais/page.tsx` (CTA entre aplicações), `src/app/aliada/ajuda/page.tsx` (chips de categoria), `src/app/aliada/orcamentos/novo/{detalhado,simplificado}/page.tsx` (cartões de modo selecionados), `src/app/aliada/_kit4b/compartilhado.tsx` (botão primário).
- **Como estava**: o par branco sobre `--primary` mede **4,20:1** onde o primário é o violeta claro (`[data-app=zelo]` no claro e todos os escuros; ALIADA claro com `#6b4c9a` passa com 6,14:1) — os tokens AD-29 (`--primary-forte`) existiam, mas o kit de botões não os usava.
- **Como ficou**: todos os usos **textuais** de `bg-primary text-primary-foreground` passam a `bg-primary-forte` (≥5,29:1 em todos os temas; ALIADA claro inalterado visualmente pois `primary-forte` = `primary` ali). Usos decorativos sem texto (`barra` da home, ponto da agenda) mantidos. **Admin escuro**: `.dark[data-app="admin"]` não definia `--primary-forte`/`--primary-texto`, que herdavam `#7c5ab3` do `.dark` com texto ink (3,32:1) — os tokens passam a acompanhar o primário neutro do ambiente (`var(--primary)` → `#e8e4f0` com ink = 14,2:1), coerente com a nota AD-29 do admin.
- **Status**: implementado (12 arquivos + tokens), verificado ao vivo (`rgb(124,90,179)` com branco no ZELO; `rgb(232,228,240)` com ink no admin escuro) e pela auditoria de tokens (0 falhas).

### C89. Eyebrow da home pública em `text-amber` — 2,26:1 (P1 — D7/WCAG 1.4.3)
- **Onde**: `src/app/page.tsx` (linha "Plataforma de demonstração").
- **Como estava**: âmbar decorativo usado como cor de **texto de 14 px** sobre `#fafafc` — 2,26:1 (o par âmbar+ink da AD-29 vale para pills, não para texto corrido).
- **Como ficou**: `text-warning-texto` (`#7d5c20`, 5,88:1 sobre o fundo) — mesma família visual, AA.
- **Status**: implementado e verificado na varredura (home com `cf:0` no pós-fix de pública).

### C90. Token `--muted-foreground` claro — 4,35:1 sobre `--surface` (P1 — D7/WCAG 1.4.3)
- **Onde**: `src/app/globals.css` (`:root`).
- **Como estava**: o token de texto secundário (`#7a6b8c`) cumpria 4,5:1 sobre card/background, mas **não sobre `--surface`** (4,35:1) — texto secundário em painéis e faixas era marginalmente reprovado em toda a UI.
- **Como ficou**: `#6f6276` — ≥4,70:1 sobre **todos** os fundos claros da paleta (card, background, surface, amber-soft, primary-soft; verificado computacionalmente). O valor do escuro (`#b8a8c8`, 6,96:1) é inalterado. Como `muted-foreground` também é **fundo** de pill (com `text-on-muted` branco), o escurecimento **aumenta** o contraste desse par.
- **Status**: implementado; auditoria de tokens 0 falhas; varredura de contraste amostrado sem regressão.

### C91. Texto pequeno `text-primary` no perfil público — 3,30:1 (P1 — D7/WCAG 1.4.3)
- **Onde**: `src/app/zelo/p/[slug]/page.tsx` (categoria principal do pedido pelo link, 14 px semibold).
- **Como estava**: cor primária como texto pequeno (3,30:1 no claro; 4,44:1 no escuro) — o token `--primary-texto` (AD-29) existe exatamente para isso.
- **Como ficou**: `text-primary-texto` (≥5,29:1 nos dois temas).
- **Status**: implementado e verificado no pós-fix do perfil público.

### C92. Faixa publicada sem quebra de linha corta o nome do serviço em 320/375 px (P1 — D8/WCAG 1.4.4)
- **Onde**: `src/app/aliada/perfil/faixas/page.tsx` (item de "Faixas publicadas").
- **Como estava**: `flex items-center justify-between` com preço `shrink-0` — a 320 px sobravam 76 px para o nome ("Manutenção" = 85 px) e a folha era cortada (clip=6/2 nas 4 combinações de largura/tema).
- **Como ficou**: `flex-wrap` no item — com pouco espaço o preço desce para a linha seguinte e o nome fica inteiro. Verificado: **18/18 combinações** de largura × tema sem corte nem transbordo (`revisao-f7-responsivo-posfix-faixas.tsv`).
- **Status**: implementado e verificado ao vivo.

### C93. `text-primary` como texto pequeno em 10 pontos — 2,89:1 no escuro, 4,33–4,44 marginais no claro (P1 — D7/WCAG 1.4.3)
- **Onde**: `/aliada/hoje` ("Hoje ·"), `/aliada/agenda` ("Hoje ·" e origem "Cliente ZELO"), `/aliada/agenda/compromisso/[id]` ("Hoje ·"), `/aliada/nivel` ("Seu nível"), `/aliada/acordo/[id]/nova-versao` ("Proposta para vN"), `/aliada/perfil` (label "Trocar/Enviar foto"), home pública ("ALIADA · ZELO" 18 px bold e "ALIADA — Profissional" 20 px semibold), `src/components/shell.tsx` (marca do cabeçalho público).
- **Como estava**: a cor primária (`#8b6bc4` no escuro/ZELO claro) como cor de texto pequeno mede **2,89:1 sobre card no escuro** e 4,03–4,44:1 no claro (abaixo de 4,5) — em todos os casos a 12–20 px, fora do critério de texto grande.
- **Como ficou**: `text-primary-texto` (AD-29) em todos os pontos — ≥4,5:1 em claro e escuro, mesma matiz visual. Marcos `text-2xl/4xl font-bold` (logotipos de tela, "404") permanecem `text-primary` (texto grande, ≥3,3:1 ≥ 3,0 do 1.4.3 large).
- **Status**: implementado; pós-fix D7 das 16 rotas afetadas com `cf:0`.

### C94. TagVisibilidade "Privado" — branco sobre `bg-muted-foreground` 2,22:1 no escuro (P1 — D7/WCAG 1.4.3)
- **Onde**: `src/app/aliada/perfil/page.tsx` (`TagVisibilidade`).
- **Como estava**: o par `bg-muted-foreground text-white` funcionava no claro (5,7:1), mas no escuro o token vira cinza **claro** (`#b8a8c8`) e o texto branco caía para 2,22:1 — o par canônico da `StatusPill` usa `text-on-muted`, que alterna branco↔ink por tema.
- **Como ficou**: `bg-muted-foreground text-on-muted` (≥8,6:1 no escuro; 5,7:1 no claro).
- **Status**: implementado e verificado ao vivo.

### C95. Pill "Fase 2" — branco sobre `bg-warning` 3,79:1 (claro) e 1,63:1 (escuro) (P1 — D7/WCAG 1.4.3)
- **Onde**: `src/app/zelo/_components/kit-extra.tsx` (usado em `/zelo/pedidos-abertos` e `/zelo/recomendacoes`).
- **Como estava**: o par branco+warning foi o par **corrigido pela AD-29** para ink+warning — o componente escapou à correção.
- **Como ficou**: `text-ink` (≥4,5:1 nos dois temas), par canônico das pills amarelas.
- **Status**: implementado; pós-fix com `cf:0` nas duas rotas.

### C96. Estrelas de leitura das avaliações — 2,35:1 (preenchidas) e 1,21–1,30:1 (vazias) (P1 — D7/WCAG 1.4.3)
- **Onde**: `src/app/aliada/avaliacoes/page.tsx` (`EstrelasLeitura`).
- **Como estava**: estrelas preenchidas em `text-amber` (2,35:1 no claro) e vazias em `text-border` (1,21–1,30:1) — o glyph ★ é a própria representação da nota para quem enxerga.
- **Como ficou**: preenchidas em `text-warning-texto` (5,9:1) e vazias em `text-muted-foreground` (5,1:1 sobre card); o `aria-label` com a nota permanece para leitores de tela.
- **Status**: implementado; pós-fix com `cf:0` nas duas rotas de avaliação.

### Notas de execução (harness e ambiente — não são defeitos de aplicação)
1. **Cache de disco do Turbopack (SST)** no sandbox passou a falhar no meio da execução (`Persisting failed: Unable to write SST file`) e pendurava **compilações novas indefinidamente** — `/zelo/cadastro` e `/admin/filas/conferencia` ficavam sem resposta (as 4 linhas PARSE-ERRO das planilhas originais). Correção de ambiente: `experimental.turbopackFileSystemCacheForDev: false` em `next.config.ts` (afeta apenas `next dev` — o artefato de produção usa build standalone). Após a mudança, as duas rotas respondem 200 em <1 s e foram revarridas limpas.
2. **`<nextjs-portal>`** (indicador de dev-tools injetado pelo Next em modo dev) é focável por Tab e não recebe contorno — origina o `invisível:1` nas caminhadas das telas pré-login. Em produção o elemento não existe; parada a parada, **todos os controles do app** têm contorno de 2 px (`--ring`).
3. **`neg` (tabindex=-1 em controles)**: 46 combinações sinalizadas — todas são o *roving tabindex* dos radiogroups exigido pela AD-28 (selecionado = 0, demais = -1). Padrão correto; falso positivo por desenho da métrica.
4. **`arq` (aria-controls → id ausente)**: conteúdo Radix montado sob demanda (popover/accordion fechados). Após hidratação todas as referências resolvem — verificado ao vivo em `/aliada/nivel`. Os transientes de hidratação explicam também `h1=0` em `/aliada/solicitacoes/sol_3` e `lb=1` em `/aliada/fale-conosco` nas linhas originais — ambos revarridos limpos (h1=1, lb=0).
5. **`clip=2` em `/admin/filas/*` em todas as larguras**: os textos SVG "Documento (demo)"/"Foto de rosto (demo)" são medidos em unidades do viewBox (128/129 > 121/124 px renderizados); visualmente íntegros (captura `f7-verif-guardedqueue-1440.png`). Falso positivo da métrica para texto SVG.
6. **`ovEl` nas tabelas do admin** (≤900 px): células dentro de `overflow-x-auto` **focalizável** (`AdminTable rolar`) — o conteúdo é alcançável por rolagem horizontal com teclado (WCAG 1.4.4 preservado; verificado ao vivo: scrollWidth 691 > clientWidth 341, rola=true). Falso positivo da métrica de elemento-para-elemento.
7. **"envio inválido — sem-anuncio"** em `/admin/catalogo` e `/aliada/aceite` + `/zelo/aceite`: nos estados canônicos essas telas não têm formulário ativo (aceite já confirmado para as contas do seed) ou o envio segue para modal de confirmação (não há erro a anunciar). O anúncio de erro foi capturado com `role=alert`/`aria-live` em 4 telas de formulário e 49 telas têm os botões canonicamente desabilitados até o formulário ser válido.
8. Duas linhas de caminhada da pós-verificação saíram com **superfície trocada** no rótulo (medição válida da rota, rótulo errado); as linhas corretas das mesmas rotas estão nas planilhas principais.

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Auditoria de contraste dos tokens (17 pares × 6 temas, `f7-contraste-tokens-evidencia.txt`) | **0 falhas** |
| D7 (312 checagens = 156 rotas × 2 temas) → pós-fix das rotas com achado | zero `cf`/`lb`/`h1`/`dup`/`bn`; restantes = artefatos documentados (notas 2–6) |
| D8 (2.808 combinações = 156 × 9 larguras × 2 temas) → pós-fix faixas | faixas 18/18 limpas; tabelas admin alcançáveis por rolagem (nota 6); SVG íntegro (nota 5) |
| Zoom 200% (640×360, WCAG 1.4.4) nas 156 rotas × 2 temas | zero transbordo de documento; funcionalidade preservada (nota 6) |
| `prefers-reduced-motion` (WCAG 2.3.3) emulado nas 312 varreduras | 0 violações (durações forçadas a 0,01 ms; `skeleton-pulse` incluído) |
| Interativo (76 telas: 53 formulário + 23 amostra) | 76 caminhadas de Tab reais: zero trapaça de foco, skip link "Pular para o conteúdo" presente; erro anunciado capturado (`role=alert`/`aria-live`) nos formulários ativos; interação 375/768 sem corte (lição C68) |
| `tsc --noEmit` em `src/` (arquivos alterados C88–C96) | zero erros |
| Seed canônico restaurado ao fim da fase (regra permanente) | ok (4 profissionais, 4 orçamentos, 3 acordos, `inc_1` aberto) |
| ADENDO | **inalterado** — nenhum achado de omissão/erro dos documentos de origem nesta fase (todos os defeitos eram desvios de implementação dos tokens AD-29) |

---

## [2.4.0] — 2026-11-20 · Fase 5 da Revisão Completa (12 fluxos E2E transversais F01–F12, duas contas simultâneas nos dois ambientes)

Execução da Fase 5 do `Plano-de-Revisao-Completa.md` (§6). Cada jornada percorre **os dois ambientes** com **duas contas simultâneas** (alternância de ponta Carlos↔Marta / Juliana↔Admin / visitante↔profissional, com **recarga obrigatória após cada passo de gravação** — o db da demonstração é client-side) em 1440/375 px × claro/escuro, com reset ao seed canônico no início e no fim de cada grupo (regra permanente). Evidência consolidada: `scripts/revisao-fases/revisao-f5-fluxos.tsv` — **48 grupos (F01–F12 × 4 combinações), 1.052 checagens, zero falha**; scripts `f5-f01.sh`…`f5-f12.sh` + `f5-lib.sh` (biblioteca com `ponta_zelo/ponta_aliada/ponta_admin/ponta_visitante`, `persiste_f5`, `passo_eq`).

### C81. Recontratação por URL direta contornava a marcação "Indisponível no momento" (P1 — D1/PRD §48)
- **Onde**: `src/app/zelo/favoritos/recontratar/[id]/page.tsx`.
- **Como estava**: a lista de favoritos oculta o botão "Recontratar" para perfil oculto ou sem assinatura (§48 — "Indisponível no momento, sem revelar motivo"), mas a **URL direta** `/zelo/favoritos/recontratar/[id]` renderizava a tela normal e **permitia o envio** do pedido: a página não checava `perfilIndisponivel(pro)` e `bloqueiosRigidos` valida apenas travas técnicas (serviço, piso, limites físicos, raio, janela) — nunca disponibilidade de plano/ocultação.
- **Como ficou**: bloqueio estrutural na página — quando `perfilIndisponivel(pro)` (oculto **ou** plano LIVRE), a tela exibe estado vazio canônico "Indisponível no momento" com saída para os favoritos, **sem revelar o motivo** (§48) e coerente com a linha 36 do PRD ("pedido bloqueado com explicação antes do envio"). Os ramos normal/oculta/LIVRE passam a ser inequivocamente separados.
- **Status**: implementado e verificado ao vivo na F05 (lista com marcação + URL direta bloqueada + envio ausente — 4 combinações de largura/tema × 2 ramos).

### C82. Pedido enviado pelo link de divulgação gravava origem "busca" (P1 — D4/PRD §captação)
- **Onde**: `src/app/zelo/p/[slug]/page.tsx` (montagem do pedido em sessionStorage), `src/app/zelo/buscar/revisao/page.tsx` (envio), `src/app/zelo/_components/pedido.ts` (tipo `PedidoBusca`).
- **Como estava**: o envio da revisão gravava `origem: "busca"` **incondicionalmente** — um pedido nascido no link de divulgação da profissional perdia o canal de entrada. O tipo `Solicitacao.origem` já inclui `"link"`, o seed usa `origem: "link"` (sol_1) e o PRD exige registrar o canal de entrada do pedido ("Contas preexistentes mantêm sua origem e registram apenas o canal de entrada deste pedido"); o rótulo "Captado pelo seu link" já existia na carteira.
- **Como ficou**: o perfil público marca `origem: "link"` no pedido persistido em sessionStorage; a revisão grava `origem: pedido.origem === "link" ? "link" : "busca"`. O fluxo de busca comum permanece inalterado.
- **Status**: implementado e verificado ao vivo na F12 (pedido enviado via link com origem `'link'` visível no banco, após recarga, nas pontas Carlos e Marta).

### Notas de execução (harness — não são defeitos de aplicação)
1. **F08**: o botão real da fila de conferência é **"Rejeitar com motivo"** (K70, com modal de motivo tipificado + justificativa) — o script procurava "Recusar"; corrigido no harness, aplicação correta (recusa gravada com motivo completo na trilha, após recarga, nas 4 combinações).
2. **Favoritos ordena por `criadoEm` desc** — o primeiro botão "Recontratar" da página pertence ao favorito mais recente (Ana), não a Marta; os cliques passaram a ser por **card** (ancestral que contém o nome e não contém o outro).
3. **Toasts (sonner) renderizam fora de `main`** (portal no `body`) — as checagens de confirmação por toast (download do acordo, `dados-aliada.json`) passaram a ler `document.body.innerText`.
4. **Slug do link tem sufixo aleatório** de 4 caracteres em maiúsculas/dígitos (ALFABETO sem O/0/1/I, PRD §divulgação) e é **cacheado por perfil** — o script extrai o endereço real da tela `/aliada/link` em vez de presumir um sufixo fixo; a prévia e o perfil público resolvem por prefixo do nome.
5. **AD-38**: o aviso canônico de bloqueio é identificado pela frase exclusiva "há incidente aberto com bloqueio de publicação vigente" — a página de pesos também exibe a linha estática de **prontidão AD-23** ("Publicação bloqueada até: soma = 100% · parecer…"), sempre visível e canônica; o catálogo aplica o bloqueio na gravação (modal/toast), reproduzido ao vivo na Fase 3 (C67).
6. **Ajuste do plano (§6, fluxo F10)**: a confirmação da primeira cobrança é conceito do **ciclo anual** (faz gating da conferência documental); o PRD não define fila de confirmação para o ciclo mensal. A jornada passou a exercitar o ramo real: Renata (LIVRE → PRO Anual em experiência → primeira cobrança pendente → confirmada → teto de orçamentos liberado) e Ana (mensal com estado honesto exibido e gating da conferência comunicado). Nenhum defeito de aplicação — ajuste de roteiro de teste.

### Verificação da passada (passo 5)
| Fluxo | Cobertura verificada | Resultado |
|---|---|---|
| F01 Descoberta → pedido | busca criteriosa → resultado → favoritar/desfavoritar da lista → seleção → revisão → envio → recebimento em Marta; ramos: zero resultados com lista de espera, relaxamento por raio/data | ok (104 checagens/config set) |
| F02 Contraproposta | contraproposta faixa/janela → aceite cria acordo+pagamento; recusa sem penalidade; expiração canônica | ok |
| F03 Aceite do acordo | aceite duplo → acordo ativo com dois aceites; cancelamento de ac_1 até a véspera; não comparecimento; cláusulas travadas | ok |
| F04 Atendimento → quitação | checklist privado → compartilhar chegada → conclusão → quitação mútua → avaliação cega; divergência declaratória com desfecho | ok |
| F05 Recontratação | dois toques → reaproveitamento do ac_3 → revalidação → envio (origem favoritos) → ponta Marta; ramos §48: oculta e LIVRE bloqueadas na lista **e na URL direta** (C81) | ok |
| F06 Orçamento → acordo | detalhado com margem negativa (AD-37), clonagem sanitizada, manual puro e misto, trava rígida A3 sem D4 (AD-39) com Renata, trilha §22.7 | ok |
| F07 Agenda completa | regras (§21.1) → bloquear dia → grade → mês → sessão privada → compromisso com cliente próprio; conflito cross-surface | ok |
| F08 Inscrição/conferência | Juliana em análise → aprovação → licença E7 liberada no perfil; recusa com motivo tipificado + justificativa; prazos alvo | ok |
| F09 Incidente → bloqueio → liberação | AD-38 vigente em pesos/mural; medição ≤5 s não abre incidente; 7 s abre (K69); resolver 1º com remanescente (permanece + trilha); §70.3 reflete 1/Sim; resolver último libera (+ trilha); mural reabre | ok |
| F10 Plano e cobrança | teto LIVRE (10 modelos) → PRO Anual em experiência → primeira cobrança pendente → confirmada → teto liberado; mensal honesto; política de cancelamento (cláusula 6); ocultar/reexibir com dupla confirmação | ok |
| F11 LGPD | canal de direitos com protocolo; download do acordo pelo par; encarregado; exportar-dados em um toque; excluir-conta nas duas pontas com pendências bloqueando e dupla confirmação; guarda legal preserva acordos | ok |
| F12 Link da profissional | endereço com sufixo aleatório + aviso verbatim + prévia; visitante → entrar; Carlos conclui pedido com **origem 'link'** (C82); anti-autocontratação (sessão profissional não conclui); Z-13 bloqueia mesmo documento na revisão | ok |
| Total | 48 grupos (F01–F12 × 1440/375 × claro/escuro) — **1.052 checagens, zero falha** | ok (`revisao-f5-fluxos.tsv`) |
| Lint dos arquivos alterados (C81/C82) | zero erros | ok |
| Seed canônico restaurado ao fim de cada grupo (regra permanente) | ok |

---

## [2.0.0] — 2026-11-19 · Fase 1 da Revisão Completa (ALIADA, 69 rotas × Marta/Renata/Ana/Juliana)

Execução da Fase 1 do `Plano-de-Revisao-Completa.md` (protocolo de 12 passos por tela, dez dimensões D1–D10). Evidências: `scripts/revisao-fases/` — `revisao-f1-aliada.tsv` (consolidação por rota), `f1-varredura-marta.tsv` (69 rotas × 9 larguras × 2 temas = 1.242 combinações), `f1-varredura-{renata,ana,juliana}.tsv` (69 × 3 larguras × 2 temas cada), `f0-preparacao.tsv`, `f1-interacoes.tsv` (243 checagens interativas), capturas `evid-*.png`. Nenhum achado de omissão/erro da documentação de origem nesta fase — o PRD foi consultado como autoridade (§22.8) e **não** houve violação; não houve alteração no ADENDO.

### C69. Guarda de papel nunca montava em 26 telas — página em branco para papel cruzado (P1 — D6/D10)
- **Onde**: 9 telas ALIADA (`mensagens`, `denuncia`, `seguranca-conta`, `notificacoes`, `direitos`, `fale-conosco`, `excluir-conta`, `mural`, `cidade-uf`) e 17 ZELO (`mensagens`, `pedidos-abertos`, `cidade-uf`, `mural`, `perfil`, `buscar`, `denuncia`, `seguranca-conta`, `fale-conosco`, `imoveis`, `recomendacoes`, `imoveis/novo`, `favoritos`, `notificacoes`, `favoritos/recontratar/[id]`, `excluir-conta`, `direitos`).
- **Como estava**: as páginas faziam `if (!profissional|!contratante) return null;` **antes** de renderizar o `AppShell`; como o `RequireAuth` vive dentro do shell, o guarda nunca montava — contratante abrindo rota ALIADA (e profissional abrindo rota ZELO) via deep link via recebiam **página inteiramente em branco** (sem 404 estrutural, sem redirecionamento — pior que o redirecionamento silencioso vedado pelo plano).
- **Como ficou**: o `return null` antecipado foi substituído por renderização do `AppShell` com `Skeleton`; o guard do shell assume e redireciona ao app correto do papel (`/aliada/hoje` ↔ `/zelo/buscar`). Correção mecânica em 26 arquivos (`scripts/revisao-fases/f1-fix-guards.py`).
- **Status**: implementado e verificado em navegador — 9 rotas ALIADA com sessão de contratante → `/zelo/buscar`; 8 rotas ZELO com sessão de profissional → `/aliada/hoje`; as 5 rotas sondadas com o usuário legítimo continuam renderizando conteúdo normal (h1 único, main íntegro).

### C70. Campo sem rótulo associado — `DatePicker` e `input[type=file]` (P1 — WCAG 1.3.1/4.1.2)
- **Onde**: `contrapropor` ("Nova data"), `agenda/sessao-privada` ("Data"), `agenda/regras` ("Adicionar data bloqueada"), `acordo/[id]/nova-versao` ("Nova data"), `zelo/buscar`, `zelo/buscar/selecao`, `zelo/pedidos-abertos`, `admin/mural`, `admin/pesos` (DatePicker dentro de Field) e `fale-conosco` (input de anexo).
- **Como estava**: o Field só associa rótulo a Input/Textarea/Select **nativos**; o `DatePicker` do kit e o `input` cru de arquivo não recebiam `id`/`htmlFor` (varredura: `lb:1` em 18/18 combinações por tela).
- **Como ficou**: troca equivalente `DatePicker → Input type="date"` (mesmo componente interno, agora associável pelo Field) + `id`/`htmlFor` explícitos no anexo do Fale Conosco.
- **Status**: implementado; varredura pós-correção (`fix-verif`, 320/375/1024 × claro/escuro) com `lb:0` nas 9 rotas; `onChange` ajustado para `(e) => set(e.target.value)` (as 9 telas) e `tsc --noEmit` sem erros em `src/`.

### C71. Léxico proibido do §4 em texto de tela do Painel de Autonomia (P1 — D10)
- **Onde**: `src/app/aliada/_kit4b/autonomia-blocos.ts`.
- **Como estava**: "…nem contagem de horas ou dias trabalhados" — o termo "dias trabalhados" é vedado em qualquer texto de tela pelo §4 (ainda que em negação); as demais telas usam o padrão canônico "contagem de horas/dias" sem o adjetivo.
- **Como ficou**: "…nem contagem de horas ou dias."
- **Status**: implementado e verificado (varredura das 69 rotas × 4 personas sem ocorrência do léxico vedado; a ocorrência "turno" apontada em `notificacoes` era falso positivo do detector — substring de "noturno" — detector corrigido com fronteira de palavra).

### C72. Nomes de serviço truncados na lista de faixas em ≤375 px (P1 — D8)
- **Onde**: `src/app/aliada/perfil/faixas/page.tsx`, linhas de faixa publicada.
- **Como estava**: `<p className="truncate">` colapsava o nome do serviço ("Faxina det…", "Pós-obr…", dois "Manuten…" indistinguíveis) em 320/375 px (varredura: `clip:6–7`).
- **Como ficou**: o nome quebra em duas linhas (`min-w-0` sem `truncate`); porte continua na segunda linha.
- **Status**: implementado e verificado (pós-fix `clip:0` em 320/375, claro e escuro; captura `evid-marta-375-claro-aliada_perfil_faixas.png` documenta o estado anterior).

### C73. Escala de estrelas transbordava em 320 px na avaliação de contratante (P1 — D8)
- **Onde**: `src/app/aliada/_kit4b/compartilhado.tsx` (componente `Estrelas`).
- **Como estava**: rótulo + 5 botões de 44 px em linha única; em 320 px o 5º botão saía do viewport (varredura: `ov:51, ovEl:7` nos dois temas).
- **Como ficou**: `flex-col` abaixo de 640 px (rótulo empilha acima das estrelas); alvos de toque preservados em 44 px.
- **Status**: implementado e verificado (pós-fix `ov:0` em 320/375; captura `evid-marta-320-claro-aliada_avaliacoes_avaliar.png` documenta o estado anterior).

### C74. Rótulos de menu do perfil truncados em 320 px (P2 — D8)
- **Onde**: `src/app/aliada/perfil/page.tsx` (linhas "Pagamento e condições", "Política de cancelamento").
- **Como estava**: `truncate` cortava os rótulos com o ícone em 320 px (`clip:2`).
- **Como ficou**: rótulo quebra em linha quando necessário.
- **Status**: implementado e verificado (`clips:0` em 320 px).

### Notas de execução da Fase 1 (sem item de correção)
1. **Teto LIVRE = 10 modelos**: o PRD §22.8 ("Até 10 modelos ativos no plano gratuito") é a autoridade; o código (`K.orcamentosLivre: 10`) está correto. O erratum era do próprio Plano de Revisão (v1.0 dizia "3 modelos") — corrigido no documento do plano.
2. **Trilha §22.7 no detalhe do orçamento**: a seção "Trilha de alterações da precificação" renderiza somente com entradas (após a primeira alteração) — comportamento canônico, confirmado ao vivo (edição de faixa → trilha aparece).
3. **Debito técnico herdado**: strings "const [modalAberto/modalAberto]" apontadas durante a caça a defeitos eram artefatos de exibição do canal de mensagem (perda da sequência `[m` no transporte), não defeitos de código — verificado por contagem programática contra o HEAD do git (0 padrões corrompidos).

---

## [1.1.0] — 2026-11-19 · Segunda passada (testes do passo 5)

### C14. `h1` ausente em 23 telas (P2 — AD-8)
- **Onde**: 21 telas ALIADA + 2 ZELO sem nenhum `<h1>` (ex.: Acordo e subtelas, Atendimento, Checklists, Carteira/[id], Solicitações e ações, Conversa, Cota, Mais, Regras da agenda, Sessão privada externa, Compromisso próprio; ZELO: Mais, Conversa).
- **Como estava**: os documentos não definem hierarquia de títulos por tela (omissão registrada como AD-8 no ADENDO) e o desenvolvimento deixou essas telas apenas com `CardTitle` (h3) ou sem título de conteúdo; leitores de tela não encontravam título de página.
- **Como ficou**: um único `h1` por tela — nas telas de detalhe e menu como `ScreenTitle className="sr-only"` com o título canônico do mapa de rotas; telas raiz do TabBar mantêm o `h1` visível que já possuíam.
- **Status**: implementado (script `scripts/adicionar_h1.py`) e verificado em navegador (1 h1 por tela, sr-only de 1×1 px, título do header não duplicado).

### C15. `htmlFor` quebrado em campos não nativos do kit (P2 — WCAG 2.1 AA 4.1.2)
- **Onde**: `src/components/kit.tsx` (Field).
- **Como estava**: o Field gerava `id` e publicava `htmlFor` em **todos** os rótulos, mas só injetava o `id` quando o filho era Input/Textarea/Select nativos do kit; em filhos como Segmented, ChipGroup e Stepper o `htmlFor` apontava para um id inexistente (referência quebrada; ex.: 2 rótulos quebrados em "Modo simplificado").
- **Como ficou**: o Field publica `htmlFor` **apenas** quando injeta o id em campo nativo; nos demais filhos o rótulo fica sem `htmlFor` (associação quebrada é pior que não associar). Observação: a primeira versão deste item (v1.0, C11) citava "RN-I02" como base normativa; a norma real é o piso WCAG 2.1 AA já exigido pela documentação (RN-I02 exige apenas rótulo visível acima do campo, o que estava cumprido).
- **Status**: implementado e verificado em navegador (0 referências `htmlFor` quebradas; 7 rótulos associados no formulário testado).

### Relatório dos testes do passo 5 (navegador, 19/11/2026)
Superfícies testadas: desktop 1440×900 e mobile 375×812, modo claro e escuro, planos LIVRE (Renata) e PRO Anual (Marta).

| Item | Verificação | Resultado |
|---|---|---|
| C1 | login com banco persistido válido | ok |
| C2 | Grade semanal: 7 colunas em 1440 px, zero transbordo (`scrollWidth ≤ clientWidth` em todo `main`); carrossel de cards de 230 px em 375 px | ok |
| C3 | "Registrar sessão privada" no cabeçalho da aba Compromissos em LIVRE e PRO, com lista vazia e preenchida | ok |
| C4 | Grade Mensal: navegação, célula de hoje, bloquear dia 27, recarregar página (persistiu em `diasBloqueados`), liberar dia | ok |
| C5 | Marca "ALIADA": 0× no header e 1× na sidebar em 1440 px; 1× no header em 375 px; título sem duplicação em telas raiz e de detalhe | ok |
| C6 | "Hoje · 19/11/2026" na lista de compromissos; "Hoje · quinta-feira, 19 de novembro de 2026" na tela Hoje; célula "Hoje" na Grade Mensal | ok |
| C7 | `ContextSessionHeader` cola em 58 px | ok |
| C8 | Segmented `wrap` no modal: colunas ~80 px, nenhum rótulo cortado em 375 px | ok |
| C9 | raio do botão 8 px | ok |
| C10 | registro §21.1 persistido e listado na tela Regras ("Dia bloqueado (grade mensal): liberado → bloqueado em 27/11/2026") | ok |
| C11/C15 | 0 `htmlFor` quebrado | ok |
| C13/C14 | 1 `h1` por tela (sr-only onde o título está no header) | ok |
| Regressão | modal "Adicionar janela à grade" segue funcional; lint 0 erros | ok |

---

## [1.0.0] — 2026-11-19 · Primeira passada (falhas relatadas + revisão)

### C1. Estado persistido vazio impede login (P0)
- **Onde**: `src/lib/store.ts` (merge do persist).
- **Como estava**: se o `localStorage` contém um banco persistido sem usuários (estado criado antes do seed), o `merge` o aceita (basta ter `version`) e a aplicação roda com 0 profissionais — todo login falha com "Não encontramos conta" e a única saída é o botão "Recriar dados" da home.
- **Como deve ficar**: ao reidratar, se o banco persistido não tiver usuários, a aplicação aplica o seed de demonstração automaticamente. Banco persistido válido é respeitado.
- **Status**: implementado.

### C2. Grade semanal no desktop: blocos transbordam e cards estreitos (P1)
- **Onde**: `src/app/aliada/agenda/page.tsx` (aba Grade).
- **Como estava**: em `lg:` a grade vira 7 colunas de ~90–130 px, mas os blocos mantêm controles inline de largura fixa (input de hora `w-28`, stepper de 44 px, toggle) — o conteúdo ultrapassa a borda do card e invade a coluna vizinha; os cards ficam mais estreitos que os 230 px do mobile.
- **Como deve ficar** (AD-5): bloco vira resumo factual com quebra livre ("Início 08:00 · Duração 4 h", "Meio período: Sim/Não"); edição 100% no formulário não-drag pré-preenchido; 7 colunas só em ≥ 1280 px; abaixo disso carrossel com cards de 230 px (mesma largura do mobile). Nenhum elemento toca ou invade bordas.
- **Status**: implementado e verificado.

### C3. "Registrar sessão privada" ausente no plano PRO (P1)
- **Onde**: `src/app/aliada/agenda/page.tsx` (aba Compromissos).
- **Como estava**: o botão existe apenas dentro do `EmptyState` (lista vazia). Renata (LIVRE, sem compromissos) vê; Marta (PRO, com compromissos) não vê — impressão de bloqueio por plano, quando é dependência do estado da lista.
- **Como deve ficar** (AD-2): botão "Registrar sessão privada" sempre presente no cabeçalho da aba Compromissos, em qualquer plano e qualquer estado da lista.
- **Status**: implementado e verificado nos dois planos.

### C4. Grade Mensal inexistente (P1)
- **Onde**: `src/app/aliada/agenda/page.tsx` (nova aba) + `types.ts`.
- **Como estava**: bloqueio de dias só por formulário na tela Regras (A-21); sem visão mensal para bloquear/liberar dias do mês.
- **Como deve ficar** (AD-1): terceira aba "Mês" com navegação por mês, células de dia com estado (bloqueado/liberado), compromissos por origem, destaque de hoje e diálogo "Bloquear/Liberar este dia" gravando em `agenda.diasBloqueados` com registro anterior → novo.
- **Status**: implementado e verificado.

### C5. Nome duplicado nos cabeçalhos do desktop (P1)
- **Onde**: `src/components/shell.tsx` (AppHeader/Sidebar) + telas com `ScreenTitle`.
- **Como estava**: (a) marca "ALIADA/ZELO" aparece no header E na sidebar em ≥ 1024 px; (b) título da rota aparece no header E como `ScreenTitle` no conteúdo (ex.: "Carteira" duas vezes).
- **Como deve ficar** (AD-7 + K02): marca visível apenas na sidebar em ≥ 1024 px; telas raiz do TabBar não exibem título no header e mantêm o `ScreenTitle` do conteúdo; telas de detalhe mantêm o título no header e o `ScreenTitle` do conteúdo vira `sr-only`.
- **Status**: implementado e verificado. Residual coberto pelo C14 (telas que sequer tinham `ScreenTitle`).

### C6. Palavra "Hoje" longe da data (P2)
- **Onde**: aba Compromissos, Grade Mensal (nova) e tela Hoje.
- **Como estava**: compromissos mostram apenas "19/11/2026 · janela da manhã" e legenda "próxima sessão"; a tela Hoje mostra só a data.
- **Como deve ficar** (AD-3): "Hoje · 19/11/2026" quando a data é o dia atual, com "Hoje" em destaque; célula de hoje na Grade Mensal com rótulo "Hoje"; tela Hoje exibe "Hoje · data por extenso". "Hoje" nunca substitui a data absoluta.
- **Status**: implementado e verificado.

### C7. ContextSessionHeader cola sob o AppHeader (P1 — K07)
- **Onde**: `src/components/kit.tsx` (K07).
- **Como estava**: `sticky top-0` — ao rolar, o cabeçalho de sessão desliza para baixo do AppHeader fixo (56 px + 2 px de faixa) e fica encoberto.
- **Como deve ficar**: `sticky top-[58px]` (AD-6).
- **Status**: implementado e verificado.

### C8. Segmented de 7 dias corta "Sáb" no mobile (P1)
- **Onde**: kit (K15) + modal "Adicionar janela à grade".
- **Como estava**: `grid-template-columns: repeat(7, 1fr)` fixo; em 375 px o rótulo "Sáb" é cortado na borda.
- **Como deve ficar** (AD-4): propriedade `wrap` com colunas `auto-fit` de mínimo 72 px; aplicada no campo "Dia da semana" do modal.
- **Status**: implementado e verificado.

### C9. Botões com raio de 12 px (P2 — RN-B02)
- **Onde**: `src/components/kit.tsx` (Button).
- **Como estava**: `rounded-lg` = `--radius` (12 px claro; 16 px no ZELO) — a Diretriz RN-B02 exige 8 px em botões (12 px em cards).
- **Como deve ficar**: raio fixo de 8 px no Button, independente do `--radius` do app (cards e inputs seguem `--radius`).
- **Status**: implementado e verificado.

### C10. Registro de alterações da agenda não é persistente (P1 — §21.1)
- **Onde**: `src/app/aliada/agenda/regras/page.tsx`, Grade Mensal, blocos da grade, `types.ts`.
- **Como estava**: o registro "anterior → novo" vive só na memória da tela (perde ao navegar); §21.1 exige registro de cada alteração com data/hora, valor anterior e novo.
- **Como deve ficar**: campo `agenda.registro` persistido no perfil; toda alteração (antecedência, limite/dia, bloqueio/liberação de data, adição/edição/remoção de janela) grava entrada; a tela Regras lista o registro persistido.
- **Status**: implementado e verificado.

### C11. Rótulos de campo sem associação programática (P2 — WCAG 2.1 AA 4.1.2)
- **Onde**: `src/components/kit.tsx` (Field/Input/Select/Textarea).
- **Como estava**: o `<label>` não recebia `htmlFor` e os campos não recebiam `id` — leitores de tela não associam rótulo ao campo. (Correção da citação normativa: a v1.0 deste plano citava "RN-I02", que exige apenas rótulo visível; a associação programática decorre do piso WCAG 2.1 AA adotado pela documentação.)
- **Como deve ficar**: `Field` gera `id` (`useId`) e o injeta no campo filho nativo, com `htmlFor` correspondente; compatível com chamadas existentes.
- **Status**: implementado e verificado (complementado pelo C15 para os casos de filhos não nativos).

### C12. Respiro interno apertado em controles compostos (P2 — grid de 4 px)
- **Onde**: `src/components/kit.tsx` (TriStatePicker) e blocos da grade semanal.
- **Como estava**: opções do TriStatePicker com `px-2` (8 px) — texto quase encosta na borda colorida; blocos antigos com `p-2` e controles colados.
- **Como deve ficar**: `px-3` (12 px, token `space-sm`) nas opções; blocos com padding padrão de card (16 px no contêiner, 12 px no bloco) e margem mínima de 8 px entre ícone/texto e borda. Botões do kit mantêm `px-4`/`px-3` já conformes.
- **Status**: implementado e verificado visualmente (desktop e mobile, claro e escuro).

### C13. h1 ausente na Agenda (P2 — hierarquia de títulos)
- **Onde**: `src/app/aliada/agenda/page.tsx`.
- **Como estava**: a tela usa apenas `CardTitle` (h3) — nenhum h1.
- **Como deve ficar**: h1 (visualmente discreto) "Agenda" no topo do conteúdo; ordem h1 → h2 → h3 restaurada.
- **Status**: implementado e verificado.

---

## [1.2.0] — 2026-11-19 · Terceira passada (reavaliação completa solicitada pelo usuário)

Escopo: agenda (ordem das abas), Perfil A-37 (redesenho), tela nova de faixas, sidebar desktop, robustez do Avatar.

### C16. Agenda abre na Grade; compromissos deveriam vir primeiro (P1 — AD-11)
- **Onde**: `src/app/aliada/agenda/page.tsx`.
- **Como estava**: abas na ordem "Grade · Compromissos · Mês" com a Grade como aba padrão — o usuário que abre a agenda para ver seus compromissos encontrava primeiro a grade de disponibilidade.
- **Como ficou** (AD-11): ordem **Compromissos · Grade · Mês** e aba padrão **Compromissos**; Grade e Mês permanecem acessíveis como abas.
- **Status**: implementado e verificado (desktop e mobile).

### C17. Perfil A-37 com contêineres confusos, prévia escondida e sem link público (P1 — AD-12)
- **Onde**: `src/app/aliada/perfil/page.tsx`.
- **Como estava**: três seções sem valor prático — "Preenchimento dos 7 blocos" (só leitura, sem indicar onde se edita), "Campos do perfil" (lista rolável de 16 itens que não edita nada), "Editar campos públicos" (campos escondidos abaixo das listas) e prévia "como o contratante verá" **atrás de um alternador no fim da página**; nenhum lugar da tela mostrava o link público para copiar ou abrir.
- **Como ficou** (AD-12): hub acionável em 5 seções — 1) link público com "Copiar link" e "Abrir em nova aba" (LIVRE: explicação + caminho para o Link de divulgação); 2) prévia sempre visível acima da edição; 3) edição direta (foto, descrição, experiência, bairro-base) com salvar; 4) "Completar o perfil" com destino de edição em cada um dos 7 blocos; 5) destinos restantes com descrição e tag Público/Privado + rodapé de dados privados. A lista estática de campos foi removida.
- **Status**: implementado e verificado (LIVRE e PRO; cópia, nova aba, salvamento e blocos conferidos em navegador).

### C18. "Faixas publicadas" sem tela de edição (P1 — PRD Parte 2; tela definida em AD-13)
- **Onde**: não existia — criada `src/app/aliada/perfil/faixas/page.tsx` + rota em `src/lib/routes.ts` + item no menu "Mais" e na sidebar.
- **Como estava**: o PRD define "faixas de preço editáveis" e "campo para alterar faixas de preço", mas nenhuma tela publicava ou editava `pro.faixas`; o bloco 7 do perfil era impossível de completar por quem começava do zero.
- **Como ficou** (AD-13): tela A-37a com lista das faixas publicadas (remoção com confirmação crítica) e formulário "Publicar nova faixa" (serviços "faz" dos blocos A e E; porte p1–p5 para A, valor único para E; validações mínimo>0, máximo≥mínimo, sem duplicar serviço+porte).
- **Status**: implementado e verificado (publicação de E2 R$ 40–70, tentativa de duplicidade, remoção e atualização da prévia conferidos).

### C19. Sidebar desktop incompleta e sem altura integral (P1 — AD-14)
- **Onde**: `src/components/shell.tsx` (Sidebar/AppShell).
- **Como estava**: sidebar com apenas 8 itens (os demais destinos só na tela "Mais"); coluna `sticky` que acompanhava o conteúdo, com a marca e o menu escorregando para sob o header fixo ao rolar; usuário precisava de uma "segunda página" para navegar.
- **Como ficou** (AD-14): sidebar `fixed` de altura integral (topo→base do viewport, 240 px, rolagem própria) com **todos** os destinos agrupados como no "Mais" (Núcleo; Perfil e divulgação; Assinatura; Autonomia e dados; Segurança; Ajuda e avisos; Conta), badges de não lido, ausências estruturais preservadas, "Sair" como ação, "Excluir conta" destrutivo e travessia no rodapé; header e conteúdo ocupam a coluna restante (`ml-60`). Mesmo tratamento aplicado ao ZELO.
- **Status**: implementado e verificado (1440 px: altura 900/900 px, 33 itens ALIADA e 19 itens ZELO, item ativo com `aria-current`, sem transbordo horizontal).

### C20. Avatar quebrava imagem indisponível (P2)
- **Onde**: `src/components/kit.tsx` (Avatar).
- **Como estava**: `<img>` sem tratamento de erro — foto inválida/indisponível renderizava ícone de imagem quebrada (ex.: foto simulada do cadastro).
- **Como ficou**: `onError` troca para as iniciais (mesmo fallback de ausência de foto).
- **Status**: implementado.

### Relatório dos testes da terceira passada (navegador, 19/11/2026)
Superfícies: desktop 1440×900 e mobile 375×812; planos PRO Anual (Marta), LIVRE (Renata) e contratante ZELO (Carlos).

| Verificação | Resultado |
|---|---|
| C16: aba padrão "Compromissos"; ordem Compromissos · Grade · Mês; "Registrar sessão privada" no cabeçalho | ok |
| C17: card "Seu link público" (URL, "Copiar link" → estado "Copiado", "Abrir em nova aba" abre `/zelo/p/<slug>` que resolve o perfil) | ok |
| C17: prévia visível sem alternador; "Editar nesta tela" salva e a prévia reflete; 7 blocos com destino de edição; destinos com tag Público/Privado | ok |
| C17: variante LIVRE mostra "Link público de divulgação" sem endereço, com caminho para `/aliada/link` | ok |
| C18: publicar faixa (E2 · Valor único · 40–70), duplicidade bloqueada, remoção com confirmação, prévia reflete | ok |
| C19: sidebar 0→900 px em 1440×900, todos os grupos/itens, badges magenta, travessia, `aria-current` no item ativo | ok |
| ZELO: sidebar em altura integral (19 itens), grupos idênticos ao Z-menu | ok |
| Mobile 375×812: TabBar intacto, sidebar oculta, header com marca, zero transbordo horizontal (`scrollWidth ≤ innerWidth`) em agenda e perfil | ok |
| Regressão: telas raiz sem título duplicado (K02/AD-7), h1 único por tela, lint 0 erros, tsc sem erros novos | ok |

---

## [1.4.0] — 2026-11-19 · Quinta passada (superfícies administração e públicas + quatro diretrizes novas)

Escopo: revisão das 23 rotas de administração e 7 públicas (desktop 1440×900, varreduras de transbordo/h1/códigos), cabeçalho do menu desktop, remoção do incentivo ZELO dentro da ALIADA, códigos de serviço na UI de todos os ambientes, gestão de conta, equipe interna e criação de planos.

### C31. Título duplicado em todas as telas da administração (P1 — princípio AD-8)
- **Onde**: `src/components/shell.tsx` (AdminShell) + as 22 telas `/admin/*`.
- **Como estava**: o header exibia o título da rota **e** o conteúdo exibia o `ScreenTitle` (h1) com o mesmo título — "Fila de licenças" no header e "Fila de licenças reguladas" no conteúdo, por exemplo. A regra de um único título visível (AD-8) nunca foi aplicada à administração.
- **Como ficou**: o header da administração não exibe mais título (mantém tema e ações); o `ScreenTitle` do conteúdo é o título único visível, com o subtítulo da tela logo abaixo.
- **Status**: implementado.

### C32. Cabeçalho do menu desktop sem padrão unificado com o cabeçalho do conteúdo (P1 — AD-22)
- **Onde**: `src/components/shell.tsx` (Sidebar ALIADA/ZELO + AdminShell).
- **Como estava**: o bloco da marca na sidebar usava fundo elevado, sem borda inferior e sem a faixa de marca de 2 px — ao lado do cabeçalho do conteúdo (fundo claro + faixa âmbar/magenta), as duas colunas mostravam padrões diferentes.
- **Como ficou** (AD-22): bloco da marca na sidebar com a mesma altura (56 px), mesmo fundo (`bg-background`), mesma borda inferior e a mesma faixa de 2 px do cabeçalho do conteúdo, na mesma linha horizontal — ALIADA (âmbar), ZELO (magenta) e Administração (neutro institucional). Aplicado também ao cabeçalho da administração, que ganhou a faixa de 2 px.
- **Status**: implementado e verificado em navegador nos três ambientes.

### C33. Incentivo de contratação via ZELO dentro da ALIADA (P1 — AD-21)
- **Onde**: `src/components/shell.tsx` (sidebar, seção Travessia), `src/app/aliada/mais/page.tsx` (seção de travessia), `src/app/aliada/link/page.tsx` (`AtalhoZelo`), `src/app/aliada/entrar/page.tsx` (card "Quer contratar um serviço para a sua casa?").
- **Como estava**: quatro superfícies ALIADA convidavam a acessar o ZELO para contratar — contra a diretriz de ambiente profissional sem incentivo de contratação.
- **Como ficou** (AD-21): as quatro entradas removidas; textos factualmente informativos sobre separação de contas permanecem sem link/botão. Lado ZELO mantém "Sou profissional (ir para a ALIADA)".
- **Status**: implementado; varredura das 39 rotas ALIADA confirma zero ocorrências.

### C34. Códigos de serviço exibidos na interface de todos os ambientes (P1 — AD-20)
- **Onde** (varredura automatizada das 108 rotas ALIADA/ZELO + 30 admin/públicas):
  - ALIADA: `/aliada/agenda/sessao-privada` (opções "A1 · Manutenção" e `aria-label` "Remover A1"); `/aliada/orcamentos` ("Limpeza A1"); `/aliada/orcamentos/novo/simplificado` (chips "E1 · Lavar roupa", código do item); `/aliada/orcamentos/novo/detalhado` (títulos com código); `/aliada/perfil` ("Declaração de habilitação para E7 e E9"); `/aliada/perfil/servicos` (rótulos "A1 · Manutenção", aviso "Serviço regulado: E7…", capacidades "D2 · Trabalho acima de 2 metros"); `/aliada/perfil/regulados` ("Dedetização (E7)", "E7 e E9 ficam indisponíveis…"); `/aliada/perfil/faixas` ("Manutenção (A1)"); steppers de contraproposta e nova versão ("Quantidade de B6").
  - ZELO: `/zelo/buscar` (dois selects "A1 — Manutenção"); `/zelo/pedidos-abertos` (select); `/zelo/p/[slug]` (select); `/zelo/solicitacoes/[id]` ("A2 — Faxina detalhada").
  - Administração: `/admin/catalogo` (coluna "Código", campo de criação, títulos de diálogo e toasts com código); `/admin/coeficientes` (coluna "Código"); `/admin/filas/licencas` (título do card "— E7" e coluna Serviço); `/admin/auditoria-ordenacao` ("busca exemplo: A2 em Pinheiros"); `/admin/demanda-reprimida` (coluna Serviço com códigos do agregado).
  - Pública: `/publica/lista-espera` (resumo do pedido "A1 em Perdizes…" do seed) e gerador de resumo do relaxamento da busca (`resumoPedido` gravava o código).
- **Como ficou** (AD-20): toda interface usa o nome do serviço; código só na camada de dados. Na administração, a coluna "Código" deixou de existir (catálogo e coeficientes), a criação de item gera o código internamente e a trilha identifica itens pelo nome.
- **Status**: implementado; revarredura de todas as superfícies sem nenhuma ocorrência de código.

### C35. Gestão da conta sem troca de e-mail/telefone (P1 — AD-23)
- **Onde**: não existia — criadas `src/app/aliada/conta/page.tsx` e `src/app/zelo/conta/page.tsx` + rotas em `src/lib/routes.ts` + itens "Dados da conta" no grupo "Conta" (sidebar e "Mais", ALIADA e ZELO).
- **Como estava**: nenhuma superfície alterava e-mail ou telefone de contato; a gestão da própria conta se resumia a segurança (C-18), cidade (C-17) e exclusão (C-19). Upgrade/downgrade existia apenas escondido em "Minha Assinatura".
- **Como ficou** (AD-23): tela "Dados da conta" com alteração de e-mail (validação, confirmação repetida, `emailConfirmado` → pendente) e telefone; ALIADA inclui seção "Plano e cobrança" com plano atual e atalhos para Minha Assinatura e Segurança da conta; ZELO inclui atalhos para Meu perfil e Segurança da conta.
- **Status**: implementado e verificado nos dois aplicativos.

### C36. Equipe interna sem desativação de contas (P1 — AD-24)
- **Onde**: `src/app/admin/administradores/page.tsx`, `src/app/admin/page.tsx` (entrada), `src/lib/types.ts` (AdminUser.ativa).
- **Como estava**: só criação e listagem — sem desativar/reativar conta; a entrada aceitava qualquer conta do seed.
- **Como ficou** (AD-24): desativação/reativação com motivo obrigatório e trilha; própria conta não se desativa; conta de topo exige aprovação conjunta; entrada recusa conta desativada; registros antigos sem o campo são considerados ativos.
- **Status**: implementado.

### C37. Criação de planos inexistente na gestão interna (P1 — AD-25)
- **Onde**: `src/app/admin/planos/page.tsx`, `src/app/aliada/assinatura/page.tsx`, `src/lib/types.ts` (PlanoExtra, DB.planos, plano.id como string), `src/lib/store.ts` (coleção `planos`), `src/components/shell.tsx` e telas que comparam plano com "livre".
- **Como estava**: painel exibia apenas estados dos 3 planos do PRD e cupons; o subtítulo prometia "Criação, edição, estados e cupons" sem que criação/edição existissem; plano novo criado na administração não teria como chegar ao comparativo de A-50.
- **Como ficou** (AD-25): formulário "Criar plano" (nome, ciclo, preço, conteúdo) gravado na coleção `planos`; estados e remoção (somente sem assinantes) com trilha; comparativo de A-50 lista planos base + planos criados ativos, com contratação tratada como plano pago em todas as regras (Nível 2, limites de plano pago, ausências estruturais preservadas). Tabela base do PRD protegida.
- **Status**: implementado e verificado (criação, publicação no comparativo, contratação e estados).

### C38. Títulos de rota da administração divergentes da tela (P2)
- **Onde**: `src/lib/routes.ts`.
- **Como estava**: `/admin/catalogo` = "Catálogo e busca" (tela: "Catálogo de serviços"); `/admin/planos/portao` = "Portão do clube" (tela: "Portão do benefício externo"); `/admin/filas/licencas` = "Fila de licenças" (tela: "Fila de licenças reguladas").
- **Como ficou**: títulos canônicos alinhados ao conteúdo das telas.
- **Status**: implementado.

### Relatório da varredura das superfícies administração e públicas (antes das correções, 19/11/2026)
| Verificação | Resultado |
|---|---|
| Transbordo horizontal (23 admin + 7 públicas, 1440×900) | 0 rotas |
| `h1` por tela | exatamente 1 em todas |
| Códigos de serviço visíveis | 6 superfícies com ocorrências (C34) |
| Título duplicado header + conteúdo | todas as 22 telas admin (C31) |
| Erros de console / imagens quebradas | 0 |

### Relatório dos testes da quinta passada (navegador, 19/11/2026)
Superfícies: desktop 1440×900 e mobile 375×812; SuperAdmin (Ana), LIVRE (Renata), contratante ZELO (Carlos).

| Verificação | Resultado |
|---|---|
| C31/C32: header admin sem título duplicado, faixa de 2 px do header e da sidebar na mesma linha e mesma cor (ALIADA âmbar, ZELO magenta, admin neutro) — conferido por CSS computado nos 3 ambientes | ok |
| C33: travessia ausente nas 39 rotas ALIADA (varredura); presente e preservada no lado ZELO; entrada ALIADA sem atalho ZELO | ok |
| C34: revarredura ALIADA (39 rotas), ZELO (20 rotas), admin (22 rotas) e públicas (7 rotas) — 0 ocorrências de código de serviço | ok |
| C34: catálogo — coluna "Código" removida; criação de item gera código interno ("Organização de closets" criado, toast e trilha pelo nome) | ok |
| C35: troca de e-mail (renata@ → renata-nova@) e de telefone com estado "Confirmação pendente" e toasts; seção "Plano e cobrança" com plano atual e "Gerenciar assinatura" | ok |
| C35: tela espelhada no ZELO (/zelo/conta) com os mesmos fluxos | ok |
| C36: desativação de conta (motivo obrigatório, trilha), própria conta bloqueada, reativação conferida; entrada recusa conta desativada ("Conta desativada…") | ok |
| C37: plano "PRO Semestral" criado no painel (ativo, com conteúdo) → aparece no comparativo de A-50 com marcação "Plano criado pela administração" → contratado no LIVRE com 14 dias de experiência e Nível 2 (Relatórios passa a existir na navegação); estado alterável; remoção bloqueada com assinantes ("Plano com assinantes não pode ser removido…") | ok |
| C38: títulos canônicos e rótulos de navegação alinhados ("Catálogo de serviços", "Fila de licenças reguladas", "Portão do benefício externo") | ok |
| Mobile 375×812: /aliada/conta com 0 transbordo, 1 h1, TabBar intacto; admin com sidebar oculta e TabBar próprio | ok |
| Regressão: `tsc` sem erros novos (erros restantes são pré-existentes do baseline: calc.ts, seed.ts ×2); `eslint` 0 erros nos arquivos alterados; dados de demonstração recriados ao final | ok |

## Ordem de implementação efetuada (acumulada)
1. C1 (P0) → 2. C2/C4/C8/C13 (agenda) → 3. C3/C6 (CTA + Hoje) → 4. C5 (shell + telas) → 5. C7/C9/C11/C12 (kit) → 6. C10 (registro persistente) → 7. C14/C15 (segunda passada) → 8. C16 (aba padrão) → 9. C17 (perfil) → 10. C18 (faixas) → 11. C19 (sidebar) → 12. C20 (avatar) → 13. Testes em todas as superfícies afetadas → 14. C21–C29 (quarta passada: navegação completa ALIADA + ZELO) → 15. C30 (filtro do mural, descoberto nos testes) → 16. Varreduras finais das 108 rotas navegáveis em desktop e mobile → 17. C31/C32 (admin: título único + padrão do cabeçalho do menu) → 18. C33 (sem incentivo ZELO na ALIADA) → 19. C34 (códigos fora da UI, todos os ambientes) → 20. C35 (Dados da conta ALIADA+ZELO) → 21. C36/C37 (equipe e planos na administração) → 22. C38 (títulos canônicos) → 23. Revarredura admin/públicas + ALIADA/ZELO e testes de regressão.

---

## [1.3.0] — 2026-11-19 · Quarta passada (navegação completa ALIADA + ZELO)

Escopo: varredura automatizada das 108 rotas navegáveis (desktop 1440×900 e mobile 375×812, LIVRE/PRO/contratante) + revisão visual das telas-chave. Nenhuma rota com transbordo horizontal exceto as listadas abaixo; nenhum erro de console; nenhuma imagem quebrada.

### C21. Filtros de solicitação transbordam no mobile (P1 — AD-15)
- **Onde**: `src/components/kit.tsx` (SegmentedControl/K15); manifesto em `/aliada/solicitacoes` (transbordo de 19 px) e `/zelo/solicitacoes` (31 px, botão "Encerrados" em 406 px em tela de 375 px).
- **Como estava**: grade `repeat(n, 1fr)` — colunas `minmax(auto, 1fr)` expandem pela menor palavra inteira ("Respondidos" ≈ 111 px), empurrando o conjunto além da largura da tela; a variante `wrap` de AD-4 (`minmax(72px, 1fr)`) também cortaria palavras longas (coluna de ~84 px).
- **Como ficou** (AD-15): `flex-wrap` com `min-width: fit-content` e crescimento igualitário por opção — linha única com larguras iguais quando cabe; múltiplas linhas sem corte quando não cabe. Válido para as duas variantes; nenhum uso no app precisou de ajuste pontual.
- **Status**: implementado e verificado (375 px: filtros ALIADA e ZELO em duas linhas sem corte; abas da Agenda e demais usos sem regressão).

### C22. Clube de benefícios Granpaz acessível fora do PRO Anual (P1 — AD-17 / PRD §65 e §2174)
- **Onde**: `src/components/shell.tsx` (sidebar, linha do item), `src/app/aliada/mais/page.tsx`, `src/app/aliada/beneficios/page.tsx`.
- **Como estava**: o item "Benefícios incluídos" e a tela apareciam para qualquer plano enquanto `portaoGranpaz = "aberto"` — Renata (LIVRE) via o item na sidebar, no "Mais" e a tela completa do clube; o PRD define o clube como exclusivo do anual e condicionado ao portão.
- **Como ficou** (AD-17): existência restrita a **PRO Anual + portão aberto** em sidebar, "Mais" e tela (URL direta → 404 no LIVRE e PRO Mensal, sem conteúdo oculto).
- **Status**: implementado e verificado (LIVRE: item ausente nas duas superfícies; URL direta → 404; Marta/PRO Anual mantém acesso).

### C23. Relatórios exibia página de upsell no plano LIVRE (P2 — AD-18)
- **Onde**: `src/app/aliada/relatorios/page.tsx` (ramo LIVRE).
- **Como estava**: URL direta no LIVRE mostrava `UpsellNotice` descrevendo o recurso pago — conteúdo de recurso bloqueado, contrariando a ausência estrutural e o precedente da conferência documental.
- **Como ficou** (AD-18): LIVRE → rota inexistente (404); item permanece ausente da navegação; a tela de cota (A-07) mantém seu aviso informativo, pois é tela LIVRE por definição.
- **Status**: implementado e verificado.

### C24. Título duplicado (header + h3) em 5 telas (P2 — AD-8/K02)
- **Onde**: `/aliada/cota`, `/aliada/solicitacoes/[id]/contrapropor`, `/aliada/acordo/[id]/nova-versao`, `/aliada/acordo/[id]/nao-comparecimento`, `/aliada/compartilhar-chegada/[id]` (ambas as variantes).
- **Como estava**: título visível no header K02 **e** repetido como `CardTitle` (h3) no primeiro card — o mesmo título duas vezes na tela (ex.: "Aviso de cota" no header e no card); o `h1` sr-only de AD-8 estava correto.
- **Como ficou**: `CardTitle` que duplica o título da tela removido (os demais h3 da mesma tela permanecem); o título visível único passa a ser o do header, conforme AD-8.
- **Status**: implementado e verificado (varredura de duplicação de títulos: 0 ocorrências nas 108 rotas).

### C25. `h1` ausente em estados vazios e guardas "não encontrado" (P2 — AD-8 + AD-16)
- **Onde**: ZELO — Acordo, Atendimento, Quitação, Cancelamento, Avaliar profissional, Recontratar, Resultados, Relaxamento da busca, Seleção, Revisão e envio, Conversa (guarda), Detalhe do pedido (guarda), Ficha do imóvel (guarda), Aceite (guarda sem sessão e tela "já aceitos"); ALIADA — Aceite (mesmas duas guardas).
- **Como estava**: esses estados renderizavam `EmptyState`/card sem nenhum `h1` — leitores de tela não encontravam título de página.
- **Como ficou** (AD-16): `ScreenTitle className="sr-only"` com o título canônico da rota em cada estado.
- **Status**: implementado e verificado (todas as superfícies navegadas com exatamente 1 `h1`).

### C26. Contagem de avisos não lidos divergia entre Hoje e Mural (P2 — AD-19)
- **Onde**: `src/app/aliada/mural/page.tsx` (contagem do cabeçalho) e lista de avisos.
- **Como estava**: Hoje (A-01) contava apenas avisos com vigência vigente; o Mural contava todos os não lidos, inclusive com vigência encerrada — as duas telas podiam mostrar números diferentes para a mesma usuária.
- **Como ficou** (AD-19): regra única (público-alvo + não lido + `validade ≥ hoje`); aviso com vigência encerrada permanece listado com marcação factual "Vigência encerrada" e fora da contagem.
- **Status**: implementado e verificado (contagens idênticas nas duas telas).

### C27. Plural incorreto em "1 notificações não lidas" (P2)
- **Onde**: `src/app/zelo/notificacoes/page.tsx` (subtítulo da tela C-27).
- **Como estava**: `${n} notificações não lidas` mesmo com `n = 1` ("1 notificações não lidas"); a versão ALIADA já tratava o singular.
- **Como ficou**: "1 notificação não lida." para `n = 1`; plural para `n > 1`.
- **Status**: implementado e verificado.

### C28. Hierarquia de títulos invertida no passo 1 da busca ZELO (P2 — WCAG 1.3.1)
- **Onde**: `src/app/zelo/buscar/page.tsx`.
- **Como estava**: `CardTitle` "Serviço" (h3) vinha antes de `SectionTitle` "Serviços secundários" (h2) — ordem h1 → h3 → h2.
- **Como ficou**: passo do formulário como h2 ("Serviço") e subseção como h3 ("Serviços secundários"); ordem h1 → h2 → h3.
- **Status**: implementado e verificado.

### C29. Botão do cabeçalho da aba Compromissos quebrava em duas linhas no mobile (P2)
- **Onde**: `src/app/aliada/agenda/page.tsx` (cabeçalho da aba, AD-2).
- **Como estava**: `flex items-center justify-between` encolhia o botão "Registrar sessão privada" abaixo da largura do conteúdo, quebrando o rótulo em duas linhas ao lado do título.
- **Como ficou**: cabeçalho com queixa de linha por contêiner (`flex-wrap`) e botão `shrink-0 whitespace-nowrap` — botão em linha única ao lado do título em 375 px; em telas muito estreitas o par quebra para duas linhas inteiras (título acima, botão abaixo), nunca com rótulo cortado.
- **Status**: implementado e verificado (375 px: botão em linha única).

### C30. Filtro do Mural invertido: "Todos os avisos" não mostrava todos (P1 — C-25)
- **Onde**: `src/app/aliada/mural/page.tsx` (Segmented "Todos os avisos" / "Só para profissionais"), descoberto nos testes do C26.
- **Como estava**: a aba "Todos os avisos" aplicava `publicoAlvo === "todas"` (excluía os avisos "só para profissionais" — ex.: "Nova tabela de coeficientes…" jamais aparecia) e a aba "Só para profissionais" aplicava `true` (mostrava tudo). Os conjuntos ficavam trocados e a contagem de não lidos divergia da tela Hoje.
- **Como ficou**: "Todos os avisos" exibe os dois públicos; "Só para profissionais" exibe apenas `publicoAlvo = "profissionais"`. A contagem do cabeçalho segue a regra única de AD-19 aplicada ao conjunto visível na aba atual — "Todos os avisos" passa a coincidir com a contagem da tela Hoje.
- **Status**: implementado e verificado (aba "Todos os avisos": 2 avisos, "2 avisos não lidos" = contagem da tela Hoje; aba "Só para profissionais": 1 aviso).

### Relatório dos testes da quarta passada (navegador, 19/11/2026)
Superfícies: desktop 1440×900 e mobile 375×812 (varreduras automatizadas em 108 rotas por tamanho), planos PRO Anual (Marta), LIVRE (Renata) e contratante ZELO (Carlos); modo claro e escuro nas telas-chave.

| Verificação | Resultado |
|---|---|
| Varredura desktop 1440×900: transbordo horizontal em `documentElement` e elementos de `main` (108 rotas navegáveis) | 0 rotas com transbordo |
| Varredura mobile 375×812: transbordo (69 rotas ALIADA + 39 rotas ZELO) | 0 rotas após C21/C29 |
| C21: filtros de solicitação em 375 px — 2 linhas, nenhum rótulo cortado, `ov = 0` | ok (ALIADA e ZELO) |
| C22: LIVRE sem item em sidebar/Mais; `/aliada/beneficios` → 404; PRO Anual mantém o item | ok |
| C23: LIVRE em `/aliada/relatorios` → 404 | ok |
| C24: varredura de duplicação de títulos nas 108 rotas | 0 ocorrências |
| C25: varredura de `h1` — exatamente 1 por rota, inclusive guardas (ac_2, aceite sem sessão, estados vazios de busca) | ok |
| C26/C30: contagem Hoje = contagem Mural na aba "Todos os avisos"; aba "Só para profissionais" mostra só avisos de profissionais | ok |
| C27: "1 notificação não lida." no ZELO | ok |
| C28: passo 1 da busca h1 → h2 (Serviço) → h3 (Serviços secundários) | ok |
| C29: botão "Registrar sessão privada" em linha única (375 px, altura 40 px) | ok |
| Regressão: abas da Agenda em linha única e larguras iguais (desktop); modal "Dia da semana" 6+1 sem corte em 375 px; sidebar PRO Anual mantém "Benefícios incluídos"; wizard ZELO 4 passos; lint 0 erros; `tsc` sem erros novos; console sem erros | ok |

---

## [1.5.0] — 2026-11-19 · Sexta passada (acessibilidade WCAG — foco e teclado — + comparativo de planos em modo escuro)

Evidências: navegação real em navegador (ALIADA autenticado, administração SuperAdmin), inspeção programática de foco/teclado e medição de contraste dos 156 pares usados nos seis temas (`scripts/contraste_wcag.py` — 57 falhas AA). O comparativo A-50 foi verificado em modo escuro **com plano criado na administração** ("PRO Semestral" criado no painel Planos e cupons, ativo, publicado no comparativo).

### C39. Modal sem suporte de teclado (P1 — AD-27, WCAG 2.1.2/2.4.3)
- **Onde**: `Modal`/`ConfirmDanger`/`BackGuard` em `src/components/kit.tsx` (~40 pontos de uso nos três ambientes).
- **Como estava**: o diálogo não respondia a Escape (verificado: modal "Criar plano" permanece aberto após Escape); Tab escapava para os 54+ elementos do fundo (8 focáveis dentro × 62 no documento); sem foco inicial (o foco permanecia no botão que abriu); sem restauração de foco ao fechar; sem bloqueio de rolagem do fundo.
- **Como ficou**: padrão WAI-ARIA de diálogo — foco inicial no primeiro focável, prisão de foco com Tab/Shift+Tab, Escape fecha, foco retorna ao elemento que abriu, rolagem do fundo bloqueada.
- **Status**: implementado.

### C40. SegmentedControl com semântica inválida e sem navegação por setas (P1 — AD-28, WCAG 4.1.2/2.1.1)
- **Onde**: `Segmented` em `src/components/kit.tsx` (usado em ~12 telas + `WindowPicker`).
- **Como estava**: `role="tablist"`/`role="tab"` sem nenhum `tabpanel` associado (semântica de abas inválida) e sem resposta a setas — só Tab + Enter.
- **Como ficou**: `role="radiogroup"` com `role="radio"` + `aria-checked`; um ponto de parada no Tab (roving tabindex); ←/→/Home/End movem e selecionam.
- **Status**: implementado.

### C41. Foco visível inconsistente (P1 — AD-26, WCAG 2.4.7)
- **Onde**: base global (`* { outline-ring/50 }`) × classes `focus-visible:*` do kit; elementos sem classe dedicada (Stepper ±, botão fechar Modal, ThemeToggle, voltar do header, links da sidebar admin, TabBar admin, rodapés públicos) dependiam do outline de 50% de opacidade ou do padrão do navegador.
- **Como estava**: dois padrões de indicador — anel integral no kit e outline semi-transparente no restante (medido: `outline-color` com 50% de alfa).
- **Como ficou**: regra global `:focus-visible` com outline sólido de 2 px em `--ring` e deslocamento de 2 px para **todos** os elementos; classes do kit permanecem (visual idêntico); Stepper, fechar do Modal, ThemeToggle, voltar e demais ganham o indicador pela regra global.
- **Status**: implementado.

### C42. Contraste AA de pills, selos e botões em todos os temas (P1 — AD-29, WCAG 1.4.3)
- **Onde**: `StatusPill`, `Badge`, `DocumentSeal`, `TriStatePicker`, `Button` (primário/perigo) e `ChipGroup`/`Segmented`/`LevelContainer` (fills ativos) em `src/components/kit.tsx`.
- **Como estava** (medição): branco sobre âmbar 2.35:1 (claro) e 1.83:1 (escuro); branco sobre aviso 3.79/1.63:1; branco sobre sucesso 3.51/2.14:1; branco sobre muted 4.87 (claro ok)/2.22:1 (escuro); botão primário no escuro 4.20:1; botão perigo no escuro 3.78:1; primário ZELO claro 4.20:1; texto verde/aviso/vermelho sobre cartão 3.51/3.79/4.08:1.
- **Como ficou**: pills/selos de estado com texto `--ink` sobre âmbar/aviso/sucesso (4.64–10.80:1), `--on-muted` sobre muted (4.87 claro/7.92 escuro), branco sobre `--primary-forte`/`--destructive-forte` (4.64–17.56:1); textos de estado usam `--success-texto`/`--warning-texto`/`--destructive-texto` (≥4.99:1); âmbar ZELO claro `#dd5886` para o selo com texto ink.
- **Status**: implementado (tokens em `globals.css`; componentes em `kit.tsx`).

### C43. Sem link "Pular para o conteúdo" (P1 — AD-30, WCAG 2.4.1)
- **Onde**: `AppShell`, `AdminShell`, `PublicShell` em `src/components/shell.tsx`.
- **Como estava**: a navegação repetida (sidebar com 6 grupos / TabBar / menu admin) era o primeiro conteúdo focável de toda página; sem bypass.
- **Como ficou**: link "Pular para o conteúdo" como primeiro focável dos três shells, apontando para `<main id="conteudo">`; visível apenas ao receber foco.
- **Status**: implementado.

### C44. Tabela administrativa sem `aria-sort` e linha clicável inacessível por teclado (P2 — AD-31, WCAG 4.1.2/2.1.1)
- **Onde**: `AdminTable` em `src/app/admin/_admin/admin-table.tsx`; uso com linha clicável em `/admin/trilha`.
- **Como estava**: botões de ordenação sem estado anunciado (`aria-sort` ausente; rótulo fixo "Ordenar por X"); linha clicável só por mouse (`onClick` no `tr`, sem tab nem tecla).
- **Como ficou**: `aria-sort` na coluna ativa ("ascending"/"descending"), rótulo com estado ("— crescente/decrescente/cancelar ordenação"); linha com `onLinhaClick` recebe `tabIndex={0}`, Enter/Espaço acionam e `aria-label` descreve o destino.
- **Status**: implementado.

### C45. Badge "não lido" invisível para leitores de tela (P2 — AD-31)
- **Onde**: `TabBar` e `PontoNav`/sidebar em `src/components/shell.tsx`.
- **Como estava**: `<span aria-label="Há itens não lidos">` em elemento não focável — a `aria-label` não é anunciada; o estado dependia só do ponto visual.
- **Como ficou**: ponto decorativo (`aria-hidden`) + texto sr-only "— com itens não lidos" dentro do próprio link, em TabBar e sidebar.
- **Status**: implementado.

### C46. Item ativo da sidebar e primário como texto com contraste insuficiente (P1 — AD-29)
- **Onde**: sidebar (`bg-primary-soft text-primary` no ativo), `TabBar` ativo, botões secundário/terciário do kit, links `text-primary` de 12–16 px; ZELO claro e modo escuro.
- **Como estava**: ALIADA escuro ativo 3.78:1 e TabBar ativo 3.78:1 (elevado); ZELO claro ativo 3.58:1 e TabBar 4.20:1; botão secundário ZELO claro 4.20:1.
- **Como ficou**: item ativo da sidebar passa a `bg-primary-forte` + `text-primary-foreground` (4.90–6.72:1); TabBar ativo e demais textos primários usam `--primary-texto` (≥4.90:1 nos seis temas).
- **Status**: implementado.

### C47. Comparativo de planos (A-50) com plano criado, em modo escuro (P1 — verificação solicitada)
- **Onde**: `/aliada/assinatura` (A-50) e `/admin/planos` (AD-25), modo escuro, desktop 1440×900, com o plano criado "PRO Semestral" ativo.
- **Como estava**: a estrutura funcionava — o plano criado aparece no comparativo com a etiqueta "Plano criado pela administração", sem transbordo, em grid de 3 colunas com a 4ª carta em nova linha; a falha era de **contraste**: badge "Seu plano" (4.20:1), badges de estado "Ativa"/"Ativo" (2.14:1) e "Nível 3" (1.83:1), botão primário/perigo no escuro (4.20/3.78:1) — os pontos lavados visíveis na captura da auditoria.
- **Como ficou**: os badges, pills e botões da página herdam as correções de C42 (tokens AD-29) — "Seu plano", "Ativa" e "Nível 3" legíveis em ambos os temas; nada na página exibe código interno; grid mantém 3 colunas sem corte.
- **Status**: implementado e verificado em navegador (capturas antes/depois em `scripts/audit-assinatura-dark*.png`).

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Escape fecha modal "Criar plano" (administração) e modais ALIADA | ok |
| Tab circula apenas dentro do modal; foco inicial no primeiro campo; foco retorna ao botão de abertura | ok |
| Segmented: ←/→/Home/End movem e selecionam; `aria-checked` correto; um Tab-stop | ok |
| `:focus-visible` global — indicador 2 px `--ring` em links, botões, campos, Stepper, fechar de modal (claro e escuro) | ok |
| Skip link presente e funcional nos 3 shells; foco vai ao `<main>` | ok |
| Pills/selos/botões: re-medição dos pares de texto e não-texto usados (`scripts/contraste_pos_fix.py`, 114 pares × 6 temas) | 0 falhas AA nos pares de texto (única exceção informativa: faixa âmbar decorativa `aria-hidden`, isenta de 1.4.11) |
| Comparativo A-50 escuro com plano criado: badge "Seu plano", estados e botões legíveis; sem transbordo | ok |
| `tsc` sem erros novos; lint 0 erros; console do navegador sem erros | ok |

---

## [1.6.0] — 2026-11-19 · Sétima passada (zoom 200% — WCAG 1.4.4 — + prefers-reduced-motion — WCAG 2.3.3 — + fluxos completos ZELO em claro e escuro)

Evidências: navegação real em navegador com emulação (`agent-browser set media reduced-motion`; viewport 640×360 equivalente a 1280×720 com zoom de 200%). Varreduras: 43 rotas ZELO (sessão Carlos, contratante), 77 rotas ALIADA (sessão Marta, PRO Anual), 23 rotas Administração (sessão Ana Paula, SuperAdmin com 2FA demo) e 7 públicas — 150 rotas no total. Fluxos ZELO percorridos ponta a ponta em modo claro e escuro (32 telas capturadas por modo; capturas em `scripts/zelo-claro/` e `scripts/zelo-escuro/`, folhas de contato em `scripts/montagem-*.jpg`).

### C48. Tabelas administrativas cortavam colunas no zoom de 200% (P1 — AD-32, WCAG 1.4.4/2.1.1)
- **Onde**: `AdminTable` em `src/app/admin/_admin/admin-table.tsx` — usada em 10 telas administrativas (Catálogo, Trilha, Coeficientes, Administradores, Mural, Auditoria de ordenação, Moderação/Avaliações, Moderação/Denúncias, Financeiro, Incidentes, Filas).
- **Como estava** (medido em 640×360 = 1280×720 @ 200%): contêiner `overflow-hidden` com tabela mais larga que a viewport (`right` até 739 px contra 640 px) — as colunas finais (ex.: "Ações", "Motivo", "Regulado") ficavam **cortadas e inalcançáveis**: sem rolagem horizontal, sem reflow, com botões de ação perdidos. `ovEl` de 10 a 174 elementos por tela.
- **Como ficou**: contêiner com `overflow-x-auto`, `tabIndex={0}`, `role="region"` e `aria-label` — as colunas excedentes rolam dentro da região, também por teclado. Medição pós-correção: mesmo `ovEl` (conteúdo além da borda existe por design de tabela larga), porém `bad: 0` (todo elemento além da borda está dentro de região rolável focalizável); captura demonstra as colunas "Filtro correspondente" e "Ações" visíveis após rolar (`scripts/posfix-catalogo-rolagem.jpg`).
- **Status**: implementado e verificado nas 23 rotas de administração.

### C49. Frase duplicada no bloqueio rígido de envio (P2)
- **Onde**: `/zelo/buscar/revisao` (Z-12) e `/zelo/favoritos/recontratar/[id]` (Z-26) — `RigidBlockAlert`.
- **Como estava** (medido no fluxo real com janela "Manhã" de sexta): o motivo (b) de `validarSubmissao` já termina com "Horários válidos a partir das 10h." e o template das telas acrescentava a mesma frase de novo — "…antes do início da janela. Horários válidos a partir das 10h. **Horários válidos a partir das 10h.**".
- **Como ficou**: o alerta exibe o motivo uma única vez (o sufixo condicional foi removido; nos casos sem frase no motivo, `primeirosHorariosValidos` é vazio e nada é perdido).
- **Status**: implementado e verificado em navegador (mesmo cenário: frase única).

### C50. Rolagem suave em JS ignorava `prefers-reduced-motion` (P2 — AD-33, WCAG 2.3.3)
- **Onde**: `src/app/zelo/cadastro/page.tsx` (2 chamadas no avanço de passo) e `src/app/aliada/cadastro/page.tsx` (1) — `window.scrollTo({ top: 0, behavior: "smooth" })`.
- **Como estava**: as três rolagens animavam sempre, mesmo com a preferência de movimento reduzido ativa (a regra CSS global não alcança animação disparada por JS).
- **Como ficou**: helper `rolarTopoSuave()` em `src/lib/utils.ts` (usa `"auto"` sob `prefers-reduced-motion: reduce`, `"smooth"` caso contrário); as três chamadas migradas. Varredura do código confirma nenhuma outra animação JS no projeto.
- **Status**: implementado e verificado (cadastro ZELO com emulação `reduce`: passo avança, rolagem imediata, 0 animações ativas, sem erros de console).

### C51. Região rolável da grade semanal sem acesso por teclado (P2 — AD-32, WCAG 2.1.1)
- **Onde**: carrossel de dias em `src/app/aliada/agenda/page.tsx` ("Grade semanal", <1280 px).
- **Como estava**: `overflow-x-auto` sem `tabIndex` — usuários de teclado não conseguiam rolar os dias além da borda.
- **Como ficou**: região focalizável (`tabIndex={0}`), `role="region"` e `aria-label="Grade semanal por dia — role horizontalmente para ver todos os dias"`.
- **Status**: implementado.

### C52. Tabela pública de retenção com o mesmo padrão frágil (P2 — AD-32, preventivo)
- **Onde**: `src/app/publica/privacidade/page.tsx` (tabela "Retenção resumida — tabela mestra").
- **Como estava**: contêiner `overflow-hidden` — hoje as duas colunas cabem em 640 px, mas o padrão cortaria conteúdo se a tabela crescer ou em telas mais estreitas.
- **Como ficou**: mesmo padrão do C48 (`overflow-x-auto` + região focalizável nomeada).
- **Status**: implementado.

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Varredura zoom 200% (640×360) — 43 rotas ZELO (Carlos), 77 ALIADA (Marta), 23 Administração (Ana Paula, 2FA demo), 7 públicas | 0 rotas com transbordo de página (`ov: 0`); 0 conteúdo inalcançável (`bad: 0` pós-C48/C51/C52) |
| Tabelas administrativas: região `overflow-x: auto`, `tabIndex 0`, `scrollWidth 691 > clientWidth 606`, rótulo "Catálogo de serviços"; rolagem exibe colunas finais | ok (capturas `scripts/posfix-catalogo-*.jpg`) |
| Bloqueio rígido: "Horários válidos a partir das 10h." uma única vez | ok (C49) |
| `prefers-reduced-motion` emulado: `transitionDuration` do `html` = 1e-05 s; `document.getAnimations()` = 0 com modal aberto; toast a 0,01 ms (transitório) | ok (WCAG 2.3.3) |
| Sem emulação (sanidade): transições de 0,2 s presentes | ok |
| Fluxo completo ZELO em claro e escuro: wizard 4 passos → resultados → seleção → revisão → envio → solicitações → detalhe → conversa → acordo → atendimento → quitação → avaliação + 20 telas secundárias (32 capturas por modo) | ok — sem defeito de contraste, layout ou tema; único estado divergente entre modos: nenhum |
| Wizard com janela "Manhã" de sexta da Ana Lima bloqueado por regra do PRD §21.3 (notificação + 2 h antes do início) com mensagem única; "Tarde" no mesmo dia passa | ok (regra, não defeito) |
| `GuardedQueueCard` SVG em 640×360: texto interno não cortado (falso positivo de métrica DOM de `<text>` SVG) | confirmado visualmente |
| Meta viewport mantém `maximumScale: 3` (zoom de acessibilidade permitido — WCAG 1.4.4) | ok |
| `bun run lint` 0 erros; `tsc` sem erros novos (8 pré-existentes em arquivos não tocados: examples/, skills/, calc.ts, seed.ts); console sem erros | ok |

---

## [1.7.0] — 2026-11-20 · Oitava passada (Ferramenta de Precificação / Calculadora Dual — verificação completa)

Evidências: 20 verificações aritméticas (`scripts/teste-calculadora.py` — inclui o exemplo verificável §22.2 com os coeficientes ilustrativos do PRD e os coeficientes reais do catálogo COEF-2026-1), regressão do motor (`scripts/teste-calc-regressao.ts`), teste do artefato com trilha (`scripts/teste-artefato-trilha.ts`) e navegação real em navegador (ALIADA com Marta/PRO e Renata/LIVRE; ZELO com Carlos) sobre as telas `/aliada/orcamentos*`, `/aliada/perfil/faixas`, `/aliada/autonomia`, `/admin/coeficientes`, `/zelo/buscar/**`, `/zelo/p/[slug]`, acordos dos dois lados.

**Conclusão da verificação (pedido do usuário)**: a Ferramenta de Precificação **está definida** (PRD §22.1–§22.12 + §66.4 + §70; UI/UX A-29…A-36) e **implementada** em `/aliada/orcamentos` (lista A-29), `/novo` (seletor A-30), `/novo/simplificado` (A-31), `/novo/detalhado` (A-32), `/[id]` (A-33/A-34), `/[id]/clonar` (A-36), `/perfil/faixas` (AD-13), `/aliada/autonomia` (A-52) e `/admin/coeficientes` (AD-22). O motor de cálculo reproduz **ao centavo** o exemplo verificável do PRD (R$ 338,55–407,55) e os três regimes, diferenças e reclassificações estão corretos (20/20 testes). Os defeitos encontrados foram corrigidos nesta versão.

### C53. Clonagem sanitizada criava orçamento órfão (P0 — §22.8)
- **Onde**: `src/lib/calc.ts` (`clonarSanitizado`) + `src/app/aliada/orcamentos/[id]/clonar/page.tsx`.
- **Como estava** (reproduzido em navegador): `clonarSanitizado` não retornava `profissionalId` e `store.add` não injeta — a cópia gravava sem titular: invisível na lista, fora do contador do teto LIVRE e a navegação pós-clonar abria **404** ("Página não encontrada"). Registro órfão confirmado no banco local (`profissionalId: NULL`, `clonadoDe` apontando para a origem).
- **Como ficou**: `clonarSanitizado` retorna `profissionalId` da origem e a tela reafirma o da profissional atual antes de gravar. O clone abre normalmente, entra na lista com o selo "Cópia sanitizada" e conta no teto de 10 modelos ("2 de 10 modelos ativos" medido com Renata/LIVRE).
- **Status**: implementado e re-verificado em navegador (clone criado, aberto, editado e listado; zero 404).

### C54. Mensagens obrigatórias de precificação §22.12 ausentes (P1 — PRD §22.12)
- **Onde**: `src/lib/constants.ts`, `zelo/buscar/resultados/page.tsx`, `zelo/p/[slug]/page.tsx`, `zelo/buscar/revisao/page.tsx`, `zelo/acordo/[id]/page.tsx`, `aliada/acordo/[id]/page.tsx`.
- **Como estava**: nenhuma das quatro mensagens canônicas existia. Busca sem/seleção não informava faixas; o link público mostrava rótulo + valores sem a frase obrigatória; busca/solicitação/acordo exibiam apenas o aviso de não-custódia (§22.10), que é **outro** texto.
- **Como ficou**: constantes verbatim + interpolações canônicas (`msgBuscaSemEscolhida`, `msgBuscaComEscolhida`, `msgFaixaEstimadaLink`, `TXT.semAmbientePagamento`). Resultados exibe a mensagem 1 (sem escolhida, com o intervalo mínimo–máximo das faixas publicadas dos resultados) ou a mensagem 2 por profissional escolhida; o link público exibe a mensagem 3 completa com os valores; a mensagem 4 está fixa em busca (resultados), solicitação (revisão) e acordo (ZELO e ALIADA).
- **Status**: implementado e verificado em navegador nas cinco superfícies (textos literais conferidos).

### C55. Trilha de alteração da precificação inexistente (P1 — AD-36; §22.5/§22.7)
- **Onde**: `src/lib/types.ts` (`TrilhaPrecificacao`), `orcamentos/[id]/page.tsx`, `_kit4b/autonomia-blocos.ts`.
- **Como estava**: reclassificação de regime e edições de faixa sobrescreviam o estado anterior sem histórico — "preservando a trilha da alteração" não era cumprido e o §22.7 ("todo cálculo grava…") ficava limitado ao último estado.
- **Como ficou**: campo `trilha` por orçamento com entrada autossuficiente (anterior → novo) por salvamento que altere regime ou faixa final; seção "Trilha de alterações da precificação" na tela do orçamento; exportação incluída no artefato do Painel de Autonomia.
- **Status**: implementado e verificado (edição de faixa gravou entrada com anterior/novo, diferença e regime; artefato validado por `scripts/teste-artefato-trilha.ts`).

### C56. Margem negativa sem aviso (P1 — AD-37)
- **Onde**: `orcamentos/novo/simplificado`, `orcamentos/novo/detalhado`, `orcamentos/[id]`.
- **Como estava**: os campos aceitam digitação negativa (o `min=0` não impede) e a faixa sugerida ficava abaixo do custo sem qualquer aviso.
- **Como ficou**: aviso neutro não bloqueante exibido enquanto `margem < 0` nas três telas; nada é corrigido automaticamente (autonomia preservada).
- **Status**: implementado e verificado (aviso aparece com −10% e desaparece ao voltar a 12%).

### C57. Formatação monetária fora do padrão pt-BR (P2)
- **Onde**: `zelo/_components/resultado-card.tsx` e `zelo/buscar/revisao/page.tsx`.
- **Como estava**: `R$ ${faixa.min} a R$ ${faixa.max}` — decimais com ponto, sem agrupamento (ex.: "R$ 338.55"), divergindo do padrão `brl()` do resto do aplicativo.
- **Como ficou**: `brl()` em todas as exibições de faixa nos dois arquivos.
- **Status**: implementado e verificado ("R$ 160,00 a R$ 220,00").

### C58. Rótulos de resultado divergentes do canônico §22.5 (P2)
- **Onde**: `orcamentos/novo/simplificado`, `orcamentos/novo/detalhado`, `orcamentos/[id]`.
- **Como estava**: "Faixa sugerida pela composição dos seus dados" e "Faixa sugerida:" no lugar do rótulo canônico.
- **Como ficou**: "Faixa sugerida pela calculadora" nas três telas (o rótulo "Sua faixa final" já era canônico).
- **Status**: implementado e verificado em navegador.

### C59. Código morto duplicando a fórmula §22.2 (P2)
- **Onde**: `src/lib/calc.ts` (`calcularOrcamento`, `totalOrcamento`, `estimarHoras`, `estimativaProfissional` — sem nenhum import no projeto).
- **Como estava**: quatro funções exportadas duplicavam a composição §22.2 que vive em `calcularLocal` (`_kit4b/compartilhado.tsx`) — risco de divergência silenciosa entre duas implementações da mesma fórmula; incluíam um erro de tipo pré-existente (`coeficienteMax` possivelmente indefinido).
- **Como ficou**: `calc.ts` mantém apenas `porteDe`, `horasLimpeza` (usada por `calcularLocal`) e `clonarSanitizado` (usada pela clonagem), com guarda `?? coeficienteMin` no teto. Fórmula canônica única.
- **Status**: implementado; `tsc` reduziu de 8 para 3 erros pré-existentes (todos em `seed.ts` fora do domínio — os 3 restantes referem-se a `formaPagamentoHabitual` no tipo `User`); lint 0 erros.

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Exemplo aritmético verificável §22.2 (coeficientes ilustrativos do PRD): 8,4/10,4 h → R$ 338,55–407,55 | ok — reproduzido ao centavo por teste e ao vivo na tela (`R$ 338,55 – R$ 407,55`) |
| Mesmo pedido com coeficientes reais do catálogo COEF-2026-1 (8,1/11,3 h → R$ 328,20–438,60) | ok — diferenças 27,97%/9,44% gravadas sobre o valor exato (AD-34) |
| Cenário §80-16 (digita 420–480): diferenças 24,3%/17,6% do PRD correspondem aos valores arredondados 338/408 (24,26%/17,65%); sobre os exatos, 24,06%/17,78% | ok — comportamento canônico definido em AD-34/AD-35 |
| Modo simplificado usa as horas digitadas por ela, não a tabela (§22.3) | ok (teste T8 + tela ao vivo) |
| Modo detalhado: horas da tabela publicada, exibidas como "sugestão editável, nunca imposição de ritmo" | ok |
| Regimes: calculado (% sobre o total), misto (% só sobre a parcela de limpeza, com nota explicativa), manual puro ("Não aplicável — não há sugestão da ferramenta para estes serviços") | ok (T5/T6 + telas) |
| Reclassificação para manual puro antes de gravar quando a parcela de limpeza zera (§22.5) | ok (T7 + aviso na tela `[id]`) |
| Acréscimo por altura (B8/B12 acima de 2 m) e por porte | ok (T9/T1) |
| Pré-preenchimento da faixa final só enquanto ela não digitar nada; "Usar faixa sugerida" opcional; edição nunca sobrescrita | ok (simplificado) |
| Clone sanitizado: abre, lista, conta no teto, nunca copia cliente/retrato/faixa final | ok (C53 re-verificado) |
| Teto LIVRE de 10 modelos: bloqueia só o salvamento, aviso neutro, cálculo e navegação liberados (Renata com 10 injetados) | ok — "O cálculo continua liberado…"; `Salvar orçamento` desabilitado |
| Mensagens §22.12: 1 (busca sem escolhida), 2 (com escolhida), 3 (link público completo), 4 (busca, solicitação e acordo — ZELO e ALIADA) | ok — textos literais conferidos nas 5 superfícies (C54) |
| Trilha por orçamento: gravação, exibição na tela e exportação no artefato | ok (C55) |
| Aviso de margem negativa neutro e não bloqueante | ok (C56) |
| `brl()` em toda exibição monetária dos pontos verificados | ok (C57) |
| `tsc` (fora de examples/skills): 3 erros pré-existentes de `seed.ts`/tipo `User` (não relacionados); lint 0 erros | ok |
| Sem sinal/adiantamento em qualquer superfície (§22.10/§39.4) | ok — varredura: só textos de vedação |

---

## Fora do escopo desta rodada (registrado para futuro)
- K11 espelho de validação no servidor (projeto sem backend real); K10 contadores de caracteres em todos os formulários; revisão completa das 150 telas contra o PRD (esta rodada cobriu: kit, shells completos ALIADA+ZELO, agenda completa, perfil completo, faixas, telas raiz Hoje/Buscar e perfil público Z-10).

---

## [1.8.0] — 2026-11-20 · Nona passada (revarredura zoom 200% · claro e escuro das telas com os novos avisos e mensagens + revisão do Painel de Autonomia agregado — guarda-corpo de conformidade §70.3)

Evidências: varredura de zoom 200% em claro e escuro com marcadores de presença (`scripts/sweep-zoom200-tema.sh` → `scripts/zoom200-1_8-*.tsv`), testes interativos dos três fluxos de orçamento (`scripts/teste-1_8-interativo.sh`) e do fluxo real ZELO com Carlos e Beatriz (`scripts/teste-zelo-1_8.sh`), login real por persona (`scripts/sessao-1_8.sh`), regressão do motor (`scripts/teste-calc-regressao.ts` — PASS), artefato com trilha (`scripts/teste-artefato-trilha.ts` — PASS, expectativas atualizadas ao padrão pt-BR) e 20/20 verificações aritméticas (`scripts/teste-calculadora.py`).

**Parte 1 — Revarredura das telas que receberam os avisos e mensagens da passada 1.7.0 (C54–C58): passou sem falha de layout.** As 14 telas varridas (orçamentos ALIADA ×6, acordo ALIADA, Painel de Autonomia, resultados/revisão/perfil público ZELO, acordos ZELO ×2 e painel administrativo) em zoom 200% (viewport 640×360) nos dois temas: zero transbordo de viewport, zero texto cortado, um único `h1` por tela. Estados interativos verificados nos dois temas: aviso de margem negativa aparece com −10% e desaparece com 12% nas três telas; seção de trilha aparece na tela do orçamento após salvar; as quatro mensagens §22.12 conferidas verbatim no fluxo real (msg 1 sem escolhida e msg 2 com escolhida em resultados, msg 3 no perfil público com serviço + porte, msg 4 em resultados, revisão e acordos dos dois lados). Os dois defeitos reais encontrados na revarredura foram de conteúdo, não de layout (C64 e C65).

### C60. "Bloqueia nova publicação" era texto, não mecanismo (P1 — §70.3/§60.2)
- **Onde**: `src/lib/seed.ts` (incidente inc_1), `admin/pesos`, `admin/catalogo`, `admin/mural`, `admin/incidentes` (texto) e `admin/autonomia-agregado` (estado).
- **Como estava**: a fila de incidentes e o cartão de incidente afirmam o bloqueio de publicação, mas nenhuma superfície o aplicava — pesos, catálogo e mural publicavam normalmente com incidente aberto; o único incidente do seed (violação real de indicador-zero: exposição de cache acima de 5 s) nascia com `bloqueiaPublicacao: false`, de modo que a regra §60.2 ("qualquer valor acima de zero gera incidente com responsável nomeado e bloqueia nova publicação") não se materializava em nenhuma superfície.
- **Como ficou**: `bloqueioPublicacaoAtivo()` + `TEXTO_BLOQUEIO_PUBLICACAO` em `admin/_admin/guard.tsx`; pesos, catálogo e mural verificam o bloqueio antes de gravar (botão desabilitado, aviso visível `role=note` e toast de defesa); inc_1 nasce com bloqueio ativo, coerente com a própria redação da página de cache; resolver o incidente na fila libera a publicação em todas as superfícies.
- **Status**: implementado e verificado ao vivo (mural com botão desabilitado e aviso → incidente resolvido na fila → botão habilitado; painel de autonomia exibe os contadores reativos "1 incidente aberto / bloqueio: Sim" e depois "0 / Não").

### C61. Painel de Autonomia agregado omitia os elementos §70.3 (P1)
- **Onde**: `src/app/admin/autonomia-agregado/page.tsx`.
- **Como estava**: o painel espelhava apenas os indicadores numéricos de precificação; nada do §70.3 — sem o parecer jurídico trimestral, sem a leitura conjunta dos três regimes com a ressalva do denominador ("não o percentual isolado, cujo denominador diminui quando a maioria dos orçamentos migra para serviços secundários"), sem status do guarda-corpo de indicadores-zero, sem o enquadramento do manual puro como evidência de autonomia mais forte (§70.1, bloco 3). O lado da profissional tinha a nota de leitura conjunta; a auditoria interna, não.
- **Como ficou**: seção "Leitura conjunta dos três regimes — parecer jurídico trimestral (§70.3)" com a redação canônica e a nota do manual puro; seção "Guarda-corpo de indicadores-zero (§70.3)" com contadores reativos de incidentes abertos e bloqueio vigente, aviso de bloqueio quando ativo e botão para a fila de incidentes.
- **Status**: implementado e verificado (marcadores pj/incidentes/leitura conjunta presentes; zero transbordo a 200% nos dois temas).

### C62. "Mesmos indicadores em agregado" parcial — só os blocos 2–3 (P2 — §60.1/§70.1)
- **Onde**: `src/app/admin/autonomia-agregado/page.tsx`.
- **Como estava**: a linha "Painel de autonomia agregado" da §60.1 exige os "mesmos indicadores do relatório da profissional, em agregado"; o painel espelhava só os blocos 2–3 de §70.1.
- **Como ficou**: seção "Os mesmos indicadores da profissional, em agregado (§70.1)" com os 14 blocos do artefato importados da fonte canônica única (`_kit4b/autonomia-blocos` — sem duplicação de texto) e nota de que os blocos 2–3 estão espelhados nos indicadores numéricos e de que as contagens de solicitações §70.2 existem só na tela da profissional, sem repositório administrativo.
- **Status**: implementado e verificado (14 cartões renderizados; §70.2 respeitado — nenhuma contagem de recusas na administração).

### C63. Jargão de desenvolvimento em texto de painel (P2)
- **Onde**: `admin/autonomia-agregado` ("Orçamentos no seed") e `admin/dashboard` ("Assinaturas ativas no seed:" — achado adjacente da mesma natureza).
- **Como ficou**: "Orçamentos registrados" e "Assinaturas ativas:"; nada de vocabulário interno exposto à administração.
- **Status**: implementado.

### C64. Decimais com ponto fora do padrão pt-BR em percentuais, horas, faixas e avaliação (P2)
- **Onde**: `kit.tsx` (média de avaliações "★ 4.9"), `orcamentos/novo/simplificado` (diferença), `orcamentos/novo/detalhado` (horas), `orcamentos/[id]` (horas ×2, diferença, trilha), `_kit4b/autonomia-blocos.ts` (artefato exportável: faixas sugeridas e finais, diferenças, trilha).
- **Como estava**: `toFixed()` exibia "50.0%", "8.1 a 11.3", "★ 4.9", "338.55" — o padrão pt-BR do resto do aplicativo (`brl()`) usa vírgula; o PRD escreve "24,3%" e "R$ 338,55".
- **Como ficou**: `numBR(v, casas)` em `lib/utils.ts` aplicado em todos os pontos; verificado ao vivo ("28,0% no mínimo e 9,4% no máximo", "8,1 a 11,3 horas", "★ 4,9", "R$ 328,20 – R$ 438,60").
- **Status**: implementado e verificado; teste do artefato atualizado às expectativas pt-BR (PASS).

### C65. Registros orc_1, orc_2 e orc_4 do seed internamente inconsistentes com os próprios parâmetros (P1 — §22.2/§22.7/AD-34)
- **Onde**: `src/lib/seed.ts`.
- **Como estava**: as faixas sugeridas e diferenças gravadas não correspondiam a `motor(retrato, custos, extras)` do próprio registro. Na tela de orc_1 a calculadora recomputava R$ 279,90–369,60 e diferença 50,0% sobre os parâmetros (95 m², coifa ×1, 2 banheiros), enquanto o registro — lista, trilha e artefato — guardava R$ 338,55–407,55 e 24,3%/17,6% (os números do exemplo didático §22.2/§80-16, calculados para um pedido diferente). Mesmo problema em orc_2 (gravado 96,8–126,5/3,3%–2,8% contra 219,4–290,2 recomputados) e orc_4 (gravado 133,4–171,7/4,9%–1,9% contra 132,08–161,2). A mesma faixa aparecia com valores divergentes em superfícies diferentes — violação da integridade do registro de §22.7.
- **Como ficou**: orc_1 passa a carregar o pedido do exemplo §22.2/§80-16 (101 a 150 m², 1 coifa, 2 banheiros, 6 janelas até 2 metros — B8 com altura declarada) com os valores exatos do motor COEF-2026-1: 8,1/11,3 h → sugestão R$ 328,20–438,60, faixa final 420–480, diferenças 27,97%/9,44% (a mesma linha já verificada na passada 1.7.0); orc_2 regravado com sugestão 219,40–290,20, final 240–300 e diferenças 18,01%/6,75% apuradas exclusivamente sobre a parcela de limpeza (§22.5); orc_4 com sugestão 132,08–161,20, final 140–175 e diferenças 6,0%/8,56%; orc_3 (manual puro) já consistente. Os percentuais 24,3%/17,6% do §80-16 permanecem exemplo didático ligado aos coeficientes ilustrativos, conforme AD-34.
- **Status**: implementado e verificado ao vivo (as três telas passaram a exibir sugestão e diferença idênticas aos valores gravados; regressão do motor PASS: horas do catálogo 8,1/11,3; 20/20 verificações aritméticas).

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Varredura zoom 200% claro + escuro: 14 telas (ALIADA, ZELO, admin) — zero transbordo de viewport, zero texto cortado, 1 `h1`/tela | ok (`zoom200-1_8-*.tsv`) |
| Margem negativa (AD-37): aviso aparece com −10% e some com 12%, nas 3 telas, nos 2 temas | ok (claro + escuro) |
| Trilha de alterações (AD-36): seção aparece na tela após salvar edição de faixa, nos 2 temas | ok |
| §22.12: msg 1 (resultados sem escolhida), msg 2 (com escolhida), msg 3 (perfil com serviço + porte), msg 4 (resultados, revisão, acordo ZELO ×2 e ALIADA) — fluxo real Carlos/Beatriz, 2 temas | ok (`teste-zelo-1_8-*.tsv`) |
| Painel §70.3: parecer trimestral, leitura conjunta, manual puro, guarda-corpo e 14 blocos — claro + escuro a 200%, zero transbordo | ok |
| Bloqueio de publicação (C60): mural desabilitado + aviso; resolver incidente libera; pesos e catálogo com o mesmo gate; painel reativo ("1/Sim" → "0/Não") | ok |
| Registros do seed (C65): orc_1/orc_2/orc_4 exibem sugestão e diferença idênticas aos valores gravados | ok (ao vivo, com Marta e Renata) |
| Regressão do motor + artefato com trilha + 20/20 aritmética | ok |
| `tsc`: apenas os 3 erros pré-existentes (`formaPagamentoHabitual` em seed.ts/User, fora do domínio); lint sem erros novos | ok |
| Estado final da demo restaurado ao seed canônico (inc_1 aberto com bloqueio; orc_1 com faixa final 420–480) | ok |

## Fora do escopo desta rodada (registrado para futuro)
- Nenhum item novo; pendências anteriores permanecem as registradas nas passadas 1.6.0/1.7.0 (K11 espelho de validação no servidor; K10 contadores de caracteres; revisão completa das ~150 telas contra o PRD — agora disciplinada pelo **Plano de Revisão Completa**, documento próprio).

---

## [1.9.0] — 2026-11-20 · Décima passada (telas de orçamento em larguras intermediárias 768–1024 px + fila de incidentes em uso contínuo)

### C66. Travas rígidas ausentes no modo simplificado — escopo violador era gravado silenciosamente (P1 — AD-39)
- **Onde**: `src/app/aliada/orcamentos/novo/simplificado/page.tsx` (composição e salvamento); `src/app/aliada/orcamentos/[id]/page.tsx` (aviso sobre escopo gravado).
- **Como estava**: o modo detalhado (A-32) revalidava as travas rígidas na origem e a clonagem (A-36/§22.8) revalidava o escopo transportado — mas o modo simplificado (A-31) não tinha nenhuma trava: com Renata (D1–D4 não declaradas; pisos Porcelanato/Granito), o modelo **A3 (pós-obra, exige D4) + B8 "Acima de 2 metros" (exige D2) + C1 piso "Madeira" (não declarado)** foi salvo ponta a ponta como "Calculado", sem um único aviso, e o modelo violador ficou gravado e acessível. A mesma tela [id] nada sinalizava quando as declarações do perfil mudavam depois de o modelo existir. O mesmo insumo se comportava de forma diferente conforme o modo escolhido — violação da integridade de escopo que a documentação não havia coberto (omissão registrada como AD-39).
- **Como ficou**: o simplificado calcula as mesmas travas do detalhado (A3→D4; B8/B12 "Acima de 2 metros"→D2; piso de C1/C2/C3 fora dos declarados), exibe os motivos com `RigidBlockAlert` e mantém "Salvar orçamento" indisponível enquanto a violação persiste (e `salvar()` defensivamente retorna). A tela [id] ganhou revalidação **não bloqueante** do escopo gravado contra as declarações atuais, com a redação canônica do AD-39.
- **Status**: implementado e verificado ao vivo (Renata: 1 → 3 alertas com salvar desabilitado; corrigidos os itens — A1, altura até 2 m, piso Porcelanato — 0 alertas e salvar reabilitado; Marta/orc_1 sem falso positivo).

### C67. Trilha do resolvedor de incidentes registrava liberação de bloqueio que não ocorreu (P1 — §70.3/AD-38)
- **Onde**: `src/app/admin/incidentes/page.tsx` (função `resolver`).
- **Como estava**: ao marcar qualquer incidente como resolvido, a trilha gravava motivo fixo "bloqueio de publicação liberado após verificação do indicador-zero" — mesmo quando **outro** incidente aberto mantinha o bloqueio. No uso contínuo medido (inc_1 resolvido com inc_2 aberto), a trilha — imutável, com guarda de cinco anos — registrou afirmação falsa: o bloqueio permanecia vigente.
- **Como ficou**: o resolvedor conta os incidentes abertos com bloqueio **remanescentes** após a atualização e grava o motivo conforme o estado real: "bloqueio de publicação permanece vigente: N incidente(s) em aberto com bloqueio. Liberação somente quando o último for resolvido, na fila." — ou a redação de liberação quando é o último.
- **Status**: implementado e verificado ao vivo no cenário exato (2 abertos → resolver inc_1: motivo "permanece vigente: 1 incidente(s)"; resolver o último: "liberado após verificação"; pesos fecha e reabre; painel 2/Sim → 1/Sim → 0/Não).

### C68. Nomes de extras cortados com reticências em larguras intermediárias (P1 — WCAG reflow/uso)
- **Onde**: `src/app/aliada/orcamentos/novo/simplificado/page.tsx` (card "Principais extras", nome do item).
- **Como estava**: o nome do extra usava `truncate`; com a grade em 2 colunas (`sm:grid-cols-2`), o nome dividia a linha com o Stepper e era cortado: **5 nomes cortados em 768 px, 3 em 834 px e 4 em 1024 px** (a partir de 1024 px a sidebar desktop estreita o main e o corte retorna). A profissional não lia o nome completo do extra que precificava — "Geladeira e freeze…", "Revitalização de piso intern…". A varredura estática de 200% não o pegou porque a grade de extras só existe após escolher um serviço.
- **Como ficou**: `truncate` removido — o nome quebra em duas linhas dentro da própria célula; nenhum elemento cortado em 768/834/900/1024 px nos dois temas.
- **Status**: implementado e verificado (0 elementos cortados nas 4 larguras, claro + escuro).

### Verificação da passada (passo 5)
| Verificação | Resultado |
|---|---|
| Varredura estática das 8 rotas de orçamento × 4 larguras (768/834/900/1024) × 2 temas = 64 combinações: zero transbordo de viewport, zero texto cortado, 1 `h1`/tela | ok (`orc19-*.tsv`) |
| Interação a 768 px: wizard detalhado completo (4 passos), salvamento nos dois modos, clonagem sanitizada, edição de faixa com trilha — zero transbordo em todas as etapas | ok (`teste-orcamento-19.tsv`) |
| Margem negativa (AD-37): aviso aparece com −10% e some com 10% a 768 px | ok |
| Travas rígidas (AD-39) no simplificado: A3→D4, B8>2 m→D2, C1 piso não declarado — 3 alertas e salvar desabilitado; corrigidos → 0 alertas e salvar habilitado (Renata) | ok |
| Aviso não bloqueante na tela [id] para modelo violador (Renata) e ausência de falso positivo (Marta/orc_1) | ok |
| Fila em uso contínuo: 2º incidente criado com bloqueio vigente (permitido — AD-38); medição dentro do limite não abre incidente; resolver inc_1 mantém bloqueio (pesos segue fechado); resolver o último libera | ok (`teste-fila-incidentes-19.tsv`) |
| Painel de Autonomia agregado: 2/Sim → 1/Sim → 0/Não refletindo a fila | ok |
| Trilha com motivos fidedignos (C67) | ok |
| Truncamento pós-correção: 0 em 768/834/900/1024 px | ok |
| `tsc`: apenas os erros pré-existentes (seed.ts/User e exemplos fora do domínio); lint sem erros novos nos arquivos alterados | ok |
| Estado final da demo restaurado ao seed canônico (3 modelos de Marta com faixas 420–480/240–300/90–160; inc_1 aberto com bloqueio; histórico sem resoluções) | ok |

## Fora do escopo desta rodada (registrado para futuro)
- Nenhum item novo; pendências anteriores permanecem as registradas nas passadas 1.6.0/1.7.0 (K11 espelho de validação no servidor; K10 contadores de caracteres). A revisão completa das ~150 telas contra o PRD, antes listada como pendência genérica, passa a ser disciplinada pelo documento **Plano de Revisão Completa** (entregue nesta data).
