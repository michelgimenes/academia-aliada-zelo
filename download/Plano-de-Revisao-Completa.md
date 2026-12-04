# Plano de Revisão Completa — ALIADA · ZELO

**Documento de método e execução | Formato: sempre `.md` (nunca `.pdf`/`.doc`/`.docx`) | Versão 1.0 — 2026-11-20**

Documentos de referência: PRD v1.00 Canônica, Documento UI/UX, Diretrizes de Marca/Cores/Estilo (v1.0/v2.0), ADENDO (fonte única de omissões e erros da documentação original, AD-1 a AD-39) e Plano de Correções UI/UX (C1 a C68, passadas 1.0.0 a 1.9.0).

Este plano nasce de uma pendência registrada desde a passada 1.0.0 ("revisão completa das ~150 telas contra o PRD") e da instrução de revisar **cada página e componente, por tipo de usuário**, cobrindo **tudo**: fluxos de frontend e backend, ações CRUD, resultados das seções, rotas, robustez, acessibilidade e testes de estresse. Ele define o que é uma revisão absolutamente completa e como executá-la, fase a fase, com evidência verificável para cada item.

---

## 1. O que é uma revisão absolutamente completa (definição operacional)

Uma revisão é **absolutamente completa** quando, e somente quando, as dez dimensões abaixo forem verificadas para **100% das telas de cada ambiente** (ALIADA, ZELO, Admin, Pública), para **100% das variações de usuário relevantes** e para **100% dos fluxos ponta a ponta**, com evidência registrada. Revisão parcial, amostral ou "por sensação" não atende ao padrão.

### As dez dimensões

| # | Dimensão | Pergunta que a dimensão responde | Fonte normativa |
|---|---|---|---|
| D1 | **Conformidade de conteúdo** | A tela exibe exatamente o que o PRD/UI-UX define — texto canônico, seções, ordem, rótulos, estados? | PRD por requisito (A-, Z-, K-, §) |
| D2 | **Visual e estilo** | Cores, tipografia, espaçamento, raios, ícones e hierarquia seguem as Diretrizes (RN-B02 8 px em botões, grid de 4 px, tokens)? | Diretrizes de Marca |
| D3 | **Interação e estados** | Todo botão/link/campo funciona: habilitado/desabilitado, vazio, carregando, erro, sucesso, confirmação destrutiva? | UI/UX + WCAG |
| D4 | **Dados e CRUD** | Criar, ler, atualizar, arquivar/restaurar, excluir e reordenar funcionam e **persistem** após recarregar? | PRD (seções de dados) |
| D5 | **Fluxos E2E** | Cada jornada ponta a ponta chega ao resultado canônico em todos os ramos (aceite, recusa, divergência, cancelamento)? | PRD (fluxos) |
| D6 | **Rotas e navegação** | Cada rota responde, guarda de papel bloqueia com 404 estrutural, deep link restaura estado, não há rota morta nem duplicada? | UI/UX (mapa de rotas) + AD-8 |
| D7 | **Acessibilidade** | 1 `h1`/tela, foco visível, navegação 100% por teclado, `htmlFor` íntegro, contraste AA, zoom 200% sem perda, `prefers-reduced-motion` honrado? | WCAG 2.1 AA + AD-8/AD-15/AD-28 |
| D8 | **Responsividade e temas** | Zero transbordo/corte em 320, 375, 640, 768, 834, 900, 1024, 1280, 1440 px, em claro e escuro (18 combinações por tela)? | UI/UX + AD-4/AD-15 |
| D9 | **Robustez e estresse** | Volume, strings extremas, duplo envio, abas simultâneas, storage cheio, relógio alterado, recarga no meio de fluxo — nada corrompe estado? | Este plano (§10) |
| D10 | **Segurança e privacidade** | Interdições do §4 respeitadas em toda tela; códigos de serviço apenas no backend; LGPD (exportação, exclusão, encarregado) operacional? | PRD §4, §LGPD + AD-30 |

### Definição de "verificado"

Um item só entra como **verificado** com os três elementos: (a) procedimento executado de fato (navegador real, não leitura de código); (b) **evidência** nomeada (arquivo `.tsv`/`.png`/`.jpg` em `scripts/` ou registro no Plano); (c) resultado binário (ok / falha com prioridade). Verbalizar "parece ok" não é verificação.

### Classificação de falhas

- **P0** — impede uso, corrompe dado, vaza informação proibida ou quebra interdição do §4. Correção imediata antes de prosseguir na fase.
- **P1** — falha visível de UI/UX, normativa ou de comportamento incorreto (ex.: C66 travas ausentes).
- **P2** — padronização e polimento (ex.: C14 `h1` ausente).

Toda falha entra no **Plano de Correções** (nova passada de changelog); toda omissão/erro da documentação original entra no **ADENDO** único — nunca em documento novo.

---

## 2. Inventário completo de superfícies (base do plano)

Inventário atual do aplicativo (fonte: mapa de rotas implementado + `src/app/**`):

