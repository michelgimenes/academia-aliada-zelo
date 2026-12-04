# ADENDO — ALIADA · ZELO

**Documento único e permanente de inclusões, mudanças e alterações não previstas, omitidas ou erradas na documentação original.**

Documentos de origem (os três únicos considerados "documentação original"):

1. `upload/ALIADA — ZELO (PRD v1.00 Canônica).md`
2. `upload/ALIADA — ZELO (DOCUMENTO UI UX).txt`
3. `upload/ALIADA — ZELO (Diretrizes de Marca, Cores e Estilo v1.0).txt` (versão interna: 2.0)

Regras de vigência deste ADENDO (padrão para todas as tarefas, a partir de 19/11/2026):

- **Este ADENDO é a fonte única** de inclusões, mudanças ou alterações que os três documentos de origem não previram, omitiram ou definiram com erro. Onde os documentos de origem definem corretamente, o item vai para o Plano de Correções (falha de implementação), nunca para cá.
- **Formato de changelog**: cada entrada tem versão, data, itens numerados `AD-n` (numeração estável, não reutilizada), o que se define, o que se corrige e o status de implementação.
- **Formato de arquivo: sempre `.md`.** Nunca gerar `.pdf`, `.doc` ou `.docx` para qualquer documento deste projeto (ADENDO, planos, relatórios).
- Se um item deste ADENDO conflitar com um documento de origem, **vale este ADENDO** para o item em questão (é assim que erros pontuais são corrigidos sem reescrever os documentos de origem).

---

## [1.1.0] — 2026-11-19

Encontrados durante os testes do plano de correções UI/UX (passo 5).

### Omissões definidas

**AD-8 — Hierarquia de títulos por tela (um único `h1` em toda tela)**

Os documentos de origem definem as anatomias de cabeçalho (K02: H1 raiz, H2 detalhe…) e a tipografia de título de tela (`font.size.titulo2`), mas **não definem a hierarquia de títulos HTML do conteúdo** (o cabeçalho K02 não é um `<h1>`). Fica definido:

- Toda tela tem **exatamente um `h1`** no conteúdo.
- Telas raiz do TabBar: `h1` visível no conteúdo (ex.: "Agenda", "Carteira"); o header mostra a marca (K02 H1 raiz), sem título repetido.
- Telas de detalhe: título visível no header (K02 H2) e `h1` **visualmente oculto** (`sr-only`) no conteúdo com o mesmo título — o h1 permanece para leitores de tela; nada se repete visualmente.
- Telas de menu ("Mais"): `h1` sr-only com o título da rota.
- Referência canônica dos títulos: mapa de rotas (`src/lib/routes.ts`).
- Status: **implementado** (23 telas corrigidas: 21 ALIADA + 2 ZELO; agenda e telas que já tinham h1 visível permanecem como estão).

### Erros da documentação corrigidos

**AD-9 — Texto corrompido na definição do K07 (`ContextSessionHeader`)**

- **Como está na documentação original** (Documento UI/UX, linha do K07): `"Cliente ZELO" vs "Cliente próprio — fora do ZELO";后者 permanente` — caracteres chineses ("后者", "este último") vazaram no texto em pt-BR.
- **Como deve ser**: `"Cliente ZELO" vs "Cliente próprio — fora do ZELO"; o rótulo de origem é permanente` (não muda durante a sessão/acordo).
- Status: **vigente por este ADENDO** (os arquivos de origem não são editados); implementação já usa rótulo de origem permanente.

### Governança (novo padrão do projeto)

**AD-10 — Padrão documental do projeto**

- Todo documento de governança (ADENDO, planos de correção, relatórios de revisão) é escrito em **Markdown `.md`**, salvo em `download/`, no formato de changelog deste arquivo.
- Proibido gerar `.pdf`, `.doc` ou `.docx` para documentação do projeto; versões anteriores nesses formatos são consideradas obsoletas e foram removidas.
- `ADENDO.md` e `Plano-de-Correcoes-UI-UX.md` são **arquivos únicos**: não se criam cópias paralelas com outro nome ou formato; novas entradas são acrescentadas ao mesmo arquivo como nova versão de changelog.

---

## [1.0.0] — 2026-11-19

Encontrados na revisão de UI/UX solicitada em 19/11/2026.

### Omissões definidas

**AD-1 — Grade Mensal da agenda (nova aba, complementa A-19/A-20)**

A documentação define a Grade semanal (A-19), a lista de compromissos (A-20) e os dias bloqueados como formulário na tela Regras (A-21, §21.1), mas **não existe definição de visão mensal**. Fica definido:

| Aspecto | Definição |
|---|---|
| Acesso | Terceira aba da Agenda (`/aliada/agenda`): Grade · Compromissos · **Mês**. Nenhuma rota nova; sem item novo no TabBar. |
| Anatomia | Cabeçalho do mês com navegação anterior/próxima e botão "Mês atual"; grade de 7 colunas iniciando em domingo, rótulos idênticos aos da Grade semanal (`Dom…Sáb`). |
| Célula de dia | Número do dia; marcação visual de bloqueio (fundo neutro + rótulo "Bloqueado"); pontos coloridos por origem de compromisso (violeta = Cliente ZELO; âmbar = Cliente próprio); célula do dia atual com contorno violeta e rótulo "Hoje". |
| Interação | Toque na célula abre diálogo do dia: estado (Liberado/Bloqueado), janelas declaradas do respectivo dia da semana, compromissos do dia com link, e ação única **"Bloquear este dia" / "Liberar este dia"**. |
| Regra de dados | Bloqueio/liberação grava em `agenda.diasBloqueados` (mesma fonte de verdade de A-21), com registro anterior → novo (§21.1). Nunca afeta acordos já confirmados. |
| Aviso | Exibe o mesmo aviso permanente de A-19 ("Você define. Pode mudar quando quiser. Não há punição por ficar indisponível."). |
| Acessibilidade | Células são botões com rótulo acessível ("19 de novembro, liberado"); estado nunca comunicado só por cor (rótulo textual "Bloqueado"/"Hoje"). |

Status: **implementado e verificado em navegador** (bloquear dia, liberar dia, persistência e registro §21.1 conferidos).

**AD-2 — Ponto de entrada permanente da Sessão privada externa (complementa A-22)**

A documentação define a tela A-22, mas **não define onde fica o acesso quando a lista de compromissos não está vazia** (o único ponto definido era o estado vazio de A-20). Fica definido:

- A aba Compromissos exibe **sempre** um botão "Registrar sessão privada" no cabeçalho da aba, em qualquer plano (LIVRE, PRO Mensal, PRO Anual — §45.1 não restringe por plano).
- A aba Grade mantém o acesso existente ("Registrar sessão com cliente próprio").
- O estado vazio de A-20 continua com sua ação própria; quando há compromissos, o botão do cabeçalho garante o acesso sem depender do estado vazio.

Status: **implementado e verificado** (testado nos planos LIVRE e PRO Anual).

**AD-3 — Rótulo relativo de data "Hoje" (novo padrão de exibição)**

A documentação não define rótulos relativos de data. Fica definido:

| Local | Regra |
|---|---|
| Aba Compromissos (A-20) | Quando a data do compromisso é o dia atual, exibir **"Hoje · 19/11/2026"** (rótulo "Hoje" em destaque violeta, seguido da data absoluta). Datas futuras/passadas mantêm apenas a data absoluta. |
| Grade Mensal (AD-1) | Célula do dia atual recebe rótulo "Hoje" além do contorno. |
| Tela Hoje (A-01) | A linha de data acima da saudação passa a exibir **"Hoje · data por extenso"**. |
| Regra geral | "Hoje" é sempre acompanhado da data absoluta (nunca substitui). Fuso de referência: `America/Sao_Paulo` (P2 do PRD). |

Status: **implementado e verificado**.

**AD-4 — Variante de quebra do SegmentedControl (complementa K15)**

K15 não define comportamento para conjuntos de opções que excedem a largura da tela (ex.: 7 dias da semana em 320–375 px). Fica definido:

- Propriedade `wrap`: quando ativa, o controle distribui as opções em múltiplas linhas com colunas de largura mínima de 72 px (`auto-fit`), sem corte de rótulo e sem rolagem horizontal.
- Uso obrigatório no formulário não-drag da Grade semanal (campo "Dia da semana", 7 opções).
- Alvo de toque por opção permanece ≥ 44 px.

Status: **implementado e verificado** (375 px: 2 linhas de 4 colunas de ~80 px, nenhum rótulo cortado).

**AD-6 — Offset do cabeçalho de sessão (complementa K07)**

K07 define `position: sticky`, mas não define o offset quando existe AppHeader fixo. Fica definido: o `ContextSessionHeader` cola em `top: 58px` (56 px do AppHeader + 2 px da faixa de marca), nunca sob o AppHeader.

Status: **implementado e verificado**.

**AD-7 — Coexistência marca no header × marca na sidebar (complementa K02/RN-R03)**

K02 define as anatomias do AppHeader e RN-R03 define a sidebar de 240 px no desktop, mas **nenhum documento resolve a duplicação visual da marca quando ambos estão visíveis**. Fica definido:

| Contexto | Marca |
|---|---|
| < 1024 px (sem sidebar) | Marca visível no AppHeader (H1 raiz). |
| ≥ 1024 px (com sidebar) | Marca **apenas na sidebar**; AppHeader omite a marca. |

Esta regra não altera as anatomias de K02; apenas elimina a segunda instância da marca em desktop.

Status: **implementado e verificado** (1440 px: marca 0× no header, 1× na sidebar).

### Erros da documentação corrigidos

**AD-5 — Grade semanal: especificação de breakpoint inviável (corrige A-19)**

A-19 define o bloco de janela com controles inline e "7 colunas (≥ 900 px)". Revisão de UI/UX demonstrou que **a especificação comete um erro**: entre 900 e 1280 px, 7 colunas não comportam controles inline de 44–48 px + sidebar de 240 px sem transbordar conteúdo (o defeito de UI relatado — cards mais estreitos que o mobile e elementos saindo do contêiner — decorre diretamente desse erro de especificação). Fica definido:

- Em qualquer largura, o bloco de janela exibe **resumo factual**: nome da janela, "Início 08:00 · Duração 4 h" e "Meio período: Sim/Não" — texto com quebra livre, sem controles inline de largura fixa.
- Edição completa (início preferido, duração, meio período) acontece **no formulário não-drag** (diálogo), pré-preenchido pelo bloco tocado — o formulário equivalente já obrigatório por A-19 passa a ser também o formulário de edição.
- Remoção por ícone dedicado no cabeçalho do bloco, com confirmação crítica.
- **Alteração da especificação**: substitui "7 colunas (≥900 px)" por "7 colunas (≥1280 px)"; abaixo disso, carrossel por dia com cards de 230 px (mesma largura do mobile).

Status: **implementado e verificado** (1440 px: 7 colunas, zero transbordo; < 1280 px: carrossel de cards de 230 px).

---

## [1.2.0] — 2026-11-19

Encontrados na reavaliação de UI/UX solicitada em 19/11/2026 (segunda rodada: agenda, perfil, navegação desktop).

### Omissões definidas

**AD-11 — Ordem das abas da Agenda (corrige a definição de AD-1 e complementa A-19/A-20)**

Os documentos de origem definem a Grade semanal (A-19), a lista de compromissos (A-20) e a Grade Mensal (definida neste ADENDO em AD-1), mas **nenhum documento define a ordem das abas nem a aba padrão**; a definição de AD-1 ("Grade · Compromissos · Mês") colocava a grade de disponibilidade antes dos compromissos, contrariando a expectativa do usuário, que abre a agenda para ver compromissos. Fica definido:

| Aspecto | Definição |
|---|---|
| Ordem das abas | **Compromissos · Grade · Mês** |
| Aba padrão | **Compromissos** (o que o usuário quer ver primeiro) |
| Acesso à Grade e ao Mês | Sempre disponível por aba, em qualquer plano e qualquer estado da lista |

Esta entrada **substitui** a frase "Terceira aba da Agenda (`/aliada/agenda`): Grade · Compromissos · **Mês**" de AD-1; o restante de AD-1 permanece vigente.

Status: **implementado e verificado em navegador** (desktop e mobile; aba padrão Compromissos confirmada).

**AD-13 — Tela A-37a "Faixas de valores" (omissão do Documento UI/UX)**

O PRD define "faixas de preço editáveis" (Parte 2) e "Campo para alterar faixas de preço da profissional", mas o Documento UI/UX **não define tela alguma** para publicar ou editar as faixas — o bloco 7 do perfil ficava sem destino de edição. Fica definido:

| Aspecto | Definição |
|---|---|
| Rota | `/aliada/perfil/faixas` (tela nova, id A-37a). Sem item novo no TabBar. |
| Acesso | Grupo "Perfil e divulgação" do menu "Mais", da sidebar desktop e do hub do Perfil (AD-12). |
| Anatomia | Lista das faixas publicadas (serviço · porte · mínimo–máximo · remover com confirmação crítica) + formulário "Publicar nova faixa". |
| Serviços elegíveis | Somente os serviços declarados "faz" dos blocos A e E. |
| Porte | Bloco A: faixas de área p1–p5 (as mesmas da busca). Bloco E: "Valor único". |
| Validações | Mínimo > 0; máximo ≥ mínimo; não duplicar serviço+porte (remover a existente para substituir). |
| Efeitos | A faixa publicada aparece no perfil público, na prévia e nas estimativas; remover não afeta acordos já confirmados. |
| Microcopy | "Sua precificação em faixas definidas por você. Nenhum preço é sugerido pela plataforma e nenhum valor é imposto." + texto obrigatório do PRD §491 junto à faixa. |

Status: **implementado e verificado** (publicação, duplicidade, remoção com confirmação e reflexo na prévia conferidos em navegador).

**AD-14 — Sidebar desktop em altura integral com navegação completa (complementa RN-R03/K02)**

RN-R03 define a sidebar de 240 px, mas **não define altura, conteúdo completo nem comportamento de rolagem**; a implementação anterior exibia só 8 itens e obrigava a abrir a tela "Mais" para navegar — falha de UX corrigida por definição. Fica definido:

