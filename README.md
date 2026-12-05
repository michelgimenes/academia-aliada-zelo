# ALIADA · ZELO

**Software de gestão e publicidade para profissionais autônomas de serviços residenciais (ALIADA) + módulo de busca, contratação e formalização de acordos para contratantes (ZELO).**

Aplicação de demonstração completa, construída conforme a PRD v1.00 Canônica, o Documento UI/UX e as Diretrizes de Marca/Cores/Estilo v1.0 (versão interna 2.0). A revisão completa das Fases 0–10 está encerrada: **156/156 rotas revisadas**, **7/7 critérios de aceite do §12 atendidos**, zero falha P0/P1/P2 em aberto. Desde então o projeto está em **fase de desenvolvimento contínuo** (correções, melhorias e testes): passadas de correção registradas no `Plano-de-Correcoes-UI-UX.md` até **[2.27.0]** (2026-12-04) — registros **C1–C166, todos corrigidos e verificados** — e definições complementares no `ADENDO.md` até **AD-61**. Destaques do desenvolvimento contínuo: **Academia ALIADA integrada** (AD-55–AD-61) com **conclusão da formação, certificado com código único, promoção ao Nível 3 e validação online pública**; **menus laterais de ALIADA/ZELO idênticos aos da ACADEMIA** em todos os tamanhos de tela, com **faixa âmbar única nos três ambientes** ([2.27.0]/C166); **hambúrguer mobile** nos dois ambientes e na Administração. Detalhes na [Documentação de governança](#documentação-de-governança).

---

## Visão geral dos ambientes

| Ambiente | Papel | Rotas | Entrada |
|---|---|---|---|
| **ALIADA** | Profissional autônoma: carteira de clientes, orçamentos (detalhado/simplificado/manual e misto), agenda com grade semanal, solicitações e acordos, assinatura PRO, avaliação e recomendações, link público `/p/marta-oliveira-####` e Academia (formação interna, AD-55) | 72 + 5 pré-login | `/aliada` |
| **ACADEMIA** | Aluna: formação Limpeza Visionária — 7 módulos · 37 tópicos · 218 flashcards · 37 simulações, com certificado de conclusão (código único, validação pública), promoção ao Nível 3 e placa de virtudes | 37 + 5 pré-login | `/aliada/academia` |
| **ZELO** | Contratante (PF/PJ): busca criteriosa com relaxamento de critérios, favoritos, recontratação, pedidos e acordos, checklist, pagamentos, direitos LGPD | 44 + 5 pré-login | `/zelo` |
| **Administração** | 6 contas com papéis (SuperAdmin, Admin, Gestor, Suporte, Financeiro): filas de conferência e licenças, moderação, incidentes, mural, catálogo/coeficientes/pesos, planos, trilha de auditoria, autonomia agregada, registro protegido | 23 | `/admin` |
| **Pública** | Visitante: selos, termos, privacidade, direitos, encarregado, lista de espera e 404 real | 8 | `/publica` |

A página inicial (`/`) apresenta os quatro ambientes com botões de acesso direto às contas de demonstração.

A **Academia ALIADA** (`/aliada/academia`, AD-55–AD-61) é a página integrada de formação — Formação Limpeza Visionária (7 módulos · 37 tópicos · 218 flashcards · 37 simulações). Abre somente pela área logada da ALIADA: a página-porteira confere a sessão, aplica a regra de plano da ALIADA (`src/lib/academia.ts`) — plano pago ativo → 7 módulos, LIVRE → Módulo 1 (demais com cadeado e "Ver planos") — e abre o motor do curso como a página inteira, sem contêiner visual. Os menus laterais de ALIADA e ZELO são **idênticos aos do curso** (AD-61: mesma largura, cabeçalho, itens e gaveta mobile — só os destinos diferem), com hambúrguer + gaveta no mobile e o menu do rodapé intacto. A navegação de volta, "ALIADA", fica no menu lateral interno do curso (abaixo de "Ajustes") e no menu mobile do rodapé do curso; o item "Academia" da navegação da ALIADA fica abaixo de "Solicitações". **Conclusão e certificado (AD-60/AD-61)**: completos os 7 módulos — todos os tópicos com leitura, simulador e flashcards, quizzes com ≥90% de acertos e média > 7 — o curso abre a página de parabéns com o **certificado** (nome completo, CPF, curso, data, média e **código único de verificação**), botão de **download em PDF** (jsPDF, gerado no aparelho) e **promoção da conta ao Nível 3**; o registro do certificado nasce **NO SERVIDOR, pela API CRUD `/api/certificados`** (PostgreSQL via Prisma) — nunca no localStorage com o progresso — e a **validação online é pública** (`/publica/validar-certificado`), **exclusivamente pelo código único, sem QR Code**. O item "Certificado" existe nos menus do curso (lateral e rodapé) e "Certificado da Academia" na navegação da ALIADA (Assinatura, sempre presente). O motor do curso fica em `public/academia/` (pacote protegido, sem JSON cru) e a fonte de edição em `conteudos-academia/` — para atualizar conteúdo: editar os JSONs, rodar `bun scripts/construir_pacote.js` dentro de `conteudos-academia/` e copiar os `js/*.js` gerados para `public/academia/js/`. O progresso é salvo por usuária em chaves `aliada_academia_*` (sem conflito com a base) e o tema acompanha a ALIADA ao vivo (botão sol/lua do curso com a mesma polaridade do alternador da ALIADA).

Os números por ambiente vêm do inventário batizado da revisão completa (Planilha Mestre, fechada em 21/11/2026): as 156 rotas incluem instâncias canônicas dinâmicas (ex.: `/aliada/acordo/ac_1`), a rota-raiz e o 404 real. Mudanças posteriores valem pelo ADENDO: a tela de Emergência (C-29) foi **movida do ZELO para a ALIADA** (AD-51, passada [2.15.0]) — hoje não existe `/zelo/emergencia`; a tela vive em `/aliada/emergencia`, com os botões 190/192/193/181.

## Stack tecnológica

- **Next.js 16** (App Router, `output: "standalone"`) + **React 19** + **TypeScript 5**
- **Tailwind CSS 4** com tokens de marca em CSS custom properties (tema claro/escuro via classe `.dark`)
- **shadcn/ui + Radix UI** (kit próprio em `src/components/kit.tsx`), `lucide-react`, `vaul`, `sonner`, `recharts`, `dnd-kit`
- **Zustand 5** com `persist` — sessão, preferências de tema e cache de leitura no cliente; **todas as coleções de domínio vivem no PostgreSQL** via API routes (32 coleções; ver "Camada de dados")
- **Prisma 6 + PostgreSQL** — fonte canônica de verdade em produção (Railway); schema completo com 37 modelos em `prisma/schema.prisma` e API CRUD padronizada em `/api/*` (repositórios em `src/lib/repositories/`)
- **Fontes locais** via `@fontsource` (Montserrat 500/600/700; Open Sans 400/600) — sem dependência de rede externa
- **Zod 4** + `react-hook-form` para validação de formulários
- **Node.js 20+** como runtime do servidor em produção (`node .next/standalone/server.js`)
- **API CRUD do certificado da Academia** (`/api/certificados`, AD-61): o código único de conclusão nasce no servidor e é validado publicamente pelo banco

## Como executar

Pré-requisitos: Node.js 20+ e um PostgreSQL acessível via `DATABASE_URL`.

```bash
cp .env.example .env     # aponte DATABASE_URL para o seu PostgreSQL local
npm install              # instala dependências e gera o Prisma Client
npx prisma migrate deploy  # cria o schema no banco
npx prisma db seed       # popula contas de demonstração (idempotente)
npm run dev              # desenvolvimento em http://localhost:3000 (dev.log)
npm run build            # build de produção standalone (+ cópia de static/public)
npm start                # predeploy + migrations + seed + servidor standalone
npm run lint             # ESLint
```

> **Importante:** a variável `DATABASE_URL` deve apontar para um PostgreSQL real
> (o schema usa tipos `DateTime`, `Json` e arrays do PostgreSQL). Sem ela, o
> servidor e os comandos do Prisma falham.

### Scripts do package.json

| Script | Ação |
|---|---|
| `dev` | `next dev -p 3000` (Turbopack, cache de FS desativado por robustez no sandbox) |
| `build` | `prisma generate` + `next build` + cópia de `static` e `public` para o standalone |
| `start` | `railway-predeploy` (auto-cura do histórico de migrations) + `prisma migrate deploy` + `prisma db seed` + servidor standalone |
| `db:migrate` / `migrate:deploy` | aplica migrations do Prisma |
| `db:seed` | seed canônico no PostgreSQL (idempotente — ignora se já houver usuários) |
| `db:seed:force` | reset + reseed completo (uso manual) |
| `lint` | ESLint |

> O seed roda com Node puro via `prisma/seed.generated.mjs` (bundle commitado —
> gerado de `prisma/seed.ts` com esbuild, `--external:@prisma/client`), para não
> exigir runner TypeScript no deploy da Railway.

## Deploy na Railway (produção)

A aplicação está preparada para deploy na **Railway** com banco de dados PostgreSQL real.

### Provisionamento

1. **Serviço do app**: conecte o repositório GitHub na Railway (New Project → Deploy from GitHub repo). O builder NIXPACKS detecta o Node.js e usa os scripts do `package.json`.
2. **Banco PostgreSQL**: na Railway, adicione o plugin **PostgreSQL** ao projeto (New → Database → PostgreSQL).
3. **Variável de conexão**: no serviço do app, em Variables, adicione a referência do banco:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   ```
   A Railway resolve a URL completa (usuário, senha, host, porta, nome do banco) automaticamente.

### Fluxo de deploy (automático)

- **Build**: `npm install && npm run build` — gera o Prisma Client, compila o Next.js standalone e copia `public/` + `.next/static` para o bundle.
- **Start**: `node scripts/railway-predeploy.mjs && npx prisma migrate deploy && npx prisma db seed && node .next/standalone/server.js`:
  1. **predeploy** auto-cura o histórico `_prisma_migrations` (remove registros de migrations em falha, marcadas como rolled-back ou que saíram da pasta — bloqueios comuns em deploys anteriores);
  2. **migrate deploy** aplica o baseline canônico `20261205000000_init_canonico` (idempotente: `IF NOT EXISTS` + blocos `DO $$` para FKs);
  3. **seed** popula as contas de demonstração (idempotente: ignora se já houver usuários);
  4. o servidor standalone sobe na `PORT` definida pela Railway.
- **Healthcheck**: `/` (configurado em `railway.json`, timeout 180 s).

### CLI da Railway (opcional)

```bash
npm i -g @railway/cli
railway login
railway link                  # vincula ao projeto/serviço
railway variables             # lista variáveis do serviço
railway run npm run dev       # roda local com as variáveis da Railway
railway deploy                # deploy manual do diretório atual
railway logs                  # acompanha o deploy
```

### Banco existente com histórico sujo

Se o banco da Railway já tentou os baselines anteriores (20261204000000_init, 20261204000002_full_schema…), o predeploy remove esses registros automaticamente no próximo deploy. Se a base tiver **tabelas antigas em ENUM** (criadas pelas migrations antigas), faça uma única limpeza (apaga dados demo, preserva o serviço):

```bash
railway run psql $DATABASE_URL -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public;'
```

No deploy seguinte o baseline canônico e o seed recriam tudo (colunas `TEXT`/`JSONB`/arrays, alinhadas ao `schema.prisma`).

## Contas de demonstração

Todas as contas de pessoa física/jurídica usam a senha **`demo1234`**. Cada ambiente tem, além do formulário, botões "entrar como" na tela de entrada e na página inicial.

### ALIADA (profissionais) — `/aliada/entrar`

| Conta | E-mail | Situação no seed |
|---|---|---|
| Marta Oliveira | `marta@demo.com.br` | PRO Anual, carteira com 6 clientes e 3 orçamentos |
| Renata Souza | `renata@demo.com.br` | Plano gratuito (teto LIVRE) |
| Ana Lima | `ana@demo.com.br` | Plano mensal com estado honesto |
| Juliana Ferraz | `juliana@demo.com.br` | Inscrição/conferência documental (fluxo F08) |

### ZELO (contratantes) — `/zelo/entrar`

| Conta | E-mail | Situação no seed |
|---|---|---|
| Carlos Mendes (PF) | `carlos@demo.com.br` | 2 favoritos, acordos concluídos com Marta |
| Beatriz Nunes (PF) | `beatriz@demo.com.br` | Lista de espera com 1 registro |
| Residencial Solar (PJ) | `contato@solardemo.com.br` | Contratante pessoa jurídica |

### Administração — `/admin`

A entrada exige seleção da conta + **código do segundo fator (2FA simulado)**, exibido no próprio painel. As 6 contas: Ana Paula Ribeiro e Regina Melo (SuperAdmin), Pedro Salles (Admin), Yara Costa (Gestor), Lucas Andrade (Suporte), Marina Freitas (Financeiro) — e-mails `@aliada.admin`. Navegação (AD-57): menu lateral **fixo** em desktop (≥768px, rolagem interna, cabeçalho sempre visível) e, em celular, **menu hambúrguer no topo** com todas as rotas do papel + menu do rodapé com os 5 destinos principais.

## Camada de dados

- **PostgreSQL é a fonte canônica de verdade** (produção Railway e ambiente local): 37 modelos Prisma em `prisma/schema.prisma`, migrations idempotentes em `prisma/migrations/20261205000000_init_canonico/` e seed canônico em `prisma/seed.ts`.
- **API CRUD padronizada**: todas as 32 coleções de domínio têm endpoints `/api/*` (padrão `createApiHandler` + repositórios Prisma, respostas paginadas `{ data, total, page, pageSize, totalPages }`). O handler revê strings ISO → `Date` transparentemente (`src/lib/api/handler.ts`).
- **Usuários no formato "flat"** (`/api/users`): o cliente usa um `User` achatado (campos do perfil profissional/contratante na raiz); o banco separa em `User` / `Profissional` / `Contratante` — `src/lib/api/user-shape.ts` faz a ponte. Novos cadastros criam o perfil aninhado com o **mesmo id** do usuário (semântica das FKs do app: `solicitacao.profissionalId` referencia o id flat).
- `src/lib/store.ts` — store Zustand: `sessao`/`adminSessao`/tema no `localStorage` (partialize); coleções carregadas do PostgreSQL sob demanda (`loadCollection` via `ENDPOINT_MAP`) e escritas persistidas via API — hooks assíncronos (`apiAdd/apiUpdate/apiRemove`) e métodos legados síncronos (`add/update/remove`) com persistência fire-and-forget.
- `src/lib/api/client.ts` — cliente tipado das APIs; `src/lib/repositories/*` — repositórios Prisma por domínio (injetados nas routes por `createApiHandler`).
- **Autenticação**: `POST /api/auth/login` valida e-mail + senha no servidor (PostgreSQL); as telas de entrada também operam sobre o cache de usuários vindo do banco. Sessões ativas permanecem client-local por design (AD-50/paridade C33: sem travessia entre ambientes).
- `src/lib/seed.ts` — **seed canônico client-side** (versão 9) usado por `resetDemo()`; o mesmo dataset é replicado no PostgreSQL por `prisma/seed.ts` (empacotado em `prisma/seed.generated.mjs`, commitado) com os **mesmos IDs** (pro_marta, con_carlos, imo_1, sol_1, ac_1…), garantindo contas demo em produção.
- Botão **"Recriar dados"** na página inicial (`resetDemo()`) restaura o estado canônico no cache do cliente.
- Cores semânticas de estado (AD-50): confirmação é verde sólido com texto claro (`--success-forte`/`--on-success`), erro é vermelho sólido com texto branco, atenção é âmbar com texto escuro — idênticas nos três ambientes; o acento de marca de cada ambiente fica para selos informativos.

## Identidade visual e acessibilidade

- Tokens v2.0 (paleta **Violeta & Âmbar**, cores 100% sólidas, sem degradê), modo claro/escuro com transição de 200 ms.
- Tipografia: **Montserrat** (títulos) e **Open Sans** (corpo), servidas localmente.
- Acessibilidade auditada (Fase 7): contraste WCAG nas duas famílias de tema, `focus-visible` em todo o kit, zoom 200%, `prefers-reduced-motion`, alvos de toque, `aria-label` em campos, `aria-live` em avisos e toasts, rota alternativa ao arrastar (`2.3.3`), navegação por teclado.
- Responsividade auditada em 375 px, 768 px e 1440 px, incluindo a faixa 768–1024 px do orçamento (D8).

## Qualidade e revisão completa

- **Fases 0–10** do `Plano-de-Revisao-Completa.md`, todas executadas: varreduras de todas as 156 rotas por persona/tema/viewport, 17 guardas de caos, fluxos E2E **F01–F12** nas duas pontas com duas contas simultâneas (1.052 checagens, zero falha), estresse/caos **E01–E15** (360 checagens), integridade/persistência (121 checagens) e consolidação final.
- **Registro de defeitos C1–C141** (132 registros, incluindo 2 retro-registros) — todos corrigidos e verificados; evidências em TSVs (`scripts/revisao-fases/` e `scripts/auditoria-contraste/`). O registro permanece vivo: novas falhas de implementação entram no Plano como nova passada.
- **Critérios de aceite §12: 7/7 atendidos** (verificação item a item no Relatório Integral e na aba dedicada da planilha).

## Documentação de governança

Todos os documentos de governança são `.md` (nunca `.pdf`/`.doc`/`.docx`), em `download/`:

| Documento | Conteúdo |
|---|---|
| `download/ADENDO.md` | **Único** adendo — omissões e erros da documentação original (AD-1–AD-61; nova versão entra no fim do arquivo) |
| `download/Plano-de-Correcoes-UI-UX.md` | Changelog único de correções (passadas [1.0.0] a [2.27.0]; registros C1–C166; nova passada entra no topo) |
| `download/Plano-de-Revisao-Completa.md` | Plano e execução das Fases 0–10 (histórico/método; dimensões D1–D10) |
| `download/Relatorio-Integral-Revisao-Completa.md` | Veredito, resultados por fase, fechamento §12, mapa de evidências (histórico, fechado em 21/11/2026) |
| `download/Planilha-Mestre-Rotas.xlsx` | Planilha mestre: 161 rotas mapeadas (156 da campanha Fases 0–10 + 5 pós-Fase 10), resumo, fases, defeitos C1–C166, ADENDO AD-1–AD-61, critérios §12, evidências (renomeado em [2.28.0]: removido o número “156-” do nome, a pedido do produto) |

Convenções de desenvolvimento e mapa de documentos (leitura obrigatória de agentes e subagentes): `AGENTS-CONV.md` (raiz). Relatórios de tarefas e cópias re-sincronizadas dos canônicos em `agent-ctx/`.

Documentos de referência originais (insumos, em `upload/`, não editados): PRD v1.00 Canônica, Documento UI/UX e Diretrizes de Marca/Cores/Estilo v1.0.

## Estrutura do projeto

```
src/
├── app/
│   ├── page.tsx              # hub de entrada (4 ambientes)
│   ├── aliada/               # ambiente da profissional (72 + 5 rotas, incl. academia/)
│   ├── zelo/                 # ambiente do contratante (44 + 5 rotas)
│   ├── admin/                # administração (23 rotas; _admin/ = kit de guardas)
│   ├── publica/              # páginas públicas (8 rotas)
│   ├── globals.css           # tokens de marca v2.0, temas claro/escuro
│   └── layout.tsx            # fontes locais, metadados, viewport
├── components/
│   ├── kit.tsx               # kit próprio sobre shadcn/ui + Radix
│   ├── shell.tsx             # AppShell/navegação lateral por ambiente
│   ├── ui/                   # componentes shadcn/ui gerados
│   └── aliada-blocos.tsx     # blocos reutilizáveis da ALIADA
├── lib/
│   ├── store.ts              # Zustand + persist (localStorage)
│   ├── seed.ts               # seed canônico (versão 9)
│   ├── types.ts, utils.ts, constants.ts
│   ├── search.ts             # busca criteriosa, bloqueios, validarSubmissao
│   ├── routes.ts             # mapa de rotas da especificação UI/UX (150 telas)
│   ├── academia.ts           # regras de acesso da Academia por plano (AD-55)
│   ├── calc.ts, catalog.ts, geo.ts
│   └── db.ts                 # cliente Prisma alternativo (singleton com log de queries)
└── ...
public/
├── academia/                 # motor público da Academia (pacote protegido: index.html,
│                             # css, js/app.min.js + js/conteudo.js gerados, fontes)
└── ...                       # logos, ícones, manifestos, fotos, robots.txt
conteudos-academia/           # fonte de edição da Academia (fora do público):
                              # modulos/*.json, js/app.js, scripts/construir_pacote.js, docs/
tests/                        # scripts de runtime do sandbox
prisma/                       # schema PostgreSQL (37 modelos), migrations e seed canônico
                              # (seed.ts + seed.generated.mjs — bundle Node puro)
```

Na raiz: `AGENTS-CONV.md` (convenções obrigatórias de desenvolvimento e mapa de documentos), `agent-ctx/` (relatórios de tarefas + cópias re-sincronizadas dos canônicos), `download/` (documentos de governança) e `upload/` (documentação de origem, não editada).

## Deploy e contas de demonstração

- A persistência de domínio é **PostgreSQL (Railway)** via API routes; sessão e preferências de tema ficam no cliente. As **contas de demonstração são garantidas em produção pelo seed do banco** (`prisma/seed.generated.mjs`, executado no start — idempotente) com os mesmos IDs e senhas do seed canônico; os botões de entrada direta continuam funcionando (AD-53).
- **Política do projeto**: todo deploy deve manter as contas de demonstração acessíveis (botões de entrada direta nas telas de entrada e na página inicial, estrutura canônica do AD-53), inclusive em produção.
- Deploy alvo oficial: **Railway** — instruções completas na seção "Deploy na Railway" acima. Variáveis: apenas `DATABASE_URL` (referência `${{Postgres.DATABASE_URL}}` do plugin PostgreSQL).

## Limitações da demonstração

- Senhas de demonstração são armazenadas em texto plano (no seed e nas contas criadas nos cadastros) e comparadas no servidor sem hash — migração para bcrypt/argon2 é o próximo passo de segurança.
- O 2FA do Admin é simulado (o código aparece no próprio painel) e não há envios reais de e-mail, pagamentos ou notificações externas.
- Prazos, expirações e varreduras de agenda rodam client-side (`varrerExpiracoes` na hidratação/navegação).
- Perfil de teste apenas — nenhum dado pessoal real deve ser inserido.
