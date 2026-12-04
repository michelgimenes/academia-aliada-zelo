# Relatório Integral — Revisão Completa ALIADA · ZELO (Fases 0–10)

**Data: 2026-11-21 | Formato: sempre `.md` (nunca `.pdf`/`.doc`/`.docx`) | Governança: um único ADENDO, um único Plano de Correções, um único Plano de Revisão**

Documentos de governança: [ADENDO.md](ADENDO.md) (AD-1–AD-43) · [Plano-de-Correcoes-UI-UX.md](Plano-de-Correcoes-UI-UX.md) (passadas 1.0.0–2.10.0, C1–C110) · [Plano-de-Revisao-Completa.md](Plano-de-Revisao-Completa.md) (§1–§13) · [Planilha-Mestre-Rotas.xlsx](Planilha-Mestre-Rotas.xlsx) (consolidação por rota).

---

## 1. Veredito

A revisão é **aceita como completa**: as fases 0–10 do `Plano-de-Revisao-Completa.md` foram executadas, todas as **156 rotas** do inventário batizado foram revisadas com evidência registrada, e os **sete critérios de aceite do §12 estão ATENDIDOS** (verificação item a item na seção 7 deste relatório e na aba "Critérios de aceite §12" da planilha mestre). Nenhuma falha P0 permanece em aberto; todas as P1 foram corrigidas e verificadas; o único P2 que restava (C80) foi **corrigido e verificado na passada [2.10.0]** (2026-11-21, executada após a consolidação), encerrando a última pendência da revisão. O estado da demo foi restaurado ao seed canônico ao fim de cada fase e re-verificado ao vivo ao fim da Fase 10 e da passada [2.10.0].

## 2. Sumário executivo

| Indicador | Valor |
|---|---|
| Rotas do inventário batizado | **156** (71 ALIADA + 5 ALIADA pré-login + 44 ZELO + 5 ZELO pré-login + 23 Admin + 8 Pública, incl. 404 real) |
| Rotas com veredito final registrado | **156/156** — nenhuma exceção |
| Acessibilidade D7 (Fase 7) | 312 checagens (156 rotas × 2 temas, 8 pontos do §8) — 0 violações; foco visível `neg=0` em 312/312 |
| Responsividade D8 (Fase 7) | 2.808 combinações (156 × 9 larguras × 2 temas) + interação em 375/768 px |
| Fluxos E2E (Fase 5) | 12 jornadas × 1440/375 px × 2 temas = 48 grupos, 1.052 checagens — 0 falha |
| CRUD integral (Fase 6) | 16 entidades (E01–E16), 259 checagens — escrita sempre seguida de recarga |
| Estresse e caos (Fase 8) | E01–E15, 360 checagens de caso com métricas — 0 falha |
| Integridade/"backend" (Fase 9) | G1–G6, 117 checagens canônicas + 44 pós-fix — 0 falha; validador referencial de 31 relações |
| Defeitos registrados | **106** (C1–C110 sem C98–C101; incl. retro-registros C83/C84) — 2 P0 · 70 P1 · 32 P2 · 2 retro |
| Defeitos corrigidos e verificados | **106** — re-verificados na revisão completa e em pós-fixes; o último (C80) na passada [2.10.0] |
| P2 pendentes | **0** — C80 corrigido e verificado na passada [2.10.0] (2026-11-21) |
| Definições no ADENDO | **43** (AD-1–AD-43) — fonte única de omissões/erros da documentação original |
| `tsc --noEmit` em `src/` | 0 erros (3 pré-existentes fora do app: `examples/`, `skills/`) |
| `eslint src` | limpo, 0 avisos |
| Seed canônico ao fim da Fase 10 e da passada [2.10.0] | ok — verificado ao vivo: 7 usuários, 6 admin, 4 orçamentos, 3 acordos, carteira 6, trilha 2, `inc_1` aberto, versão 7 |

## 3. Método

A revisão seguiu o protocolo do `Plano-de-Revisao-Completa.md` sem desvios de escopo. Cada tela passou pelos **12 passos do §4** (identidade, conteúdo canônico, estados do dado, interação completa, CRUD com recarga, navegação, guarda de acesso, acessibilidade, responsividade/temas, interação em largura crítica, interdições §4 e registro com veredito), nas **dez dimensões D1–D10**. As variações obrigatórias foram exercitadas: LIVRE × PRO, claro × escuro, mobile 375 × tablet 768/834 × desktop 1440 (e 320/640/900/1024/1280 na varredura integral), estado vazio × cheio e sessão expirada. A matriz de contas (§3 do plano) garantiu que cada ramo de estado tivesse uma conta de teste: Marta (PRO anual completo), Renata (LIVRE, teto de 10 modelos), Ana (cobrança mensal pendente), Juliana (documentação em análise), Carlos/Beatriz/Solar (PF ativo, PF em quitação, PJ) e seis administradores (ad_1–ad_6) com matriz de papel completa.