| Aspecto | Definição |
|---|---|
| Altura e posição | `fixed`, de topo a base do viewport (`inset-y-0`), 240 px, com rolagem interna própria; o header e o conteúdo ocupam a coluna restante. |
| Conteúdo | **Todos** os destinos de navegação do aplicativo, agrupados como no menu "Mais" (Núcleo; Perfil e divulgação; Assinatura; Autonomia e dados; Segurança; Ajuda e avisos; Conta), com os mesmos pontos de "não lido" e as mesmas regras de ausência estrutural (conferência documental, benefícios, relatórios). |
| Travessia | Seção própria no rodapé da sidebar ("Outra aplicação, outra conta"), semanticamente separada da divulgação. |
| Tela "Mais" | Permanece como tela do TabBar no mobile; no desktop seu conteúdo inteiro está na sidebar. |
| Estado ativo | Item ativo com `aria-current="page"`; nada comunicado só por cor. |
| Conta | "Sair" é ação (botão); "Excluir conta" em destaque destrutivo. |

Aplica-se igualmente à sidebar do ZELO (grupos: Núcleo; Perfil e conta; Segurança; Reputação e pedidos; Ajuda e avisos; Conta).

Status: **implementado e verificado** (1440 px: 900 px de altura integral, 33 itens ALIADA / 19 itens ZELO, badges e travessia conferidos).

### Erros da documentação corrigidos

**AD-12 — A-37 (Perfil + prévia) definida de forma que produz UX confusa (corrige A-37)**

A especificação original de A-37 — "lista de campos com marcação explícita 'público'; **ao ativar**, prévia de como o contratante verá **antes de publicar**" — produz três defeitos de UX comprovados em avaliação com usuário: (1) um contêiner só de leitura ("Campos do perfil") que não edita nada e confunde; (2) o indicador dos 7 blocos sem indicar **onde** cada bloco se edita; (3) a prévia escondida atrás de um alternador no fim da página. Fica definido o redesenho da tela:

| Ordem | Seção | Conteúdo |
|---|---|---|
| 1 | **Seu link público** | Plano pago: endereço + "Copiar link" + "Abrir em nova aba". LIVRE: explicação + caminho para `/aliada/link` (sem endereço ativo, conforme A-47). |
| 2 | **Prévia: como o contratante verá** | Sempre visível, sem alternador, logo acima da edição; atualiza ao salvar. |
| 3 | **Editar nesta tela** | Foto de rosto (enviar/trocar/remover), descrição curta com contador, anos de experiência, bairro-base + "Salvar alterações". |
| 4 | **Completar o perfil** | Indicador "X de 7 blocos completos"; cada bloco exibe o destino de edição ("Completar em …" / "Editar em …"); bloco 1 aponta para a própria tela; bloco 7 aponta para A-37a. Mantidas as regras: mede preenchimento, resposta negativa pontua igual, sem gamificação. |
| 5 | **Editar outras partes do perfil** | Destinos restantes com o que cada um edita e tag de visibilidade (Público/Privado); rodapé lista o que permanece privado fora da tela. |

A lista estática "Campos do perfil" (rolagem interna, sem ação) **deixa de existir**; a transparência público/privado passa a ser dada pela tag por destino e pelo rodapé de dados privados. O requisito de fundo de A-37 (transparência do que é público, prévia fiel, indicador de preenchimento) permanece integralmente atendido.

Status: **implementado e verificado** (link copiado, abertura em nova aba, prévia visível, edição salva e blocos com destino conferidos em LIVRE e PRO, desktop e mobile).

---

## [1.3.0] — 2026-11-19

Quarta passada: navegação por **todas** as telas ALIADA e ZELO (desktop 1440×900 e mobile 375×812, planos LIVRE e PRO, contratante ZELO), com varredura automatizada de transbordo, hierarquia de títulos, imagens quebradas e duplicação de títulos nas 108 rotas navegáveis.

### Erros de especificação corrigidos

**AD-15 — SegmentedControl nunca corta rótulos (corrige o mecanismo definido em AD-4 e complementa K15)**

A definição de AD-4 (`wrap` com colunas `minmax(72px, 1fr)`) e a base de K15 (`repeat(n, 1fr)`) falham com rótulos de palavra longa: em 375 px, um conjunto de 4 opções ("Abertos · Em conversa · Respondidos · Encerrados") transborda o contêiner na variante base (colunas `1fr` = `minmax(auto, 1fr)` expandem pela menor palavra inteira) e corta rótulos na variante `wrap` (coluna de ~84 px contra palavra de ~111 px). Fica definido:

- O SegmentedControl **nunca transborda nem corta rótulo**, em qualquer largura e qualquer conjunto de opções.
- Mecanismo: linhas flexíveis (`flex-wrap`) com botões de largura mínima do próprio conteúdo (`min-width: fit-content`) e crescimento igualitário (`flex-grow`). Quando todos os rótulos cabem, ficam em linha única com larguras iguais; quando não cabem, quebram em múltiplas linhas sem corte.
- A propriedade `wrap` de AD-4 permanece na API por compatibilidade, com o mesmo comportamento (a regra vale para as duas variantes).
- Alvo de toque por opção permanece ≥ 44 px.

Status: **implementado e verificado em navegador** (375 px: filtros de solicitação ALIADA e ZELO quebram em duas linhas sem corte; abas da Agenda seguem em linha única no desktop).

### Omissões definidas

**AD-16 — Estados vazios e "não encontrado" também seguem AD-8 (um `h1` por tela)**

AD-8 fixou um `h1` por tela, mas os documentos não definem o `h1` dos estados renderizados dentro da própria página (guardas "não encontrado / indisponível" e estados vazios de busca), que ficaram sem título para leitores de tela. Fica definido: todo estado de tela — inclusive vazio, guarda de posse e "não encontrado" — contém exatamente um `h1`, visualmente oculto (`sr-only`) quando o estado não exibe título próprio, com o **título canônico da rota** (mapa `src/lib/routes.ts`). Afetadas: ZELO Acordo, Atendimento, Quitação, Cancelamento, Avaliar profissional, Recontratar, Resultados, Relaxamento, Seleção, Revisão e envio, Conversa (guarda), Detalhe do pedido (guarda), Ficha do imóvel (guarda), Aceite (guardas sem sessão e já aceito), e ALIADA Aceite (mesmas guardas).

Status: **implementado e verificado em navegador** (1 `h1` em todas as superfícies navegadas, incluindo estados de guarda).

**AD-17 — Clube de benefícios Granpaz existe apenas para PRO Anual com portão aberto (precisa A-51)**

O PRD define o clube como exclusivo do ciclo anual e condicionado ao portão (§65 "exclusivo anual, condicionado a portão"; §2174 "acesso ao clube de benefícios externo, condicionado ao portão da seção 55"), mas os documentos não definem o comportamento nas superfícies de navegação nem no acesso direto por URL para planos não anuais. Fica definido:

- O item "Benefícios incluídos" (sidebar desktop, menu "Mais" e quaisquer hub) e a tela `/aliada/beneficios` **existem apenas quando** o plano é PRO Anual **e** `portaoGranpaz = "aberto"`.
- LIVRE e PRO Mensal: item ausente de toda superfície de navegação (ausência estrutural) e acesso direto por URL retorna a página de rota inexistente (404), sem conteúdo oculto ou bloqueado.
- Proibição de mencionar o clube fora do portão (PRD §547) permanece; com o portão aberto, a menção em "Minha Assinatura" é permitida apenas ao plano anual elegível.

Status: **implementado e verificado** (Renata/LIVRE: item ausente na sidebar e no "Mais"; URL direta → 404).

**AD-18 — A-55 Relatórios no plano LIVRE: ausência estrutural (precisa A-55)**

O Documento UI/UX define "A-55 Relatórios (PRO)" e o grupo de menu "Relatórios (A-55, PRO)", mas não define o comportamento do acesso direto por URL no LIVRE. A implementação exibia uma página de aviso de plano ("UpsellNotice") — conteúdo descritivo de recurso que o plano não possui, contrariando o princípio declarado de ausência estrutural ("não há conteúdo oculto, desabilitado ou bloqueado") e o precedente da conferência documental (404 no LIVRE). Fica definido:

- LIVRE: acesso direto a `/aliada/relatorios` retorna a página de rota inexistente (404); o item permanece ausente de todas as superfícies de navegação.
- A tela de cota (A-07) mantém seu aviso informativo e "UpsellNotice" — é tela LIVRE por definição do PRD, não estado de recurso bloqueado.

Status: **implementado e verificado** (Renata/LIVRE: URL direta → 404).

**AD-19 — Contagem única de avisos não lidos (precisa A-01/C-25)**

A tela Hoje (A-01) e o Mural (C-25) contavam avisos não lidos com regras diferentes (Hoje desconsiderava avisos com vigência encerrada; o Mural contava). Os documentos não definem a regra. Fica definido: **a contagem de avisos não lidos é única em toda a aplicação** — avisos do público-alvo da usuária, não lidos, com vigência vigente (`validade ≥ hoje`). Avisos com vigência encerrada permanecem listados no Mural, com a marcação factual "Vigência encerrada", e nunca entram em contagem de não lidos.

Status: **implementado e verificado** (contagens idênticas em A-01 e C-25; aviso expirado exibido com marcação e fora da contagem).

---

## [1.4.0] — 2026-11-19

Quinta passada: revisão das superfícies **administração e públicas** (23 rotas admin + 7 públicas, desktop 1440×900) com as mesmas varreduras das passadas anteriores, mais quatro diretrizes novas do usuário (cabeçalho do menu desktop, incentivo ZELO dentro da ALIADA, códigos de serviço na UI, gestão de conta e de planos).

### Regras de apresentação definidas

**AD-20 — Códigos do catálogo de serviços nunca aparecem na interface (regra nova)**

Os documentos de origem definem o catálogo e seus códigos (K23–K26, tabela de coeficientes, catálogo administrativo), mas **não definem onde o código pode aparecer**; a implementação espalhou-os pela interface. Fica definido:

- O código do item do catálogo (`A1`, `C2`, `E7`, `p3`…) é **identificador exclusivo da camada de dados**. Nenhuma tela de nenhum ambiente — ALIADA, ZELO, Administração e superfícies públicas — exibe código; toda interface usa o **nome do serviço** (ex.: "Manutenção", "Dedetização", "101 a 150 m²").
- Campos de formulário, rótulos acessíveis (`aria-label`), toasts, títulos de diálogo e textos de aviso também não exibem código.
- Trilha de ações: os registros passam a identificar itens do catálogo **pelo nome** (o código permanece apenas nos dados internos e chaves de store).
- Criação de item do catálogo na administração: o código passa a ser **gerado internamente** pelo painel (bloco + próximo número livre) e não é digitado nem exibido.
- Status: **implementado** (ALIADA: 9 superfícies corrigidas; ZELO: 4; Administração: 5; pública: 2; ver Plano C34 para a lista completa).

**AD-21 — ALIADA sem incentivo de contratação via ZELO (corrige as definições de travessia)**

O PRD (§171, §450, §3440) e o Documento UI/UX (anatomia do menu "Mais" A-51, C-01) definem o **atalho "Contratar um serviço para minha casa (ir para o ZELO)"** dentro das superfícies ALIADA. Por decisão do usuário, essa definição está corrigida:

- A profissional **pode** ter conta ZELO e contratar por ela — mas dentro da ALIADA **não existe incentivo, atalho, convite ou botão** que leve à contratação no ZELO. A travessia deixa de existir nas superfícies ALIADA.
- Removidas: entrada da travessia na sidebar desktop ALIADA; seção de travessia na tela Mais (A-51); "Atalho pessoal" na tela Link (A-46); card "Quer contratar um serviço para a sua casa?" com botão na entrada ALIADA (C-01).
- Textos **factualmente informativos** sobre a separação de contas (sem link nem botão) permanecem permitidos.
- O lado ZELO mantém "Sou profissional (ir para a ALIADA)", que não é atingido por esta regra.
- Status: **implementado** (as quatro superfícies ALIADA corrigidas; varredura das 39 rotas ALIADA confirma 0 ocorrências de travessia).

**AD-22 — Cabeçalho do menu lateral desktop segue o padrão do cabeçalho do conteúdo (complementa RN-R03/K02/A1.3)**

RN-R03 e A1.3 definem a sidebar, mas **não definem o tratamento do cabeçalho da marca na sidebar** — que renderizava com fundo, altura e borda diferentes do cabeçalho do conteúdo. Fica definido um **padrão único para todas as páginas em que o menu desktop é exibido** (ALIADA, ZELO e Administração):

| Aspecto | Definição |
|---|---|
| Altura e linha | Bloco da marca com a mesma altura do cabeçalho do conteúdo (56 px) + a mesma faixa de 2 px — as duas faixas ficam na **mesma linha horizontal**, formando uma linha contínua. |
| Cor | Mesmo fundo do cabeçalho do conteúdo (`bg-background`), mesma borda inferior; faixa de 2 px **âmbar `#e8b86a` nos três ambientes** (ALIADA, ZELO e ACADEMIA) — emenda [2.27.0]/AD-61: a faixa deixou de seguir o matiz do ambiente no ZELO (antes magenta/rosado) para os menus ficarem 100% idênticos; token `--faixa-menu`. A Administração mantém o neutro institucional `--primary`. |
| Corpo da sidebar | Área de itens mantém o fundo elevado atual; apenas o bloco da marca segue o padrão do cabeçalho. |

Status: **implementado e verificado em navegador** (ALIADA, ZELO e Administração; as duas faixas de 2 px alinhadas na mesma linha).

### Omissões definidas

**AD-23 — "Dados da conta": troca de e-mail e telefone de contato (omissão)**

Os documentos definem C-18 (Segurança da conta: aparelhos e sessões) e C-19 (Excluir conta), mas **não existe definição de superfície para alterar e-mail e telefone de contato** — a gestão da própria conta ficava sem destino. Fica definido:

| Aspecto | Definição |
|---|---|
| Rotas | `/aliada/conta` e `/zelo/conta` — tela "Dados da conta", sem item novo no TabBar. |
| Acesso | Grupo "Conta" do menu: sidebar desktop e menu "Mais", nos dois aplicativos. |
| Conteúdo | E-mail de contato atual com "Alterar e-mail" (novo e-mail validado, repetição de confirmação, registro na conta; `emailConfirmado` retorna a pendente) e telefone atual com "Alterar telefone" (`telefoneConfirmado` retorna a pendente). |
| ALIADA | Seção adicional "Plano e cobrança" com o plano atual e atalho para Minha Assinatura (A-50 — upgrade, downgrade e cancelamento) e atalho para Segurança da conta (C-18). |
| ZELO | Seção adicional com atalhos para Meu perfil (Z-conta) e Segurança da conta (C-18). |
| Microcopy | Toda alteração informa que um e-mail/ SMS de confirmação é enviado ao novo contato; nada é exibido além dos próprios dados da conta. |

