# CONVENÇÕES DE DESENVOLVIMENTO — ALIADA · ZELO (leia antes de criar qualquer tela)

Este projeto implementa o PRD v1.00 Canônica + Documento UI/UX + Diretrizes de Marca, Cores e Estilo v1.0 (versão interna: 2.0; upload em `/home/z/my-project/upload/`). A infraestrutura já está pronta: tokens, kit de componentes, store persistente, shells, guards e mapa de rotas. O projeto está em **fase de desenvolvimento contínuo** (correções, melhorias e testes): além de criar páginas de rota, as tarefas comuns são passadas de correção/polimento e auditorias.

## Governança de documentação (padrão definitivo — vale para TODA tarefa)
- **ADENDO é a fonte única de inclusões, mudanças e alterações**: tudo o que os três documentos de origem (PRD, Documento UI/UX, Diretrizes de Marca) não previu, omitiu ou definiu com erro é registrado em `download/ADENDO.md` — nunca espalhado por outros arquivos ou recriado em novo documento paralelo. Onde a documentação de origem está correta e o desenvolvimento falhou, o item vai para `download/Plano-de-Correcoes-UI-UX.md`, não para o ADENDO.
- **Formato de changelog**: com data, numeração estável (AD-n / Cn, nunca reutilizada), "como está" → "como deve ser" e status de implementação. **Ordem de inserção**: no `Plano-de-Correcoes-UI-UX.md` a nova passada entra no **topo** (changelog decrescente); no `ADENDO.md` a nova versão entra no **fim**, após a última (ordem cronológica crescente — o arquivo termina com a nota "Fim do ADENDO"). Nunca reordenar versões antigas.
- **Sempre `.md`; NUNCA `.pdf`, `.doc` ou `.docx`.** Não gerar, não converter, não recriar versões nesses formatos (geradores anteriores, ex.: `scripts/gerar_docx_uiux.js`, foram removidos).
- Documentos canônicos: `download/ADENDO.md` e `download/Plano-de-Correcoes-UI-UX.md` (arquivos únicos; cópias de trabalho em `agent-ctx/10-…` e `agent-ctx/11-…` devem ser re-sincronizadas com `cp` após qualquer edição).
- Os três arquivos de origem em `upload/` NÃO são editados; correções de seus erros são definidas no ADENDO (ex.: AD-9, texto corrompido no K07; AD-5, breakpoint da grade semanal).

## Mapa de documentos (vigência, uso e precedência)

Precedência em caso de conflito: **estado atual do código + ADENDO** (definições vigentes) > Plano de Correções (correções implementadas) > documentos de origem em `upload/` (com as emendas do ADENDO aplicadas) > planilha e relatórios de revisão (registros históricos).

| Documento | Papel | Status | Uso |
|---|---|---|---|
| `AGENTS-CONV.md` (raiz) | Convenções de desenvolvimento + mapa de documentos | vigente | **Leitura obrigatória integral** de todo agente/subagente antes de qualquer edição |
| `download/ADENDO.md` | Fonte única de omissões/erros dos documentos de origem (AD-1–AD-54) | **ativo** (só cresce) | Obrigatório em toda tarefa; ler ao menos de [2.15.0] em diante; nova versão vai no fim do arquivo |
| `download/Plano-de-Correcoes-UI-UX.md` | Changelog único de correções de implementação (C1–C141; passadas [1.0.0]–[2.20.0]) | **ativo** (só cresce) | Obrigatório em toda tarefa de correção/melhoria/teste; a nova passada vai no topo |
| `download/Planilha-Mestre-Rotas.xlsx` | Inventário batizado das 156 rotas + resumo, fases, defeitos, critérios §12, evidências | **histórico** (fechado em 21/11/2026) | Consulta apenas. Não acompanha mudanças posteriores: lista `/zelo/emergencia`, mas a tela foi movida para `/aliada/emergencia` (AD-51). Nunca "restaurar" rota por causa da planilha |
| `download/Plano-de-Revisao-Completa.md` | Método e execução das Fases 0–10 (dimensões D1–D10, padrão de "revisão completa") | histórico/método | Opcional: referência de metodologia para revisões futuras |
| `download/Relatorio-Integral-Revisao-Completa.md` | Veredito e resultados da revisão completa | histórico (fechado em 21/11/2026) | Consulta apenas |
| `upload/` (PRD, Documento UI/UX, Diretrizes) | Documentação de origem | insumo — **NUNCA editados** | Consulta normativa; omissões/erros deles → ADENDO, nunca edição direta |
| `agent-ctx/4-a…9-*.md` | Relatórios das tarefas de construção das telas | histórico | Referência de como cada pacote de rotas foi construído |
| `agent-ctx/10-adendo-ui-ux.md`, `agent-ctx/11-plano-correcoes-ui-ux.md` | Cópias de trabalho dos canônicos | sincronizável | Re-sincronizar com `cp` após TODA edição dos canônicos; **nunca usar como fonte primária** (podem estar defasadas) |
| `README.md` (raiz) | Visão geral do projeto para humanos | vigente | Atualizar quando uma tarefa alterar stack, contas, rotas ou números |
| `src/lib/routes.ts` | Mapa canônico de rotas/títulos (150 telas da especificação; referência de títulos — AD-8) | vigente | Fonte dos títulos de tela; rota dinâmica resolve título por segmento |