| Ambiente | Rotas | Domínios cobertos |
|---|---|---|
| **ALIADA** (profissional) | 69 | Hoje, Solicitações (+3 ações), Acordo (5 subtela), Atendimento, Checklists (2), Compartilhar chegada, Agenda (grade/regras/mês/sessão privada/compromisso), Carteira (+arquivados/exportar/ficha), Orçamentos (lista/novo/2 modos/detalhe/clonar), Perfil (9 subtela), Link, Conferência, Cota, Nível, Assinatura, Benefícios, Autonomia, Avaliações (2), Relatórios, Mais, Mensagens, Mural, Notificações, Direitos, Ajuda, Fale-conosco, Denúncia, Emergência, Segurança-conta, Excluir-conta, Cidade/UF |
| **ZELO** (cliente) | 39 | Busca (+resultados/critérios/relaxamento/seleção/revisão), Pedidos abertos, Solicitações (+desistir), Imóveis (+novo/ficha), Favoritos (+recontratar), Recomendações, Perfil público (`/p/[slug]`), Mais, Mensagens, Mural, Notificações, Direitos, Ajuda, Fale-conosco, Denúncia, Emergência, Segurança-conta, Excluir-conta, Cidade/UF, Aceite, Acordo (2), Atendimento (+quitação), Divergência, Cancelamento, Avaliar |
| **Admin** (interna) | 21 | Login (`/admin`), Dashboard, Filas (conferência, licenças), Moderação (denúncias, avaliações), Atendimento/triagem, Catálogo, Coeficientes, Pesos, Auditoria de ordenação, Planos, Portão do benefício, Financeiro, Cache, Autonomia agregado (§70.3), Trilha, Incidentes, Registro protegido, Demanda reprimida, Mural, Nível de destaque, Administradores |
| **Pública** (visitante) | 8 | Home (`/`), 404, Termos, Privacidade, Encarregado (LGPD), Lista de espera, Selos, Direitos |
| **API** | 1 | `src/app/api/route.ts` |

Total: **~138 rotas**. A revisão completa cobre **todas** — nenhuma exceção "por ser pequena".

---

## 3. Matriz de contas de teste (por tipo de usuário)

Cada tela é revisada nas variações de usuário em que ela existe. Contas do seed canônico (`src/lib/seed.ts`, senha `demo1234`):

| Conta | Ambiente | Plano/estado | Por que existe na matriz |
|---|---|---|---|
| **Marta** (marta@demo.com.br) | ALIADA | PRO Anual, cobrança confirmada, capacidades D1–D4 completas | Perfil completo, 3 orçamentos canônicos (orc_1–orc_3), carteira cheia, agenda ativa |
| **Renata** (renata@demo.com.br) | ALIADA | **LIVRE**, D1–D4 não declaradas, pisos Porcelanato/Granito, 1 orçamento (orc_4) | Portas de plano (teto de 10 modelos — PRD §22.8; erratum da v1.0 que dizia 3), travas rígidas violáveis (prova do C66), estados "sem declaração" |
| **Ana** (ana@demo.com.br) | ALIADA | PRO **Mensal**, cobrança ainda não confirmada | Estado de cobrança pendente — é a única conta que exercita esse ramo |
| **Juliana** (juliana@demo.com.br) | ALIADA | PRO Anual, **documentação/licença em análise nas filas** | Estados "aguardando conferência" e licença regulada |
| **Carlos** (carlos@demo.com.br) | ZELO | PF, imóveis, favoritos, acordo ativo ac_1 | Jornada completa de cliente |
| **Beatriz** (beatriz@demo.com.br) | ZELO | PF, acordo ac_2 em atendimento | Ramo de quitação/avaliação |
| **Solar** (contato@solardemo.com.br) | ZELO | **PJ** | Ramo pessoa jurídica (dados de empresa, responsável) |
| **ad_1 Ana Paula Ribeiro** | Admin | SuperAdmin, 2FA | Acesso total; resolve incidentes; publica pesos |
| **ad_3 Pedro Salles** | Admin | Admin | Matriz de papel: o que Admin vê/não vê |
| **ad_4 Yara Costa** | Admin | Gestor | Matriz de papel Gestor (filas humanas) |
| **ad_5 Lucas Andrade** | Admin | Suporte | Matriz de papel Suporte |
| **ad_6 Marina Freitas** | Admin | Financeiro | Matriz de papel Financeiro |
| **Visitante** | Pública | sem sessão | Home, termos, LGPD, lista de espera, 404 |

Variações transversais obrigatórias: **LIVRE × PRO** (Marta/Renata), **claro × escuro**, **mobile 375 × tablet 768/834 × desktop 1440**, **estado vazio × estado cheio** (ex.: lista sem orçamentos vs. com 3), **sessão expirada** (limpar `localStorage` no meio do uso).

---

## 4. Protocolo padrão por tela (aplicado a todas as ~138 rotas)

Toda tela passa por estes 12 passos, na ordem, antes de ser declarada revisada:

1. **Identidade**: título canônico, 1 `h1` único, cabeçalho K02 no padrão, rodapé/interdições quando exigidos.
2. **Conteúdo canônico**: cada seção, rótulo e texto obrigatório do PRD presente e na ordem definida (conferir item a item contra o requisito da tela).
3. **Estados do dado**: vazio (sem registro), um registro, muitos registros, registro inválido/removido por outra superfície.
4. **Interação completa**: percorrer cada botão, link, campo, seletor, stepper, toggle, aba — incluindo caminhos de erro (campo vazio, valor inválido, máximo < mínimo) e a mensagem exibida.
5. **CRUD na tela**: criar/atualizar → **recarregar a página** (persistência real) → verificar o que sobrou; arquivar/restaurar/excluir quando existir.
6. **Navegação**: entrar por menu, por deep link direto, por back/forward do navegador; voltar não pode perder dados digitados sem aviso.
7. **Guarda de acesso**: abrir a rota com papel que não tem permissão → 404 estrutural (não 500, não redirecionamento silencioso).
8. **Acessibilidade**: Tab percorre toda a tela em ordem lógica e volta ao início; foco visível em cada parada; rótulos associados (`htmlFor`); leitura de título por leitor de tela (h1); erro anunciado (`role="alert"`); contraste dos textos medido.
9. **Responsividade/temas**: varredura de métricas (transbordo, corte, `h1`) nas larguras 320/375/640/768/834/900/1024/1280/1440 × claro/escuro + **captura visual** quando qualquer métrica apontar.
10. **Interação em largura crítica**: preencher o formulário principal a 375 px e a 768 px (a lição da passada 1.9.0: métrica estática não substitui interação — a grade de extras só existia após escolher serviço).
11. **Interdições §4**: conferir que nada do que a tela não pode exibir aparece (endereço em orçamento, código de serviço no frontend, dado pessoal de não-usuário, métrica individual de prontidão…).
12. **Registro**: linha na planilha de resultados da fase com veredito por dimensão (D1–D10) e evidência.

