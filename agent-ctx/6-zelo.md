# Task 6 — ZELO módulo do contratante (37 rotas)

## Escopo
Telas Z-01…Z-30 do módulo do contratante (ZELO): busca com composer em passos, resultados com
motor de busca, relaxamento progressivo, perfil público Estágio 1, seleção/revisão/envio,
solicitações/desistência, conversa, acordo (13 cláusulas + aceite + download), atendimento,
quitação declaratória, divergência, cancelamento, avaliação cega, favoritos/recontratação,
recomendações (fase 2), pedidos em aberto (fase 2), imóveis, mais, perfil e páginas compartilhadas
da conta (C-18…C-29).

## Estado final
- **Concluído.** Todas as rotas `/zelo/*` do mapa `routes.ts` existem, compilam e respondem 200.
- `bun run lint` → **0 erros, 0 warnings** no projeto inteiro (o warning antigo de
  `/zelo/buscar` — diretiva eslint-disable sem uso — foi eliminado pelo comentário de código
  que substituiu a diretiva).
- `bunx tsc --noEmit` → **zero erros TS em `/zelo/*`** (e zero TS2307 de módulo no projeto).

## Componentes locais
`src/app/zelo/_components/` (pasta privada, sem rota): `pedido.ts` (contraproposta, disponivelAte,
horasDesde, nomeJanela, lerResultadosUltimos, perfilIndisponivel, hojeISO, bairroDoImovel,
cidadeUFDoImovel), `kit-extra.tsx` (PropertySummary, PartialResultNotice K46, AgreementViewer K55,
VersionDiff K56, ElectronicAcceptSheet K57, DeclaratoryPaymentPanel K59, DivergenceComposer K60,
BlindReviewForm K61, RecommendationComposer K64, BadgeFase2, ChavePixTextoPlano, ETIQUETAS_RECOMENDACAO),
`imovel-form.tsx` (form completo §66.1 + validação), `clausulas.ts` (13 cláusulas §37.2 + download .txt),
`resultado-card.tsx` (cartão de busca), `estrelas.tsx`.

## Correções desta rodada final
1. **`/zelo/atendimento/[id]` (Z-19)** — variável `contratante` usada sem existir
   (TS2304; ReferenceError em runtime ao abrir qualquer atendimento). Substituída por
   `db.sessao?.userId` com mesma semântica (EmptyState se o acordo for de outra conta).
2. **`/zelo/buscar/selecao`** — `onChange={setJanela}` com tipo incompatível no WindowPicker
   (TS2322); corrigido com cast local.
3. **`/zelo/notificacoes`** — acesso a `notificacoesPrefs` inexistente no tipo `Contratante`
   (TS2339); trocado por extensão local `ComPrefs` (runtime já era seguro; types.ts intacto).
4. **`/zelo/_components/resultado-card`** — estreitamento TS18048 em `imovelAreaM2`; substituído
   por variável com default 0.
5. **`/zelo/ajuda`** — termo proibido "velocidade de resposta" no texto da tela, inclusive em
   negativa (léxico §4/UI-UX A11); substituído pela forma canônica "rapidez de retorno".
6. Dev server estava fora do ar no início desta rodada; reiniciado em background e todas as
   rotas revalidadas por HTTP.

## Rotas e conformidade com a especificação (A7 UI/UX + PRD)
- **Z-01/Z-05…Z-09** `/zelo/buscar` + resultados/criterios/relaxamento — composer em passos,
  motor `buscar`/`buscarComRelaxamento`, folha de critérios com pesos 35/30/20/15 e filtro
  "documento conferido" desativado por padrão, 4 passos de relaxamento, parcial >3 s (K46) e
  zero após 4 passos com lista de espera e pedido em aberto, sem argumento de venda.
- **Z-10** `/zelo/p/[slug]` — prévia/página pública com rótulo factual ou selo, faixa publicada,
  contador com ≥3, TXT.estagio1.
- **Z-11/Z-12** seleção (0 de 3 por horário, quarta bloqueada) e revisão/envio (validação
  completa `validarSubmissao`, aviso de estimativa repetido, aceite de prioridades).
- **Z-14/Z-15** `/zelo/solicitacoes` + `[id]` — grupos por estado, prazo factual "disponível até"
  sem contador nem cor de urgência, contraproposta aceitável/recusável (rodadas ≤2), conversão em
  acordo com Pagamento + Conversa; aceite bilateral libera contato só depois.
