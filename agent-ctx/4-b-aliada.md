# Task 4-b — ALIADA · Carteira, orçamentos, perfil, divulgação e assinatura (29 rotas)

## Escopo
Pacote A-24…A-55: Carteira (4 telas + exportação de dados), Orçamentos (Calculadora Dual,
6 telas), Perfil (9 telas), Link de divulgação, Conferência documental, Nível, Assinatura,
Benefícios (Granpaz), Painel de Autonomia, Avaliações (2 telas) e Relatórios. Herdou arquivos
parciais do agente interrompido (erros de lint: hooks condicionais e import errado) — todos
revisados, corrigidos e completados.

## Estado inicial herdado e correções
O agente anterior deixou 4 erros de lint e 6 erros de módulo TS (imports quebrados). Corrigidos:

- `/aliada/link` — `React.useMemo` chamado após `if (!pro) return null` (hook condicional).
  Reescrito: todos os hooks antes de qualquer retorno; LIVRE mantém prévia explicativa +
  UpsellNotice sem endereço ativo; plano pago mantém slug (slugProfissional), prévia idêntica
  à do visitante (PreviaPublica), compartilhar (navigator.share → clipboard) e TXT.avisoLink.
  **Adição**: card "Atalho pessoal" com o atalho "Contratar um serviço para minha casa
  (ir para o ZELO)" — semanticamente separado do item de captação (ícone de casa, borda
  tracejada), conforme §11.1.
- `/aliada/orcamentos/novo/simplificado` — `React.useEffect` condicional + import de
  `_kit4b` com um `../` a menos (quebraria o build). Reordenado; comportamento intacto.
- `/aliada/orcamentos/novo/detalhado` — mesmos dois defeitos. Reescrito com derivações antes
  dos retornos e **completado**: linhas manuais de E (DualMoneyRange por serviço E no passo de
  custos), sub-perguntas dos E escolhidos no passo de serviços (Select/Stepper por `subPergunta`
  do catálogo, TXT.E8 quando E8), trava D2 estendida a E6 acima de 2 m (RigidBlockAlert),
  validação de faixa por linha antes de avançar/salvar e card de custos operacionais mantido
  no modo só-E (suprimidos apenas os campos exclusivos de limpeza: box, coifa, ilha,
  churrasqueira, guarda-roupas, tipo de piso, forro, vidros e D1–D4).
- `/aliada/orcamentos/page.tsx` — `Badge` usado sem import; `BadgeRegime` importado de
  `@/components/kit` (não existe lá — vive em `_kit4b/compartilhado`). Corrigido.
- `/aliada/orcamentos/[id]/page.tsx` — mesmo defeito de origem do `BadgeRegime`. Corrigido.
- `/aliada/perfil/servicos` — `ConsentBlock` importado de `@/components/kit` (fonte correta:
  `_kit4b/compartilhado`). Corrigido.
- `/aliada/exportar-dados` — `baixarArquivo` importado de `autonomia-blocos` (não existe lá) e
  `pro` possivelmente indefinido dentro da closure de `exportar()`. Corrigido com leitura
  fresca do store por id.
- `/aliada/perfil/limites` — completado com o ChipGroup de EQUIPAMENTOS (A-39 lista equipamentos
  no bloco de insumos; a via de equipamento próprio exige D3 + equipamento declarado).

## Rotas criadas (7 novas)
- `/aliada/nivel` (A-49) — LevelContainer do nível atual, tabela dos 3 níveis com condição,
  motivo registrado quando manual (pro.nivelMotivo + trilha da conta), selo/rótulo factual com
  explicação em um toque (toast) declarando ausência de checagem de antecedentes/biometria,
  TXT de independência nível × conferência, FixedNotice de perda de mérito com 15 dias e
  declaração de que nenhum selo expira nem há rebaixamento por decurso.
- `/aliada/assinatura` (A-50) — plano atual com StatusPill e nível, comparativo dos 3 PLANOS
  (constants) com o atual destacado, TXT.conferenciaLivre exibido quando a conferência não está
  liberada (LIVRE, mensal ou anual sem 1ª cobrança confirmada) + botão demo de confirmação da
  1ª cobrança, card de cobrança quando status atraso/cortesia com tentativas D+1/D+3/D+7 e
  cortesia de 7 dias, regra de não restituição após 7 dias exibida antes da contratação e
  repetida nos 2 modais de cancelamento (cancelamento em 3 toques: botão → Modal →
  ConfirmDanger), arrependimento ≤7 dias com reembolso integral, migração mensal→anual via
  modal com crédito proporcional (anual→mensal informa efeito só ao fim do ciclo). Trocar plano
  grava `plano` (status/experiência/cobrança) e `nivel` (livre=1, pago≥2). Zero linguagem de
  medo ou comparação de segurança.