---

## 5. Fases de execução (ordem, escopo e saída)

### Fase 0 — Preparação (½ dia)
- Reset ao seed canônico ("Recriar dados"); conferir estado de partida (orc_1 420–480; inc_1 aberto com bloqueio).
- Conferir inventário de rotas contra `src/app/**` (rotas novas entram na planilha; rota sem tela é falha D6).
- Preparar planilhas de resultados por fase (`scripts/revisao-fases/*.tsv`) e o roteiro de captura de evidência.
- **Saída**: planilhas prontas + inventário batizado.

### Fase 1 — ALIADA completa (69 rotas × Marta e Renata; subset × Ana/Juliana)
Ordem por domínio, para que fluxos internos não contaminem uns aos outros (reset entre domínios quando necessário):
1. **Hoje + Agenda** (grade semanal, regras, mês, sessão privada, compromisso): compromissos antes de tarefas; bloqueio de dia persistente; registro §21.1.
2. **Solicitações + ações** (aceitar, contrapropor, recusar): cada ação com confirmação, estado anterior→novo, notificação gerada.
3. **Acordo** (detalhe, aceite, nova versão, quitação, divergência, não comparecimento) + **Atendimento** + **Checklists** + **Compartilhar chegada**: ciclo de vida completo do acordo na mão da profissional.
4. **Carteira** (lista, ficha, arquivados, exportar): CRUD de cliente; endereço apenas na ficha privada; orçamento referencia por identificador.
5. **Orçamentos** (lista, novo, simplificado, detalhado, detalhe, clonar): **já revisada na passada 1.9.0 em 768–1024 px** — revalidar nas demais larguras e nos ramos LIVRE (teto de 3 modelos) e PRO; motor de cálculo §22.2 com regressão aritmética (script `teste-calc-regressao.ts`).
6. **Perfil** (9 subtelas): cada campo com edição inline, validação, efeito no matching; declaração de capacidades/pisos deve reativar as travas AD-39 nos modelos já gravados (aviso na tela do orçamento).
7. **Link, Conferência, Cota, Nível, Assinatura, Benefícios, Autonomia**: planos, limites, níveis, exportações de autonomia (§22.7 trilha exportável).
8. **Avaliações, Relatórios, Mensagens, Mural, Notificações**: leitura, resposta, filtros, estados.
9. **Direitos, Ajuda, Fale-conosco, Denúncia, Emergência, Segurança-conta, Excluir-conta, Cidade/UF**: conformidade textual + fluxos de conta (excluir com dupla confirmação).
- **Variações**: Marta (PRO completo), Renata (LIVRE + teto), Ana (cobrança pendente), Juliana (em análise).
- **Saída**: planilha `revisao-f1-aliada.tsv` + falhas classificadas.

### Fase 1 — ALIADA completa (69 rotas × Marta e Renata; subset × Ana/Juliana)
**Status: EXECUTADA em 2026-11-19.** Consolidação: `scripts/revisao-fases/revisao-f1-aliada.tsv` (69/69 rotas revisadas; 68 sem resalva; perfil resalva P2 resolvida com C74). Evidências: varreduras de métrica (Marta 1.242 combinações; Renata/Ana/Juliana 414 cada), 243 checagens interativas (`f1-interacoes.tsv`), guardas de papel (sem sessão → `/aliada/entrar?next=`; contratante/profissional cruzado → app próprio; 26 telas corrigidas no C69), léxico §4 e códigos de serviço zerados em todas as varreduras, CRUD com recarga verificado por domínio. Falhas classificadas em `Plano-de-Correcoes-UI-UX.md` passada [2.0.0] (C69–C74, todas implementadas e verificadas). Regra permanente cumprida: seed canônico restaurado ao fim da fase.

### Fase 2 — ZELO completa (39 rotas × Carlos, Beatriz e Solar)
**Status: EXECUTADA em 2026-11-20.** Consolidação: `scripts/revisao-fases/revisao-f2-zelo-varredura.tsv` (~550 combinações de métrica: Carlos 46 rotas × 375/768/1440 × 2 temas; Beatriz e Solar 37/30 rotas × 375/1440 × 2; visitante) e `f2-interacoes.tsv` (~200 checagens interativas, grupos G1–G8 + personas/guardas). Inventário conferido contra `src/app/**`: 44 páginas em disco (6 rotas compartilhadas fora das 39 do inventário — entradas registradas na passada [2.1.0]); zero rota do plano sem tela (D6 ok). Falhas classificadas no `Plano-de-Correcoes-UI-UX.md` passada [2.1.0] (C75–C79, todas implementadas e verificadas; C80 P2 registrada com data). Pós-fix: `revisao-f2-posfix.tsv` (18/18 limpas). Regra permanente cumprida: seed canônico restaurado ao fim de cada grupo.