- **Z-16** desistir — confirmação + redirecionamento a alternativa compatível (resultados da
  mesma busca), sem consumir cota, texto de zero penalidade.
- **Z-17** conversa — TXT.chatCredenciais fixo, só texto (zero anexo), bloqueio heurístico sem
  gravação, somente leitura após cancelamento precoce.
- **Z-18** acordo — 13 cláusulas (imutáveis 1–13, personalização só 2/6), K57 com declaração de
  meio não qualificado, download .txt (5 anos), VersionDiff, TXT.naoCustodia, MoneyHighlight.
- **Z-19** atendimento — endereço/contato só pós-aceite bilateral, K38 StateTimeline, declaração
  de conclusão a partir do início da janela com TXT.conclusaoNaoAtesta, não comparecimento com
  contestação em 48 h, ocultação silenciosa em cancelamento anterior.
- **Z-20** quitação — MoneyHighlight 32 px → TXT.instrucaoQuitacao → chave em texto plano +
  "Copiar Chave" (sem QR/string copia-e-cola/link bancário) → "Pagamento Realizado" → K59
  declaratório (5 estados) → TXT.naoCustodia; zero comprovante.
- **Z-21** divergência — K60, aviso 48 h, composição 5 dias, desfecho opcional, zero restrição
  por inadimplência declarada.
- **Z-22** cancelamento — antes da data vs após início da janela, política civil das partes
  (cláusula 6), plataforma não cobra/não decide, ocultação ≤60 s silenciosa + conversa só leitura.
- **Z-24** avaliar — K61 cega (3 dimensões + comentário), orientação de atraso por
  portaria/elevador/trânsito informativa, publicação simultânea ou 7 dias, média pública só ≥3.
- **Z-25/Z-26** favoritos (50; "Indisponível no momento" sem revelar motivo; profissional nunca
  notificada) + recontratação em 2 toques reaproveitando imóvel/escopo com revalidação
  obrigatória (`bloqueiosRigidos` + `validarSubmissao`; RigidBlockAlert e nenhuma trava relaxada).
- **Z-27** recomendações (fase 2) — K64 com etiquetas de lista fechada, ≤200 caracteres,
  autorização nominal DESMARCADA por padrão, agregado sem autorização, revogação em 1 toque (60 s).
- **Z-28/Z-29** pedidos em aberto (fase 2) — até 3 ativos, 1 por imóvel, validade factual
  (7 dias ou 2 h antes), seleção de até 3 candidaturas, zero valor de candidata e zero leilão.
- **Z-30** restrição cautelar — texto neutro coberto pela tela de denúncia/segurança (canal C-28).
- **Z-02/Z-03/Z-04** imóveis — contador "X de 10 ativos", ficha completa §66.1 editável,
  desativação com ConfirmDanger, zero credencial/foto; retrato enviado sem endereço exato.
- **Z-menu** `/zelo/mais` — grupos fixos com pontos de não lido (mural/notificações), travessia
  "Sou profissional (ir para a ALIADA)" destacada, separada e sem troca de sessão automática.
- **Z-conta** `/zelo/perfil` — nome de exibição, telefone, forma de pagamento habitual, insumos,
  convivência; CPF mascarado; PJ com razão social e CNPJ mascarado; patch espelha users +
  contratantes.
- **Compartilhadas** C-18…C-29 (seguranca-conta, excluir-conta, cidade-uf, ajuda, fale-conosco,
  mensagens via notificacoes, mural, direitos, denuncia, emergencia) — todas presentes.

## Verificação
- `bun run lint` → exit 0 (sem erros nem warnings).
- `bunx tsc --noEmit` → nenhum erro em `src/app/zelo/**` (nem nos `_components`).
- Smoke test HTTP: 37 rotas `/zelo/*` → todas 200; `dev.log` sem erro de compilação.
- Varredura de léxico proibido nas telas ZELO → limpa (exceção corrigida em `/zelo/ajuda`).

## Pendências
- Nenhuma bloqueante. Notas de fase: recomendações e pedidos em aberto permanecem rotulados
  "Fase 2" com publicação condicionada (conforme §47.2/§32 — não ativados no lançamento).
- Contadores do seed (clientesAtendidos/notaMedia) são estáticos; avaliar contratante grava
  `Avaliacao` e publica cega, sem recalcular a média publicada (fora do escopo da tela).