## Fase atual e ciclo de trabalho (correções, melhorias e testes)

O projeto está em desenvolvimento completo (todas as fases): corrigindo, melhorando e testando. Toda passada segue o ciclo:

1. **Diagnóstico** com o app rodando em `http://localhost:3000` (o servidor já está ativo — não subir novo).
2. **Classificação da causa**: omissão/erro dos documentos de origem → definir AD-n no ADENDO (nova versão no fim). Falha de implementação da documentação → registrar C-n como nova passada no topo do Plano. Item que exige decisão de produto → registrar como "em aberto" e aguardar aprovação antes de implementar.
3. **Implementação** respeitando a regra de ouro (arquivos compartilhados intocáveis).
4. **Verificação ao vivo** da tela tocada + regressão dos contêineres/temas adjacentes; evidência em TSV (`scripts/auditoria-contraste/`) e, quando pedido, capturas em `download/evidencia-*`.
5. `bun run lint` (0 erros nos seus arquivos) e `npx tsc --noEmit` (0 erros em `src/`).
6. **Fechamento**: restaurar o seed canônico (versão 7 — botão "Recriar dados"/`resetDemo`), re-sincronizar `agent-ctx/10-…` e `agent-ctx/11-…` com `cp` e marcar o status da passada/definição como "implementado".

## Subagentes — protocolo de delegação (contexto mínimo obrigatório)

Todo prompt de subagente deve entregar:

1. **Instrução de ler `AGENTS-CONV.md` integralmente** antes de qualquer edição (obrigatório).
2. **Leitura dos canônicos diretamente em `download/`**: `ADENDO.md` (ao menos as versões de [2.15.0] em diante) e `Plano-de-Correcoes-UI-UX.md` (ao menos a passada mais recente). Nunca apontar `agent-ctx/10/11` como fonte primária — são cópias de sincronização.
3. **Escopo exato**: rotas/telas com os IDs da especificação (ex.: A-19, C-01, AD-52), arquivos que pode tocar e o aviso de que arquivos compartilhados são intocáveis.
4. **Contas do seed relevantes** à tarefa (seção Contas de demonstração; senha `demo1234`).
5. **Fase atual**: desenvolvimento contínuo — o ciclo de passada da seção acima.
6. **Entregável exigido**: relatório final com lista de rotas/arquivos alterados, decisões, pendências e resultado de lint/tsc.

Nunca resumir a governança "de memória" no prompt: o subagente lê os arquivos; o prompt só aponta os caminhos e delimita o escopo.

## Deploy e contas de demonstração (política permanente)

- A persistência é 100% client-side (`localStorage` + seed v7): as contas de demonstração existem em qualquer ambiente — local, preview, produção — sem configuração de infraestrutura.
- Todo deploy deve manter: botões de entrada direta nas telas de entrada e na página inicial (AD-53), o texto de credenciais das contas demo e o botão "Recriar dados" (`resetDemo`).
- Alvo previsto: **Vercel** (ainda por definir). Conectar provedor de banco de dados não afeta as contas demo — o app não usa banco (Prisma é scaffold não usado). Se um backend real for adicionado no futuro, as contas demo devem ser preservadas no seed do novo canal de dados, com entrada direta mantida.
- Nunca substituir contas demo por dados reais; nenhum dado pessoal verdadeiro no app (perfil de teste).

## Regra de ouro
- **NÃO edite arquivos compartilhados**: `src/components/kit.tsx`, `src/components/shell.tsx`, `src/lib/*`, `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`. Se faltar algo, crie componentes **locais** na pasta da sua rota (ex.: `src/app/aliada/acordo/[id]/meu-widget.tsx`).
- NÃO rode `bun run build`, NÃO rode `bun run dev` (o servidor já está ativo). Ao terminar, rode `bun run lint` e corrija TODOS os erros dos seus arquivos.
- Todo texto em pt-BR, sentence case. Nunca ALL CAPS em textos longos.

## Stack e padrão de página
Next.js 16 App Router + TypeScript + Tailwind 4. **Todas as páginas são `'use client'`.**