### Fase 3 — Admin completa (21 telas × 6 papéis)
**Status: EXECUTADA em 2026-11-20.** Matriz de papel preenchida: 6 contas (ad_1–ad_6) × 23 rotas em disco = **138 combinações verificadas** (conteúdo ↔ 404 estrutural), menu lateral por papel com 21/6/14/4/3 itens visíveis. Evidências: `scripts/revisao-fases/f3-interacoes.tsv` (~260 checagens) e `revisao-f3-admin-varredura.tsv` (23 rotas × 375/1440 × 2 temas). Cenário AD-38/C67 reproduzido ao vivo (2 incidentes → resolve um → permanece → resolve último → libera → §70.3 2/Sim→1/Sim→0/Não → pesos reabre). Nenhum defeito de aplicação — nenhum item de correção; falsos positivos do detector de léxico documentados na passada [2.2.0]. Regra permanente cumprida: seed canônico restaurado ao fim de cada grupo.

---
**(Especificação original da Fase 3, preservada para referência)**
1. **Matriz de papel**: para cada uma das 6 contas (ad_1…ad_6), percorrer o menu lateral inteiro e registrar o que aparece; rota fora do papel deve dar 404 estrutural. A matriz de permissões da sidebar é o gabarito.
2. **Filas humanas** (conferência, licenças): aprovar/recusar com motivo obrigatório; prazos alvo; dupla aprovação onde exigida (`two-person-approval`).
3. **Moderação** (denúncias, avaliações): ciclo completo com trilha.
4. **Catálogo, Coeficientes, Pesos, Auditoria de ordenação**: alterações com pré-visualização, trilha e **bloqueio de publicação vigente** (AD-38) — reproduzir o cenário do C67: dois incidentes abertos, resolver um, publicação continua fechada; resolver o último, libera.
5. **Planos, Portão, Financeiro**: cupons, beneficiário externo, cobranças (Ana mensal pendente).
6. **Cache, Autonomia agregado (§70.3), Trilha, Incidentes, Registro protegido, Demanda reprimida, Mural, Nível de destaque, Administradores**: abrir incidente por medição (>5 s), guardar-corpo refletindo fila, trilha imutável, promoção/rebaixamento com motivação.
- **Saída**: `revisao-f3-admin.tsv` + matriz de papel preenchida.

### Fase 4 — Pública e raiz (8 rotas × visitante)
**Status: EXECUTADA em 2026-11-20.** Consolidação: `scripts/revisao-fases/revisao-f4-publica.tsv` (8 rotas — `/`, 404 real, Termos, Privacidade, Encarregado, Lista de espera, Selos, Direitos — × 1440/768/375/320 px × 2 temas = 48 combinações, todas limpas: h1 único, zero transbordo/corte, zero léxico proibido, zero código de serviço) e `revisao-f4-interacoes.tsv` (100 checagens interativas, grupos G1–G10: conteúdo canônico integral, Recriar dados com seed 420 e persistência, 404 real com saída, validações do canal de direitos com protocolo gravado, selos linkado das três superfícies, tema escuro, acesso sem sessão). Nenhum defeito de aplicação — nenhum item de correção; consolidação na passada [2.3.0]. Regra permanente cumprida: seed canônico restaurado ao fim da fase.

Home (incl. "Recriar dados"), 404 real (rota inexistente), Termos, Privacidade, Encarregado, Lista de espera, Selos, Direitos. Conteúdo canônico + responsividade + tema, sem exigência de login.
- **Saída**: `revisao-f4-publica.tsv`.

### Fase 5 — Fluxos E2E transversais (12 jornadas)
**Status: EXECUTADA em 2026-11-20.** Consolidação: `scripts/revisao-fases/revisao-f5-fluxos.tsv` — **48 grupos (F01–F12 × 1440/375 px × 2 temas), 1.052 checagens, zero falha**. Cada jornada percorre os DOIS ambientes com duas contas simultâneas (alternância de ponta + recarga obrigatória após cada passo de gravação) e os ramos alternativos do §6. Defeitos de aplicação classificados na passada [2.4.0]: **C81** (recontratação por URL direta contornava o §48) e **C82** (pedido via link gravava origem "busca") — ambos implementados e verificados ao vivo; ajustes de roteiro documentados na mesma passada (rótulo "Rejeitar com motivo", ordenação desc dos favoritos, toasts fora de `main`, sufixo aleatório do slug, aviso AD-38 × prontidão AD-23, cobrança anual × mensal). Regra permanente cumprida: seed canônico restaurado ao fim de cada grupo.

Ver §6. Cada jornada percorre os DOIS ambientes envolvidos com duas contas simultâneas (duas abas), do primeiro ao último evento canônico, incluindo os ramos alternativos listados.
- **Saída**: `revisao-f5-fluxos.tsv` com passo a passo marcado.

