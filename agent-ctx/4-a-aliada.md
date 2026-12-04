# Task 4-a — ALIADA · Núcleo de execução (23 rotas)

## Escopo
Telas A-01…A-23 do núcleo de execução da ALIADA: Hoje, Atendimento, listas privadas
(formatos 1 e 2), compartilhar chegada, caixa/detalhe/aceite/contraproposta/recusa de
solicitações, cota, conversa, acordo digital (13 cláusulas §37.2) + aceite/nova versão/
quitação/divergência/não comparecimento, agenda (grade + regras + sessão privada +
compromisso próprio) e menu Mais.

## Rotas criadas (todas `'use client'`, AppShell `app="aliada"`)
- `/aliada/hoje` (A-01) — card "Serviço de Hoje" cronológico (acordos confirmados/em_execucao +
  compromissos próprios agendados/em_execucao), rótulos "Cliente ZELO"/"Cliente próprio — fora do
  ZELO", hora da janela + apelido/bairro, atalhos Solicitações/Agenda/Orçamentos, faixa de Mural
  não lido, TXT.clienteProprio na 1ª abertura de compromisso próprio (flag
  `aliada_primeira_abertura_cliente_proprio` em localStorage). Zero métrica/tempo/progresso.
- `/aliada/atendimento/[id]` (A-12) — StatusPill, StateTimeline (só ciclo), escopo com quantidades,
  contato liberado só pós-acordo confirmado, "Declarar conclusão" (a partir do início da janela;
  modal com TXT.conclusaoNaoAtesta; grava declaracaoConclusao; estado concluido), painel de
  quitação, cancelamento (antes/na janela) e não comparecimento, links checklist e compartilhar
  chegada.
- `/aliada/checklist-acordo/[id]` (A-16) — ContextSessionHeader "Cliente ZELO"; Alertas
  (não marcáveis) → Prioritários → Secundários → Notas; escopo só leitura; K49 PendingMarksBadge
  (aria-live) fixo acima da barra inferior + Salvar (grava ultimaGravacao, toast); aviso de 24 h;
  sem homologação.
- `/aliada/checklist-privado/[id]` (A-17) — mesma arquitetura, editável (adicionar por seção,
  editar/remover), filtro heurístico de credencial/endereço/telefone nos rótulos; header
  "Cliente próprio — fora do ZELO".
- `/aliada/compartilhar-chegada/[id]` (A-18) — prévia (endereço + horário previsto),
  navigator.share com fallback clipboard, aviso de nenhum contato guardado; suporta
  `?tipo=compromisso` com endereço privado da ficha.
- `/aliada/solicitacoes` (A-02) — Segmented Novas/Em conversa/Respondidas/Encerradas; cartões com
  serviço, data/janela, **bairro** (bairroDoImovel), faixa, WarningCard de avisos; prazo factual
  "disponível até [data/hora]" sem cor/contador.
- `/aliada/solicitacoes/[id]` (A-03) — escopo com quantidades, prioridades (TXT.prioridades),
  retrato sem endereço, convivência, avisosDivergencia, faixa pretendida vs publicada,
  TXT.imagens + TXT.visita, ações Aceitar/Contrapropor/Recusar.
- `/aliada/solicitacoes/[id]/aceitar` (A-04) — resumo + DualMoneyRange; "Enviar proposta" (estado
  aceita, cria conversa); "Simular aceite do contratante (demo)" → Acordo (escopo da solicitação,
  faixa final, cláusula2 resumo, cláusula6 da profissional, confirmado) + Pagamento +
  ChecklistAcordo (2 alertas genéricos + prioritários do escopo + secundários + nota) +
  solicitação convertida + navega `/aliada/acordo/[id]`.
- `/aliada/solicitacoes/[id]/contrapropor` (A-05) — Segmented horário/faixa/escopo, "rodada X de 2"
  (K.rodadasContraproposta), grava mensagem na conversa, estado respondida.
- `/aliada/solicitacoes/[id]/recusar` (A-06) — um toque, motivo opcional privado, texto de zero
  penalidade.
- `/aliada/cota` (A-07) — QuotaNotice agregado, LIVRE = 3, sem identificação de quem enviou.
- `/aliada/conversa/[id]` (A-08) — FixedNotice TXT.chatCredenciais, composer só texto (zero anexo),
  bloqueio com bloquearCredencial() (erro inline, não grava), somente leitura quando
  conversa.somenteLeitura.
- `/aliada/acordo/[id]` (A-09) — 13 cláusulas completas (cláusula 4 com TXT.naoCustodia, 7 com
  TXT.acessoAcordo, 8 com TXT.imagens), 1–13 imutáveis (edição só cláusula 2/6 quando plano pago),
  MoneyHighlight, StatusPill, VersionDiff (historicoVersoes), download .txt (Blob), ações aceite/
  nova versão/quitação/divergência/não comparecimento/cancelamento + links atendimento/checklist.
- `/aliada/acordo/[id]/aceite` (A-10) — K57: data/hora/origem de rede/aparelho/versão/resumo
  criptográfico + código de 6 dígitos (demo exibe o código simulado da sessão), declaração de meio
  não qualificado, grava aceiteProfissional.
