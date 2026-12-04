# Task 7 — Telas compartilhadas ALIADA (C-01…C-30) + superfície pública (P-07…P-11)

## Escopo
(a) 17 telas compartilhadas da ALIADA: entrar, cadastro, aceite, recuperar, aparelho-novo,
seguranca-conta, excluir-conta, cidade-uf, ajuda, fale-conosco, mensagens, mural, direitos,
notificacoes, denuncia, emergencia, conta-suspensa.
(b) Superfície pública completa: selos (7 blocos §12), privacidade, termos (2 documentos),
direitos (sem conta), lista-espera, encarregado.

## Estado encontrado
Todas as 23 rotas já existiam do trabalho anterior (sem registro em agent-ctx). Revisão completa
contra A5 (C-01…C-30) e A8 (P-07…P-11) do documento UI/UX + PRD §12: **nenhuma rota faltante,
nenhum hook condicional, nenhum erro de lint ou de módulo**. Uma melhoria de conformidade
aplicada (abaixo) e verificação integral executada.

## Correção aplicada
- **`/aliada/cadastro` (C-15)** — CPF duplicado apenas exibia o cartão de recuperação sem
  bloquear o avanço. Agora `validarPasso2` bloqueia a continuidade com erro abaixo do campo
  ("Um documento por conta de profissional. Recupere o acesso à conta original ou informe outro
  documento."), mantendo a oferta de recuperação da conta original e o botão "Usar outro documento".

## Conformidade verificada (A5 + A8)
- **C-01/C-03 entrar** — marca própria, e-mail+senha, "Criar conta", "Esqueci minha senha",
  Termos/Privacidade, atalho ZELO sem troca automática; bloqueio por conta após 10 falhas/30 min
  (`bloqueadoAte`), contador de falhas nunca exibido.
- **C-06 cadastro** — 8 passos com WizardProgress: identificação, documento+nascimento
  (maioridade C-14; duplicado C-15), contatos com códigos de demonstração e reenvio/trocar
  contato (C-07/C-08), cidade/UF+bairro-base, foto de rosto obrigatória, senha com força textual
  (C-09), Termos e Privacidade em dois aceites com rolagem até o fim e caixa desmarcada (C-16/17
  + K43); publicação imediata no Nível 1, sem rota de conferência documental.
- **C-10/C-11 recuperar** — link só ao e-mail confirmado, 15 min, estado expirado com nova
  solicitação, nunca SMS.
- **C-12 aparelho-novo** — alerta por e-mail simulado + confirmação antes de liberar; sessão de
  30 dias só em aparelho confiável; bloqueio por conta, nunca por aparelho.
- **C-18 seguranca-conta** — aparelhos ativos com marcar/remover confiança, "Encerrar todas as
  sessões" (ConfirmDanger; efeito ≤60 s + e-mail de confirmação simulado via registro com
  protocolo), nota de 2FA apenas para papéis de topo.
- **C-19 excluir-conta** — lista nominal do que permanece/por que/por quanto tempo, bloqueio com
  acordos futuros confirmados, confirmação digitando EXCLUIR, e-mail com link de 24 h (simulado),
  perfil fora da busca imediatamente + link neutro + redirecionamento a conta-suspensa.
- **C-20 cidade-uf** — confirmação exclusiva por link/código ao e-mail (15 min), sem SMS/sem nova
  conferência/sem consulta cadastral; registro imutável anterior/novo na trilha (5 anos); raio só
  muda após confirmação.
- **C-21 conta-suspensa** — texto neutro sem motivo, contestação por e-mail com resposta final em
  10 dias úteis, sem efeito suspensivo, zero rito de defesa prévia.
- **C-22 ajuda** — busca local, categorias, atalhos Fale Conosco e emergência.
- **C-23 fale-conosco** — 7 assuntos fechados, anexo ≤3 imagens com aviso destacado ACIMA do
  campo, protocolo pós-gravação, 5 mensagens gerais/dia com Segurança ilimitada, botão desabilitado
  sem rede (NetworkBanner + navigator.onLine), rascunho só em memória.
- **C-24 mensagens** — Enviada/Em análise/Respondida com detalhe em modal e protocolo.
- **C-25 mural** — filtro por público-alvo, não lido, título/texto sem formatação rica, marcar
  como lido, zero interação.
- **C-26 direitos** — os 6 direitos (constants), protocolo, prazo 15 dias, relatório de quem
  acessou meus dados (consultas auditadas) e link ao canal sem conta.
- **C-27 notificacoes** — eventos escolhíveis por canal, "nova solicitação" obrigatório com canais
  escolhíveis, eventos sempre ativos com explicação, orientação de instalação com e-mail como canal
  equivalente, ausência de notificação nunca registrada como comportamento.
- **C-28 denuncia** — 4 tipos, relato, ciência do bloqueio cautelar bilateral + preservação de
  provas, canais públicos, resposta humana ≤24 h úteis, sem mediação em curso.
- **C-29 emergencia** — estática e despersonalizada com TXT.emergencia verbatim; zero discagem,
  zero alerta, zero promessa de socorro.
- **P-07 selos** — os 7 blocos na ordem do PRD §12, somente leitura, com declarações explícitas,
  pesos 35/30/20/15, bloco 5 com formas alternativas de negação ("rapidez ou taxa de retorno",
  sem o léxico vetado) e bloco 6 sem nenhum termo securitário; regras vinculantes ao fim.
- **P-08 privacidade** — versionado v2.1, papéis das duas aplicações, tabela de retenção resumida
  (§64.2), 6 direitos, encarregado, compartilhamento.
- **P-09 termos** — dois documentos distintos (ALIADA/ZELO) em Segmented, com cláusulas de
  ausência de custódia, ausência de vínculo, autodeclarações, exclusão e foro.
- **P-10 direitos sem conta** — comprovação de vínculo, fila humana 15 dias, limite 5/dia por
  contato, vedação de disparo a telefone de terceiro em FixedNotice.
- **P-11 lista-espera** — confirmação por id na query com resumo, envio entre 8h e 20h por e-mail,
  desativável, sem prioridade artificial.
- **Encarregado** — identificação, canal dedicado, prazos (3 dias úteis primeiro contato; direitos
  → 15 dias), o que o canal não faz.

## Verificação
- `bun run lint` → exit 0, **0 erros e 0 warnings** em todo o projeto.
- `bunx tsc --noEmit` → zero erros nos 23 arquivos do escopo (e no restante de `/zelo`).
- Smoke test HTTP das 23 rotas → todas 200; `dev.log` sem erro de compilação.
- Varredura de léxico vetado nos arquivos do escopo → limpa (única ocorrência é falso positivo:
  "no**turno**" contém a sub-string "turno" — frase canônica da pausa noturna do PRD).
- TXT verbatim presentes: TXT.emergencia (recuperar, denuncia, emergencia), TXT.naoCustodia
  (ajuda), TXT.acessoAcordo e padrões K43 (aceite com rolagem + caixa desmarcada).

## Pendências
- Nenhuma bloqueante. Notas: o texto integral dos documentos em `/aliada/aceite` e no cadastro é
  resumo operacional fiel — os documentos completos ficam nas páginas públicas P-08/P-09;
  códigos de e-mail/telefone e envios são simulados por demonstração, sempre rotulados.