### Fase 6 — CRUD integral por entidade (Ver §7)
**Status: EXECUTADA em 2026-11-20.** Para cada uma das 16 entidades do §7: criar, ler, atualizar, arquivar/excluir/restaurar quando aplicável, **recarregar** e conferir persistência; todas as telas que exibem a entidade conferidas (consistência C65). Evidência: `scripts/revisao-fases/revisao-f6-crud.tsv` — **16 grupos (E01–E16), 259 checagens, zero falha**; scripts `f6-e01.sh`…`f6-e16.sh` + `f6-lib.sh` (helpers `campo_label`, `clica_btn`, `clica_dialog_exato`, `radio_native`, `dbq_ls`). Achados de aplicação corrigidos e verificados ao vivo: **C85** (orçamento sem arquivar/reativar), **C86** (estado `aceita` da A-04 sem confirmação do contratante e sem proposta estruturada), **C87** (avaliação do primeiro avaliador nunca publicava na paridade); C83/C84 registrados retroativamente (já implementados em passadas anteriores sem registro). Ajustes de roteiro/§7 documentados na mesma passada. Regra permanente cumprida: seed canônico restaurado ao fim de cada grupo; toda escrita seguida de recarga.

### Fase 7 — Não-funcionais por tela (D7 + D8)
**Status: EXECUTADA em 2026-11-20.** Inventário batizado contra `src/app/**`: **156 rotas** (69 do inventário + rotas pré-login ALIADA/ZELO + `/aliada/aceite` + família ac_3 + 404 real). Evidências: `scripts/revisao-fases/` — `revisao-f7-acessibilidade.tsv` (156 × 2 temas = 312 checagens dos 8 pontos do §8: h1 único AD-8, tabulação, foco visível, rótulos, referências aria, alertas, contraste amostrado por texto real, zoom 200% WCAG 1.4.4, `prefers-reduced-motion` WCAG 2.3.3 — 0 violações) + pós-fixes; `revisao-f7-responsivo.tsv` (156 × 9 larguras × 2 temas = 2.808 combinações, captura png quando qualquer métrica aponta) + pós-fix; `revisao-f7-interativo.tsv` (76 telas — 53 formulário × interação 375/768 px lição C68 + caminhada real de Tab com análise de paradas + envio inválido; 23 amostras estratificadas ≥1/5); `f7-contraste-tokens-evidencia.txt` (17 pares × 6 temas, **0 falhas**). Falhas de aplicação classificadas na passada **[2.6.0]** do Plano de Correções (C88–C96, todas implementadas e verificadas ao vivo — contraste AA sistêmico, token de texto secundário, corte de faixa em 320/375); artefatos de harness/ambiente documentados nas notas da mesma passada (cache SST do Turbopack desativado para dev, portal de dev do Next, roving tabindex AD-28, Radix sob demanda, texto SVG, tabelas com rolagem focalizável). **ADENDO inalterado** — nenhum omissão/erro dos documentos de origem nesta fase. Regra permanente cumprida: seed canônico restaurado ao fim da fase.
- **Saída**: `revisao-f7-acessibilidade.tsv`, `revisao-f7-responsivo.tsv` (+ `revisao-f7-interativo.tsv`, `f7-contraste-tokens-evidencia.txt`).

### Fase 8 — Estresse e caos (Ver §10)
- **Saída**: `revisao-f8-estresse.tsv` com métricas medidas.

**Status: EXECUTADA em 2026-11-21.** Consolidação: `scripts/revisao-fases/revisao-f8-estresse.tsv` — 15 cenários E01–E15, **360 checagens de caso e 0 falha**; scripts `f8-e01.sh`…`f8-e15.sh` + `f8-lib.sh`. Falhas de aplicação classificadas na passada **[2.7.0]** do Plano de Correções (**C97** faixa mín>máx salvável no último passo do detalhado; **C102–C107** paridade aria-live ZELO, transbordo de nome extremo, duplo envio em 3 superfícies e 2 ações de administração, storage cheio quebrando o handler, banco corrompido deixando a página em branco — todas implementadas e verificadas ao vivo; C98–C101 não utilizados, artefatos de harness documentados na mesma passada). Omissões canônicas definidas no **ADENDO [2.7.0]** (AD-40 storage indisponível, AD-41 banco corrompido, AD-42 envio múltiplo no mesmo tick). Regra permanente cumprida: seed canônico restaurado ao fim de cada grupo.

### Fase 9 — Integridade, persistência e "backend" (D4/D9/D10)
O projeto não tem servidor de dados real (estado em `zustand` + `persist`, seed canônico); o "backend" é o próprio store + a API de demonstração. Revisão integral:
1. **Seed e merge**: reidratação com banco vazio/corrompido/versão antiga (C1); seed aplicado automaticamente quando não houver usuários.
2. **Integridade referencial**: orçamento→carteira→acordo→solicitação→imóvel; nada órfão (lição do C53: clonagem criava 404).
3. **Consistência entre superfícies**: valores gravados = valores exibidos em todas as telas (lição do C65).
4. **Exportação e exclusão**: exportar-dados (ALIADA) gera arquivo com tudo que deve ter e nada que não deve; excluir-conta nas duas pontas apaga/anonimiza o que o PRD define.
5. **Trilha imutável**: tentar editar/excluir/reordenar registros (deve ser impossível na UI).
6. **Fronteira de código de serviço**: `rg` nos componentes (scripts `scan_aliada_codes.sh`, `scan_zelo_codes.sh`, `scan_admin_publica.sh`) — zero código de serviço (A1, B8, C2, E7…) visível em qualquer frontend.
- **Saída**: `revisao-f9-integridade.tsv`.