Status: **implementado e verificado** (alterações salvas nos dois aplicativos; menu atualizado nos dois).

**AD-24 — Desativação de contas administrativas (complementa AD-19 do PRD)**

O painel AD-19 do PRD define lista com papel/2FA e criação de administrador, mas **não define desativação** — a gestão da equipe interna ficava incompleta. Fica definido:

- SuperAdmin e Admin podem **desativar** e **reativar** contas administrativas, com motivo obrigatório e registro na trilha.
- A própria conta não se desativa; a desativação de conta de topo exige aprovação conjunta de duas contas de topo (mesmo mecanismo da criação, K68).
- Conta desativada **não inicia nova sessão** (a entrada recusa); registros antigos sem o campo `ativa` são considerados ativos.
- Status: **implementado** (Painel Administradores; entrada recusa conta desativada).

**AD-25 — Criação e gestão completa de planos na administração (complementa PRD §51)**

O PRD §51.1 fixa a tabela comercial base e o painel AD-10 definia apenas estados de plano e cupons — **sem criação de plano** (e o subtítulo do painel prometia "Criação, edição" que não existia). Fica definido:

- Admin e SuperAdmin **criam planos adicionais** (nome, ciclo, preço, conteúdo em lista) e gerem seu estado (ativo, inativo, descontinuado) com registro na trilha.
- Plano criado e ativo **aparece no comparativo de planos de A-50** e pode ser contratado (tratado como plano pago em todas as regras: Nível 2, limites de plano pago).
- A tabela base do PRD (LIVRE, PRO Mensal, PRO Anual) é **protegida**: não pode ser removida nem renomeada; planos criados podem ser removidos apenas quando sem assinantes.
- Os preços publicados do PRD (§51.1/§51.3) permanecem inalterados.
- Status: **implementado e verificado** (criação, publicação no comparativo A-50, contratação, estados e remoção com confirmação).

### Erros de implementação registrados (corrigidos no Plano)

As falhas encontradas nas superfícies administração e públicas — duplicação de título em todas as telas administrativas (C31), divergência de títulos de rota (C38) e os códigos de serviço na interface de todos os ambientes (C34, AD-20) — estão detalhadas no **Plano de Correções [1.4.0]**, pois são falhas de implementação da regra já existente de um único título visível (AD-8) e da regra nova AD-20.

---

## [1.5.0] — 2026-11-19

Sexta passada, dedicada à **acessibilidade WCAG** (foco visível e navegação por teclado, elevando o padrão além do já aplicado) e à **verificação do comparativo de planos (A-50) com planos criados na administração, em modo escuro** (desktop 1440×900, navegação real + inspeção programática; medição dos pares de contraste em `scripts/contraste_wcag.py` — 156 pares nos seis temas, 57 falhas AA).

### Definições novas (foco visível e teclado)

**AD-26 — Foco visível universal e padronizado (omissão das diretrizes — WCAG 2.4.7/2.4.13/1.4.11)**

As diretrizes definem alvo de toque ≥44 px e navegação, mas **não definem o indicador de foco**. A implementação misturava dois padrões: o anel integral nas classes do kit e um outline de 50% de opacidade herdado da base global para todos os demais elementos. Fica definido:

- Todo elemento interativo recebe indicador de foco visível e uniforme: **outline sólido de 2 px em `--ring`, deslocamento de 2 px**, aplicado por regra global `:focus-visible` (o indicador do navegador nunca é a única pista).
- Contraste do indicador ≥3:1 contra cores adjacentes (medido: 4.44:1 a 16.84:1 nos seis temas).
- Status: **implementado** (regra global em `globals.css`; as classes `focus-visible:*` do kit permanecem equivalentes).

**AD-27 — Padrão de diálogo teclado-completo (corrige a omissão de comportamento nos padrões de modal — WCAG 2.1.2/2.4.3)**

Os documentos definem modais (UI/UX 8.5, K06 BackGuard, confirmação crítica) mas **não definem comportamento de teclado**; a implementação permitia Tab escapar para o conteúdo de fundo e não respondia a Escape. Fica definido o padrão WAI-ARIA de diálogo: ao abrir, o foco entra no primeiro elemento focável; Tab/Shift+Tab circulam **apenas dentro** do diálogo (prisão de foco); **Escape fecha** (equivale a cancelar — sempre seguro); ao fechar, o foco **retorna ao elemento que abriu**; a rolagem do fundo fica bloqueada enquanto aberto. Aplica-se ao `Modal` do kit (inclui `ConfirmDanger` e `BackGuard`, que o reutilizam).

- Status: **implementado** (todos os pontos de uso herdam — ALIADA, ZELO e Administração).

**AD-28 — SegmentedControl é um radiogroup com navegação por setas (corrige a semântica definida em K15/AD-4/AD-15 — WCAG 4.1.2)**

A implementação usava `role="tablist"`/`role="tab"` sem painéis associados e sem navegação por setas — semântica de abas inválida (não existem `tabpanel`) e teclado incompleto. Fica definido: contêiner `role="radiogroup"` com opções `role="radio"` + `aria-checked`; **um único ponto de parada no Tab**; **←/→/Home/End movem e selecionam** (roving tabindex — o foco acompanha a seleção). O `WindowPicker` (K21) herda o comportamento por reutilizar o Segmented.

- Status: **implementado**.

**AD-29 — Tokens de contraste AA e ajuste do âmbar ZELO claro (corrige os tokens da Diretriz de Marca v2.0 — WCAG 1.4.3)**

A medição dos pares realmente usados na interface apontou **57 combinações abaixo do AA**, todas derivadas dos tokens de marca: texto branco sobre âmbar/aviso/sucesso/muted (pills e selos — pior caso 1.63:1), primário no escuro sob texto branco (4.20:1), primário ZELO claro (4.20:1), vermelho no escuro sob texto branco (3.78:1) e verde/aviso/vermelho usados como texto sobre cartões (3.51/3.79/4.08:1). Fica definido um conjunto de **tokens auxiliares** (identidade e cores sólidas preservadas; as cores de marca continuam nas faixas, ícones e contornos, onde o exigido é ≥3:1 não-texto):

| Token | Claro | Escuro | Uso exclusivo |
|---|---|---|---|
| `--ink` | `#1e152a` | `#1e152a` | texto sobre fills médios claros (pills/selos âmbar, aviso, sucesso) |
| `--on-muted` | `#ffffff` | `#1e152a` | texto sobre `bg-muted-foreground` (pills neutras) |
| `--primary-forte` | ALIADA `#6b4c9a` · ZELO `#7c5ab3` · Admin `= --primary` | ALIADA/ZELO `#7c5ab3` · Admin `= --primary` | fill sob texto branco (botão primário, pills primárias, controles ativos) |
| `--primary-texto` | ALIADA `#6b4c9a` · ZELO `#7c5ab3` · Admin `= --primary` | ALIADA/ZELO `#b39ddd` · Admin `= --primary` | primário usado como **texto** |
| `--destructive-forte` | `#b8324a` | `#d43a52` | fill perigo sob texto branco |
| `--destructive-texto` | `#b8324a` | `#f48496` | vermelho usado como **texto** |
| `--success-texto` | `#2f7d5c` | `#5cc49a` | verde usado como **texto** |
| `--warning-texto` | `#7d5c20` | `#f4c542` | âmbar usado como **texto** |
| `--amber` — só ZELO claro | `#d94c7c` → **`#dd5886`** | mantido `#e86b9a` | selo/pill âmbar com texto `--ink` passa a 4.86:1; faixa de marca mantém ≥3:1 não-texto |

Regra geral: **texto pequeno nunca repousa sobre fill com contraste <4.5:1**. Pills/selos/estados usam `--ink` sobre âmbar/aviso/sucesso, `--on-muted` sobre muted e branco sobre `--primary-forte`/`--destructive-forte`; valores medidos pós-correção entre 4.64:1 e 10.80:1. Os valores originais da Diretriz permanecem para faixas de marca, ícones decorativos e contornos.

- Status: **implementado** (medição completa e reprodutível em `scripts/contraste_wcag.py`; correções nos itens C42/C46/C47 do Plano).

**AD-30 — Link "Pular para o conteúdo" em todos os shells (omissão — WCAG 2.4.1)**

Nenhum shell definia bypass dos blocos de navegação repetidos. Fica definido: o **primeiro elemento focável** de cada shell é o link "Pular para o conteúdo", que move o foco ao `<main id="conteudo">`; fica visível ao receber foco e discreto fora dele. Aplica-se a AppShell (ALIADA e ZELO), AdminShell e PublicShell.

- Status: **implementado** nos três shells.

**AD-31 — Semântica acessível de tabela ordenável e de estados "não lido" (complementa K65 e os contadores de avisos — WCAG 4.1.2/1.3.1)**

- Cabeçalho ordenável da tabela administrativa expõe **`aria-sort`** na coluna ativa e anuncia o estado no rótulo ("Ordenar por X — crescente/decrescente/cancelar ordenação").
- Linha clicável da tabela administrativa torna-se **operável por teclado** (Tab + Enter/Espaço) quando abre detalhe.
- O indicador visual de "não lido" (ponto magenta) passa a ser decorativo (`aria-hidden`); o estado é **anunciado por texto dentro do próprio link** ("— com itens não lidos"), nos dois formatos (TabBar e sidebar).
- Campos obrigatórios do kit anunciam **"(obrigatório)"** por texto além do asterisco visual.
- Status: **implementado**.

### Erros de implementação registrados (corrigidos no Plano)

As falhas medidas nesta passada — Modal sem suporte de teclado (C39), Segmented sem setas e semântica inválida (C40), foco visível inconsistente (C41), contraste AA de pills/selos/botões (C42), ausência de skip link (C43), tabela administrativa sem `aria-sort` e linhas inacessíveis por teclado (C44), badge "não lido" não anunciado (C45), item ativo da sidebar com contraste insuficiente (C46) e a conferência visual do comparativo A-50 com plano criado, em modo escuro (C47) — estão detalhadas no **Plano de Correções [1.5.0]**.

---

## [1.6.0] — 2026-11-19

Sétima passada, dedicada à **varredura de telas com zoom de 200% (WCAG 1.4.4)**, ao **comportamento com `prefers-reduced-motion` (WCAG 2.3.3)** e à **revisão dos fluxos completos ZELO em modo claro e escuro** (32 telas por modo, desktop 1440×900, percursos reais de busca → seleção → revisão → envio → contraproposta → conversa → acordo → atendimento → quitação → avaliação + superfícies secundárias). Varredura completa de 150 rotas em 640×360 (equivalente a 1280×720 com zoom de navegador de 200%).

### Omissões definidas

**AD-32 — Conteúdo alcançável com texto ampliado / zoom de 200% (omissão das diretrizes — WCAG 1.4.4/2.1.1)**

Os documentos definem breakpoints (A7) e alvos de toque, mas **não definem o comportamento das telas com o zoom de navegador em 200%** — o padrão efetivo para texto ampliado em desktop. Fica definido:

- A 200% (viewport CSS reduzido à metade), **nenhuma tela perde conteúdo ou função**: nada pode ficar cortado sem rolagem alcançável.
- Tabelas de dados que excedam a largura disponível **rolam horizontalmente dentro de sua própria região** (`overflow-x: auto`), que é **focalizável por teclado** (`tabIndex={0}`) e **nomeada** (`role="region"` + rótulo) — a rolagem da região também é operável sem mouse (WCAG 2.1.1). Regiões roláveis decorrentes de layout (carrossel de dias da grade semanal) seguem a mesma regra.
- A meta viewport mantém o zoom de acessibilidade permitido (`maximumScale: 3`, sem `user-scalable: no`).
- O `GuardedQueueCard` (placeholders SVG) é um gráfico escalado por inteiro; seu texto interno não é cortado pelo viewBox.

- Status: **implementado** (`AdminTable` e tabela de retenção pública passam de `overflow-hidden` para região rolável focalizável; carrossel da grade semanal focalizável; verificação reprodutível em `scripts/sweep-zoom200-posfix.sh` — 150 rotas com `bad: 0`).

**AD-33 — Movimento respeita `prefers-reduced-motion` (omissão das diretrizes — WCAG 2.3.3)**

Os documentos não definem comportamento de animação para usuários com preferência de movimento reduzido. Fica definido:

- Toda animação e transição CSS é desativada pela regra global existente (`@media (prefers-reduced-motion: reduce)`: durações de 0,01 ms, 1 iteração, rolagem instantânea) — confirmada em runtime com emulação (`document.getAnimations()` = 0 com o modal aberto; única exceção transitória: entrada do toast a 0,01 ms, imperceptível).
- **Movimento disparado por JavaScript também obedece à preferência**: rolagens de página chamam o helper `rolarTopoSuave()` (`src/lib/utils.ts`), que usa `"auto"` quando a preferência está ativa e `"smooth"` caso contrário.
- Animações essenciais de estado (indicador de carregamento `animate-spin`, `skeleton-pulse`) congelam sob a preferência — o estado continua anunciado pelo componente; a animação não é a única pista.

- Status: **implementado** (3 chamadas JS migradas; varredura de código confirma que nenhuma animação JS resta fora da regra; verificação em `scripts/sweep-zoom200-posfix.sh` complementada por inspeção de `getAnimations()` com emulação de `reduce`).

### Erros de implementação registrados (corrigidos no Plano)

As falhas medidas nesta passada — tabelas administrativas que cortavam colunas no zoom de 200% (C48), frase duplicada no bloqueio rígido de envio (C49), rolagem suave em JS ignorando `prefers-reduced-motion` (C50), região rolável da grade semanal sem acesso por teclado (C51) e o mesmo padrão defensivo na tabela pública de retenção (C52) — estão detalhadas no **Plano de Correções [1.6.0]**.

---

## [1.7.0] — 2026-11-20

Oitava passada, dedicada à **Ferramenta de Precificação / Calculadora Dual** (PRD §22, §40, §51.2, §66.4, §70, §80 cenários 16–18; Documento UI/UX A-29…A-36, G3/K19, tabela M). Escopo: verificação da definição na documentação, da implementação (onde e como), do funcionamento correto (20 testes aritméticos + navegação real em navegador) e das melhorias necessárias.

### Erros da documentação corrigidos

**AD-34 — Base de cálculo da diferença percentual de autonomia (corrige a aritmética de §22.2/§80-16)**