- `/aliada/acordo/[id]/nova-versao` (A-11) — motivo escopo/data/valor/condição, diff anterior/novo,
  grava historicoVersoes (versão+1), zera aceites + botão demo de aceite do contratante.
- `/aliada/acordo/[id]/quitacao` (A-13) — MoneyHighlight, TXT.instrucaoQuitacao, chave Pix em texto
  plano + "Copiar Chave" (clipboard), K59 com os 5 estados e botão "Pagamento Confirmado",
  TXT.naoCustodia; zero QR/comprovante/conciliação.
- `/aliada/acordo/[id]/divergencia` (A-14) — K60: aviso 48 h, prazo de 5 dias, desfecho opcional;
  zero pendência/bloqueio/mérito.
- `/aliada/acordo/[id]/nao-comparecimento` (A-15) — declarar + contestar em 48 h (botões, com demo
  do contestador), estado terminal sem efeito de reputação.
- `/aliada/agenda` (A-19/A-20) — abas Grade/Compromissos; grade 7 colunas em lg / carrossel por dia
  no mobile; bloco com início preferida, duração editável (Stepper) e meio período
  (ToggleDeclaracao); alternativa não-drag obrigatória por formulário (modal dia+janela+hora+
  duração); sem drag; TXT.agenda; compromissos com rótulo de origem; zero contagens.
- `/aliada/agenda/regras` (A-21) — antecedência ≥ 2 h (rejeita 1 h explicando o conflito do prazo),
  limite serviços/dia sem teto, dias bloqueados (adicionar/remover), aviso "não afeta acordos
  confirmados", registro anterior/novo.
- `/aliada/agenda/sessao-privada` (A-22) — Select da carteira, data, janela, duração, escopo do
  catálogo com Stepper, DualMoneyRange, meio informativo, observações → cria CompromissoProprio +
  ChecklistPrivado; TXT.cadastroClienteProprio.
- `/aliada/agenda/compromisso/[id]` (A-23) — rótulo permanente, TXT.clienteProprio na 1ª abertura
  (chave por compromisso), estados + concluir (TXT.conclusaoNaoAtesta), link lista privada,
  compartilhar chegada com endereço privado da ficha.
- `/aliada/mais` — grupos fixos na ordem A1.1; conferência documental só anual pago com 1ª cobrança
  confirmada; benefícios só com `db.portaoGranpaz === "aberto"`; relatórios só plano pago;
  travessia para `/zelo/entrar` destacada e separada do Link de divulgação; Sair → logout() →
  `/aliada/entrar`; pontos de não lido (mural/notificações/solicitações).

## Componente compartilhado da tarefa
- `src/components/aliada-blocos.tsx` (fora de rotas): nomeJanela, inicioJanela, prazoSolicitacao,
  escopoLinhas/rotuloItem, ROTULOS_PRIORIDADE, hashSimples, SECOES_CHECKLIST, gerarItensChecklist,
  alertasDoAcordo, pillEstadoCompromisso, origemSolicitacao, bairroDoImovel (novo),
  clausulasDoAcordo (§37.2 completo), textoAcordoDownload, clientesAtivos.

## Decisões
- **Hidratação/SSR**: todas as telas com `notFound()` por sessão/entidade foram reestruturadas em
  `default export` (só o AppShell) + componente interno que renderiza após a hidratação do store.
  Sem isso, qualquer carga direta de URL devolvia 404 (store persistente não existe no SSR).
  O `notFound()` continua aplicado pós-hidratação (interdição estrutural, nunca botão desabilitado).
- **nomeUsuario** vem de `@/lib/store` (não de utils) — import corrigido em hoje/agenda/conversa.
- A-04: checklist inicial do acordo gerado conforme spec (2 alertas genéricos + prioritários do
  escopo + secundários + nota) em `itensChecklistInicial()`.
- A-10: código simulado de 6 dígitos gerado por sessão e exibido na tela; entrada validada contra ele.
- A-02: bairro exibido via `bairroDoImovel()` (extrai o bairro do endereço; endereço exato só no acordo).
- Aceite/nova versão persistem via `update("acordos", ...)`; contraproposta grava mensagem na conversa.

## Verificação
- `bunx eslint` nos arquivos da tarefa (hoje, atendimento, checklists, compartilhar-chegada,
  solicitacoes/*, cota, conversa, acordo/*, agenda/*, mais, aliada-blocos): **0 erros**.
- `bun run lint` global: restam 4 erros em arquivos FORA desta tarefa — `/aliada/link` (A-46,
  perfil/divulgação) e `/aliada/orcamentos*` (precificação), além de 1 warning em `/zelo/buscar`.
- Smoke test HTTP das 23 rotas: todas 200 (carregamento direto sem 404).
- dev.log sem erros de compilação/execução após os ajustes.

## Pendências
- `/aliada/link` e `/aliada/orcamentos*` com erros de lint pertencem às tarefas de perfil/divulgação
  e precificação (4-b/4-c) — não alterados aqui para evitar conflito.
- Persistência local 24 h das marcações (K52) implementada como estado de tela + gravação no store;
  reconciliação offline item a item é simulada no botão Salvar (ambiente demo, sem backend).
- Mural `/aliada/mural`, perfil, assinatura, carteira etc. são de outras tarefas; links já apontam
  para as rotas do mapa `src/lib/routes.ts`.