**Status: EXECUTADA em 2026-11-21.** Consolidação: `scripts/revisao-fases/revisao-f9-integridade.tsv` — **117 checagens (G1 seed/merge 24; G2 referencial 20 com validador de 31 relações; G3 consistência entre superfícies 25; G4 exportação/exclusão 28; G5 trilha imutável 10; G6 fronteira de códigos 10), 0 falha** + `revisao-f9-posfix.tsv` (44 pós-fix das telas alteradas) + scripts `f9-g1.sh`…`f9-g6.sh` + `f9-lib.sh`. Exceção canônica documentada: avaliações de acordos anteriores à demo (av_4/av_5→ac_x/ac_y) sem lookup nas telas. Falhas de aplicação classificadas na passada **[2.8.0]** do Plano de Correções (**C108** exportação omitia carteira/agenda e o registro §1885 na trilha; **C109** exclusão ZELO sem desfecho de dados — anonimização, exclusão lógica §66.1 e §401 contador 12→11; **C110** exclusão ALIADA sem eliminar carteira/orçamentos/listas privadas — todas implementadas e verificadas ao vivo). Omissão canônica definida no **ADENDO [2.8.0]** (AD-43 desfecho dos dados da conta excluída). Regra permanente cumprida: seed canônico restaurado ao fim (7 usuários, 4 orçamentos, trilha 2, carteira 6).

### Fase 10 — Consolidação
Todos os achados → **Plano de Correções [nova passada]**; omissões/erros de documento → **ADENDO único**; telas 100% revisadas marcadas na planilha mestre; relatório resumido ao usuário com links das evidências.

**Status: EXECUTADA em 2026-11-21.** Consolidação: **`Planilha-Mestre-Rotas.xlsx`** (7 abas — Mestre com as **156 rotas** do inventário batizado [71 ALIADA + 5 pré-login + 44 ZELO + 5 pré-login + 23 Admin + 8 Pública], Resumo, Fases 0–10, Defeitos C1–C110 [106 itens: 2 P0 · 70 P1 · 32 P2 · 2 retro-registros], ADENDO AD-1–AD-43, Critérios de aceite §12 **7/7 ATENDIDO**, Evidências) e **`Relatorio-Integral-Revisao-Completa.md`**. Passada de fechamento **[2.9.0]** registrada no Plano de Correções — nenhum defeito novo; **ADENDO inalterado**. Verificações: `tsc` 0 erros em `src/`, `eslint` limpo, seed canônico verificado ao vivo (7 usuários, 4 orçamentos, 3 acordos, carteira 6, trilha 2, `inc_1` aberto). Pendência única registrada: C80 (P2), planejado com data — **executado e verificado na passada [2.10.0] do Plano de Correções (2026-11-21): C80 corrigido (pré-seleção da próxima data compatível + reaplicação pós-hidratação), verificação 58/58 + regressão F05 116/116**, encerrando a última pendência da revisão. Regra permanente cumprida.

---

## 6. Tabela mestre dos fluxos E2E (Fase 5)

| # | Fluxo | Ponta a ponta | Ramos obrigatórios |
|---|---|---|---|
| F01 | Descoberta → pedido | Carlos: buscar (criteriosos) → resultados → seleção → revisão → enviar → solicitação em Marta | relaxamento de critérios; zero resultados; favoritar da lista |
| F02 | Contraproposta | Marta: contrapropor faixa/janela → Carlos: aceitar | recusa de contraproposta; expiração |
| F03 | Aceite do acordo | Marta aceita → Carlos tem aceite → acordo ativo | divergência; não comparecimento; cancelamento (ac_2) |
| F04 | Atendimento → quitação | Marta: checklist privado → compartilhar chegada → concluir; Carlos: quitar → avaliar | quitação com divergência de valor; avaliação com recomendação |
| F05 | Recontratação | Carlos: favoritos → recontratar → revalidação de travas/janela → reenvio | profissional oculta → "Indisponível no momento"; teto LIVRE de orçamentos (10 modelos) no caminho |
| F06 | Orçamento → acordo | Marta: orçamento detalhado → salvar → clonar → cliente destino | trava rígida (AD-39) nos dois modos; margem negativa (AD-37); manual puro; misto |
| F07 | Agenda completa | Marta: regras → bloquear dia → grade → mês → sessão privada → compromisso | conflito de janela; registro §21.1 em cada alteração |
| F08 | Inscrição/conferência | Juliana: conferência documental → admin aprova → licença regulada | recusa com motivo; prazo alvo |
| F09 | Incidente → bloqueio → liberação | Admin: medição >5 s → incidente → bloqueio de publicação (pesos/catálogo/mural) → resolver (com segundo incidente aberto — C67) → liberar | medição dentro do limite; resolver com remanescente; painel §70.3 reflete |
| F10 | Plano e cobrança | Renata: teto LIVRE → assinar PRO Anual (experiência) → primeira cobrança pendente → confirmada → teto liberado; Ana: mensal com estado honesto e gating da conferência comunicado | cancelamento de perfil (`perfil/cancelamento`); ocultar perfil |
| F11 | LGPD | Carlos: direitos → exportação → encarregado; Marta: exportar-dados; excluir-conta nas duas pontas | exclusão com dupla confirmação; efeito em referências (acordos, favoritos) |
| F12 | Link da profissional | Marta: `/aliada/link` → visitar `/p/marta-oliveira-####` (sufixo aleatório) como visitante → envio de pedido via link com origem 'link' | anti-autocontratação (Marta não pode pedir a si mesma); prévia sem envio; Z-13 com mesmo documento |

Cada linha é executada em claro e escuro, desktop e mobile, e com recarga da página após cada passo de gravação.

---

## 7. Matriz CRUD por entidade (Fase 6)