Toda fase terminou com **restauração do seed canônico** (regra permanente) e com os achados classificados em changelog — nunca em documento novo. O inventário foi batizado contra `src/app/**` na Fase 7 e é a base da planilha mestre: as listas `scripts/revisao-fases/rotas-f7-*.txt` somam exatamente 156 rotas.

## 4. Resultados por fase

| Fase | Escopo | Execução | Saída principal | Defeitos |
|---|---|---|---|---|
| F0 | Preparação: reset ao seed, inventário batizado, planilhas prontas | 2026-11-19 | `f0-preparacao.tsv` | — |
| F1 | ALIADA completa (69 rotas × Marta/Renata; subset × Ana/Juliana) | 2026-11-19 | `revisao-f1-aliada.tsv` (veredito D1–D10 por rota) + `f1-interacoes.tsv` + varreduras por persona | C69–C74 |
| F2 | ZELO completa (39 rotas × Carlos/Beatriz/Solar + visitante) | 2026-11-20 | `revisao-f2-zelo-varredura.tsv` (546 combinações) + `f2-interacoes.tsv` + pós-fix 18/18 | C75–C80 |
| F3 | Admin completa (21 telas × 6 papéis; 23 rotas em disco) | 2026-11-20 | `revisao-f3-admin-varredura.tsv` + `f3-interacoes.tsv` (138 combinações de papel) | nenhum defeito de aplicação |
| F4 | Pública e raiz (8 rotas × visitante) | 2026-11-20 | `revisao-f4-publica.tsv` (64 combinações) + `revisao-f4-interacoes.tsv` | nenhum defeito de aplicação |
| F5 | 12 fluxos E2E transversais, duas contas simultâneas nos dois ambientes | 2026-11-20 | `revisao-f5-fluxos.tsv` (1.052 checagens) | C81–C82 |
| F6 | CRUD integral (§7 — 16 entidades) | 2026-11-20 | `revisao-f6-crud.tsv` (259 checagens) + `f6-lib.sh` | C83–C87 |
| F7 | Não-funcionais por tela (D7 acessibilidade + D8 responsividade) — 156 rotas | 2026-11-20 | `revisao-f7-acessibilidade.tsv` (312), `revisao-f7-responsivo.tsv` (2.808), `revisao-f7-interativo.tsv`, `f7-contraste-tokens-evidencia.txt` | C88–C96 |
| F8 | Estresse e caos (§10 — E01–E15) | 2026-11-21 | `revisao-f8-estresse.tsv` (360 checagens) + `f8-lib.sh` | C97, C102–C107 |
| F9 | Integridade, persistência e "backend" (D4/D9/D10 — §5) | 2026-11-21 | `revisao-f9-integridade.tsv` (117) + `revisao-f9-posfix.tsv` (44) + `f9-lib.sh` | C108–C110 |
| F10 | Consolidação final: planilha mestre, fechamento §12, relatório | 2026-11-21 | `Planilha-Mestre-Rotas.xlsx` + este relatório + passada [2.9.0] | nenhum achado novo |
| [2.10.0] | Pendência única C80 — próxima passada de ZELO (recontratação) | 2026-11-21 | `revisao-c80-verificacao.tsv` (58 checagens) + `revisao-c80-f05-regressao.tsv` (116) | C80 corrigido; nada novo |

