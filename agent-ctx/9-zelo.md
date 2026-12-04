# Tarefa 9 — Telas compartilhadas ZELO faltantes

Agente: 9 (telas compartilhadas ZELO)
Data: 2026-11-19 (sessão)

## Rotas criadas (6)

| Rota | Telas da especificação | Base (espelho ALIADA) |
|---|---|---|
| `src/app/zelo/aceite/page.tsx` | C-16/C-17 — Aceite de Termos e Privacidade | `src/app/aliada/aceite/page.tsx` |
| `src/app/zelo/recuperar/page.tsx` | C-10/C-11 — Recuperar senha | `src/app/aliada/recuperar/page.tsx` |
| `src/app/zelo/aparelho-novo/page.tsx` | C-12 — Aparelho novo | `src/app/aliada/aparelho-novo/page.tsx` |
| `src/app/zelo/conta-suspensa/page.tsx` | C-21 — Conta indisponível | `src/app/aliada/conta-suspensa/page.tsx` |
| `src/app/zelo/mensagens/page.tsx` | C-24 — Minhas Mensagens | `src/app/aliada/mensagens/page.tsx` |
| `src/app/zelo/cadastro/page.tsx` | C-04 (PF, 6 passos) + C-05 (PJ, 7 passos) | novo, padrões de `aliada/cadastro` |

## Correção em arquivo compartilhado

- `src/lib/routes.ts`: removida a linha duplicada `{ path: "/aliada/atendimento", ... }`; mantida apenas `/aliada/atendimento/[id]` (que é a rota existente em disco). Verificado `/aliada/atendimento/xpto` → 200.

## Decisões de implementação

### /zelo/aceite (C-16/C-17)
- Mesma mecânica da ALIADA: duas telas distintas (Termos passo 1, Privacidade passo 2), `ConsentBlock` local com textarea rolagável, aceite só habilita após rolar até o fim, `ToggleDeclaracao` desmarcado por padrão.
- Registro com data/hora (`nowISO` → `dataHoraBR`), origem de rede e versão, gravado em `trilha` + `termos { zelo, privacidade_zelo }` em `contratantes` e `users`.
- Sem sessão → convite para `/zelo/entrar`; já registrado → card informativo + `/zelo/buscar`; pós-registro → card com data/hora/versões/origem + `/zelo/buscar`.
- Documentos ZELO (Termos do contratante e Privacidade) escritos para a aplicação do contratante, com referência ao texto integral público em `/publica/termos` (aba ZELO) — links clicáveis abaixo do bloco e na tela "já aceitos".
- Versões `v2.1-2026-11-01`, iguais ao seed (`termosV`) para não divergir das contas demo.

### /zelo/recuperar (C-10/C-11)
- Procura conta apenas em `db.contratantes` ("Não encontramos conta de contratante com este e-mail").
- Link exclusivo ao e-mail confirmado, validade `K.linkValidadeMin` (15 min); estados: solicitar → enviado → definir → concluído; "Ver como fica um link expirado" → nova solicitação anula o anterior.
- Nunca SMS — texto verbatim mantido. Redefinição grava senha + zera `falhasLogin` + limpa `bloqueadoAte` em `contratantes` e `users`. Inclusão: limpar `bloqueadoAte` também restaura contas bloqueadas por falhas (melhoria sobre a espelho, coerente com C-18).
- Destinos `/zelo/entrar`; `TXT.emergencia` mantido.

### /zelo/aparelho-novo (C-12)
- Espelho direto com marca ZELO (assunto do e-mail de alerta "novo acesso à sua conta ZELO"), "Fui eu / Não fui eu", sessão de 30 dias, proteção por conta (10 falhas → 30 min), links para `/zelo/entrar` e `/zelo/recuperar`.

### /zelo/conta-suspensa (C-21)
- Texto neutro, sem motivo. Canal de contestação `contestacao@zelo.demo`, resposta final em até `K.respostaContestacaoDias` (10) dias úteis, sem efeito suspensivo, sem instância interna.
- Registros sob prazo legal (acordos 5 anos, aceites 5 anos, acesso 6 meses). Renderiza fora do shell (`Providers` + `HydrationGate app="zelo"`).

### /zelo/mensagens (C-24)
- `useContratanteAtual()` no lugar de `useProfissionalAtual()`; `AppShell app="zelo"`; estados via `StatusPill` (enviada/em_analise/concluido); detalhe em `Modal` com protocolo; vazio com ação para `/zelo/fale-conosco`; link "Enviar nova mensagem" → `/zelo/fale-conosco`.