- **Como está na documentação original**: o exemplo §22.2 arredonda a faixa sugerida para exibição (R$ 338/R$ 408) e o cenário §80-16 apura 24,3%/17,6% sobre esses valores arredondados; sobre os valores exatos (338,55/407,55) os percentuais são 24,06%/17,78%. A documentação não define se a diferença apura sobre a sugestão exata ou arredondada.
- **Como fica definido**: a diferença apura **sempre sobre a faixa sugerida exata** (com centavos, antes de qualquer arredondamento). O arredondamento é apenas apresentacional e nunca entra no registro de autonomia. Os percentuais do cenário §80-16 permanecem como exemplo didático ligado aos valores arredondados do próprio exemplo.
- Status: **vigente por este ADENDO**; implementação já opera assim (motor grava a diferença sobre o valor exato).

**AD-35 — Arredondamento de exibição da faixa sugerida (corrige inconsistência interna do exemplo §22.2)**

- **Como está na documentação original**: o exemplo arredonda 338,55 → **338** (truncamento) mas 407,55 → **408** (arredondamento), inconsistente entre mínimo e máximo.
- **Como fica definido**: arredondamento **meio-acima** (`Math.round`), aplicado apenas (a) à pré-preenchimento da faixa final editável enquanto ela não digitar nada e (b) à exibição de apoio; 338,55 → 339 e 407,55 → 408. O valor armazenado da sugestão mantém centavos; a edição dela sempre prevalece e nunca é sobrescrita.
- Status: **vigente por este ADENDO** (comportamento já existente no aplicativo, agora canônico).

### Omissões definidas

**AD-36 — Trilha de alteração por orçamento (define a estrutura exigida por §22.5/§22.7)**

- **Como está na documentação original**: §22.5 exige "preservando a trilha da alteração" ao reclassificar regime; §22.7 exige que "todo cálculo grava" faixa sugerida, faixa final, diferença, regime, data e hora com guarda de 5 anos — mas nenhum dos dois define **onde a trilha vive nem sua estrutura**; a entidade Orçamento (§66.4) guarda só o estado atual, sobrescrito a cada salvamento.
- **Como fica definido**: cada orçamento carrega um campo opcional `trilha`: lista de entradas autossuficientes `{quando, regimeAnterior, regimeNovo, faixaFinalAnteriorMin/Max, faixaFinalMin/Max, faixaSugeridaMin/Max, diferencaMin/Max, motivo}`, uma por salvamento que altere regime ou faixa final. A trilha é exibida na tela do orçamento, exportada no artefato do Painel de Autonomia (§70.1) e guardada com o orçamento (5 anos).
- Status: **implementado** (`TrilhaPrecificacao` em `src/lib/types.ts`; gravação em `orcamentos/[id]`; exibição na tela; exportação em `autonomia-blocos.ts`).

**AD-37 — Margem pessoal negativa: comportamento (omissão de §22.2 Passo 4)**

- **Como está na documentação original**: a margem é "percentual de margem pessoal declarado por ela" e o sistema "nunca impõe piso" — mas o comportamento com margem digitada negativa (preço abaixo do custo) não é definido.
- **Como fica definido**: margem negativa **não é bloqueada nem corrigida** (autonomia; o sistema jamais impõe piso). Toda tela de parâmetros de custo exibe, enquanto a margem for negativa, aviso neutro **não bloqueante**: "Margem negativa: a faixa sugerida fica abaixo do custo declarado. Confirme se é intencional. Nada é corrigido automaticamente — a decisão é sua."
- Status: **implementado** (simplificado, detalhado e tela do orçamento).

### Erros de implementação registrados (corrigidos no Plano)

As falhas medidas nesta passada — clonagem sanitizada criando orçamento órfão com 404 (C53), as quatro mensagens obrigatórias de precificação §22.12 ausentes no fluxo ZELO (C54), trilha de alteração inexistente (C55), margem negativa sem aviso (C56), formatação monetária fora do padrão pt-BR (C57), rótulos de resultado divergentes do canônico §22.5 (C58) e código morto duplicando a fórmula §22.2 (C59) — estão detalhadas no **Plano de Correções [1.7.0]**.

---

## [1.8.0] — 2026-11-20

Nona passada, dedicada à revarredura de zoom 200%/temas das telas que receberam os avisos e mensagens da passada 1.7.0 e à revisão do Painel de Autonomia agregado na administração (guarda-corpo de conformidade §70.3). As falhas medidas estão no **Plano de Correções [1.8.0]** (C60–C65).

### Omissões definidas

**AD-38 — Escopo do bloqueio de nova publicação (define o alcance de §60.2/§70.3)**

- **Como está na documentação original**: §60.2 e §70.3 determinam que a violação de qualquer indicador-zero "bloqueia nova publicação até a correção", sem definir **quais superfícies de publicação** o bloqueio alcança.
- **Como fica definido**: o bloqueio alcança as publicações de conteúdo e de parâmetros que entram em produção — **nova versão de pesos de ordenação, alteração de classificação de campo do catálogo (entrada em produção) e avisos do mural institucional** — e aplica-se a qualquer outra superfície de publicação que venha a existir. Ações restritivas ou de gestão interna (planos e cupons, administradores, filas de conferência e licenças) não são "publicação" e permanecem disponíveis enquanto o bloqueio vigora, precisamente para permitir executar a correção do incidente; a liberação ocorre somente quando o incidente é marcado como resolvido na fila, com responsável nomeado registrado na trilha.
- Status: **vigente por este ADENDO**; implementado (`bloqueioPublicacaoAtivo` em `admin/_admin/guard.tsx`, aplicado em pesos, catálogo e mural; estado refletido no Painel de Autonomia agregado, §70.3).

---

## [1.9.0] — 2026-11-20

Décima passada, dedicada às telas de orçamento em larguras intermediárias (768–1024 px) e à fila de incidentes em uso contínuo (abrir segundo incidente enquanto um bloqueio vigora). As falhas medidas estão no **Plano de Correções [1.9.0]** (C66–C68).

### Omissões definidas

**AD-39 — Travas rígidas nas superfícies de composição de orçamento (define o alcance de §16, §17.1, §22 e §22.8)**

- **Como está na documentação original**: as travas rígidas são definidas para a **elegibilidade e o pedido** (§27, camada 1 — "item desabilitado no pedido; se insistido, bloqueia") e a revalidação é exigida apenas na **clonagem** (§22.8 — "travas técnicas são revalidadas antes da edição manual"). A composição do orçamento (A-31 simplificado, A-32 detalhado) e a tela do orçamento gravado (A-33) não têm o comportamento definido — e as declarações do perfil podem mudar **depois** de um modelo ser salvo.
- **Como fica definido**:
  1. **Toda superfície que compõe ou edita o escopo** de um orçamento (A-31 e A-32) revalida as travas rígidas antes de gravar, com as mesmas regras entre si: A3 exige D4; itens B8/B12 com altura "Acima de 2 metros" exigem D2; C1/C2/C3 com tipo de piso não declarado bloqueia o item. Escopo violador **não pode ser gravado** — a superfície exibe os motivos (`RigidBlockAlert`) e mantém o salvamento indisponível até a violação ser removida. O mesmo insumo não pode se comportar de forma diferente entre superfícies de composição.
  2. **A tela do orçamento gravado (A-33), que não edita escopo**, exibe aviso **não bloqueante** quando o escopo já gravado viola as declarações **atuais** do perfil (ex.: D2 revogada após o salvamento), com a redação canônica: "As travas não impedem a edição deste modelo: bloqueiam a execução de um pedido real com este escopo." A barreira definitiva permanece a elegibilidade (§27) e a revalidação da clonagem (§22.8).
  3. A trava vale para qualquer item presente ou futuro com as mesmas marcas (`exigeD2`, `classificacao: "rigido"`, sub-pergunta de piso), sem lista fechada de códigos.
- Status: **vigente por este ADENDO**; implementado no simplificado (travas + bloqueio de salvamento), na tela do orçamento (aviso não bloqueante) e já existente no detalhado e na clonagem (§22.8).

### Erros de implementação registrados (corrigidos no Plano)

As falhas medidas nesta passada — travas rígidas ausentes no modo simplificado, que gravava silenciosamente escopo violador (C66), trilha do resolvedor de incidentes registrando liberação de bloqueio que não ocorreu no uso contínuo (C67) e nomes de extras cortados com reticências em 768/834/1024 px (C68) — estão detalhadas no **Plano de Correções [1.9.0]**.

---

## [2.7.0] — 2026-11-21

Décima primeira passada, dedicada à Fase 8 do `Plano-de-Revisao-Completa.md` — estresse e caos (§10, dimensão D9): volumes, strings/valores extremos, duplo envio, abas simultâneas, recarga no meio do fluxo, storage cheio, banco corrompido/antigo, relógio alterado, concorrência de estado, navegação rápida, deep links inválidos e papéis cruzados (E01–E15). As falhas de aplicação medidas estão no **Plano de Correções [2.7.0]** (C97, C102–C107). A passada não encontrou erros na documentação original; encontrou três omissões que ela própria precisava definir para que os critérios de caos tivessem comportamento canônico.

### Omissões definidas

**AD-40 — Armazenamento local cheio ou indisponível (define o alcance de §10/E09)**

- **Como está na documentação original**: a persistência local é descrita como fundamento da demonstração (Limites desta versão — "persistência local"), mas nada define o comportamento quando o `localStorage` rejeita escritas (quota esgotada, modo privado, storage bloqueado). Sem definição, a exceção escapa pelo handler da ação e quebra o fluxo no meio (modal aberto, navegação perdida, sem aviso).
- **Omissão definida**: quando uma escrita falha, o aplicativo segue funcionando **em memória** — a ação em curso completa integralmente (registro criado na sessão, modal fechado, navegação executada) e um **aviso canônico** informa a condição: "Armazenamento local cheio ou indisponível: as alterações ficam ativas apenas nesta sessão e podem se perder ao recarregar." O aviso aparece no máximo uma vez por janela de 15 s (as tentativas seguintes de escrita não acumulam avisos). A recarga é honesta: o que não persistiu não reaparece como se fosse permanente.

**AD-41 — Banco persistido corrompido ou ilegível (define o alcance de §10/E10)**

- **Como está na documentação original**: o merge do C1 define o tratamento de banco **ausente, antigo (versão anterior) ou sem usuários** — aplica/preenche o seed canônico. JSON **inválido** (corrompido por edição manual, interrupção de escrita ou truncamento) não tem comportamento definido: a rehidratação explode e a demonstração fica em branco, sem caminho de recuperação.
- **Omissão definida**: conteúdo que não é JSON válido é tratado exatamente como banco ausente — "sem estado persistido" — e o merge do C1 aplica o seed canônico. A demonstração nunca fica em branco e o login volta a funcionar sem intervenção manual. Banco antigo **válido** continua respeitado (histórico preservado, coleções novas preenchidas pelo merge).

**AD-42 — Envio múltiplo no mesmo tick (define o alcance de §10/E06 e de todo formulário)**

- **Como está na documentação original**: os critérios de validação de formulários (UI/UX) definem estados de erro e desabilitação do botão, mas nenhum define o comportamento sob cliques múltiplos no mesmo tick — que as validações normalmente **passam** (o estado ainda não re-renderizou) e criam registros ou entradas de trilha duplicados.
- **Omissão definida**: toda ação de gravação (criar/atualizar/resolver/publicar) produz **exatamente um efeito por ação** — uma guarda de referência no handler, liberada no próximo tick, descarta os cliques adicionais do mesmo tick sem bloquear o envio legítimo seguinte. Uma entrada de trilha por ação administrativa; um registro por "Salvar". O feedback de sucesso aparece uma única vez.

---

## [2.8.0] — 2026-11-21

Décima segunda passada, dedicada à Fase 9 do `Plano-de-Revisao-Completa.md` — integridade, persistência e "backend" (§5 do plano, dimensões D4/D9/D10): seed e merge (reidratação com banco vazio/corrompido/antigo/sem usuários), integridade referencial de todas as coleções, consistência de valores entre superfícies, exportação e exclusão (LGPD), trilha imutável e fronteira de códigos de serviço. Evidência: `scripts/revisao-fases/revisao-f9-integridade.tsv` (117 checagens: G1 24, G2 20, G3 25, G4 28, G5 10, G6 10) + `revisao-f9-posfix.tsv` (44 checagens pós-fix) + scripts `f9-g1.sh`…`f9-g6.sh`, `f9-lib.sh` (validador referencial valref, captura de blob, bancos de teste). As três falhas de aplicação medidas estão no **Plano de Correções [2.8.0]** (C108–C110). A passada não encontrou erros na documentação original; encontrou uma omissão que ela própria precisava definir.

### Omissão definida

**AD-43 — Desfecho dos dados da conta excluída no produto (define o alcance de §5/G4, §401, §66.1, §1472 e da tela de exclusão)**

- **Como está na documentação original**: o PRD define desfechos por dado (acordo guardado 5 anos após a conclusão mesmo após a exclusão — §1472; exclusão da conta do contratante remove a contribuição pública e preserva o registro interno — §401; exclusão lógica canônica — §66.1; minimização na exportação — §2755), mas não define **quais coleções saem do produto na exclusão**, nem **se a eliminação é imediata ou assíncrona**, nem **o que acontece com o perfil exibido nos registros sob guarda legal**. As telas de exclusão declaram listas nominais ("Perfil, imóveis, favoritos e preferências são eliminados do produto"; "Carteira de clientes próprios, orçamentos salvos e listas de tarefas privadas são eliminados") sem mecanismo correspondente — e a demonstração, sem servidor, não tem fila assíncrona a que recorrer.
- **Omissão definida**: na exclusão de conta o produto aplica o desfecho **no ato da confirmação**, em duas partes. **Perfil**: anonimizado — `nomeExibicao`/`nomeCompleto` passam a "Conta excluída", e-mail, telefone, CPF e cidade/UF são limpos, e-mail de confirmação desativado; na ponta da profissional, o perfil fica oculto além da anonimização dos campos de contato. **Registro interno preservado**: acordos e suas versões, trilha de ações, denúncias e aceites permanecem com os dados não pessoais referenciados (prazos legais §1472/§1505); as telas que os exibem mostram "Conta excluída". **Produtos da conta**: contratante — imóveis próprios em exclusão lógica (§66.1: `ativo=false`, endereço e observações limpos), favoritos e entradas de lista de espera removidos; profissional — carteira de clientes próprios, orçamentos salvos, compromissos com clientes próprios e listas de tarefas privadas eliminados. **Contribuição pública (§401)**: para cada profissional com acordo concluído com o contratante excluído, o contador público de clientes atendidos decresce uma unidade; o registro interno do acordo permanece. **Protocolo**: a solicitação de exclusão é registrada com protocolo no canal de suporte, para controle do titular.
---

## [2.11.0] — 2026-11-26