Página de app (com shell + guard):
```tsx
"use client";
import { AppShell } from "@/components/shell";
export default function MinhaTela() {
  return (
    <AppShell app="aliada">
      {/* conteúdo; AppShell já cuida de hidratação, guard, header, tabbar */}
    </AppShell>
  );
}
```
Para o título da tela no header, o mapa `src/lib/routes.ts` já resolve pelo pathname — não passe `titulo` exceto quando quiser sobrescrever. Use `voltar` em telas de detalhe: `<AppShell app="aliada">` já mostra título; para botão voltar dentro do conteúdo use `router.back()`.

Página de entrada/auth (sem shell):
```tsx
"use client";
import { Providers } from "@/components/shell";
export default function Entrar() {
  return <Providers><main className="min-h-dvh bg-background px-4 py-10">...</main></Providers>;
}
```

Rota dinâmica: `const { id } = useParams<{ id: string }>();`

404 por interdição (ausência estrutural — NUNCA botão desabilitado):
```tsx
import { notFound } from "next/navigation";
if (!elegivel) notFound(); // ex.: conferência documental fora do plano anual pago
```

## Store (zustand + persist em localStorage)
```tsx
import { useApp, useProfissionalAtual, useContratanteAtual, getDB, nomeUsuario } from "@/lib/store";
const db = useApp((s) => s.db);              // reativo
const add = useApp((s) => s.add);            // add("solicitacoes", {...}) → retorna id
const update = useApp((s) => s.update);      // update("acordos", id, patch)
const remove = useApp((s) => s.remove);
```
Coleções disponíveis (tipadas em `src/lib/types.ts`): users, profissionais, contratantes, imoveis, solicitacoes, conversas, acordos, pagamentos, checklistAcordo, checklistPrivado, carteira, compromissos, orcamentos, avaliacoes, favoritos, recomendacoes, faleConosco, mural, notificacoes, denuncias, listaEspera, adminUsers, filaConferencia, filaLicencas, trilha, incidentes, dispositivos, demandaReprimida, pedidosAbertos, candidaturas.
Sessão: `db.sessao` (userId/role/app), `db.adminSessao`. Usuário atual: `useProfissionalAtual()` / `useContratanteAtual()`.
Helpers síncronos fora do render: `getDB()`, `getProfissional(id)`, `getContratante(id)`, `nomeUsuario(id)`.

## Kit de componentes (`@/components/kit`) — USE SEMPRE ESTES
Button (primary/secondary/tertiary/danger/ghost/outline; loading), Card (highlight="amber"|"primary"), ScreenTitle/SectionTitle/CardTitle/Caption, Field (label acima + erro abaixo com ícone — nunca placeholder como label), Input, Textarea, Select({options}), Segmented, ChipGroup, TriStatePicker (faz/não faz/sem resposta), ToggleDeclaracao, Stepper, DualMoneyRange (SEMPRE faixa, nunca valor único), DatePicker, WindowPicker, StatusPill (todos os estados das máquinas §69), Badge (verificacao/ativo/pendente/inativo/erro/pro), FactualLabel, DocumentSeal (explicação em um toque), LevelContainer, RatingSummary, ClientCounter, ReferenceCounter, StateTimeline, MoneyHighlight (32px bold), EmptyState, FixedNotice, WarningCard, RigidBlockAlert, QuotaNotice, UpsellNotice({lista}), NetworkBanner, Skeleton, WizardProgress, BackGuard, Modal, ConfirmDanger, ContextSessionHeader, LegalFooter, toast.sucesso/erro/info, ListRow, ChecklistItemRow, PendingMarksBadge, Avatar.

## Design
- Cores via classes Tailwind mapeadas aos tokens: `bg-primary text-primary-foreground bg-surface bg-elevated text-muted-foreground border-border bg-magenta bg-success bg-warning bg-destructive text-amber bg-amber-soft bg-primary-soft`. **Zero degradê em qualquer superfície.**
- ZELO muda primária/acento/raio automaticamente via `[data-app="zelo"]` (você não faz nada).
- Alvos de toque ≥44px (Botão 48px). Animações 100–300ms. Nunca contador regressivo animado, nunca cor de urgência no prazo (texto factual "disponível até [data/hora]").
- Erro sempre texto abaixo do campo. Nenhum alert() nativo — use toast/Modal.

## Microcopy canônica — verbatim de `src/lib/constants.ts` (`TXT.*`)
Não parafraseie. Exemplos: TXT.chatCredenciais (topo do chat), TXT.acessoAcordo, TXT.imagens, TXT.visita, TXT.naoCustodia, TXT.instrucaoQuitacao, TXT.estagio1, TXT.avisoLink, TXT.referencias, TXT.carteiraContador, TXT.clienteProprio, TXT.cadastroClienteProprio, TXT.agenda, TXT.pisoEquipamento, TXT.E8, TXT.D2, TXT.emergencia, TXT.conferenciaLivre, TXT.upsell, TXT.carteiraCheia, TXT.rede, TXT.rotuloNaoConferido, TXT.manualPuro, TXT.portaoClube, TXT.conclusaoNaoAtesta, TXT.prioridades.