### /zelo/cadastro (C-04/C-05)
- `'use client'`, `Providers` + `HydrationGate app="zelo"` (sem AppShell), `WizardProgress`.
- **Passo 0**: `Segmented` "Pessoa física" / "Pessoa jurídica" + resumo da trilha escolhida + "Começar cadastro". "Voltar" no passo 1 volta ao passo 0 ("Trocar tipo de conta"); campos comuns (contato, cidade, senha, aceites) são preservados ao trocar o tipo; aceites são rearmados.
- **PF — 6 passos**: 1 identificação (nome completo, nome de exibição, CPF com `validarCPF` + `maskCPF`, nascimento com `maiorDeDezoito` — menor bloqueado com texto canônico "O ZELO é para maiores de 18 anos. Não há papel para menores..."); 2 contato (e-mail + código de 6 dígitos simulado exibido em `FixedNotice` como "Código de demonstração", telefone mascarado + código, reenvio anula o anterior); 3 cidade/UF (`Select` com `UFS` de `zelo/_components/uf-lista`); 4 senha (`forcaSenha` no help, ≥8, confirmação); 5 Termos ZELO; 6 Privacidade — ambos com `Consentimento` local (textarea rolagável) e **checkbox nativo desmarcado por padrão**, liberado só após rolar (mesma regra do aceite).
- **PJ — 7 passos**: passo 1 empresa (razão social, nome de exibição, CNPJ com `validarCNPJ` + `maskCNPJ`); passo 2 responsável legal (CPF com `validarCPF`, nascimento ≥18 — menor bloqueado); depois os mesmos passos de contato/cidade/senha/termos/privacidade (total 7). Os 4 campos pedidos (`razao_social`, `cnpj_empresa`, `cpf_responsavel`, `data_nascimento_responsavel`) ficam na trilha PJ; `nomeCompleto` da conta = razão social (mesmo padrão do seed `con_solar`), `cpf`/`nascimento` da conta = dados do responsável.
- **Criação de conta**: `User` + `Contratante` (`tipoPessoa`, PJ com `razaoSocial`/`cnpjEmpresa`/`cpfResponsavel`/`nascimentoResponsavel`), `termos: { zelo: v2.1-2026-11-01, privacidade_zelo: v2.1-2026-11-01 }`, `login(id, "contratante", "zelo")` → `router.replace("/zelo/buscar")`.
- **Trava anti-autocontratação**: quando o documento digitado (PF) ou o do responsável (PJ) tem `validarCPF` válido e já existe em `db.profissionais`, um `WarningCard` explicativo aparece no passo de identificação informando que, no envio do primeiro pedido dirigido a esse perfil de profissional, o envio é bloqueado com aviso explicativo — o cadastro NÃO é bloqueado. O bloqueio efetivo na submissão de pedidos já existe em `/zelo/buscar/revisao` (`contratante.cpf === pro.cpf` → `RigidBlockAlert` "Você não pode solicitar serviço para si mesma", aparelho não banido), sem necessidade de editar aquela tela.
- Campos com `Field`/`Input`, erros sempre abaixo do campo, alvos ≥44/48 px (Botões do kit 48 px, checkbox em label min-h 44 px), `Segmented`/`Select` do kit, sem placeholder como rótulo, zero degradê, texto sentence case.

## Verificação

- `bun run lint` → **0 erros** (exit 0, todo o projeto).
- Dev server na porta 3000 (relançado em background; o servidor automático estava fora do ar neste ambiente — `dev.log` mostra compilação limpa, sem erros):
  - `GET /zelo/aceite 200` · `GET /zelo/recuperar 200` · `GET /zelo/aparelho-novo 200` · `GET /zelo/conta-suspensa 200` · `GET /zelo/mensagens 200` · `GET /zelo/cadastro 200`
  - Regressão: `GET /zelo/entrar 200` · `GET /aliada/atendimento/xpto 200` (pós-fix de routes.ts).

## Pendências / notas para próximos agentes

- `ROTAS` em `src/lib/routes.ts` não lista `/zelo/recuperar`, `/zelo/aparelho-novo` nem `/zelo/conta-suspensa` (também não lista as equivalentes da ALIADA) — essas telas renderizam o próprio h1 sem AppShell, portanto o título do header não se aplica. Mantive igual à ALIADA; se o time quiser título no mapa, basta acrescentar as três linhas.
- Contas criadas na tela de cadastro entram já com os dois aceites registrados (mesma versão do seed), então o fluxo `/zelo/aceite` só é alcançado removendo os termos da conta (sessão sem aceite) — comportamento idêntico ao da ALIADA.