- `/aliada/beneficios` (A-51) — `notFound()` se `db.portaoGranpaz !== "aberto"` (executa no
  corpo pós-hidratação; AppShell/HydrationGate garante que nunca roda no SSR). Cartão Granpaz
  com TXT.portaoClube, botão "Acessar Granpaz" com chave de uso único e validade textual
  "válida até [hora]" (K.chaveGranpazMin, sem contagem animada), alternador demo dos 4 estados
  (Ativo/Aguardando ativação/Inativo/"Não foi possível verificar agora") e nota de consulta de
  mão única a cada 24 h. Zero vocabulário securitário. Ciclo não anual recebe nota neutra de que
  o clube acompanha o anual.
- `/aliada/autonomia` (A-52) — os 14 blocos de BLOCOS_AUTONOMIA (PRD §70.1) em cartões, contagens
  de solicitações recebidas/aceitas/recusadas/expiradas em janela móvel de 90 dias calculadas
  sob demanda a partir de `db.solicitacoes` (nunca persistidas nem exportadas) e exportação em
  um toque de `painel-autonomia.txt` com os 14 blocos + registros de precificação por regime
  (linhaPrecificacaoPorRegime), contagem global de faixas editadas sobre calculado+misto e nota
  explícita de que contagens não entram no artefato.
- `/aliada/avaliacoes` (A-54) — RatingSummary (limiar de 3), lista de recebidas com as três
  dimensões do contratante, estado de publicação cega ("disponível até" factual, sem contador)
  e PublicReplyBox com resposta única sem edição posterior; seção "Avaliações que você fez" com
  as dimensões profissional→contratante; FixedNotice de permanência.
- `/aliada/avaliacoes/avaliar` (A-53) — acordo concluído elegível (estado concluido/avaliado,
  dentro de 7 dias da conclusão, sem avaliação anterior da profissional), Select do acordo, três
  dimensões (clareza do escopo, respeito, cumprimento do combinado de pagamento) com Estrelas
  1–5, comentário opcional, orientação de atraso por portaria/trânsito e publicação cega:
  `publicadaEm` gravado só quando o contratante já avaliou o mesmo acordo; caso contrário a
  listagem resolve por 7 dias. EmptyState quando nada é elegível (clientes próprios nunca geram
  avaliação).
- `/aliada/relatorios` (A-55) — LIVRE: apenas UpsellNotice com lista objetiva. Pago: período
  30/90/365 dias sobre acordos concluídos (data, faixa de valor, primeiro nome, bairro via
  extrairBairro), total do período, tabela com `max-h-96 overflow-y-auto` e exportação JSON
  "para contador" com a supressão estrutural declarada (zero logradouro/número/complemento/
  telefone em lote).

## Complemento em rota existente
- `/aliada/perfil/regulados` (A-41) — adicionado "Simular resultado da fila (demo)" por licença
  (alterna em_analise → conferida → rejeitada com motivo específico), fechando o requisito do
  botão demo de estado; o estado de E7/E9 continua derivado de `filaLicencas` + `servicos`,
  com indisponibilidade até conferência humana e avisos de 30 dias/eliminação e não certificação
  de competência já presentes.

## Padrões aplicados
- Todas as páginas `'use client'` com `AppShell app="aliada"`; corpo renderiza após hidratação;
  `notFound()` só pós-hidratação (beneficios; conferencia e carteira/[id] já seguiam o padrão).
- Nenhum hook condicional em nenhum arquivo do pacote (lint `rules-of-hooks` limpo).
- Microcopy verbatim de `TXT.*` (avisoLink, carteiraCheia, carteiraContador, cadastroClienteProprio,
  clienteProprio, manualPuro, pisoEquipamento, D2, E8, referencias, naoCustodia, portaoClube,
  conferenciaLivre, acessoAcordo); prazos sempre factuais, sem contador animado, sem cor de urgência.
- Interdições preservadas: zero endereço em cartão de orçamento, zero credencial/visita/sinal,
  zero QR/Pix copia-e-cola, zero campo de antecipação, contagens de recusa não persistidas,
  zero vocabulário securitário (varredura manual nos textos novos).
- Validações com erro abaixo do campo; alvos ≥44px; listas longas com `max-h-96 overflow-y-auto`.

## Verificação
- `bun run lint` → **0 erros** no pacote (o único warning restante é de `/zelo/buscar`, arquivo
  do agente 6, fora do escopo).
- `bunx tsc --noEmit` → zero erros de resolução de módulo/exports nos arquivos do pacote
  (erros TS2307 restantes são dos imports `_components` de `/zelo`, do agente 6; erros TS18048
  de estreitamento pós-guard existem no código herdado e não afetam execução).
- Smoke test HTTP das 29 rotas → todas 200; `dev.log` sem erro de compilação.

## Pendências / observações
- `/aliada/nivel` não tinha entrada no menu "Mais" (arquivo do agente 4-a, não editado); o
  acesso foi garantido por card "Ver nível e selos" dentro de `/aliada/assinatura`.
- O contador público `clientesAtendidos`/`avaliacoesCount` do seed é estático; a avaliação de
  contratante não incrementa o contador do alvo (fora do escopo desta tela).
- `/aliada/mais` já apontava para todas as rotas criadas; nenhuma rota nova precisou de mapa
  adicional em `routes.ts`.