## Interdições estruturais (PRD §3, §4) — o campo/nome NÃO EXISTE no esquema
- Credenciais de acesso (senha/código/chave/trinca/foto do imóvel), campo de visita técnica, sinal antecipado/percentual de adiantamento, anexo no chat, QR Code/string Pix copia-e-cola, link bancário, comprovante, métrica de prontidão/velocidade/taxa de resposta, contagem de recusas persistida, horas/dias trabalhados, tempo por tarefa, histórico/contadores como meta, dados de acompanhantes, dados de saúde/terceiros.
- Léxico proibido em QUALQUER texto de tela: seguro, cobertura, apólice, sinistro, indenização, curadoria, escala, jornada, turno, funcionária, colaboradora, empregada, patrão, patroa, salário, bico, quebra-galho, "não verificada", "taxa de resposta", "velocidade de resposta", "tempo médio de resposta", "prontidão". Use os termos canônicos (ex.: "distribuição", "agenda", "janela", "profissional", "contratante", "cadastro com formato de CPF validado").

## Contas de demonstração (seed em `src/lib/seed.ts`, versão 7)
- Profissionais: pro_marta (PRO Anual pago+conferida, Nível 3), pro_renata (LIVRE, Nível 1), pro_ana (PRO Mensal, Nível 2), pro_juliana (PRO Anual, conferência em análise). Senha demo1234.
- Contratantes: con_carlos (PF, origem link de Marta, imóveis imo_1/imo_2), con_beatriz (PF, imo_3), con_solar (PJ, imo_4).
- E-mails: `marta@demo.com.br`, `renata@demo.com.br`, `ana@demo.com.br`, `juliana@demo.com.br`; `carlos@demo.com.br`, `beatriz@demo.com.br`, `contato@solardemo.com.br`; administração `@aliada.admin` (2FA simulado, código exibido no painel).
- Botões de entrada direta nas telas de entrada e na página inicial (AD-53) + "Recriar dados" (`resetDemo`) na página inicial.
- Seed rico: sol_1 (em conversa), sol_2, sol_3, acordos ac_1 (confirmado, Casa do Interior, 3 dias) ac_2 ac_3 (concluídos), pagamentos, checklistAcordo chk_ac_1, compromissos comp_1/comp_2 + chk_priv_1, carteira 6 clientes, 4 orçamentos, avaliações, favoritos, mural, denúncia den_1, filaConferencia/filaLicencas (Juliana), trilha, incidentes.

## Lógica de domínio já implementada (use, não recrie)
- `src/lib/calc.ts`: calcularOrcamento, horasLimpeza, totalOrcamento, clonarSanitizado, estimarHoras, porteDe.
- `src/lib/search.ts`: buscar (3 camadas), buscarComRelaxamento (4 passos), validarSubmissão (antecedência + prazo), bloqueiosRigidos, avisosDivergencia, pontuar. EntradaBusca exige retrato/convivência/bairro etc.
- `src/lib/catalog.ts`: CATALOGO (A1–A3, B1–B15, C1–C3, D1–D4, E1–E9 com subPergunta), FAIXAS_PORTE, cat(codigo), PESOS (35/30/20/15).
- `src/lib/utils.ts`: validarCPF/validarCNPJ, normalizarDocumento, máscaras, brl, dataBR, dataHoraBR, bloquearCredencial (heurística do chat), sufixoAleatorio, mascararCPF/mascararChave, protocolo, maiorDeDezoito, forcaSenha.
- `src/lib/constants.ts`: K (todas as constantes universais §68), PLANOS, JANELAS, DIAS, ASSUNTOS_FALE_CONOSCO, DIREITOS, rotuloFactual().

## Estado das máquinas (§69) — atualize via StatusPill com estes estados
Solicitação: enviada→(em_conversa|respondida)→aceita→confirmada→convertida | recusada | expirada | liberada | desistida. Acordo: confirmado→em_execucao→concluido→avaliado | cancelado_antes | cancelado_janela | nao_comparecimento. Pagamento: aguardando→realizado_contratante→confirmado_profissional→confirmado_ambos | divergencia.

## Verificação final obrigatória (seu pacote)
1. `bun run lint` → 0 erros nos seus arquivos.
2. Revise cada rota criada navegando pela lógica: estado vazio, dados do seed, ações funcionam (persistem no store).
3. Relatório: lista de rotas criadas, decisões e pendências.