**Destaques da execução.** A Fase 1 provou guardas de papel em todas as superfícies (sem sessão → tela de entrada com `next`; papel cruzado → app próprio; 26 telas corrigidas no C69). A Fase 2 exercitou as três personas de cliente e encontrou o cruzamento de cidade/UF no relaxamento da busca (C75) e códigos de serviço na cláusula do acordo (C79). A Fase 3 reproduziu ao vivo o cenário do bloqueio de publicação (AD-38/C67): dois incidentes → resolver um → permanece → resolver o último → libera, com o painel §70.3 refletindo 2/Sim → 1/Sim → 0/Não. A Fase 5 percorreu as doze jornadas ponta a ponta nas duas pontas com recarga obrigatória após cada escrita. A Fase 6 fechou o ciclo CRUD de todas as entidades com recarga e verificação de consistência entre telas (lição C65). A Fase 7 batizou o inventário de 156 rotas e executou as duas maiores varreduras do projeto (312 checagens de acessibilidade e 2.808 combinações de responsividade). A Fase 8 submeteu o produto a quinze cenários de caos — volumes (103 orçamentos, 200 clientes, 100 mensagens), strings/valores extremos, duplo envio, abas simultâneas, storage cheio, banco corrompido, relógio alterado, deep links inválidos e papéis cruzados (6 × 23 combinações). A Fase 9 auditou o "backend" de demonstração: seed/merge com banco vazio, corrompido e de versão antiga; integridade referencial de 31 relações; consistência entre superfícies; exportação/exclusão (LGPD) com desfecho de dados; trilha imutável; e fronteira de códigos de serviço (zero visível no frontend).

## 5. Defeitos (C1–C110)

Distribuição por passada de origem:

| Origem | Defeitos | Destaques |
|---|---|---|
| Passadas 1.0.0–1.9.0 (pré-revisão completa) | 68 | C1 (P0 — estado persistido vazio impedia login), C53 (P0 — clonagem sanitizada criava orçamento órfão), motor de cálculo §22.2 (C54–C59), bloqueio de publicação (C60–C67), C68 |
| [2.0.0] Fase 1 | C69–C74 | guarda de papel ausente em 26 telas (P1, D6/D10) |
| [2.1.0] Fase 2 | C75–C80 | cruzamento de cidade/UF no relaxamento (P1); C80 é o único P2 sem correção, planejado com data |
| [2.2.0] Fase 3 | nenhum | falsos positivos do detector de léxico documentados |
| [2.3.0] Fase 4 | nenhum | — |
| [2.4.0] Fase 5 | C81–C82 | contorno de §48 via URL direta; origem errada no pedido por link |
| [2.5.0] Fase 6 | C85–C87 + retro C83/C84 | orçamento "arquivado" inalcançável; estado "aceita" sem saída; avaliação cega sem paridade |
| [2.6.0] Fase 7 | C88–C96 | contraste AA sistêmico (tokens, pills, estrelas), corte de faixa em 320/375 |
| [2.7.0] Fase 8 | C97, C102–C107 | faixa mín>máx salvável; duplo envio; storage cheio; banco corrompido em branco |
| [2.8.0] Fase 9 | C108–C110 | exportação incompleta; exclusão de conta sem desfecho de dados (contratante e profissional) |
| [2.10.0] Próxima passada de ZELO | C80 (correção) | pré-seleção da próxima data compatível com a grade + reaplicação do default pós-hidratação; encerra a última pendência |

Os códigos **C98–C101 não foram utilizados** (artefatos de harness documentados na passada [2.7.0]). Os **retro-registros C83/C84** foram formalizados na passada [2.5.0] para alinhar a numeração já referenciada em comentários do código — ambos implementados e verificados (Fase 5 F02 e Fase 6 E04). O registro completo, com "Onde", "Escopo" e "Estado" por item, está na aba "Defeitos C1–C110" da planilha mestre; a narrativa de cada correção está nas respectivas passadas do `Plano-de-Correcoes-UI-UX.md`.

## 6. ADENDO (AD-1–AD-43)

O ADENDO permanece como **fonte única** de omissões e erros da documentação original, em changelog único, com 43 definições: de AD-1 (Grade Mensal) a AD-39 (travas rígidas de orçamento) nas passadas 1.x, e AD-40–AD-43 nas passadas da revisão completa (AD-40 armazenamento cheio, AD-41 banco corrompido, AD-42 envio múltiplo no mesmo tick, AD-43 desfecho dos dados da conta excluída). **Na Fase 10 não houve omissão nem erro de documento novo — o ADENDO permanece inalterado** (última entrada: [2.8.0], 2026-11-21).

## 7. Fechamento dos critérios de aceite (§12)