Décima terceira passada, resultado da verificação item a item das 9 observações do produto (Plano de Correções [2.11.0], itens N1–N9, registros C111–C115). A verificação confirmou três observações já atendidas sem correção (Busca por Compatibilidade Técnica Rigorosa — Camada 1 + Z-06; Painel de Autonomia Exportável — §70.1–70.3; Acordo Digital — 13 cláusulas + aceite bilateral) e gerou três omissões que a documentação precisava definir. O motor de busca passa a honrar a classificação efetiva do catálogo (incluindo reclassificação administrativa), o valor combinado único torna-se o caminho padrão do aceite, o link público ganha slug personalizado persistido no registro, a página Hoje é reordenada e ganha "Próximos Compromissos", o rótulo "Carteira" passa a "Clientes" e as 145 páginas passam a exibir título visível no padrão do kit.

### Omissões definidas

**AD-44 — Slug personalizado do Link Público de Divulgação (define o alcance de §11.1 e das telas A-46/A-47/Z-10)**

- **Como está na documentação original**: o §11.1 define endereço com sufixo aleatório de 4 caracteres gerado a partir do nome de exibição, sem dado pessoal no código. Não define: (a) se a profissional pode personalizar o endereço; (b) onde o slug vive (a demonstração gravava o sufixo gerado apenas no `localStorage` do navegador — instável entre aparelhos, com resolução de terceiros dependente de fallback por prefixo do nome); (c) quais endereços são vedados.
- **Omissão definida**: a profissional com plano pago pode personalizar o endereço (mínimo de 3 caracteres), com sanitização idêntica à automática (minúsculas, sem acentos, só `a-z0-9` e hífen — caracteres especiais são convertidos ao vivo na digitação). O slug personalizado é **persistido no registro da profissional** (banco, não navegador) e tem precedência sobre o automático. Endereços vedados: os reservados do sistema (`admin`, `api`, `publica`, `zelo`, `aliada`) e qualquer slug já usado por outra profissional ou determinístico do seed — unicidade verificada na gravação. Resolução canônica em ordem: (1) igualdade exata com o slug personalizado; (2) mapa determinístico do seed (compatibilidade com links já compartilhados); (3) fallback por prefixo do nome. O slug automático com sufixo continua existindo para quem não personaliza.

**AD-45 — Ordem dos contêineres da página Hoje (A-01) e valor combinado único no aceite (A-04/Z-15/Z-20)**

- **Como está na documentação original**: a linha A-01 do Documento UI/UX define o "Serviço de Hoje" como bloco do topo e trata o "Mural de Avisos" como faixa condicional, sem posição definida; não existe contêiner para compromissos futuros; o atalho de agenda chama-se apenas "Agenda". No fluxo de aceite (F02), a proposta da profissional é definida por faixa (mín/máx) e o acordo nasce com os dois valores como vierem — a quitação instrui "Transfira exatamente este valor" mesmo sobre uma faixa, contradição que a documentação não cobre (§22.7 integrity).
- **Omissão definida**: (a) A-01 passa a ter ordem canônica — Saudação → **Mural de Avisos** (card permanente, primeiro bloco após a saudação: contagem de não lidos quando houver, linha neutra "Sem avisos não lidos" quando não) → **Serviço de Hoje** (ordem cronológica inalterada) → **Próximos Compromissos** (card novo: acordos ativos e compromissos próprios com data futura, seletor 7/15/30 dias com padrão 7, ordem cronológica, cada linha com data, janela/hora, cliente e imóvel) → atalhos, com o atalho de agenda renomeado para **"Agenda e Compromissos"** (apenas o tile da página Hoje; a navegação lateral e a TabBar mantêm "Agenda"). Zero progresso, tempo ou ocupação — restrinções da A-01 permanecem. (b) No aceite (A-04), o campo primário da proposta é o **"Valor combinado (R$)"** — valor único, aceito por ambas as partes no Acordo Digital — pré-preenchido com o ponto médio da faixa pretendida; registrar faixa é **excepcional**, exige confirmação explícita ("esta negociação ainda não fechou em um valor único") e o envio fica bloqueado sem ela. O acordo nasce, por padrão, com mínimo = máximo (valor combinado); a confirmação do contratante (Z-15) destaca o valor único, assim como as telas do acordo (A-09/Z-11) e a cláusula 4, que redige "Valor combinado" no regime único; as quitações (A-13 e Z-20) exibem "Transfira exatamente este valor" **somente** para acordo de valor único — acordos legados com faixa recebem o aviso honesto "Este acordo registra faixa. Confirme o valor exato com a outra parte antes de transferir." Nas telas de orçamento (A-31/A-32/A-33) o aviso obrigatório passa a ser: "A faixa final é estimativa de pesquisa. O valor do serviço deve ser convertido em valor único, aceito por ambas as partes no Acordo Digital." **Recomendação de produto registrada (sem código)**: orientar a profissional a definir mínimo = máximo quando já houver valor combinado — materializada pelo aceite, que torna o valor único o caminho padrão sem mudança de banco.

**AD-46 — Rótulo "Carteira" → "Clientes" nas superfícies da ALIADA (define o alcance de A-24 e da tabela de superfícies do Documento UI/UX)**

- **Como está na documentação original**: a navegação da ALIADA (Sidebar e TabBar) e o título da página A-24 usam "Carteira"; a tabela de superfícies do Documento UI/UX registra o mesmo rótulo. O conceito de domínio do PRD ("carteira de clientes") permanece.
- **Omissão definida**: o **rótulo de interface** passa a "Clientes" (navegação e título visível); a legenda da página e a semântica de domínio permanecem "carteira" (limites por plano, exportação, preferidos). É mudança de rótulo, não de conceito — nenhuma regra de negócio do PRD é alterada. Além do rótulo, a tabela de superfícies deve registrar a padronização de títulos ([2.11.0] C115): toda página exibe `ScreenTitle` visível no padrão do kit; ramos vazios/skeleton/not-found podem manter título só para leitores de tela.

**AD-47 — Título único visível por tela: o cabeçalho não repete o título da rota (revê AD-8 do ADENDO UI/UX)**

- **Como está na documentação original**: o AD-8 do ADENDO UI/UX definia que telas de detalhe exibem o título **no header** (K02 H2) e mantêm o `h1` do conteúdo só para leitores de tela (`sr-only`). A padronização C115 ([2.11.0], N9) tornou o `ScreenTitle` **visível em todas as 145 páginas** — com o header ainda renderizando `tituloDaRota(pathname)`, as 71 telas não-raiz passaram a exibir o mesmo título duas vezes (cabeçalho + topo do conteúdo), conflito apontado pelo produto na passada seguinte.
- **Omissão definida**: com C115, o **título único visível é o `ScreenTitle` (h1) do conteúdo em todas as telas** — raiz e detalhe. O cabeçalho (K02) exibe somente a marca (mobile), o botão Voltar quando aplicável, as ações da tela e o alternador de tema, **sem repetir o título da rota** — o padrão já adotado na Administração por C31 estende-se a ALIADA, ZELO e ao shell público (`PublicShell`, cujas 6 páginas deixam de receber `titulo`). O princípio do AD-8 ("nada se repete visualmente") permanece; muda a localização do título visível. O mapa `tituloDaRota` deixa de alimentar o header e permanece como referência canônica dos títulos por rota.

**AD-48 — Bloco de cabeçalho de página: subtítulo e espaçamentos padrão**

- **Como está na documentação original**: o Documento UI/UX define a tipografia do título de tela (`font.size.titulo2`, materializada no kit como `ScreenTitle`) e o `Caption`, mas não define (a) quais páginas exibem subtítulo, (b) o espaçamento entre título, subtítulo e o primeiro contêiner. O resultado medido na passada 2.12: 25 telas com título encostado no contêiner abaixo (gap 0–8 px), 48 com espaçamento intermediário (16 px) e 33 sem subtítulo — três "escolas" de espaçamento convivendo.
- **Omissão definida**: o bloco de cabeçalho de página segue um padrão único:
  - **Título**: `ScreenTitle` do kit, sem margens próprias.
  - **Subtítulo**: `Caption` do kit, uma linha descritiva, imediatamente abaixo do título a **6 px** (`mt-1.5`), e **24 px** antes do primeiro contêiner (`mb-6`). `<p className="text-sm text-muted-foreground">` adjacente ao título é convertido para `Caption`.
  - **Página sem subtítulo**: o próprio `ScreenTitle` recebe `mb-6` (24 px ao primeiro contêiner).
  - **Cabeçalho em linha (título + ação/pill na mesma linha)**: a margem de 24 px fica **na linha** (`mb-6` no contêiner da linha), nunca no subtítulo interno — margens dentro de itens flex não colapsam e somam com o ritmo do contêiner da página (40 px medidos antes da correção).
  - **Exceções documentadas**: A-01 Hoje (eyebrow de data acima da saudação; a página termina com legenda explicativa), tela 404 (layout centrado com `gap-4`), telas de aceite (a linha do wordmark ocupa o lugar do subtítulo) e o cabeçalho próprio do perfil público (Z-10, bloco de marca).
- **Resultado verificado ao vivo** ([2.12.0]): 111 rotas medidas por papel de sessão — 109 com o bloco a 24 px, 404 a 16 px (exceção), zero duplicação de título, zero transbordo em varredura 375/768 × claro/escuro.

**AD-49 — Tom e redação canônica dos subtítulos; ritmo de seções da página pública**

- **Como está na documentação original**: o AD-48 define a estrutura e os espaçamentos do bloco de cabeçalho, mas não define o **tom** do texto do subtítulo. A varredura em uso real ([2.13.0]) dos 44 subtítulos `Caption` mediu cada texto contra o tom canônico do produto (frases declarativas curtas; vocabulário do domínio — registro declaratório, aceite eletrônico, faixa, combinado, aparelho; limites honestos "A plataforma não…"; imperativo gentil; sem jargão de infraestrutura ou banco de dados). Nove subtítulos não conformes foram reescritos; 35 mantidos. A página pública (`/`) também carecia de ritmo de espaçamento definido — medido: hero encostado na grade (gap 0), rótulo encostado no título (gap 0) e três ritmos convivendo (0/24/32 px).
- **Omissão definida**:
  - **Tom do subtítulo**: uma frase declarativa descrevendo o que a página contém ou decide; imperativo quando a página pede ação ("Confirme…", "Marque…", "Reformule… e gere…"). Sem gerúndio pendente após imperativo, sem repetição de preposição, sem objeto faltante, sem jargão de infraestrutura ("fisicamente", "saída" no sentido de output).
  - **Dicionário do subtítulo**: segue o vocabulário canônico do produto — "plano anual" (não "ciclo anual" quando o sujeito é o plano; "ciclo" fica para cobrança/renovação), "resultado" (não "saída"), "conta" quando o escopo é a conta inteira (paridade ALIADA/ZELO em "Mais"), "faixa mínima–máxima" com concordância de gênero, "declaração de quitação é mútua" (não "declaratório por natureza").
  - **Página pública (landing `/`)**: ritmo único de seções — as quatro seções (hero, ALIADA/ZELO, três cartões, limites) separadas por `space-y-6 md:space-y-8` (24 px mobile, 32 px desktop); `main` com `py-10 md:py-12`; hero com `p-6 md:p-8`, rótulo a 8 px do título e subtítulo a 6 px (AD-48); listas internas `space-y-1.5`; caixa de limites com `p-5 md:p-6`. Botões: pares lado a lado nos cartões grandes, âncora inferior (`mt-auto`) nos cartões médios.

**AD-50 — Cores semânticas de estado, princípio de contraste texto×fundo e paridade de correções entre ambientes (define o alcance de §6.5 badges/selos, §8.1 rótulos factuais e dos tokens de marca v2.0)**

