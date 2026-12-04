# Task 8 — Painel administrativo (AD-01…AD-24)

## Escopo
Superfície completa da administração: AD-01 entrada com 2FA, AD-03 dashboard, AD-04 fila de
conferência documental (K70), AD-05 licenças, AD-06 denúncias, AD-07 moderação de avaliações e
recomendações (K63), AD-08 atendimento, AD-09 catálogo, AD-10 planos, AD-11 portão do clube,
AD-12 cache, AD-13 auditoria de ordenação, AD-14 financeiro, AD-15 autonomia agregado, AD-16
trilha (K66), AD-17 mural, AD-18 incidentes (K69), AD-19 administradores (K68), AD-20 nível de
destaque (K67 motivo obrigatório), AD-21 registro protegido, AD-22 coeficientes, AD-23 pesos
(soma ≠ 100% bloqueia) e AD-24 demanda reprimida.

## Estado encontrado
As 23 rotas já existiam (sem registro em agent-ctx), com infraestrutura local em
`src/app/admin/_admin/`: `guard.tsx` (AdminGuard pós-hidratação com notFound(), useAdminAtual,
gravarTrilha, RodapeInterdicoes, useLocalState), `admin-table.tsx` (K65 AdminTable genérica),
`guarded-queue-card.tsx` (K70), `motive-required-select.tsx` (K67), `two-person-approval.tsx` (K68),
`incident-card.tsx` (K69), `audit-trail-drawer.tsx` (K66). Revisão completa contra a A9 do documento
UI/UX + PRD §§9/12/64/70 — nenhuma rota faltante; todos os painéis têm AdminShell + AdminGuard +
trilha em toda ação + rodapé obrigatório de interdições.

## Correções aplicadas (bugs reais de runtime encontrados na revisão)
1. **`/admin/catalogo`** — `useApp` usado sem import (TS2304 → **ReferenceError** ao abrir a
   tela). Import adicionado.
2. **`/admin/catalogo`** — linhas da tabela eram `CatalogoItem` puro, sem `id`
   (AdminTable exige `T extends { id: string }`): `key={l.id}` ficava `undefined` para todas as
   linhas (React keys duplicadas, ordenação quebrada). `lista` agora produz
   `CatalogoItem & { id: string }` com `id = codigo`; colunas retipadas.
3. **`/admin/pesos`** — `PublicacaoPesos` sem `id` (mesmo problema de keys/ordenação). Interface
   recebeu `id` e a publicação grava `id = versao`.
4. **`/admin/demanda-reprimida`** — linhas `{ regiao, servico, pedidos }` sem `id`. Agora mapeadas
   com `id = regiao::servico` antes da tabela.

## Conformidade verificada (A9 + PRD)
- **AD-01/02** entrada: papel + 2FA simulado (código no painel), provisionamento de exatamente 2
  fundadoras declarado, trilha de sessão. **AD-03** dashboard: resumo por área, participação do
  anual com alerta 35%/teto 40% (§51.3), links filtrados por papel, indicadores-zero.
- **AD-04** K70: documento + foto lado a lado, prazos 24/48 h úteis, rejeição com motivo
  tipificado + justificativa, reenvio em um toque, taxa de rejeição com alerta em 20%; recusa na
  origem para LIVRE/experiência declarada (item não chega à fila). **AD-05** licenças: declaração +
  documento + conferência de existência e autenticidade aparente, sem certificação de competência.
- **AD-06** denúncias: bloqueio cautelar bilateral, preservação nominal por par, 24 h úteis, zero
  mediação de conflito em curso. **AD-07** K63: cinco motivos tipificados, crítica legítima não
  removível a pedido, trilha imutável.
- **AD-08**: filas por assunto, triagem §56.2 com motivo registrado, texto fixo de zero chamado de
  pendência de pagamento e zero bloqueio por inadimplência.
- **AD-09**: classificação obrigatória (campo sem classificação não publica), teste de simetria
  com badge de defeito bloqueante, criação/alteração/desativação sincronizadas nos dois cadastros.
- **AD-10**: estados de plano, cupons, alerta de assinantes impactados e contribuição líquida
  perdida. **AD-11**: quatro condições cumulativas do portão com histórico e bloqueio de menção.
- **AD-12**: intervalo evento→descarte, alerta acima de 5 s, incidente nomeado (K69 integrado).
- **AD-13**: reconstrução amostrada, comparação com a fórmula publicada, divergência bloqueante,
  registro trimestral. **AD-14**: receita bruta → impostos → cobrança → custo do parceiro →
  contribuição líquida por tipo de pagante, participação anual com alerta/teto.
- **AD-15**: mesmos indicadores do Painel de Autonomia em agregado, texto fixo de ZERO
  desagregação por profissional. **AD-16** K66: imutável, guarda de 5 anos, drawer por entrada.
- **AD-17**: título ≤80, texto ≤1500, público-alvo obrigatório, filtro por assinatura exigido em
  aviso de pesos/coeficientes, validade. **AD-18** K69: indicador-zero, responsável nomeado,
  bloqueio de publicação até correção.
- **AD-19** K68: papéis, 2FA obrigatório para topo, criação de topo só com aprovação conjunta;
  matriz de papéis respeitada (Financeiro não modera, Suporte não altera nível etc.).
- **AD-20** K67: motivo obrigatório da lista pré-aprovada do §9.2 + justificativa para "Outro",
  grava `nivelMotivo` + trilha — única exceção auditável de alteração manual.
- **AD-21**: exige vínculo a denúncia aberta + justificativa; consulta sem vínculo bloqueada.
- **AD-22**: tabela versionada, parecer obrigatório, aviso de 30 dias, zero derivação de dados de
  outras profissionais/regionais. **AD-23**: soma ≠ 100% **bloqueia** a publicação + parecer +
  aviso e-mail/mural + vigência. **AD-24**: agregado anônimo, texto fixo de zero argumento de
  venda de assinatura.
- **Redação obrigatória em todas as telas** (rodapé `RodapeInterdicoes` presente nas 22 telas
  internas): nenhum painel exibe checklist/notas/carteira/endereço privado/telefone de não-usuário/
  métrica de prontidão, não altera faixa/janela, não suspende nem pune por recusa ou nota.

## Verificação
- `bun run lint` → exit 0, **0 erros e 0 warnings**.
- `bunx tsc --noEmit` → **zero erros** em `src/app/admin/**` após as correções.
- Smoke test HTTP das 23 rotas `/admin/*` → todas 200; `dev.log` sem erro de compilação
  (o dev server foi reiniciado em background após queda).
- Visibilidade por papel: itens fora do papel não aparecem no menu nem nos links do dashboard
  (`verificarAcessoAdmin`) e a rota responde **404 estrutural** via `AdminGuard`/`notFound()`
  (nunca botão desabilitado).

## Pendências
- Nenhuma bloqueante. Ações de fila (conferir/rejeitar/triagem/moderar) atualizam o seed em
  memória local (zustand persist) — coerente com o restante da demonstração.