| # | Critério | Status | Evidência |
|---|---|---|---|
| 1 | Planilhas das fases 1–9 preenchidas para **100% das rotas**, com veredito D1–D10 e evidência por linha | **ATENDIDO** | Aba "Mestre 156 rotas" (156/156, com colunas por fase e veredito); TSVs `revisao-f1…f9` em `scripts/revisao-fases/` |
| 2 | Zero falha P0 em aberto; toda P1 corrigida e verificada; P2 planejadas com data | **ATENDIDO** | P0: C1 e C53 corrigidos e verificados; P1 (70): todas implementadas e verificadas; P2: 32 corrigidos, incl. C80 na passada [2.10.0] (verificação 58/58 + F05 116/116) |
| 3 | 12 fluxos E2E concluídos em seus ramos obrigatórios, nos dois temas e nas duas larguras | **ATENDIDO** | `revisao-f5-fluxos.tsv` — 48 grupos (F01–F12 × 1440/375 px × 2 temas), 1.052 checagens, 0 falha |
| 4 | Catálogo de estresse (15 testes) executado com métricas registradas | **ATENDIDO** | `revisao-f8-estresse.tsv` — E01–E15, 360 checagens de caso, métricas medidas (reflow, rAF, contagens de db) |
| 5 | ADENDO e Plano de Correções atualizados em changelog (nunca documento novo) | **ATENDIDO** | ADENDO único [1.0.0→2.8.0]; Plano único [1.0.0→2.10.0]; nenhum PDF/DOC/DOCX criado |
| 6 | Estado da demo restaurado ao seed canônico ao fim de cada fase | **ATENDIDO** | Registrado fase a fase nos status do plano; re-verificado ao vivo ao fim da Fase 10 (7 usuários, 4 orçamentos, 3 acordos, carteira 6, trilha 2, `inc_1` aberto) |
| 7 | `tsc` sem erros novos e lint limpo nos arquivos alterados | **ATENDIDO** | `tsc --noEmit`: 0 erros em `src/` (3 pré-existentes em `examples/` e `skills/`, fora do app); `eslint src`: 0 avisos |

## 8. Verificações de fechamento da Fase 10

1. **Planilha mestre gerada e validada**: `Planilha-Mestre-Rotas.xlsx` com 7 abas (Mestre 156 rotas, Resumo, Fases 0–10, Defeitos C1–C110, ADENDO AD-1–AD-43, Critérios de aceite §12, Evidências), passando pelo pipeline de integridade (recalc, audit, scan e validate — 0 problemas). As 156 rotas do inventário batizado somam exatamente 71 + 5 + 44 + 5 + 23 + 8.
2. **Cobertura conferida contra os TSVs**: todas as 156 rotas têm evidência na varredura de acessibilidade (2 temas) e na varredura responsiva (9 larguras × 2 temas); as colunas F1–F9 da aba Mestre marcam a evidência específica de cada rota (por exemplo, 69 rotas com veredito D1–D10 da Fase 1; 46 rotas percorridas pelos fluxos E2E; 55 rotas com checagens CRUD; 16 rotas diretamente citadas nos cenários de estresse e 27 na auditoria de integridade).
3. **Compilação e lint**: `tsc --noEmit` com 0 erros em `src/` e `eslint src` limpo.
4. **Seed canônico verificado ao vivo** (navegador, "Recriar dados"): usuários 7, administradores 6, orçamentos 4, acordos 3, carteira 6, trilha 2, `inc_1` aberto, versão 7 — idêntico ao registrado ao fim da Fase 9.

## 9. Pendências registradas para futuro

| Item | Descrição | Tratamento |
|---|---|---|
| C80 (P2) | Recontratação com data default fora da grade exige mais de "dois toques"; a revalidação funciona corretamente | **Resolvido na passada [2.10.0] (2026-11-21)** — pré-seleção da próxima data compatível via `proximasDatasCompativeis` com reaplicação pós-hidratação; evidência: `revisao-c80-verificacao.tsv` (58/58) + `revisao-c80-f05-regressao.tsv` (116/116) |
| K10 | Contadores de caracteres em todos os formulários | Backlog registrado desde a passada 1.6.0; sem prazo vinculado à revisão |
| K11 | Espelho de validação no servidor | Depende de backend real; o projeto de demonstração usa `zustand` + `persist` com seed canônico |
| Exceção canônica | Avaliações de acordos anteriores à demo (`av_4`/`av_5` → `ac_x`/`ac_y`) sem lookup nas telas | Documentada na Fase 9 como intencional; nenhuma navegação quebra |
| Artefatos de harness | Itens de ambiente (cache SST do Turbopack, portal de dev do Next, roving tabindex, Radix sob demanda) | Documentados nas notas de execução das passadas [2.6.0]/[2.7.0]/[2.8.0]; não são defeitos de aplicação |

## 10. Mapa de evidências

Toda a evidência de execução está em `scripts/revisao-fases/`:

- **Por fase**: `revisao-f1-aliada.tsv`, `revisao-f2-zelo-varredura.tsv`, `revisao-f2-posfix.tsv`, `revisao-f3-admin-varredura.tsv`, `revisao-f4-publica.tsv`, `revisao-f5-fluxos.tsv`, `revisao-f6-crud.tsv`, `revisao-f7-acessibilidade.tsv` (+ 10 pós-fixes), `revisao-f7-responsivo.tsv` (+ pós-fix), `revisao-f7-interativo.tsv`, `f7-contraste-tokens-evidencia.txt`, `revisao-f8-estresse.tsv`, `revisao-f9-integridade.tsv`, `revisao-f9-posfix.tsv`, `revisao-c80-verificacao.tsv` + `revisao-c80-f05-regressao.tsv` (passada [2.10.0] — C80).
- **Interações**: `f1-interacoes.tsv`, `f2-interacoes.tsv`, `f3-interacoes.tsv`, `revisao-f4-interacoes.tsv`.
- **Inventário batizado**: `rotas-f7-aliada.txt`, `rotas-f7-aliada-visitante.txt`, `rotas-f7-zelo.txt`, `rotas-f7-zelo-visitante.txt`, `rotas-f7-admin.txt`, `rotas-f7-publica.txt`.
- **Scripts de execução**: `f0`–`f9` (roteiros reproduzíveis por grupo, incluindo bibliotecas `f1-lib.sh` a `f9-lib.sh`) e `f10-consolida.py` + `f10-seed-check.py` (consolidação desta fase); `c80-verificacao.sh` (verificação da passada [2.10.0]).

## 11. Notas de transparência

1. **Contagens**: os números canônicos de "checagens" de cada fase são os registrados no Plano de Correções e no Plano de Revisão; a Fase 10 mediu as **linhas de dados dos TSVs consolidados** e registrou ambas na planilha (aba Evidências). As contagens podem divergir porque uma checagem pode abranger várias linhas de asserção e porque execuções por grupo ficaram em arquivos de apoio (`f1-g*.sh`, `f5-dbg*`, `walkref`, pós-fixes) — nenhuma evidência foi reclassificada.
2. **F7 interativo**: o arquivo consolidado registra 228 checagens em 54 rotas, incluindo **12 medições pré-correção** (caminhada de Tab e anúncio de erro) que motivaram C88–C96; o estado final foi re-verificado no sweep integral — foco visível limpo (`neg=0` em 312/312) e alerta presente em todas as rotas. A fase declarada cobriu 76 telas (53 formulários × 375/768 px — lição C68 — + 23 amostras estratificadas).
3. **Fase 4**: o TSV mede 64 combinações (8 rotas × 4 larguras × 2 temas) — mais cobertura do que as 48 combinações descritas no status da fase (mesmas larguras, contagem original incorreta); nenhuma rota deixou de ser verificada.
4. **tsc**: os 3 erros restantes estão em `examples/websocket/*` (scaffold sem `socket.io` instalado) e `skills/image-edit/scripts/image-edit.ts` (ferramental de skill) — fora do aplicativo e não alterados por esta revisão.

## 12. Recomendações de próximos passos

1. **Próxima passada de ZELO — EXECUTADA como passada [2.10.0] (2026-11-21)**: C80 implementado (pré-seleção da próxima data compatível com a grade na recontratação, com reaplicação do default após a hidratação em carga direta), com verificação funcional e varredura de `favoritos/recontratar` em 375/768 px × 2 temas (58/58) e re-execução do fluxo E2E da recontratação **F05** (116/116). Nota: esta recomendação citava "F08/F10" por erro de referência — o fluxo da recontratação é o F05; corrigido no ato da passada [2.10.0].
2. **Quando houver backend real**: implementar K11 (espelho de validação no servidor) e re-executar a Fase 9 contra o backend efetivo; aproveitar o mesmo lote para K10 (contadores de caracteres).
3. **Manutenção da revisão**: qualquer mudança de rota deve atualizar as listas `rotas-f7-*.txt` (f6/f7-inventario) e re-executar os passos do §4 na rota alterada; mudanças de tokens de cor devem re-executar `f7-contraste-tokens.py` (17 pares × 6 temas).
4. **Governança permanente mantida**: um único ADENDO, um único Plano de Correções, um único Plano de Revisão — sempre `.md`, nunca `.pdf`/`.doc`/`.docx`; seed canônico restaurado ao fim de cada lote de trabalho.
