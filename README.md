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

A **Academia ALIADA** (`/aliada/academia`, AD-55–AD-61) é a página integrada de formação — Formação Limpeza Visionária (7 módulos · 37 tópicos · 218 flashcards · 37 simulações). Abre somente pela área logada da ALIADA: a página-porteira confere a sessão, aplica a regra de plano da ALIADA (`src/lib/academia.ts`) — plano pago ativo → 7 módulos, LIVRE → Módulo 1 (demais com cadeado e "Ver planos") — e abre o motor do curso como a página inteira, sem contêiner visual. Os menus laterais de ALIADA e ZELO são **idênticos aos do curso** (AD-61: mesma largura, cabeçalho, itens e gaveta mobile — só os destinos diferem), com hambúrguer + gaveta no mobile e o menu do rodapé intacto. A navegação de volta, "ALIADA", fica no menu lateral interno do curso (abaixo de "Ajustes") e no menu mobile do rodapé do curso; o item "Academia" da navegação da ALIADA fica abaixo de "Solicitações". **Conclusão e certificado (AD-60/AD-61)**: completos os 7 módulos — todos os tópicos com leitura, simulador e flashcards, quizzes com ≥90% de acertos e média > 7 — o curso abre a página de parabéns com o **certificado** (nome completo, CPF, curso, data, média e **código único de verificação**), botão de **download em PDF** (jsPDF, gerado no aparelho) e **promoção da conta ao Nível 3**; o registro do certificado nasce **NO SERVIDOR, pela API CRUD `/api/certificados`** (SQLite via Prisma) — nunca no localStorage com o progresso — e a **validação online é pública** (`/publica/validar-certificado`), **exclusivamente pelo código único, sem QR Code**. O item "Certificado" existe nos menus do curso (lateral e rodapé) e "Certificado da Academia" na navegação da ALIADA (Assinatura, sempre presente). O motor do curso fica em `public/academia/` (pacote protegido, sem JSON cru) e a fonte de edição em `conteudos-academia/` — para atualizar conteúdo: editar os JSONs, rodar `bun scripts/construir_pacote.js` dentro de `conteudos-academia/` e copiar os `js/*.js` gerados para `public/academia/js/`. O progresso é salvo por usuária em chaves `aliada_academia_*` (sem conflito com a base) e o tema acompanha a ALIADA ao vivo (botão sol/lua do curso com a mesma polaridade do alternador da ALIADA).

Os números por ambiente vêm do inventário batizado da revisão completa (Planilha Mestre, fechada em 21/11/2026): as 156 rotas incluem instâncias canônicas dinâmicas (ex.: `/aliada/acordo/ac_1`), a rota-raiz e o 404 real. Mudanças posteriores valem pelo ADENDO: a tela de Emergência (C-29) foi **movida do ZELO para a ALIADA** (AD-51, passada [2.15.0]) — hoje não existe `/zelo/emergencia`; a tela vive em `/aliada/emergencia`, com os botões 190/192/193/181.

## Stack tecnológica

- **Next.js 16** (App Router, `output: "standalone"`) + **React 19** + **TypeScript 5**
- **Tailwind CSS 4** com tokens de marca em CSS custom properties (tema claro/escuro via classe `.dark`)
- **shadcn/ui + Radix UI** (kit próprio em `src/components/kit.tsx`), `lucide-react`, `vaul`, `sonner`, `recharts`, `dnd-kit`
- **Zustand 5** com `persist` — a base de dados da demo vive no `localStorage` do navegador (32 coleções; versão do seed: **9**) — **exceto o certificado da Academia**, registrado em banco pela API CRUD (linha abaixo)
- **Fontes locais** via `@fontsource` (Montserrat 500/600/700; Open Sans 400/600) — sem dependência de rede externa
- **Zod 4** + `react-hook-form` para validação de formulários
- **Bun** como runtime do servidor em produção (`npm start`)
- **Prisma + SQLite** (`db/custom.db`) usados pela **API CRUD do certificado da Academia** (`/api/certificados`, AD-61): o código único de conclusão nasce no servidor e é validado publicamente pelo banco; o restante da persistência continua client-side

## Como executar

Pré-requisitos: Node.js 20+ e Bun (ou use `npx next dev` para desenvolvimento sem Bun).