| Entidade | Criar | Ler | Atualizar | Excluir/Arquivar | Telas que exibem |
|---|---|---|---|---|---|
| Orçamento | novo ×2 modos; clonar sanitizado | lista, detalhe, dashboard de autonomia (artefato) | custos, faixa final, trilha §22.7 | arquivar/reativar (C85) | ALIADA orçamentos ×3; Autonomia |
| Cliente da carteira | ficha nova | lista, ficha, vínculo em orçamento/acordo | todos os campos; preferido | arquivar/restaurar | ALIADA carteira ×3; Orçamentos; Acordo; Sessão privada; Clonar |
| Imóvel (ZELO) | novo | lista, ficha | campos | desativar/reativar (exclusão lógica canônica §66.1) | ZELO imóveis ×2; Solicitações; Busca |
| Solicitação | via busca/link | ambas pontas | aceitar/contrapropor/recusar/desistir | desistir | ALIADA solicitacoes ×4; ZELO solicitacoes ×2 |
| Acordo | derivado da solicitação | ambas pontas | aceite, nova versão, quitação, divergência, cancelamento | — | ALIADA acordo ×6; ZELO acordo ×4; Atendimento ×2 |
| Compromisso/janela da agenda | adicionar janela; sessão privada | grade, mês, hoje | editar, arrastar, remover | remover; bloquear/liberar dia | ALIADA agenda ×5 |
| Avaliação/recomendação | avaliar após quitação (paridade publica ambas — C87) | avaliar (2 pontas), avaliações ALIADA, agregados no perfil | — | revogar recomendação | ZELO avaliar; ALIADA avaliações/avaliar; ZELO recomendações |
| Favorito | favoritar | lista | recontratar | remover | ZELO favoritos ×2 |
| Mensagem | enviar | conversa (2 pontas) | — (sem recibo de leitura definido) | — (imutável) | Conversa ×2; Mensagens ×2 (protocolos de suporte, não conversas) |
| Denúncia | abrir (2 ambientes) | admin moderação | resolver com motivo | — | ALIADA/ZELO denuncia; Admin moderação |
| Incidente | medição de cache >5 s | fila, painel §70.3 | resolver (C67) | — (imutável) | Admin incidentes; cache; autonomia-agregado |
| Trilha | automática por ação | admin trilha | — imutável | — | Admin trilha; orçamento (trilha §22.7) |
| Pesos/coeficientes/catálogo | versão nova | admin ×4 telas | editar campos | — | Admin catálogo/coeficientes/pesos/auditoria |
| Plano/cupom/benefício | criar plano; criar cupom | planos, portão, financeiro | estado do plano | — | Admin planos ×2; financeiro; ALIADA assinatura/benefícios |
| Administrador | convidar/criar (topo exige aprovação conjunta) | administradores | papel e 2FA definidos na criação; sem edição posterior | desativar/reativar | Admin administradores |
| Conta (usuário) | cadastro (não no seed) | entrar | perfil, cidade/UF | excluir-conta ×2 | ALIADA/ZELO perfil/conta ×4 |

Regra transversal: **toda escrita é seguida de recarga da página**; toda entidade listada em mais de uma tela é conferida nas duas (consistência C65).

---

## 8. Matriz de acessibilidade (Fase 7 — D7)

Para cada uma das ~138 rotas, os 8 pontos a seguir (padrão WCAG 2.1 AA + ADENDO):

1. Um único `h1`, título canônico (AD-8).
2. Tabulação completa: todos os controles alcançáveis, ordem lógica, sem armadilha de foco; radiogroups com roving tabindex e setas (AD-28).
3. Foco visível em 100% dos controles (contorno ≥ 2 px, contraste com fundo).
4. `htmlFor`/`aria-label` íntegros — zero referência quebrada (C11/C15 como gabarito).
5. Erros anunciados (`role="alert"`), mudanças de estado anunciadas (`aria-live` onde definido).
6. Contraste AA medido (script `contraste_wcag.py`) em texto normal, texto grande, bordas de estado.
7. Zoom 200% (viewport 640×360): zero transbordo, zero corte, funcionalidade preservada (WCAG 1.4.4).
8. `prefers-reduced-motion` honrado (WCAG 2.3.3): animações de transição reduzidas, sem parallax/flash.

Método: métrica automática para 1–5 e 7 (scripts de varredura existentes) + inspeção manual por amostra de teclado completa **em toda tela de formulário** e por sorteio estratificado nas demais (mínimo 1 a cada 5 telas), porque a lição da 1.9.0 vale para teclado também: só a interação revela estados.

## 9. Matriz de responsividade e temas (Fase 7 — D8)

- Larguras: **320, 375, 640, 768, 834, 900, 1024, 1280, 1440** px (9) × **claro, escuro** (2) = 18 combinações por rota.
- Métricas automáticas por combinação: transbordo de `document` e de `main`, elementos fora do viewport, folhas de texto cortadas (excl. `sr-only`), `h1` único.
- **Interação obrigatória nas larguras 375 e 768** em toda tela com formulário (lição C68: o estado que corta só existe depois de uma escolha).
- Capturas (`png`) sempre que qualquer métrica apontar, guardadas em `scripts/` com prefixo da fase.
- Pontos de atenção específicos por largura: sidebar desktop entra em 1024 (main estreita); grade de 7 colunas só ≥ 1280 (AD-5); carrossel de cards 230 px abaixo disso; `Segmented` com `wrap`; `DualMoneyRange` dentro de grades de 2 colunas.

---

## 10. Catálogo de testes de estresse e caos (Fase 8 — D9)