- **Como está na documentação original**: as Diretrizes de Marca/Cores (v2.0) definem os tokens (violeta, âmbar, magenta, sucesso, aviso, erro) e o Documento UI/UX define os selos de verificação (6.5) e o rótulo factual de conferência (§8.1), mas não definem (a) **qual cor de fundo e de texto** cada estado de fato deve usar — o selo "Identidade confirmada" acabou renderizado com o acento de marca do ambiente (rosado no ZELO) com texto escuro, lendo como erro; (b) **o princípio de contraste** que deve reger texto sobre preenchimento sólido; (c) **se correções de cor/estilo/padronização refletem nos itens similares dos outros ambientes** — a correção C33 (AD-21) removeu a travessia dentro da ALIADA e não refletiu no menu do ZELO, assimetria reportada pelo produto.
- **Omissão definida**:
  - **Cores semânticas de estado (fills sólidos), idênticas nos três ambientes** — os tokens de estado (sucesso, aviso, erro) são semânticos e **não são sobrescritos por nenhum ambiente**; só o acento de marca (âmbar→rosado no ZELO) muda de matiz, e fica reservado a selos informativos (`Badge verificacao`), nunca a confirmação de identidade ou de fato.
    - **Fato confirmado/sucesso**: `bg-success-forte text-on-success` — verde sólido com texto claro nos dois modos (novos tokens `--success-forte` #2f7d5c claro / #22845c escuro; `--on-success` branco; 4.99/4.64:1). Estados: Confirmada, Convertida em acordo, Confirmado, Concluído, Avaliado, Confirmado por ambos, Ativa, Conferida, Badge ativo, toggle "Faz", selo "Identidade confirmada".
    - **Fato não confirmado/erro/destrutivo**: `bg-destructive-forte text-white` — vermelho sólido com texto branco (5.85/4.64:1). Estados: divergência, cancelamentos, Badge erro e o novo pill **"Identidade não confirmada"** (acompanhado do parágrafo factual, que permanece como legenda honesta do que foi e não foi conferido). "Conferência em análise" usa `bg-warning text-ink` (atenção, meio-tom claro → texto escuro).
    - **Princípio de contraste (padrão de estilo canônico)**: texto claro sobre fundo de tonalidade escura e texto escuro sobre fundo de tonalidade clara, sempre ≥4.5:1 (WCAG 1.4.3). Preenchimentos sólidos primários com texto claro usam `primary-forte` (nunca `primary`, que no ZELO e no modo escuro cai a 4.20:1). Glifos sobre âmbar (estrelas) usam `text-ink` (8.04:1 ALIADA / 4.86:1 ZELO), nunca branco (2.18:1). Auditoria mecanizada de pares token×texto nos 6 ambientes acompanha cada passada que tocar cores (`scripts/auditoria-contraste/ad-50-contraste.py`).
  - **Paridade de correções gerais entre ambientes**: mudanças de cores, estilo e padronização **refletem nos itens similares dos outros ambientes** — se o ZELO possui item similar, a mudança reflete no ZELO; se a ALIADA possui, reflete na ALIADA. Exemplo aplicado nesta passada: a travessia "Sou profissional (ir para a ALIADA)" + legenda "Outra aplicação, outra conta…" foi removida do menu lateral ZELO e da página Mais do ZELO (paridade com C33/AD-21), e o aviso "Falta aceite bilateral nesta versão" da A-09 passou a existir também no acordo ZELO (Z-11). Nenhum ambiente convida a abrir o outro; a separação de contas continua informada de modo factual nas telas de entrada.

## [2.15.0] — 2026-11-27

Décima oitava passada (Plano de Correções [2.15.0], registros C124–C130). O produto explicitou a regra de tonalidade texto×fundo para os dois modos, o mesmo dourado claro nos dois temas, a remoção dos códigos do catálogo da interface, a localização da tela de Emergência, o Bairro-base opcional nos dois cadastros, o CPF visível ao próprio usuário e a amostragem visual da Administração. O teste interativo do cadastro revelou defeito adjacente P0 na validação de documentos (C130).

**AD-51 — Regra de tonalidade texto×fundo nos dois modos, acento de marca único, códigos do catálogo fora da interface e dados próprios visíveis ao dono (emenda ao AD-50 e à Diretriz de Marca/Cores v2.0)**

- **Como está na documentação original**: o AD-50 fixou o princípio de contraste (texto claro sobre fundo escuro e texto escuro sobre fundo claro, ≥4.5:1) e as cores semânticas de estado, mas não definiu (a) **o comportamento dos fills de acento de marca entre os modos** — o modo claro mantinha dourado/rosado escuro (`#d4a04a`, `#a67c2e`, ZELO `#dd5886`) recebendo texto escuro, que o produto rejeitou mesmo passando em WCAG numérico; (b) **se códigos de referência do catálogo do PRD** (A1–A4, B/C/E, D1–D4) podem aparecer na interface — apareciam em legendas, travas e erros dos dois ambientes; (c) **a regra de exibição do documento do próprio usuário** — o CPF completo não aparecia em nenhuma tela de conta e o perfil próprio exibia mascarado com legenda de bloqueio total; (d) **onde vive a tela de Emergência** — o §C-29 define a tela, sem designar ambiente (estava em ambos).
- **Omissão definida**:
  - **Regra de tonalidade (canônica, os dois modos, os três ambientes)**: texto **claro** sobre fundo de tonalidade **escura**; texto **escuro** sobre fundo de tonalidade **clara** — sempre ≥4.5:1 para texto pequeno. Um fill que recebe texto escuro **não muda de tonalidade entre os modos**: os tokens de acento de marca com texto ink ficam únicos — `--amber: #e8b86a` (ALIADA) e `#e86b9a` (ZELO, rosado) no claro **e** no escuro, e `--warning: #f4c542` nos dois modos. O modo escuro varia apenas as superfícies (background/surface/elevated), nunca o par fill×texto do acento. Auditoria de pares em uso mecanizada acompanha passadas que tocam cores (`scripts/auditoria-contraste/ad-51-verifica.py` — substitui o espelho estático `ad-50-contraste.py`) e a auditoria **ao vivo** mede cada elemento renderizado com fundo efetivo resolvido por composição de alfa (`scripts/auditoria-contraste/ao-vivo.py`) sobre os quatro ambientes — Administração incluída.
  - **Texto pequeno nunca usa `--primary` como cor de texto sobre superfícies no modo escuro** (cai a 2.89:1 sobre `elevated` e 4.44:1 sobre `background`): rótulos, chips e itens ativos de navegação usam `text-primary-texto` (≥5:1 nos dois modos). `text-primary` fica para wordmarks e texto grande (≥24 px ou ≥18.66 px negrito, limite 3:1) e ícones acompanhados de rótulo.
  - **Códigos do catálogo fora da interface**: as referências A1–A4, B1–B15, C1–C3, E1–E9 e D1–D4 são identificadores internos (catálogo, chaves de estado) e **não podem ser renderizados** ao usuário em nenhum ambiente; toda superfície usa os nomes e termos do domínio ("trabalho em altura", "remoção de resíduo de obra", "opera enceradeira ou vaporizador", "serviço regulado"). Numerações de fase/versão da documentação ("Fase 2") idem — não pertencem à interface.
  - **Dados próprios visíveis ao dono**: o CPF completo, formatado (`formatarCPF`), aparece ao próprio usuário nos Dados da conta (ALIADA e ZELO; PJ rotula "CPF do responsável legal") e no perfil próprio ZELO, com legenda honesta de escopo ("aparece só nas telas da sua própria conta; para as outras partes ele aparece sempre mascarado"). O mascaramento entre partes (`mascararCPF`) permanece inalterado.
  - **Emergência (C-29) é tela da ALIADA**: item de menu no grupo Segurança da ALIADA, com quatro botões de ligação `tel:` no topo (Polícia Militar 190 · SAMU 192 · Bombeiros 193 · Disque Denúncia 181) e legenda honesta — o botão só abre o discador; não existe alerta automático nem promessa de socorro. O ZELO não tem a tela (menu, página Mais ou rota) e cita os serviços oficiais em texto quando o contexto pede (denúncia).
  - **Bairro-base é opcional nos dois cadastros** (`User.bairroBase?`), junto de Cidade e UF: referência de região para a distância — o bairro exato permanece no cadastro do imóvel. Páginas que inicializam formulários a partir do registro devem sincronizar os estados **após a hidratação** (padrão `useEffect` + guarda de referência); inicializar antes deixa campos vazios e um salvamento pode apagar o valor gravado.

## [2.16.0] — 2026-11-28

Décima nona passada do produto. O produto consolidou o detalhe da "leve borda de cor no topo" dos contêineres como parte do padrão das páginas e pediu o critério explícito: uma mesma página convivía com um contêiner acentuado no topo e os demais sem nenhum detalhe, nos ambientes ALIADA e ZELO. Auditoria mecanizada dos usos de cartão (`scripts/auditoria-contraste/ad52-audita-acento.py`): 738 usos em 142 arquivos, só 59 com acento no topo.

### Omissões definidas

**AD-52 — Critério da borda superior (acento de topo) dos contêineres, em dois níveis (emenda à Diretriz de Marca/Cores §6.2 e à tabela de substituição de degradê)**

- **Como está na documentação original**: a Diretriz de Marca §6.2 define o **estilo** ("cards nunca usam degradê. Se houver destaque, usa-se borda superior de 3px na cor âmbar ou violeta, sólida") e a tabela de substituição de degradê aplica borda superior violeta de 2px ao "card de destaque"; o Documento UI/UX não define cartão de destaque algum. Nenhum dos três documentos de origem define (a) **quando um cartão é "destaque"** — quem decide e por quê; (b) **o que os contêineres sem destaque carregam no topo** — na implementação, nada, o que produziu a inconsistência rejeitada pelo produto.
- **Omissão definida**:
  - **Dois níveis canônicos de acento no topo — todo contêiner de cartão tem o detalhe de cor no topo**:
    1. **Acento base (universal)** — todo cartão sem destaque forte tem borda superior de **2px** na cor do acento de marca do ambiente a **40% de opacidade**: dourado `#e8b86a` (ALIADA, páginas públicas e landing) e rosado `#e86b9a` (ZELO) — o token `--amber`, único nos dois modos (AD-51). Novo token `--acento-topo` (`#e8b86a66` / `#e86b9a66`), exposto como `--color-acento-topo` no tema. É decorativo: não comunica estado, e a delimitação do contêiner continua na borda de 1px `--border` — dispensado do mínimo de 3:1 (WCAG 1.4.11 incide sobre informação essencial). Implementado uma única vez no componente `Card` do kit; as classes de destaque sobrescrevem largura e cor onde existirem.
    2. **Destaque forte (3px, cor plena — regra §6.2 mantida)** — `highlight="primary"` no **cartão focal da tela** (o que abre a tela com o assunto/estado principal, o cartão de resultado de um cálculo ou o cartão de ação principal) e `highlight="amber"` nos **cartões de atenção** (avisos, consequências, cobrança, emergência). Condicionais por estado permanecem válidos (item corrente, incidente aberto, denúncia em apuração, modo selecionado, serviço conferido).
  - **Administração permanece neutra**: o ambiente não leva cor de marca a superfícies de dados (princípio vigente) — `[data-app="admin"]` define `--acento-topo: var(--border)` (borda superior neutra, indistinguível das demais) e mantém os destaques fortes existentes com o primário neutro do ambiente.
  - **Nunca recebem destaque forte** (ficam só com o acento base): itens de lista, seções de formulário multi-seção (cadastro, perfil, regras de agenda, imóveis), telas de autenticação/recuperação/aparelho novo, conteúdo legal e informativo (direitos, privacidade, termos, ajuda, selos) e painéis de estatística.
  - **Paridade (AD-50)**: a mesma categoria de tela recebe o mesmo padrão de destaque forte nos dois ambientes; diferem só quando não existe cartão semântico equivalente (plano e cobrança existe só na ALIADA; link público é recurso da profissional).
- **Auditorias**: as varreduras de contraste que inventariam cores passam a inventariar `--acento-topo` como superfície decorativa; a verificação visual de páginas passa a conferir os dois níveis — acento base presente em todo cartão e destaque forte onde o critério manda.

## [2.17.0] — 2026-11-28

Vigésima primeira passada do produto. O produto padronizou o contêiner "Contas de demonstração" das telas de entrada — na ALIADA faltavam os botões de entrada direta que o ZELO tinha; no ZELO faltava o texto com os dados de acesso que a ALIADA tinha — e pediu as duas telas com padrão, estilo, contêineres e objetos semelhantes. Os blocos de navegação e de separação que faltavam no ZELO e o texto errado da nota de separação da ALIADA são falhas de implementação do espelho C-01/C-02 (registradas no Plano de Correções [2.18.0], não aqui); o contêiner de demonstração em si não é definido por nenhum documento de origem — omissão definida abaixo.

### Omissões definidas

**AD-53 — Contêiner "Contas de demonstração" nas telas de entrada, estrutura canônica idêntica nos dois ambientes (emenda ao Documento UI/UX §A5, C-01/C-02)**

- **Como está na documentação original**: o §A5 define as telas de entrada (C-01 ALIADA: marca própria, campo e-mail+senha, "Criar conta", "Esqueci minha senha", link Termos/Privacidade; C-02 ZELO: "espelho com identidade ZELO — idem"), mas **nenhum dos três documentos de origem define contêiner de contas de demonstração** — nem o PRD, nem o Documento UI/UX, nem as Diretrizes de Marca. Na implementação o contêiner existia nas duas telas com formas diferentes: o ZELO trazia um botão de entrada direta por conta e nenhum texto de credenciais; a ALIADA trazia o texto de credenciais e nenhum botão — sem os botões, entrar exigia copiar ou digitar e-mail e senha.
- **Omissão definida**:
  - **Estrutura canônica do contêiner (idêntica nos dois ambientes)**: título "Contas de demonstração"; descrição curta ("Um toque para explorar o fluxo do contratante com dados de exemplo." no ZELO; "…do profissional…" na ALIADA); **um botão de entrada direta por conta de demonstração do seed canônico** — entra sem preencher e-mail/senha (`login(id, papel, app)` e navegação ao destino padrão da sessão), rotulado `nome de exibição — faceta` (ZELO: pessoa física/pessoa jurídica; ALIADA: plano canônico — LIVRE, PRO Mensal, PRO Anual); **abaixo dos botões, o texto de credenciais**: "Para explorar a [ZELO|ALIADA], entre com [e-mails das contas demonstrativas]. Senha: demo1234." — o texto lista exatamente as contas que os botões acessam (seed v7: ZELO `carlos@demo.com.br`, `beatriz@demo.com.br` e `contato@solardemo.com.br`; ALIADA `marta@demo.com.br`, `renata@demo.com.br`, `ana@demo.com.br` e `juliana@demo.com.br`).
  - **Ordem canônica dos blocos das telas de entrada (espelho C-01/C-02)**: cabeçalho (marca, título, subtítulo) → cartão de formulário (e-mail, senha, entrar, links próprios do ambiente, legenda de sessão) → aviso fixo "Termos de Uso e Aviso de Privacidade: Termos · Privacidade" → contêiner "Contas de demonstração" (botões e, abaixo deles, o texto de credenciais) → nota de separação de aplicações com o texto do próprio ambiente ("O ZELO é o aplicativo do contratante, com conta e sessão próprias." / "A ALIADA é o aplicativo dos prestadores de serviços residenciais, com conta e sessão próprias.").
  - **A entrada direta por botão é atalho de demonstração** — existe porque o app roda sobre o seed canônico (dados de exemplo); não substitui nem enfraquece o fluxo de autenticação (C-03 permanece integral: bloqueio por conta após 10 falhas, 30 minutos; contador não exibido).
- **Status**: definido; implementação registrada no Plano de Correções [2.18.0] (C136–C139).

## [2.18.0] — 2026-11-28

Vigésima segunda passada do produto. O produto aprovou a funcionalidade pendente herdada de [2.17.0]: checagem antecipada de documento duplicado no cadastro ZELO, com cartão âmbar equivalente ao da ALIADA. O Documento UI/UX define a tela "Documento duplicado" (C-15 — oferta de recuperação da conta original), mas só com regra de aceite para a conta profissional ("um CPF por conta profissional"); o cadastro de contratante (C-04/C-05) não define checagem de duplicidade nem a tela correspondente — omissão definida abaixo.

### Omissões definidas

**AD-54 — Checagem antecipada de documento duplicado no cadastro de contratante, cartão âmbar equivalente ao C-15 da ALIADA (emenda ao Documento UI/UX §A5, C-04/C-05 e C-15)**

- **Como está na documentação original**: o C-15 define a tela "Documento duplicado" — oferta de recuperação da conta original — mas a regra de aceite é redigida apenas para a conta profissional ("um CPF por conta profissional"); C-04/C-05 (cadastro PF/PJ de contratante) não definem checagem de duplicidade nem a tela correspondente. Na implementação a ALIADA implementou o C-15 no passo do documento (cartão âmbar `highlight="amber"`, avanço bloqueado, oferta de recuperação); o ZELO não tinha checagem alguma — criar conta de contratante com documento já usado por **outra conta de contratante** era aceito silenciosamente, produzindo documento duplicado entre contas do mesmo papel.
- **Omissão definida**:
  - **Um documento por conta de contratante**: o CPF (conta PF; CPF do responsável legal em conta PJ) e o CNPJ da empresa não podem repetir documento de outra conta de contratante existente (checagem sobre `contratantes` e sobre `users` de papel contratante). A checagem é **antecipada** — roda na validação do passo em que o documento é informado (passo 1 no PF; passos 1 e 2 no PJ), não no envio final; a duplicidade só é avaliada quando o formato do documento é válido (validação matemática do C-130 permanece a primeira checagem).
  - **Cartão âmbar equivalente ao da ALIADA (padrão C-15)**: documento duplicado exibe, no próprio passo, cartão com destaque forte âmbar (`highlight="amber"` — 3px plena, regra §6.2/AD-52), título "Já existe conta com este documento", texto com a oferta de recuperação pelo e-mail confirmado da conta original (link válido por 15 minutos — C-10/C-11) e dois botões: "Recuperar a conta original" (→ `/zelo/recuperar`) e "Usar outro documento". O avanço fica bloqueado enquanto o documento duplicado estiver no campo; editar o campo limpa o estado.
  - **Overlap com perfil de profissional permanece permitido**: a trava anti-autocontratação (C-05) permanece intocada — documento repetido em perfil de profissional **não é duplicidade de contratante**; o cadastro segue normalmente e o bloqueio continua acontecendo apenas no envio do primeiro pedido dirigido a esse perfil, com o aviso explicativo existente.
  - **Paridade (AD-50)**: mesma categoria de tela, mesmo padrão nos dois ambientes — checagem antecipada no passo do documento, cartão âmbar com oferta de recuperação e avanço bloqueado; os textos citam o papel do ambiente (profissional na ALIADA, contratante no ZELO).
- **Status**: definido; implementação registrada no Plano de Correções [2.19.0] (C140).

## [2.20.0] — 2026-11-28

Vigésima terceira passada do produto. O produto entregou o curso "Formação Limpeza Visionária" como aplicação autônoma (7 módulos · 37 tópicos · 111 perguntas de quiz · 218 flashcards · 37 simulações de cenário) e aprovou o "Plano de integração da ACADEMIA ALIADA à base ALIADA/ZELO": a Academia entra como sala interna da ALIADA, não como site separado. Nenhum dos três documentos de origem define formação, cursos ou a Academia — inclusão definida abaixo.

### Inclusões definidas

**AD-55 — ACADEMIA ALIADA: sala interna de formação aberta pela área logada da ALIADA (inclusão além dos documentos de origem)**

- **Como está na documentação original**: o PRD, o Documento UI/UX e as Diretrizes de Marca não definem nenhum módulo de formação/curso; as 150 telas da especificação e a planilha de rotas não têm rota de Academia. O plano de integração aprovado (documento do produto, externo aos três de origem) define o modelo: item "Academia" no menu da ALIADA, página interna que abre o motor do curso em quadro isolado, regra de acesso por plano decidida na ALIADA e ZELO sem acesso.
- **Inclusão definida**:
  - **Rota `/aliada/academia` (id `A-academia`, título "Academia")** — porteiro da Academia: visitante sem login → `/aliada/entrar` com retorno (`next`); sessão ZELO → mensagem factual "Área exclusiva para profissionais ALIADA." sem troca automática de ambiente (AD-50); profissional ALIADA → verifica o plano, define módulos liberados e tema, abre o quadro. A página não roda a lógica do curso — apenas abre e passa as instruções.
  - **Item "Academia" no menu da ALIADA** — sidebar desktop (grupo "Assinatura", ao lado de Minha Assinatura) e página Mais mobile; rótulo curto "Academia", ícone capelo; visível para toda profissional logada (a LIVRE também — vê o Módulo 1 com os demais bloqueados). ZELO, Administração e área pública não recebem o item.
  - **Motor da Academia em `public/academia/`** — pacote público mínimo (index.html, css/estilos.css, js/app.min.js, js/conteudo.js, fontes Montserrat/Open Sans), servido em quadro isolado dentro da ALIADA. JSON cru (`modulos/*.json`) e código-fonte legível não são publicados; a fonte de edição fica em `conteudos-academia/` (modulos/, js/app.js, scripts/construir_pacote.js, docs/) fora de `public/` — rota de atualização: editar JSON → rodar `bun scripts/construir_pacote.js` em `conteudos-academia/` → copiar `js/app.min.js` e `js/conteudo.js` para `public/academia/js/`.
  - **Comunicação por postMessage (mesma origem)**: configuração única `{ tipo: 'aliada-academia-config', origem: 'aliada', usuario, modulosLiberados, tema, urlAliada, urlPlanos }`; confirmação `aliada-academia-pronta` (reenvio à prova de corrida); tema ao vivo por `aliada-academia-tema`; navegação `aliada-academia-navegar` — botão "Gestão ALIADA" no topo do curso volta a `/aliada/hoje` sem novo login e "Ver planos" vai a `/aliada/assinatura`. Aberta fora da ALIADA (documento topo ou quadro sem configuração em 3 s): aviso "Acesse a Academia pelo ambiente ALIADA." e o curso não carrega.
  - **Regra de acesso por plano decidida na ALIADA (`src/lib/academia.ts`)**: plano pago com assinatura ativa (ou cortesia) → 7 módulos; LIVRE → somente Módulo 1; pago em atraso/cancelado/contestado → rebaixado ao Módulo 1 com aviso de assinatura acima do quadro; sobrescrita pontual por conta (`pro_juliana` → Módulo 1 — inscrição/conferência, decisão de negócio pendente do plano de integração §Fase 0, "salvo decisão de negócio"; removível em uma linha, a regra comercial volta a valer). Módulos bloqueados ficam **visíveis** com cadeado, mensagem "Este módulo está disponível para planos pagos da ALIADA." e botão "Ver planos" (regra do plano de integração — mostrar o bloqueado comunica o valor do plano).
  - **Isolamento e tema**: chaves de armazenamento próprias com sufixo por usuária (`aliada_academia_progresso_<id>`, `_expandido_`, `_ultimo_`, `_ultimo_aba_`; voz/fonte/tema-local sem sufixo) — nenhuma colisão com a base (`aliada_zelo_db`, `aliada_theme_preference`; nota: a base grava o tema com vocabulário dark/light e a Academia não escreve nessa chave). Dentro da ALIADA o tema é autoridade da ALIADA: botão de tema próprio oculto, Ajustes sem opções de tema (nota "O tema claro/escuro acompanha a ALIADA") e o quadro segue a troca ao vivo. Busca, progresso geral e médias cobrem apenas os módulos liberados; deep link de tópico de módulo bloqueado não renderiza conteúdo (visão de bloqueio com cadeado); backup/exportação não carrega tema dentro da ALIADA.
  - **Proteção de conteúdo mantida**: rodapé "© 2026 ALIADA · Formação Limpeza Visionária — Conteúdo protegido. Distribuição proibida.", bloqueio de seleção/contexto sobre o conteúdo, pacote codificado (XOR + Base64) — sem interceptar atalhos de teclado (WCAG AA mantida).
  - **Limitação registrada pelo plano**: a verificação de plano é de interface (base de demonstração, dados no navegador) — impede acesso casual, não é DRM; cobrança comercial real exige fase futura com sessão verificada no servidor.
  - **Escopo do lint**: `academia-tmp/` (extração temporária), `conteudos-academia/` (fonte de edição) e `public/academia/` (bundles gerados) ficam fora do escopo do ESLint da base — código autoral da Academia com build próprio.
- **Status**: definido e implementado nesta passada (inclusão nova — sem passada de correção associada).

## [2.21.0] — 2026-12-04

Vigésima quarta passada do produto. Duas definições: (1) emenda à apresentação da ACADEMIA ALIADA (AD-55) — a Academia passa a ser a página integrada da ALIADA, sem contêiner visual, com a navegação "Gestão ALIADA" fora do cabeçalho do topo do curso e o item "Academia" abaixo de "Solicitações" no conjunto de navegação; (2) omissão de navegação na Administração — menu lateral fixo e menu hambúrguer mobile.

### Emendas e omissões definidas

**AD-56 — Academia como página integrada da ALIADA, navegação "Gestão ALIADA" no menu lateral interno e no menu mobile do rodapé, marca d'água fora da UI, item "Academia" abaixo de "Solicitações" (emenda ao AD-55)**

- **Como está na definição anterior (AD-55)**: a página `/aliada/academia` abria o motor do curso em quadro isolado **dentro de um contêiner visual da ALIADA** (cabeçalho do app, título da tela, legenda e moldura com borda/cantos arredondados dentro da largura do conteúdo) — o curso aparecia "dentro de uma caixa"; a navegação de volta era o botão **"Gestão ALIADA" no cabeçalho do topo do curso**; o item "Academia" da navegação da ALIADA ficava no grupo "Assinatura"; a marca d'água estrutural do pacote ("LV-n · identificador") era renderizada na margem da tela como camada de proteção do plano de integração.
- **Emenda definida**:
  - **Página integrada (porteiro mantido)**: `/aliada/academia` continua o porteiro (sessão ALIADA, regra de plano de `src/lib/academia.ts`, módulos 1×7, tema claro/escuro por postMessage) e apresenta o motor do curso como **a página inteira** — a moldura interna ocupa a viewport inteira, sem cabeçalho da ALIADA, sem título repetido, sem borda/cantos nem margens de contêiner. Quando o porteiro tem mensagem factual (aviso de assinatura rebaixada ou nota de plano LIVRE/sobrescrita), ela aparece como **faixa compacta acima da moldura**, e a moldura preenche o restante exato da altura. A guarda de sessão ZELO e o redirecionamento de visitante permanecem como no AD-55.
  - **Navegação "Gestão ALIADA" fora do cabeçalho do topo do curso**: o botão do cabeçalho é removido; o acesso de volta à gestão passa a existir como **item fixo no menu lateral interno do curso (primeiro item)** e como **item no menu mobile do rodapé do curso** — os dois com o mesmo rótulo "Gestão ALIADA", o mesmo comportamento (postMessage `aliada-academia-navegar` → `/aliada/hoje` sem novo login) e visíveis **somente quando aberta pela ALIADA** (aparecem com a configuração; fora dela permanecem escondidos — não há gestão para voltar). Recomendação da Fase 6 do plano de integração ("menu lateral interno") atendida nos dois pontos de navegação do curso.
  - **Marca d'água estrutural fora da UI**: o identificador do pacote (`LV_CONTEUDO_META` em `js/conteudo.js`) segue embutido no pacote para rastreabilidade, mas **não é mais renderizado** — elemento, regra CSS e bloco de preenchimento removidos da fonte de edição e do pacote público. O rodapé "© 2026 ALIADA · … Conteúdo protegido", o bloqueio de seleção/contexto sobre o conteúdo e o pacote codificado permanecem (camadas de proteção AD-55 intocadas).
  - **Item "Academia" no conjunto de navegação da ALIADA**: sai do grupo "Assinatura" e passa a ficar **abaixo do item "Solicitações"** — no grupo **"Núcleo"** da sidebar desktop e no grupo **"Solicitações e reputação"** da página Mais (abaixo de "Caixa de solicitações", antes de "Avaliações"), mantendo a paridade sidebar ↔ Mais (padrão AD-14: a sidebar exibe todos os destinos agrupados como no menu "Mais"). Rótulo curto "Academia" e ícone capelo mantidos.
- **Status**: definido; implementação registrada no Plano de Correções [2.21.0] (C142–C144).

**AD-57 — Administração: menu lateral fixo e menu hambúrguer mobile com todas as rotas por papel (inclusão à §A1.3 do Documento UI/UX)**

- **Como está na documentação original**: a §A1.3 define a navegação lateral da Administração (grupos, visibilidade por papel, itens sem permissão não renderizados e rota 404) — mas nada define sobre o comportamento de rolagem do menu lateral nem sobre navegação mobile. Na implementação, a sidebar participava do fluxo de rolagem da página (rolar o conteúdo levava o cabeçalho "Administração" para fora da tela) e o mobile tinha **apenas o menu do rodapé com 5 destinos** — as demais rotas do papel ficavam inalcançáveis em celular.
- **Omissão definida**:
  - **Menu lateral fixo (≥768px)**: sidebar em altura integral (`position: fixed`, padrão AD-14 já usado nos shells ALIADA/ZELO) — o cabeçalho "Administração" fica permanentemente visível e a lista de rotas rola internamente; o conteúdo passa a compensar a largura da coluna fixa.
  - **Menu hambúrguer mobile (<768px)**: botão de menu no **topo do cabeçalho** abre uma gaveta com **todas as rotas visíveis ao papel** (Painel + grupos §A1.3 + "Sair"), mesma fonte de itens e visibilidade da sidebar (componente compartilhado), padrão de cortina/fechamento do Modal do kit (cortina, Esc e escolha de destino fecham). **O menu do rodapé permanece inalterado** — a gaveta complementa, não substitui. Rotas sem permissão continuam não renderizadas (404 na rota, §A1.3).
- **Status**: definido; implementação registrada no Plano de Correções [2.21.0] (C145–C146).

**AD-58 — Menus do curso da ACADEMIA: rótulo "ALIADA" (em vez de "Gestão ALIADA") e item do menu lateral abaixo de "Ajustes" (emenda ao AD-56)**

- **Como está na definição anterior (AD-56)**: o acesso de volta à gestão vivia como item fixo com o rótulo **"Gestão ALIADA"** no menu lateral interno do curso — posicionado como **primeiro item**, acima de "Início" — e como 4º item do menu mobile do rodapé, com o mesmo rótulo longo.
- **Emenda definida**:
  - **Rótulo**: nos menus do ambiente ACADEMIA (lateral e rodapé mobile), o texto do item é **"ALIADA"** — rótulo curto do ambiente de destino, sem o qualificador "Gestão". Comportamento inalterado: `data-acao="ir-aliada"` → postMessage `aliada-academia-navegar` → `/aliada/hoje`, sem novo login, e visível somente quando a Academia abre pela ALIADA.
  - **Posição no menu lateral**: o item fica **abaixo do item "Ajustes"** — ordem final do menu lateral interno do curso: Início › Módulos e tópicos › Ajustes › **ALIADA** (4º item, antes da seção "Módulos do curso"). No menu mobile do rodapé do curso mantém-se o 4º item: Início › Módulos › Ajustes › **ALIADA**.
  - **Cabeçalho do topo do curso**: permanece só com a marca e o botão de tema (este oculto dentro da ALIADA) — nenhum acesso de gestão no cabeçalho (AD-56 mantido).
- **Status**: definido; implementação registrada no Plano de Correções [2.22.0] (C147–C150).

**AD-59 — ACADEMIA usa os cabeçalhos fixos da ALIADA: cabeçalho de menu, cabeçalho do menu lateral e cabeçalho de página (emenda ao AD-56)**

- **Como está na definição anterior (AD-56, com a emenda AD-58)**: o curso dentro da ALIADA ocupava a página inteira sem contêiner, mas mantinha **cabeçalhos próprios** — o topo fixo roxo com a marca do curso ("Limpeza Visionária / Academia ALIADA · Curso Prático · Nível 1", símbolo + duas linhas), a lateral iniciando direto nos itens (sem cabeçalho de marca) e títulos de página com tipografia própria (h1 28 px).
- **Emenda definida (pedido do produto em [2.24.0])**:
  - **Cabeçalho fixo de menu**: o topo do curso passa a usar o padrão do AppHeader da ALIADA — fundo do ambiente (`--fundo`), altura de linha 56 px, botão de hambúrguer só no mobile e marca **"ALIADA"** em texto (cor primária; oculta no desktop, onde a marca vive no cabeçalho do menu lateral — mesmo padrão lg:hidden da ALIADA), faixa de 2 px âmbar `#E8B86A` (AD-51: âmbar único nos dois modos). O botão de tema segue oculto dentro da ALIADA (AD-56 mantido). No desktop (≥1024px) o topo cobre **somente a coluna de conteúdo** e o menu lateral fica fixo em altura integral (padrão AD-14), com o cabeçalho da marca no topo da lateral (mesmo padrão AD-22 da sidebar da ALIADA: mesma altura, fundo, borda e faixa âmbar na mesma linha horizontal).
  - **Cabeçalho de página**: os títulos de página do curso usam o padrão ScreenTitle da ALIADA — h1 Montserrat 700, 24 px no mobile e 30 px a partir de 768px — com a descrição da página no padrão Caption (14 px, cor secundária). O texto da marca do curso ("Limpeza Visionária" + "Academia ALIADA · Curso Prático · Nível 1") **sai do cabeçalho fixo** e abre a página inicial como selo factual acima do título, antes da mensagem de boas-vindas.
- **Não muda**: a moldura integral sem contêiner da ALIADA ao redor (AD-56), a comunicação por postMessage, a regra de planos do porteiro e o menu do rodapé mobile do curso (AD-58).
- **Status**: definido; implementação registrada no Plano de Correções [2.24.0] (C155).

**AD-60 — ACADEMIA: conclusão da formação com certificado — código único de verificação, página dedicada de parabéns e certificação em PDF, promoção ao Nível 3 e validação online pública (inclusão além dos documentos de origem)**

- **Como está na documentação original**: o PRD, o Documento UI/UX e as Diretrizes de Marca não definem nenhuma conclusão de formação, certificado, código de verificação, nível de mérito ou validação pública — a Academia (AD-55) era um curso sem termo formal. O produto pediu, em [2.25.0], a conclusão com certificado.
- **Regra de conclusão definida** (critério objetivo, conferido pelo próprio curso a cada etapa e na entrada do quadro): os **7 módulos** liberados; **todos os tópicos** com leitura registrada, **simulador respondido** e **flashcards completos**; **100% dos quizzes respondidos** com **no mínimo 90% de acertos** nas questões (111 perguntas no curso); e **média geral acima de 7** (a classificação "excelente" do próprio curso). Plano que corta módulos (LIVRE ou sobrescrita por conta) não conclui — sem emissão.
- **Emissão definida**: cumprido o critério, o curso abre a **página interna dedicada** `#/certificado` — herói de parabéns + cartão do certificado com **nome completo, CPF, curso, data de conclusão, média e código único de verificação** (formato `LV-<ano>-XXXXXX`, alfabeto sem I/O/0/1, seguro para ler, ditar e digitar) com botão de copiar — e o botão **"Baixar certificado em PDF"**, que abre a página formal `/aliada/certificado` da ALIADA em nova aba, onde o **PDF A4 paisagem** é gerado no próprio aparelho (jsPDF; moldura dupla violeta/âmbar da marca; nada é enviado para a internet). **Emissão única por conta**: revisitar o curso, reimportar progresso ou reenvio de mensagem não regenera código nem data.
- **Promoção definida**: no ato da emissão, a conta ALIADA é promovida para o **Nível 3 do cadastro** ("Destaque Premium") com motivo factual ("Formação Limpeza Visionária concluída na Academia ALIADA — certificado <código>") — o critério objetivo de mérito previsto na página de Nível e selos. Idempotente (contas já no Nível 3 não são tocadas) e sem alterar a conferência documental (atributos independentes, A-49).
- **Validação online definida**: página **pública, sem sessão** — `/publica/validar-certificado` — onde qualquer pessoa informa o **código único** impresso no certificado e confirma a autenticidade (nome completo, curso, data de conclusão, aproveitamento e **CPF mascarado** `***.123.456-**` por privacidade); código inexistente recebe mensagem factual, nunca erro de aplicação. **A validação é exclusivamente pelo código único — a plataforma não usa QR Code em nenhuma superfície** (emenda AD-61). A página acessa pelo rodapé público ("Validar certificado").
- **Status**: definido e implementado na passada [2.25.0] (C156–C160), com o registro então em base local; a definição entrou neste ADENDO na passada seguinte (conferência de registros pedida pelo produto). O LOCAL de armazenamento do registro foi emendado pela AD-61 — o registro canônico hoje vive em banco, via API CRUD (AD-61, item 4).

**AD-61 — Menus laterais de ALIADA e ZELO idênticos aos da ACADEMIA em todos os tamanhos de tela; navegação do certificado garantida nos dois ambientes; validação exclusivamente pelo código único (sem QR Code); certificado como dado canônico via API CRUD em banco (conferência de registros + pedido do produto em [2.26.0])**

- **Como estava**: (1) os menus laterais de ALIADA e ZELO tinham as CORES da ACADEMIA (AD-59/C153) e a gaveta mobile (C157), mas medidas próprias — sidebar de 240 px, cabeçalho com filete cinza + faixa separada, itens de 44 px/14 px, gaveta de 288 px que cobria o cabeçalho, sem animação, com cabeçalho interno e botão X; (2) o item do certificado na ALIADA só aparecia com emissão existente e a ACADEMIA não tinha item de certificado em nenhum menu; (3) o certificado (AD-60, [2.25.0]) nascia no navegador e vivia no localStorage — na mesma base dos dados de progressão do curso — contradizendo a exigência do produto de registro canônico em banco via API CRUD.
- **Definições**:
  - **Menus laterais idênticos (emenda ao padrão AD-14/AD-22)**: sidebar desktop e gaveta mobile de ALIADA e ZELO replicam as medidas EXATAS do menu lateral da ACADEMIA, em todos os tamanhos de tela — largura **264 px** (`--largura-lateral`); cabeçalho da marca com **58 px totais** (linha de 56 px com a faixa de 2 px na cor de marca como **borda inferior direta**, sem filete cinza, na mesma linha horizontal do cabeçalho do conteúdo — o AppHeader recebe o mesmo acabamento para as faixas continuarem alinhadas); itens com **altura mínima 48 px, texto 15 px semibold, ícone 22 px com traço 1.8, raio 8 px** (`--raio-btn`), hover na cor da superfície (visível na gaveta sobre o fundo elevado, como na ACADEMIA), item ativo em pílula `--menu-ativo` (texto primário no claro, âmbar no escuro); títulos de grupo 12 px/600/caixa alta/espaçamento 0.06 em com ritmo de 16 px entre grupos e itens empilhados sem folga vertical; rolagem 16/12/24 px. **Gaveta mobile idêntica à da ACADEMIA**: desliza da esquerda (transform 200 ms), **abaixo do cabeçalho fixo** (topo 58 px), **320 px** (máx. 85 vw), **fundo elevado**, cortina violeta translúcida `rgba(30,21,42,0.5)` abaixo do cabeçalho, **sem cabeçalho interno e sem botão X** — o hambúrguer do cabeçalho alterna (abre/fecha, `aria-expanded`), fecha na cortina, no Esc ou ao escolher destino; foco entra no primeiro item, volta ao hambúrguer ao fechar e o Tab fica preso na gaveta. **Diferenciação permitida: somente os itens de navegação de cada ambiente** — a faixa de 2 px é ÚNICA nos três ambientes (âmbar `#e8b86a`, incluindo o ZELO; ver emenda abaixo). O menu do rodapé (TabBar) permanece como está e as páginas não mudam de composição.
  - **Faixa âmbar única nos três ambientes (emenda [2.27.0] — C166; revê a exceção do ZELO neste documento e a linha "Cor" do AD-22)**: o produto optou por identidade 100% inclusive no matiz da faixa — a faixa de 2 px do cabeçalho e da lateral passa ao âmbar `#e8b86a` também no ZELO (antes rosado: `#d94c7c` no claro, `#e86b9a` no escuro), nos dois modos. Token próprio `--faixa-menu` (o `--amber` do ZELO continua rosado pela AD-51 para os demais acentos de marca — selos, pills, badges — que não mudam).
  - **Navegação do certificado garantida (emenda ao AD-60)**: o destino do certificado é alcançável **a qualquer momento nos dois ambientes** — ALIADA: item **"Certificado da Academia"** SEMPRE presente no grupo "Assinatura" (sidebar desktop, gaveta mobile e paridade no menu "Mais", AD-14), com a página formal mostrando estado factual quando não há emissão; ACADEMIA: item **"Certificado"** no menu lateral do curso (abaixo de "Ajustes", antes de "ALIADA") e no menu do rodapé mobile (4º item), com estado ativo na própria rota e o estado factual "Certificado ainda não emitido" quando não há emissão.
  - **Validação exclusivamente pelo código único (emenda ao AD-60)**: nenhuma superfície da plataforma gera ou exibe QR Code; a validação online é feita SOMENTE pela digitação do código único na página pública `/publica/validar-certificado` (as notas "ZERO QR Code" das telas de pagamento permanecem como afirmação da ausência).
  - **Certificado como dado canônico em banco via API CRUD (emenda ao AD-60)**: o registro do certificado **não é dado local** e não vive na base de progressão do curso (`aliada_zelo_db`) nem em chave própria de localStorage — a emissão acontece EXCLUSIVAMENTE pela **API CRUD `/api/certificados`** (SQLite via Prisma, `db/custom.db`): **POST** emite com **código único gerado no SERVIDOR** (unicidade conferida no banco) e é **idempotente por conta** (`profissionalId` único — registro existente volta intacto, emissão única garantida pelo banco); **GET** por código (via da validação pública, sem sessão) e por conta; **PUT** corrige e **DELETE** revoga. O quadro solicita a emissão por postMessage, recebe o registro de volta **só em memória** e o reconsulta a cada entrada; a página formal e a validação pública leem da API; a coleção `certificados` foi REMOVIDA da base local (DB_VERSION 8→9, resíduo de bases ≤ v8 descartado no merge). A promoção ao Nível 3 (AD-60) permanece como atributo do cadastro, no ato da emissão. Falha da API não emite pela metade: o quadro segue sem certificado e a via reabre na próxima solicitação.
- **Status**: definido; implementação registrada no Plano de Correções [2.26.0] (C161–C165); emenda da faixa âmbar única ([2.27.0]/C166) implementada e verificada ao vivo (claro/escuro × desktop/celular nos três ambientes — evidência `evidencia-166`).

**AD-62 — Arquitetura de pastas de estáticos e da fonte de edição: `public/` é o único local de arquivos servidos estaticamente; `src/app/publica/` é namespace de ROTAS públicas; `conteudos-academia/` permanece na raiz, fora da árvore de rotas e fora do público (inclusão além dos documentos de origem; auditoria pedida pelo produto em [2.29.0])**

- **Como está na documentação original**: o PRD, o Documento UI/UX e as Diretrizes de Marca não definem onde vivem os arquivos estáticos nem a fonte de edição da ACADEMIA. Na prática, a integração ([2.23.0]/C151, AD-55) fixou o motor público em `public/academia/` e a fonte de edição em `conteudos-academia/` (raiz). Nesta passada o produto questionou se a fonte deveria morar em `src/app/…` e se o conteúdo de `public/` deveria migrar para `src/app/publica/…`.
- **Definição (auditada ao vivo na passada [2.29.0]/C168)**:
  - **`public/` é o ÚNICO local de arquivos servidos estaticamente** (contrato do Next.js 16: `public/*` é entregue verbatim na raiz do site) — logos e ícones (`/logo.svg`, `/icon.svg`, `/icon-zelo.svg`), fotos do seed (`/fotos/*`, consumidas por `src/lib/seed.ts`), os dois manifestos PWA (metadados de `src/app/layout.tsx`), `/robots.txt` e o pacote da ACADEMIA (`/academia/*`, iframe de `src/components/academia-frame.tsx`).
  - **`src/app/publica/…` é namespace de ROTAS públicas** (7 páginas sem sessão + layout próprio — incl. `/publica/validar-certificado`, AD-60/AD-61). Arquivos soltos dentro de `src/app/` NÃO são servidos (só os arquivos especiais de rota); expô-los dali exigiria route handler próprio, com URLs alteradas (`/publica/logo.svg`), cache/HEAD piores e colisão com as rotas existentes. **Proibido misturar estáticos nesse namespace** — estáticos só em `public/`.
  - **`conteudos-academia/` permanece na RAIZ** — fora de `src/app/` (árvore de rotas: ali viraria rota e publicaria o JSON cru, contra a AD-55, ou pasta privada `_…` sem benefício) e fora de `public/` (publicaria a fonte legível). É área de edição e build próprio (modulos/*.json, js/app.js, scripts/construir_pacote.js, docs/), **sem nenhum consumo em runtime pela base** (nenhum import/fs em `src/`; ESLint fora de escopo) e não viaja para produção. O pipeline da AD-55 fica como está: editar JSON → `bun scripts/construir_pacote.js` dentro da pasta → copiar `js/app.min.js` e `js/conteudo.js` para `public/academia/js/`.
- **Verificação**: 14 acessos ao vivo — todos os estáticos, manifestos, pacote da ACADEMIA, rota pública de validação e porteiro em **200**; o JSON cru da fonte em **404** (não publicado) — evidência `download/evidencia-168/`.
- **Status**: definido e verificado na passada [2.29.0] (C168) — nenhuma pasta movida (a migração proposta degradaria a arquitetura); os locais atuais são canônicos.

**Fim do ADENDO.** Próximas descobertas de omissões ou erros entram como nova versão de changelog neste mesmo arquivo.