```bash
bun install          # ou npm install
npm run dev          # desenvolvimento em http://localhost:3000 (dev.log)
npm run build        # build de produção standalone
npm start            # serve o build standalone na porta 3000
npm run lint         # ESLint
npx tsc --noEmit     # checagem de tipos (0 erros em src/)
```

### Scripts do package.json

| Script | Ação |
|---|---|
| `dev` | `next dev -p 3000` (Turbopack, cache de FS desativado por robustez no sandbox) |
| `build` | `next build` + cópia de `static` e `public` para o standalone |
| `start` | `bun .next/standalone/server.js` em produção |
| `lint` | ESLint em todo o projeto |
| `db:*` | Utilitários Prisma do template (não usados pelo app) |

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

- `src/lib/store.ts` — store Zustand com `persist` no `localStorage`, coleções tipadas (usuários, profissionais, contratantes, imóveis, solicitações, conversas, acordos, pagamentos, orçamentos, avaliações, favoritos, mural, notificações, denúncias, fila de conferência, trilha de auditoria, incidentes etc.).
- `src/lib/seed.ts` — **seed canônico** (7 usuários, 6 administradoras, 3 acordos, 4 orçamentos, 3 solicitações, 1 conversa, carteira 6, trilha 2, `inc_1` aberto, versão 7). Toda fase de teste encerra restaurando este estado (regra permanente da revisão).
- Botão **"Recriar dados"** na página inicial (`resetDemo()`) volta ao seed canônico a qualquer momento.
- Sessões por aplicação, sem travessia entre ambientes (AD-50/paridade C33): entrar na ALIADA não transfere a sessão do ZELO; a separação de contas é informada de modo factual nas telas de entrada.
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
│   ├── seed.ts               # seed canônico (versão 7)
│   ├── types.ts, utils.ts, constants.ts
│   ├── search.ts             # busca criteriosa, bloqueios, validarSubmissao
│   ├── routes.ts             # mapa de rotas da especificação UI/UX (150 telas)
│   ├── academia.ts           # regras de acesso da Academia por plano (AD-55)
│   ├── calc.ts, catalog.ts, geo.ts
│   └── db.ts                 # scaffold Prisma do template (não usado)
└── ...
public/
├── academia/                 # motor público da Academia (pacote protegido: index.html,
│                             # css, js/app.min.js + js/conteudo.js gerados, fontes)
└── ...                       # logos, ícones, manifestos, fotos, robots.txt
conteudos-academia/           # fonte de edição da Academia (fora do público):
                              # modulos/*.json, js/app.js, scripts/construir_pacote.js, docs/
tests/                        # scripts de runtime do sandbox
prisma/                       # scaffold do template (não usado pelo app)
```

Na raiz: `AGENTS-CONV.md` (convenções obrigatórias de desenvolvimento e mapa de documentos), `agent-ctx/` (relatórios de tarefas + cópias re-sincronizadas dos canônicos), `download/` (documentos de governança) e `upload/` (documentação de origem, não editada).

## Deploy e contas de demonstração

- A persistência é 100% client-side (`localStorage`), então as **contas de demonstração funcionam em qualquer ambiente** — local, preview ou produção — sem configuração de infraestrutura: o seed canônico (versão 7) é recriado no primeiro carregamento de cada navegador e o botão "Recriar dados" na página inicial restaura o estado a qualquer momento.
- **Política do projeto**: todo deploy deve manter as contas de demonstração acessíveis (botões de entrada direta nas telas de entrada e na página inicial, estrutura canônica do AD-53), inclusive em produção.
- Deploy alvo previsto: **Vercel** (ainda por definir oficialmente). Conectar um provedor de banco de dados não afeta as contas demonstrativas, pois o app não usa banco. Se um backend real for adicionado no futuro, as contas demonstrativas devem ser preservadas no seed do novo canal de dados, com os botões de entrada direta mantidos.

## Limitações da demonstração

- Não há backend: todos os dados vivem no `localStorage` do navegador em uso; limpar o armazenamento ou usar outro navegador/perfil produz uma base nova a partir do seed.
- O 2FA do Admin é simulado (o código aparece no próprio painel) e não há envios reais de e-mail, pagamentos ou notificações externas.
- Prazos, expirações e varreduras de agenda rodam client-side (`varrerExpiracoes` na hidratação/navegação).
- Perfil de teste apenas — nenhum dado pessoal real deve ser inserido.