| # | Teste | Procedimento | Critério de aceite |
|---|---|---|---|
| E01 | Volume de orçamentos | 100 modelos ativos na lista (via seed temporário) | lista rola sem travar; métricas de reflow ok; teto LIVRE continua correto (Renata: bloqueia salvamento no 11º — PRD §22.8 fixa 10 modelos) |
| E02 | Volume de carteira | 200 clientes, 50 arquivados | filtros/Busca ok; exportar contém 200 |
| E03 | Volume de conversas | 100 mensagens em conv_1 | rolagem ok; não-lidas corretas nas duas pontas |
| E04 | Strings extremas | nome de cliente com 300 caracteres, observação com 5.000, emoji, `RTL` árabe, `<script>` no campo | sem transbordo; sem execução (escapado); exportação preserva |
| E05 | Valores extremos | custo 0, margem −100, faixa mín 0,004, horas 0/99.9, área 100.000 m² | motor §22.2 nunca divide por zero; faixa mín ≤ máx validada; aviso AD-37 correto |
| E06 | Duplo envio | clique duplo/triplo em Salvar/Enviar/Resolver | exatamente 1 registro criado; 1 entrada de trilha por ação |
| E07 | Abas simultâneas | duas abas na mesma conta: alterar em A, recarregar B | estado converge (persist); sem perda da escrita de A |
| E08 | Recarga no meio do fluxo | recarregar após cada passo do wizard detalhado | wizard degrada com estado default; nada parcial gravado sem aviso |
| E09 | Storage cheio | `localStorage` indisponível (simular exceção) | app segue em memória; aviso; sem crash |
| E10 | Banco corrompido/antigo | `localStorage` com JSON inválido e com versão anterior | merge do C1 aplica seed; login funciona |
| E11 | Relógio alterado | data do sistema ±1 ano; data no passado em agenda | datas canônicas "Hoje" corretas; bloqueio de dias por data absoluta não quebra |
| E12 | Concorrência de estado | resolver incidente na aba A enquanto B publica pesos | bloqueio consistente nas duas; trilha com as duas entradas |
| E13 | Navegação rápida | clicar Avançar 5× rapidamente no wizard | um passo por clique; sem estado duplicado |
| E14 | Deep links com id inexistente | `/aliada/orcamentos/orc_zzz`, `/zelo/acordo/ac_zzz` | 404/estado "não disponível" canônico, sem stack trace |
| E15 | Papéis cruzados | abrir rotas admin com papel errado (6×21 combinações) | 404 estrutural em todas as não permitidas |

---

## 11. Segurança e privacidade (transversal a todas as fases — D10)

1. **Interdições §4**: nenhum painel/tela exibe conteúdo de checklist, notas privadas, carteira de cliente próprio, endereço privado, telefone/endereço de não-usuário, métrica individual de prontidão; nenhum painel altera faixa/janela, suspende conta, aplica punição por recusa/nota, atribui profissional, registra jornada, monta código de pagamento ou exibe dado de não-usuário (gabarito: `RodapeInterdicoes`).
2. **Códigos de serviço apenas no backend**: varredura automática em toda tela ALIADA/ZELO/Admin/Pública (scripts de scan existentes) — zero A1/B8/C2/E7 etc. visível ao usuário.
3. **LGPD operacional**: direitos, encarregado, exportação (ALIADA/ZELO), exclusão de conta com dupla confirmação e efeito em referências.
4. **Guardas de papel**: 404 estrutural (E15), sem elevação por URL.
5. **Sessão**: sair em todas as superfícies; voltar após sair não mostra dado; login por código demo apenas no ambiente de demonstração.

---

## 12. Critérios de aceite da revisão como um todo

A revisão é **aceita como completa** quando:

1. Planilhas das fases 1–9 preenchidas para **100% das rotas**, com veredito D1–D10 e evidência por linha.
2. Zero falha P0 em aberto; toda P1 com correção implementada e verificada; P2 planejadas com data.
3. Todos os 12 fluxos E2E concluídos em seus ramos obrigatórios, nos dois temas e nas duas larguras de interação.
4. Catálogo de estresse (15 testes) executado com métricas registradas.
5. ADENDO e Plano de Correções atualizados em changelog (nunca documento novo).
6. Estado da demo restaurado ao seed canônico ao final de cada fase (regra permanente).
7. `tsc` sem erros novos e lint limpo nos arquivos alterados.

## 13. Ordem, dependências e esforço estimado

| Fase | Dependência | Esforço estimado |
|---|---|---|
| F0 preparação | — | ½ dia |
| F1 ALIADA (69 rotas × 2 contas) | F0 | 3–4 dias |
| F2 ZELO (39 × 3 contas) | F0 | 2 dias |
| F3 Admin (21 × 6 papéis) | F0 | 2 dias |
| F4 pública | F0 | ½ dia |
| F5 fluxos E2E (12) | F1–F4 sem P0 em aberto | 2 dias |
| F6 CRUD integral | F1–F4 | 1–2 dias |
| F7 acessibilidade + responsividade | F1–F4 (métricas paralelas a F1–F4 quando possível) | 2 dias |
| F8 estresse | F6 | 1–2 dias |
| F9 integridade/backend | F1–F6 | 1 dia |
| F10 consolidação | todas | ½ dia |

Total estimado: **~15–17 dias de execução disciplinada**, com direito a nova passada de Plano/ADENDO a cada lote de achados — mantendo a regra permanente: **um único ADENDO, um único Plano, sempre `.md`**.
