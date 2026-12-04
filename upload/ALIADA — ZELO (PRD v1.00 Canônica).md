# **PRD — ALIADA (Profissional) e ZELO (Contratante)**

**Documento de Requisitos de Produto | Natureza normativa vinculante | Escopo congelado para desenvolvimento**

---

## **PARTE 1 — FUNDAMENTOS, FRONTEIRAS E IDENTIDADE**

### **1. Identidade e Modelo de Negócio**

#### **1.1 O que é a plataforma**

A ALIADA é um software de gestão e publicidade para profissionais autônomas de serviços residenciais. O ZELO é o módulo onde contratantes encontram essas profissionais e formalizam acordos. A receita provém exclusivamente da assinatura paga pela profissional.

A plataforma não recebe, retém, intermedia nem processa dinheiro de serviços. Não garante qualidade, pontualidade ou resultado. Não realiza pagamento por danos ou prejuízos. Não decide quem tem razão em desacordos entre as partes.

Tudo que ocorre fora da tela — a execução material do serviço, a transferência bancária, a troca de credenciais de acesso, a liberação na portaria, o envio de imagens do imóvel — é responsabilidade exclusiva das partes, que se comunicam diretamente por aplicativo de mensagem, ligação telefônica ou qualquer canal de sua preferência. A plataforma não controla, não registra, não arbitra e não responde por esses eventos.

#### **1.2 Aplicações e superfícies**

| Superfície | Quem usa | Isolamento |
| :---- | :---- | :---- |
| ALIADA | Profissional autônoma | Identidade visual própria, ícone próprio, endereço próprio sob `/aliada/`, tela de entrada própria |
| ZELO | Contratante | Identidade visual própria, ícone próprio, endereço próprio sob `/zelo/`, tela de entrada própria |
| Rota pública `/zelo/p/{slug}` | Visitante sem conta | Preparada no servidor de borda com prévia rica; não registra controlador de cache próprio |
| Painel administrativo | Equipe interna | Domínio lógico separado, fora das aplicações públicas |

Ambas as aplicações são instaláveis na tela inicial do celular sem passar por loja de aplicativos. Um único banco de dados serve às duas, compartilhando apenas quatro objetos: perfil público da profissional, solicitação com mensagens associadas, acordo digital e avaliação. Todo o restante é segregado por domínio.

A Sessão Privada Externa, o Checklist vinculado a ela, o endereço privado de cliente externo e a Carteira pertencem exclusivamente ao domínio da ALIADA e nunca são legíveis pelo ZELO.

#### **1.3 Regra de projeção de perfil**

O perfil público é uma ficha separada, alimentada apenas por campos explicitamente marcados como públicos. Nenhum campo privado vaza por padrão. Ao ativar um campo público, a profissional visualiza uma prévia de como o contratante o verá antes de publicar.

#### **1.4 Fronteiras de responsabilidade**

| Dever da plataforma (fornecedora de software) | Responsabilidade exclusiva das partes |
| :---- | :---- |
| Licenciamento e disponibilidade do software | Idoneidade e antecedentes de quem entra no imóvel |
| Disponibilidade da agenda declarada | Seleção e identificação de acompanhantes perante portaria |
| Algoritmo de cruzamento por compatibilidade | Guarda e troca de senhas, códigos e chaves |
| Calculadora de faixas individuais | Troca de fotos dos ambientes |
| Minuta padronizada de acordo bilateral | Pagamento, quitação e composição de divergências |
| Ferramenta privada de organização | Cumprimento do combinado e qualidade do resultado |

---

### **2. Escopo Positivo**

O que se constrói:

- Cadastro com validação matemática local de CPF/CNPJ, confirmação de telefone e e-mail, foto de rosto pública, autenticação e gestão de sessão.  
- Perfil público com serviços declarados, capacidades técnicas, limites físicos, faixas de preço editáveis e agenda por janelas.  
- Calculadora Dual (Simplificado e Detalhado) com três regimes de cálculo, salvamento e clonagem sanitizada de orçamentos.  
- Motor de busca em três camadas (bloqueios rígidos → avisos → ordenação neutra) com relaxamento progressivo.  
- Solicitações simultâneas (até 3), recusa livre, contraproposta (até 2 rodadas), prazo de resposta com pausa noturna.  
- Acordo Digital bilateral com cláusulas padronizadas e aceite eletrônico registrado, com gatilho explícito de conclusão.  
- Quitação declaratória mútua, chave Pix em texto plano com botão copiar.  
- Checklist privado unilateral da profissional, em dois formatos segregados (Acordo ZELO e Cliente Próprio).  
- Carteira unificada de clientes (próprios, captados via link, ZELO) com arquivamento lógico.  
- Agenda autônoma incluindo Sessões Privadas Externas com clientes próprios.  
- Avaliação bilateral cega por 7 dias; contador público de clientes atendidos no ZELO.  
- Link público de divulgação com slug personalizado e funil em dois estágios (exclusivo PRO).  
- Assinatura LIVRE / PRO Mensal / PRO Anual; cartão informativo do clube Granpaz (exclusivo anual, condicionado a portão).  
- Conferência documental estática básica exclusiva do PRO Anual pago, para repasse ao clube parceiro.  
- Painel de Autonomia exportável; página pública "Entenda nossos Selos"; Mural de Avisos; Fale Conosco; canal de direitos de dados.  
- Suporte Multi-Imóvel Monousuário (até 10 perfis de imóvel por conta ZELO).  
- Recomendações Diretas e Pedido em Aberto com Candidaturas (Fase 2, especificados mas não ativados no lançamento).

---

### **3. Escopo Negativo Absoluto**

As interdições abaixo são cláusulas pétreas. Nenhuma tela, campo, tabela, rotina, integração ou texto de interface pode violá-las. Qualquer proposta que colida com estas regras é rejeitada sumariamente em revisão, sem análise de mérito.

#### **3.1 Domínio trabalhista**

- Ponto eletrônico, registro de horários de entrada/saída, cronômetros de execução, captura de coordenadas geográficas, cercas virtuais, rastreamento contínuo.  
- Taxa de resposta, velocidade de retorno, tempo médio de resposta ou qualquer métrica de prontidão na ordenação da busca. A grafia dessa métrica é proibida em qualquer artefato, inclusive em painéis internos.  
- Cadastro, identificação, documentos ou monitoramento de acompanhantes de equipe, ajudantes ou terceiros vinculados à profissional.  
- Histórico ou contagem de recusas persistido. Recusas são evento transitório, sem inventário pericial.  
- Contagem algorítmica de sessões semanais por endereço e alertas automáticos de risco de vínculo doméstico.

#### **3.2 Domínio consumerista**

- Averiguação, recebimento, armazenamento ou selo de antecedentes criminais.  
- Campos de instruções de acesso ao imóvel (senhas, códigos de portaria, chaves, trincas). Esses dados nunca residem nos servidores da plataforma, em nenhuma superfície, inclusive na Carteira privada e no chat.  
- Upload compulsório de fotos da residência para envio de pedidos. Hospedagem de fotos de ambientes ou de execução em servidores da plataforma.  
- Abertura de chamados de pendência de pagamento, auditoria de comprovantes bancários, bloqueio ou restrição de conta de contratante por inadimplência declarada.  
- Agendamento, registro ou controle de visitas técnicas; taxa de visita; punição por não comparecimento; campo de preferência de visita usado em filtro ou aviso de busca.  
- Homologação, assinatura ou ateste bilateral de itens do checklist pelo contratante.

#### **3.3 Domínio financeiro e securitário**

- Carteira digital, saldo, custódia, divisão de valores, retenção de comissão, boleto de serviço, imagem de QR Code bancário, string Pix "Copia e Cola", montagem de carga de pagamento.  
- Campo, seletor ou parâmetro de sinal antecipado, em percentual ou valor, na calculadora, na proposta ou no acordo. Opções estruturadas de recebimento parcial antes do término.  
- Orientação sobre sinistros, mediação de danos patrimoniais, direcionamento de coberturas do parceiro. Uso dos termos "seguro", "cobertura", "apólice", "sinistro" ou "indenização" em qualquer tela, inclusive em frases negativas.  
- Reembolso proporcional de assinatura anual após o prazo legal de 7 dias.

#### **3.4 Domínio de privacidade**

- Coleta de contatos de terceiros não-usuários: acompanhantes, referências pessoais, contatos de confiança para compartilhamento de chegada. Disparo ativo de mensagem, SMS, e-mail ou link a quem não criou conta própria.  
- Biometria facial, modelo biométrico, comparação algorítmica de semelhança, videochamada com operador para verificação de identidade.  
- Retenção de conversas do chat por mais de 90 dias após a conclusão ou cancelamento do atendimento.  
- Anexos de qualquer tipo no chat interno: imagens, documentos, arquivos, comprovantes.  
- Exportação em massa de endereços residenciais completos de contratantes.  
- Upload e armazenamento de comprovantes de transferência bancária.

#### **3.5 Domínio de arquitetura**

- Banco de dados local offline relacional, filas de escrita transacional, resolução de conflitos por última escrita para atos jurídicos ou econômicos.  
- Fila humana gratuita de verificação documental, no plano LIVRE ou durante período de teste sem cartão.  
- Consulta recorrente automatizada de CNPJ/MEI a bases externas. Consulta externa de CPF.  
- Preços médios de mercado por bairro, faixa de referência regional, cruzamento de dados agregados de outras profissionais para sugerir tarifas ou coeficientes.

#### **3.6 Domínio de governança**

- Dever de intervenção em risco físico em curso. O suporte exibe mensagem estática orientando acionamento de emergência pública (Polícia Militar 190, SAMU 192). Nenhum operador tenta mediação, diligência ou contato com forças de segurança em nome dos usuários.  
- Tribunal administrativo disciplinar com prazos de defesa e recurso para encerramento de contas. A rescisão é unilateral por quebra de termos, com canal de contestação por e-mail e resposta em até 10 dias úteis, sem efeito suspensivo.

#### **3.7 Protocolo de rejeição de propostas**

Três testes aplicados a qualquer proposta nova de funcionalidade:

1. **Terceiro não-usuário.** A proposta processa nome, telefone, documento ou contato de quem não aceitou os termos? Rejeitar.  
2. **Fato inobservável.** A proposta exige que o sistema arbitre evento físico ou financeiro ocorrido fora da tela (se o imóvel foi limpo, se a transferência caiu, se a visita aconteceu, quem entrou na portaria)? Rejeitar.  
3. **Não custódia de risco.** A informação a guardar elevaria o potencial de indenização civil em caso de vazamento acima do valor de 100 assinaturas anuais? Não deve residir nos servidores.

---

### **4. Capacidades Interditadas ao Painel Administrativo**

Nenhum painel, incluindo o administrativo, pode conter:

- Campo para alterar faixas de preço da profissional.  
- Campo para criar ou editar a janela de disponibilidade dela.  
- Ação de suspender conta ou aplicar punição por recusa, cancelamento ou nota.  
- Ação de suspender conta por desempenho comercial.  
- Botão de atribuir ou alocar profissional a serviço.  
- Configuração de meta obrigatória de aceite.  
- Registro de horas online, dias consecutivos trabalhados ou tempo real de execução como métrica de produtividade.  
- Montagem de código de pagamento, geração de string Pix, renderização de QR Code ou link direto bancário.  
- Campo ou relatório de tempo gasto por tarefa do Checklist.  
- Superfície que exiba nome, telefone ou qualquer dado pessoal de não-usuário.  
- Mecanismo de cruzamento automático entre Carteira/Checklist de Cliente Próprio e base ZELO.  
- Disparo ativo a telefone de terceiro não-usuário.  
- Métrica individual de prontidão, velocidade ou taxa de resposta, sob qualquer nomenclatura.  
- Ação de rebaixar nível por decurso de prazo de qualquer natureza.

**Exceção auditável:** alteração manual do Nível de Destaque (1, 2, 3) por Gestor ou SuperAdmin, com motivo obrigatório selecionado de lista pré-aprovada ou justificativa textual, e registro imutável de autor, data, hora, estado anterior e novo.

---

### **5. Perfis e Visibilidade**

#### **5.1 Usuários finais**

| Papel | Quem é | O que vê | O que nunca vê |
| :---- | :---- | :---- | :---- |
| Profissional (ALIADA) | Autônoma cadastrada, maior de 18 anos, titular individual da conta | Aplicativo ALIADA completo; dados públicos de contratantes com acordo ativo; endereço liberado após acordo; Checklist privado; Carteira própria | Dados de outras profissionais; carteira de outras contas; endereço de cliente ZELO antes do acordo |
| Contratante (ZELO) | Pessoa física maior de 18 anos ou pessoa jurídica responsável por imóvel, até 10 perfis de imóvel | Módulo ZELO; projeção pública dos perfis; nome completo e telefone da profissional após acordo confirmado; contador de clientes atendidos | Faixas privadas de custo, calculadora, carteira, agenda privada, faturamento, situação do clube, Checklist da profissional, Sessões Privadas Externas |
| Visitante sem conta | Qualquer pessoa que abra o link público | Projeção pública da profissional; faixa estimada publicada; resultado informativo de compatibilidade básica | Nome completo, telefone, endereço, chave de pagamento, agenda detalhada, notas, checklist |
| Parceiro externo (clube) | Operadora externa do clube de benefícios | Apenas o próprio estado de vínculo anual, consultado por identificador | Nenhum dado de agenda, preço, avaliação, localização, carteira ou conversas |

#### **5.2 Regras de identidade e acesso**

- Uma conta pode operar nas duas aplicações. O acesso exige identidades instaláveis separadas, rotas separadas, telas de entrada separadas e aceite explícito dos termos de cada aplicação. Nunca há troca automática.  
- Uma conta não pode solicitar serviço de si mesma, nem de contas com o mesmo CPF, mesmo aparelho verificado em sessão ativa recente ou mesmo endereço residencial declarado. A trava anti-autocontratação verifica simultaneamente o documento cadastral da conta contratante e o CPF de responsável contra o CPF da profissional titular na ALIADA: em contratante pessoa jurídica, tanto o cnpj_empresa quanto o cpf_responsavel declarado são cruzados contra esse CPF, impedindo que uma profissional titular — inclusive de MEI — se contrate por meio de conta jurídica própria. Visualizar a própria prévia e faixa no primeiro estágio do link é permitido; o envio do pedido é bloqueado.  
- A trava de aparelho opera sobre sessões ativas recentes ou vínculos associados ao mesmo par de documento e endereço, exigindo confirmação adicional. Nunca há banimento definitivo do aparelho: compartilhamento familiar legítimo é preservado.  
- A ALIADA nunca publica solicitações de serviço. Quem contrata é sempre o ZELO. Não há busca, proposta ou acordo entre profissionais dentro da ALIADA. O atalho "Contratar um serviço para minha casa (ir para o ZELO)" abre a entrada do ZELO respeitando a separação de contas.  
- Menores de 18 anos não podem cadastrar-se em nenhum papel.  
- A profissional atua como titular autônoma exclusiva da conta. Arranjos de equipe são eventos jurídicos privados externos. A plataforma não coleta, registra, exibe nem monitora dados de acompanhantes. A liberação de portaria, quando exigida pelo condomínio, é combinada diretamente entre as partes por canal externo.

---

### **6. Cadastro, Autenticação e Ciclo da Conta**

#### **6.1 Dados de cadastro (ambas as aplicações)**

Toda conta é criada com:

- E-mail válido confirmado por código no cadastro inicial.  
- Telefone confirmado por código no cadastro inicial.  
- Senha obrigatória criada no primeiro acesso.  
- Nome completo, nome de exibição, CPF e data de nascimento com verificação de maioridade pela data declarada. Para contratante pessoa jurídica, o cadastro segue fluxo próprio, exigindo os quatro campos descritos a seguir.  
- Cidade e UF obrigatórios; bairro-base obrigatório para a profissional.  
- Foto de rosto obrigatória para a profissional, visível na busca e na prévia de compartilhamento.  
- Aceite explícito dos Termos de Uso e do Aviso de Privacidade em telas distintas, com registro de data, hora, origem de rede e versão do documento aceito.

Cadastro de contratante pessoa jurídica (fluxo separado do fluxo de pessoa física): ao selecionar Pessoa Jurídica, o sistema exige obrigatoriamente quatro campos: razao_social; cnpj_empresa (alfanumérico de até 14 caracteres, validação Módulo 11); cpf_responsavel (alfanumérico de até 11 caracteres, validação Módulo 11); e data_nascimento_responsavel, com verificação de maioridade de 18 anos. O cpf_responsavel é tratado com as mesmas vedações de exibição pública do CPF da pessoa física.

O contratante não envia documento oficial nem foto de rosto para comparação. Seu CPF nunca é exibido publicamente.

#### **6.2 Validação de documento cadastral**

O campo de documento aceita letras e números, armazenado como texto normalizado de até 14 caracteres sem pontuação, protegido por criptografia em repouso. Essa forma alfanumérica acomoda o padrão brasileiro vigente de CPF e CNPJ e evita migração futura de estrutura.

A validação aplica a fórmula matemática padrão brasileira de dígitos verificadores (Módulo 11, nas variantes numérica e alfanumérica), executada no navegador para orientação imediata e replicada obrigatoriamente no servidor antes de gravar. Sequências repetidas inválidas são rejeitadas nos dois pontos. Requisição direta ao servidor que burle o navegador é rejeitada pela validação espelho.

Não há consulta a nenhuma base externa de CPF ou CNPJ. Unicidade: um CPF por conta profissional; duplicidade oferece recuperação da conta original.

O CNPJ da profissional é campo voluntário autodeclaratório no perfil, com a mesma validação local. Não existe revalidação periódica, consulta de situação cadastral nem selo de "CNPJ verificado".

#### **6.3 Autenticação e sessão**

| Regra | Comportamento |
| :---- | :---- |
| Tentativas falhas | Bloqueio de 30 minutos após 10 falhas consecutivas. O bloqueio é por conta, nunca por aparelho |
| Duração da sessão | 30 dias em aparelho marcado como confiável pela própria usuária |
| Aparelho novo | Alerta por e-mail e exigência de confirmação antes de liberar o acesso |
| Encerramento remoto | Disponível em "Segurança da conta". Desconecta todos os aparelhos em até 60 segundos, com confirmação por e-mail |
| Recuperação de senha | Link enviado exclusivamente ao e-mail confirmado da conta, com validade de 15 minutos |
| Segundo fator | Obrigatório para papéis administrativos de topo |

#### **6.4 Alteração de Cidade e UF**

Confirmada exclusivamente por link ou código enviado ao e-mail confirmado da conta, com validade de 15 minutos. Não exige nova conferência documental, nova consulta cadastral nem código por SMS, em nenhum plano. Gera registro imutável com valor anterior e novo, guardado por 5 anos. Atualiza o centro do raio de atendimento somente após a confirmação.

#### **6.5 Exclusão de conta**

Autoatendimento, sem intermediação humana. A tela lista nominalmente o que será mantido, por que e por quanto tempo, antes da confirmação. Eliminação de conta não apaga registros sob prazo legal.

Havendo acordos futuros confirmados, a tela avisa, comunica o cancelamento às contrapartes e preserva os registros legais. O perfil sai da busca imediatamente e o link público passa ao estado neutro.

#### **6.6 Papéis administrativos internos**

| Papel | Escopo | Permissões-chave | Restrições |
| :---- | :---- | :---- | :---- |
| SuperAdmin | Total | Criação, edição e exclusão de todos os administradores; configuração global; gestão financeira completa; auditoria irrestrita; criação e gestão de planos | Segundo fator obrigatório |
| Admin | Infraestrutura | Criação e edição de planos; integrações técnicas; acesso financeiro de leitura e estornos técnicos; cadastro de administradores exceto os de topo | Proibido alterar status individual de profissionais; proibido moderar conteúdo |
| Gestor | Operações | Elevação e rebaixamento de Níveis (1, 2, 3) com motivo obrigatório; supervisão da fila de conferência documental estática (ciclo anual) e de licenças de serviços regulados; supervisão de filas; relatórios operacionais; gestão de categorias e serviços | Proibido criar ou editar planos; proibido acessar dados financeiros sensíveis; proibido cadastrar administradores |
| Suporte | Atendimento | Visualização de cadastros, acordos e históricos; abertura de chamados; moderação inicial de denúncias e avaliações; comunicação com usuárias | Proibido alterar níveis; proibido acesso financeiro; proibido alterar configurações de planos |
| Financeiro | Conciliação | Visualização de assinaturas, inadimplência e perda de assinantes; estornos e ajustes; emissão e correção de notas fiscais; relatórios de receita com tributação destacada | Proibido alterar planos ou níveis; proibido moderar conteúdo; proibido cadastrar usuários |

Regras de governança administrativa:

- Criação de novo administrador de topo exige aprovação conjunta de dois existentes. O provisionamento inicial cria exatamente 2 contas fundadoras, com segundo fator obrigatório no primeiro acesso e registro auditado da operação.  
- Administrador de tecnologia não intervém em dados operacionais de profissionais.  
- Toda ação que altere estado de plano ou nível de profissional gera registro imutável com autor, data, hora, origem de rede, estado anterior, estado novo e motivo justificado. Guarda de 5 anos.  
- Consulta a registro protegido (histórico de contato preservado após ocultação protetiva) exige vínculo a denúncia aberta, justificativa registrada e trilha auditada com autor, data, hora e finalidade. Consulta sem vínculo é bloqueada. O titular pode solicitar relatório de quem acessou seus dados pelo canal de direitos.

---

## **PARTE 2 — VERIFICAÇÃO, SELOS, NÍVEIS DE DESTAQUE, PERFIL PÚBLICO E LINK DE DIVULGAÇÃO**

### **7. Cadastro Básico Validado e Conferência Documental**

#### **7.1 Dois estados independentes**

O sistema mantém dois atributos separados, que nunca se substituem nem se confundem:

| Atributo | Valores possíveis | O que determina |
| :---- | :---- | :---- |
| Estado de conferência documental | Não conferida / Em análise / Conferida | Rótulo factual exibido ao contratante e existência do selo visual |
| Nível de Destaque | 1 / 2 / 3 | Posição na busca e destaque gráfico do cartão |

Um perfil pode ser Nível 2 ou 3 sem conferência documental concluída. Nesse caso mantém integralmente os benefícios de plano e a prioridade de busca, mas exibe o mesmo rótulo factual de quem não teve documento conferido. Pagar não altera o estado de conferência; conferir documento não altera o nível.

#### **7.2 Cadastro básico validado (todas as contas)**

Publicação imediata do perfil após: formato de CPF matematicamente válido, unicidade do documento na plataforma, maioridade declarada de 18 anos ou mais pela data de nascimento, telefone e e-mail confirmados por código, foto de rosto enviada.

Não existe, no plano gratuito nem durante o período de experiência sem cartão, qualquer tela, botão ou rota de envio de documento oficial, comparação de rosto ou conversa com operador para verificação. A ausência é estrutural: o fluxo não existe, não está oculto nem bloqueado por aviso.

#### **7.3 Conferência documental — exclusiva do plano anual pago**

| Aspecto | Definição |
| :---- | :---- |
| Elegibilidade | Assinatura anual com primeira cobrança confirmada. Contas mensais não acessam o recurso |
| Natureza | Validação documental estática básica. A profissional envia imagem de documento oficial com foto; uma pessoa da equipe confere a legibilidade do documento e a correspondência visual com a foto de rosto cadastrada |
| Vedações do fluxo | Não há extração biométrica, modelo biométrico, comparação algorítmica de semelhança, chamada de vídeo nem agendamento de atendimento síncrono |
| Finalidade declarada | Repasse de titularidade validada ao clube de benefícios parceiro e emissão de selo visual de confiança no perfil |
| Prazo-alvo | 24 horas úteis |
| Prazo máximo | 48 horas úteis |
| Rejeição | Exige motivo específico em linguagem comum e permite reenvio em um toque, sem limite de tentativas |
| Retenção da imagem | Eliminada em até 30 dias após a conferência. Guarda-se apenas resultado, data e responsável |
| Foto de comparação | Usa-se a foto de rosto já existente no perfil. Não se cria segunda imagem nem arquivo de evidência adicional |
| Validade | O resultado não expira. Não existe prazo de vigência, aviso de vencimento, revalidação periódica nem ocultação de selo por decurso de tempo |

Durante os 14 dias de experiência sem cartão, a tela de assinatura exibe aviso neutro: "A conferência documental com selo fica disponível após a confirmação do primeiro pagamento no plano anual. Seu perfil com cadastro básico validado já aparece na busca."

Ao cancelar a assinatura ou retornar ao plano gratuito, o selo é removido das superfícies públicas. O registro interno do resultado da conferência é preservado pelo prazo legal, com acesso auditado.

#### **7.4 Antecedentes criminais**

A plataforma não recebe, não armazena, não valida perante órgãos públicos, não consulta bases policiais ou judiciais e não emite selo, menção ou campo relativo a antecedentes criminais ou folha corrida. Não existe integração, fila, formulário ou coluna de dados para essa finalidade em nenhuma superfície, inclusive administrativa.

#### **7.5 Referências pessoais**

Campo opcional em que a profissional declara possuir de 2 a 3 referências. O sistema registra exclusivamente o número declarado.

- Nenhum nome, telefone, inicial, bairro ou contato de terceiro é coletado, armazenado, exibido ou transmitido.  
- A superfície pública mostra apenas "X referências informadas".  
- Nenhum disparo de mensagem, SMS, e-mail ou link é feito a terceiros.  
- A contagem nunca é pré-requisito de participação, de nível ou de posição na busca, e nunca integra a ordenação.  
- Se o contratante desejar verificar referências, solicita diretamente à profissional após o contato aberto pelo acordo; ela encaminha o contato por canal externo, sob sua responsabilidade.

Texto obrigatório junto ao campo: "A plataforma não guarda nomes nem telefones das suas referências e não envia nada a elas. Guarde esses contatos onde você preferir."

#### **7.6 Habilitação para serviços regulados**

Dedetização e limpeza de fossa exigem, cumulativamente: declaração de habilitação técnica pela profissional, envio do documento de licença sanitária ou ambiental aplicável e conferência humana desse documento antes da liberação. Sem os três, o serviço permanece indisponível para seleção e o perfil não aparece em buscas que o exijam.

A conferência verifica existência e autenticidade aparente do documento. Não constitui certificação de qualidade nem atestado de competência técnica, e isso é declarado ao contratante na tela do acordo. O documento é eliminado em 30 dias após a conferência, guardando-se resultado, data e responsável.

---

### **8. Rótulo Factual e Filtro do Contratante**

#### **8.1 Rótulo único por estado de conferência**

O rótulo é função exclusiva do estado de conferência documental, idêntico em qualquer plano.

| Estado | Texto exibido | Onde aparece |
| :---- | :---- | :---- |
| Não conferida | "Cadastro com formato de CPF validado e e-mail confirmado; sem conferência de documento oficial ou titularidade." | Cartão de busca, perfil público, tela anterior à confirmação do acordo, prévia de compartilhamento |
| Em análise | Mesmo texto acima, acrescido de "Conferência de documento em análise." | Mesmas superfícies |
| Conferida | Selo visual de conferência documental, com explicação em um toque do que foi conferido e do que não foi | Mesmas superfícies |

Regras vinculantes:

- É proibido exibir selo, contorno ou texto que sugira documento conferido quando a conferência não ocorreu, independentemente do plano pago.  
- É proibido descrever o plano gratuito como menos seguro, não confiável ou de risco. Não existe linguagem alarmista, comparativa de segurança ou de medo entre planos.  
- É proibido aplicar o rótulo "não verificada" a quem tem cadastro básico validado.  
- A explicação em um toque declara expressamente: não há checagem de antecedentes, não há biometria, não há conferência de idoneidade de terceiros, e a conferência documental não garante conduta futura.

#### **8.2 Filtro opcional do contratante**

O ZELO oferece filtro desativado por padrão: "Exibir apenas profissionais com documento oficial conferido". Critério objetivo documental, aplicado antes da ordenação, sem configurar discriminação por característica pessoal protegida. O filtro não altera pesos, não cria categoria de qualidade e não remove o rótulo factual dos demais perfis quando desligado.

---

### **9. Níveis de Destaque**

#### **9.1 Tabela de níveis**

| Nível | Nome | Condição | Apresentação e efeito | Perda do nível |
| :---- | :---- | :---- | :---- | :---- |
| 1 | Padrão | Cadastro básico validado, sem assinatura ativa | Contêiner neutro, sem borda destacada. Sem prioridade de plano. Sem link público. Calculadora completa com até 10 orçamentos salvos. Carteira até 5 clientes ativos | Não aplicável |
| 2 | Profissional PRO | Assinatura paga ativa, mensal ou anual, com pagamento confirmado | Contorno sutil e fundo levemente destacado, com contraste acessível. Prioridade de plano na busca. Link público ativo. Orçamentos e carteira ilimitados | Cancelamento, inadimplência definitiva após cortesia de 7 dias, ou contestação de cobrança não resolvida |
| 3 | Destaque Premium | Assinatura paga ativa somada a critério objetivo de mérito ou atribuição manual auditada | Mesmo visual do Nível 2, mais selo "Qualidade Comprovada" no cartão, no perfil e na prévia. Prioridade máxima de plano | Perda do critério de mérito retorna ao Nível 2. Perda da assinatura retorna ao Nível 1 |

O selo de conferência documental é independente desta tabela e segue a regra da seção 8. Um assinante mensal é Nível 2 sem selo de conferência. Um assinante anual com conferência concluída é Nível 2 com selo.

#### **9.2 Critérios objetivos para o Nível 3**

A atribuição exige seleção obrigatória de um motivo de lista pré-aprovada:

| Motivo | Critério |
| :---- | :---- |
| Reputação consolidada — via histórica | Mais de 50 avaliações com média igual ou superior a 4,8 |
| Reputação consolidada — via recente | 30 avaliações ou mais nos últimos 12 meses, com média igual ou superior a 4,8 |
| Tempo de casa | Mais de 12 meses de atividade contínua sem ocorrência grave registrada |
| Parceria estratégica | Indicação por parceiro comercial validado, com documentação anexada |
| Outro | Justificativa textual obrigatória, sujeita a auditoria trimestral |

As avaliações consideradas são de contratantes distintos com acordo concluído, o que impede concentração artificial em um único cliente. A via recente existe para que profissional nova de alto desempenho alcance o topo em cerca de 12 meses, sem depender de estoque histórico.

Contagem de clientes atendidos e contagem de recomendações não constituem critério automático de atribuição de nível.

#### **9.3 Regras de transição**

- Subida ao Nível 2 é automática na confirmação do pagamento. Não depende de conferência documental.  
- Subida ao Nível 3 é manual por Gestor ou administrador de topo, ou automática quando o critério objetivo é atingido, sempre com registro do motivo.  
- Toda alteração manual gera registro imutável com autor, data, hora, origem de rede, nível anterior, nível novo e motivo. Guarda de 5 anos.  
- **Nenhum selo possui prazo de validade. Não existe rebaixamento, ocultação de selo, perda de posição ou redução de visibilidade por decurso de prazo, de qualquer natureza.**  
- É proibido usar rebaixamento como punição por recusa, cancelamento, nota baixa isolada, inatividade ou baixo faturamento. Não existe campo nem ação administrativa para essas finalidades.  
- A perda do critério de mérito é comunicada à profissional com antecedência mínima de 15 dias, em texto neutro, sem linguagem de sanção.

#### **9.4 Retorno ao plano gratuito**

Ao perder a assinatura, o nível retorna a 1 e, no mesmo instante:

- Selos e destaques são removidos do perfil e das prévias geradas a partir daquele momento.  
- O link público passa ao estado neutro descrito na seção 11.5.  
- O cache do servidor de borda é invalidado ativamente, com janela máxima de exposição residual de 5 segundos.  
- O perfil passa a exibir o rótulo factual de estado não conferido, ainda que a conferência tenha ocorrido no passado. O registro interno do resultado é preservado.  
- Histórico, acordos, carteira, agenda, sessões com clientes próprios e endereço privado de cliente próprio permanecem íntegros e acessíveis, respeitados os limites de visibilidade do plano gratuito.

---

### **10. Perfil Público**

#### **10.1 Campos públicos**

Foto de rosto (visível já na busca e na prévia), nome de exibição, cidade, UF, bairro-base, raio de atendimento, descrição curta de até 300 caracteres, tipos de serviço oferecidos, especialidades declaradas, anos de experiência autodeclarados, capacidades técnicas declaradas, limites físicos de atendimento, política de animais, aceitação de condomínio com regra de acesso, exigência de vaga, faixas de valores por tipo de serviço e área, política de cancelamento própria, quem fornece insumos, formas de pagamento aceitas (sem chave), rótulo factual ou selo conforme o estado de conferência, nota e número de avaliações quando houver 3 ou mais, contador de clientes atendidos no ZELO, contagem de referências declaradas.

#### **10.2 Campos privados**

Nome completo, CPF, CNPJ, endereço, telefone, chave de pagamento, documentos enviados, agenda detalhada, carteira, faturamento, parâmetros e valores sugeridos da calculadora, situação do clube externo, notas privadas, Checklist, sessões com clientes próprios, endereço de cliente próprio, registros de autonomia.

#### **10.3 Ausências estruturais do perfil**

Não existem campos, colunas ou superfícies para: tamanho ou composição de equipe, nome ou documento de acompanhantes, preferência por visita técnica, instruções de acesso ao imóvel, fotos de ambientes, antecedentes criminais, dados de saúde, contatos de terceiros.

#### **10.4 Nota média e contadores**

Nota média só é exibida com 3 avaliações ou mais. Abaixo disso: "Ainda sem avaliações suficientes". O limiar vale identicamente na prévia de compartilhamento. Na ordenação, perfis abaixo do limiar recebem valor neutro, sem benefício nem prejuízo.

O contador de clientes atendidos no ZELO contabiliza exclusivamente contratantes distintos com pelo menos um acordo concluído na plataforma. Múltiplos acordos com o mesmo contratante contam 1. Clientes próprios cadastrados manualmente e sessões com clientes próprios não entram. Arquivamento de cliente, mudança de plano ou ocultação de perfil não alteram o contador histórico; exclusão da conta do contratante remove sua contribuição pública, preservando o registro interno.

O contador é informativo. Nunca integra a ordenação, nunca gera meta, nunca é objeto de comparação entre profissionais e nunca é usado em notificação de pressão.

Texto obrigatório na carteira: "Clientes que você cadastrou e sessões com clientes próprios não entram neste contador. Ele mostra apenas atendimentos combinados pelo ZELO."

#### **10.5 Visibilidade temporal de contato**

| Situação | Comportamento |
| :---- | :---- |
| Antes da confirmação do acordo | Contratante vê apenas projeção pública. Endereço do imóvel não é exibido à profissional além de bairro e características físicas |
| Após confirmação do acordo | Nome completo e telefone da profissional liberados ao contratante; endereço exato do imóvel liberado à profissional |
| Até 30 dias após a sessão | Contato permanece visível a ambas as partes |
| Cancelamento antes da data da sessão | Nome completo e telefone voltam a ser ocultados da interface do contratante em até 60 segundos. A conversa passa a modo somente leitura, com nome de exibição |
| Cancelamento após início da janela | Contato permanece pelo prazo padrão de 30 dias |

O evento de ocultação é silencioso: a profissional não é notificada, e nenhum texto sugere punição a qualquer das partes. O registro interno do vínculo é preservado pelo prazo legal, acessível ao suporte apenas mediante denúncia aberta, com justificativa registrada e trilha auditada de cada consulta. Consulta sem vínculo é bloqueada. O titular pode pedir relatório de quem acessou seus dados pelo canal de direitos.

Três ou mais confirmações seguidas de cancelamento antes da sessão, pelo mesmo contratante, em perfis distintos, geram sinalização para análise humana e possibilidade de restrição cautelar de novas confirmações. A medida é de segurança, sem juízo de mérito, e não constitui processo disciplinar.

Instruções de acesso ao imóvel não são coletadas em nenhuma hipótese. As partes as trocam diretamente por aplicativo de mensagem, ligação ou outro canal de sua preferência. A tela do acordo informa: "Combine a entrada no imóvel diretamente com a outra parte, pelo canal que preferirem. A plataforma não guarda senhas, códigos nem chaves."

#### **10.6 Ocultação voluntária do perfil**

A profissional pode ocultar o perfil temporariamente, sem prazo máximo e sem justificativa. Efeitos:

- Sai da busca imediatamente.  
- Não recebe novas solicitações nem notificações de solicitação.  
- O link público passa a exibir informações neutras, com instrução de não indexação e formulário de pedido bloqueado.  
- Invalidação ativa do cache em menos de 5 segundos.

**Ocultar não cancela acordos confirmados, não interrompe conversas abertas, não altera prazos de avaliação, de retenção ou de pagamento, e não afeta sessões com clientes próprios.** Tudo que já estava combinado segue normalmente. A tela de ocultação declara isso antes da confirmação.

#### **10.7 Favoritos e recontratação**

O contratante pode favoritar até 50 profissionais, em lista privada no ZELO. Perfis ocultos ou sem assinatura permanecem na lista com a marcação "Indisponível no momento", sem revelar motivo. A profissional não é notificada quando é favoritada. A recontratação ocorre em dois toques a partir da lista, reaproveitando o imóvel e o escopo do último acordo, com revalidação obrigatória das travas técnicas e da janela antes do envio.

---

### **11. Link Público de Divulgação**

#### **11.1 Elegibilidade e geração**

Recurso exclusivo de assinatura paga ativa, mensal ou anual, e liberado durante os 14 dias de experiência. No plano gratuito, o item de menu exibe prévia explicativa e oferta de melhoria de plano, sem endereço ativo.

O endereço recebe sufixo aleatório de 4 caracteres não sequenciais, gerado na criação, independente de nome, identificador de conta ou ordem de cadastro. Espaço de combinações: aproximadamente 1,68 milhão por nome-base. É proibido derivar o sufixo de dado pessoal, contador incremental ou função previsível. Links criados antes desta regra recebem sufixo na primeira abertura do menu, com aviso de que o endereço mudou.

A tela de divulgação exibe a prévia exatamente como o visitante a verá, e o aviso fixo: "Este link é para seus clientes pedirem orçamento para a casa deles. Você não pode solicitar serviço para si mesma por este link."

O item de menu do link é visual e semanticamente separado do atalho "Contratar um serviço para minha casa (ir para o ZELO)". O primeiro usa rótulo de captação e ícone de compartilhar; o segundo, rótulo de ação pessoal e ícone de casa.

#### **11.2 Contrato da prévia de compartilhamento**

A rota pública é preparada no servidor de borda, que injeta as informações no cabeçalho da página antes de servir a aplicação ZELO, sem adicionar peso ao pacote carregado no aparelho.

| Elemento | Conteúdo permitido | Vedação absoluta |
| :---- | :---- | :---- |
| Título | Nome de exibição e categoria principal | Nome completo, CPF, telefone, termos de subordinação |
| Descrição | Cidade, UF, bairro-base, serviços, selo quando conferido, nota com 3 avaliações ou mais, contador de clientes atendidos, contagem de referências | Endereço exato, chave de pagamento, faixa privada de custos, situação do clube, termos "curadoria", "garantia", "seguro", "cobertura", "apólice", "sinistro", "indenização", "turno", "escala", "jornada"; nomes ou telefones de terceiros; qualquer dado de cliente |
| Imagem | Endereço público da foto de rosto, ou imagem estática padrão se o perfil estiver indisponível | Documento de identidade, imagens de ambientes de clientes, conteúdo do Checklist |
| Endereço canônico | Endereço público com sufixo aleatório e marcador de versão do perfil | Identificadores internos de conta, marcadores de sessão, numeração sequencial |

Um verificador no servidor bloqueia a geração de qualquer prévia que contenha termo vedado ou o nome do clube parceiro enquanto o portão de lançamento estiver fechado. Falha retorna informações neutras e abre incidente interno com responsável nomeado.

Nenhum dado de contratante — nome, endereço, texto de recomendação, identidade de recomendador — é injetado nas prévias. Apenas contagens agregadas.

#### **11.3 Limites de acesso e invalidação**

| Mecanismo | Regra |
| :---- | :---- |
| Limite por origem de rede | Máximo de 30 acessos por minuto na rota pública. Acima do limite, resposta neutra sem revelar existência ou inexistência do perfil. Não se aplica ao fluxo autenticado |
| Invalidação ativa | Ocultação de perfil, retorno ao plano gratuito e suspensão por denúncia grave disparam ordem imediata de descarte do conteúdo no servidor de borda |
| Janela máxima de exposição residual | 5 segundos. Falha na ordem gera incidente interno e força a resposta seguinte a ser gerada sem cache |
| Teto passivo de cache | 300 segundos, apenas como limite secundário. A proteção efetiva é a invalidação ativa |
| Monitoramento | Painel administrativo mede o intervalo entre evento e confirmação de descarte, com alerta acima de 5 segundos |

Limitação declarada e não eliminável: prévias já encaminhadas em conversas privadas de aplicativos de mensagem pertencem ao cache do mensageiro e não são controláveis pela plataforma. A página de destino reflete sempre o estado atual, ainda que a imagem antiga persista na conversa.

#### **11.4 Funil em dois estágios**

**Estágio 1 — estimativa sem cadastro.**

O visitante informa apenas quatro conjuntos de dados leves: CEP ou bairro; tipo de serviço desejado; porte aproximado do imóvel (faixa de área ou número de quartos); e data pretendida ou faixa de janela aproximada — campo opcional e rápido, selecionável por dia da semana ou data aproximada. Nada além.

O sistema executa verificação básica de compatibilidade contra o perfil da profissional e exibe a faixa estimada publicada por ela para aquele serviço e porte.

| Regra | Definição |
| :---- | :---- |
| Coleta de dados pessoais | Nenhuma. Não há conta, CPF, telefone, e-mail, nome, imagem ou aceite de termos nesta fase |
| Registro | Consultas gravadas apenas de forma agregada e anônima, para estatística de conversão, com guarda de 12 meses |
| Texto obrigatório e permanente junto à faixa | "Estimativa baseada nas faixas publicadas pela profissional. O valor final é combinado entre vocês após o pedido completo." |
| Incompatibilidade | Informativa, nunca bloqueante de navegação. Frases em linguagem comum: "Esta profissional não declara atendimento a imóveis deste porte" ou "não realiza este serviço". Oferece busca alternativa. A projeção pública e a faixa geral continuam visíveis |
| Checagem de data pretendida (quando informada) | O sistema cruza a data informada contra a grade semanal e os dias bloqueados da profissional ainda no Estágio 1. Caso não haja janela livre naquela data, exibe aviso informativo imediato antes do cadastro: "Esta profissional não possui janela livre nesta data. Próximas datas compatíveis: [lista de até 3 datas] ou busque alternativas" |
| Autoacesso | Permitido. A própria profissional pode abrir seu link e conferir sua prévia e sua faixa |
| Ação disponível | "Solicitar disponibilidade com esta faixa" |

**Estágio 2 — solicitação firme.**

Ao acionar a ação, o visitante cria conta ZELO ou autentica conta existente, informa CPF com validação de maioridade, aceita os termos e o aviso de privacidade, e completa em sequência: preferências de serviço, perfil do imóvel, seleção de serviço, extras, prioridades quando houver limpeza, data e janela, orçamento pretendido. Os quatro dados do Estágio 1 são reaproveitados, sem redigitação.

Não há etapa de envio de imagens do imóvel. A tela informa: "Se desejar, envie fotos dos ambientes diretamente à profissional pelo aplicativo de mensagem de sua preferência. A plataforma não armazena fotos do seu imóvel."

| Regra | Definição |
| :---- | :---- |
| Validação técnica | Completa, sobre todos os campos rígidos. Incompatibilidade bloqueia o pedido, explica o motivo em linguagem comum e sugere busca alternativa. Nenhum dado do imóvel é exposto à profissional |
| Trava de autocontratação | Aplicada no envio. Bloqueia pedido para si mesma, para conta com mesmo CPF, mesmo aparelho em sessão ativa recente ou mesmo endereço residencial declarado |
| Origem do cadastro | Gravada uma única vez, na criação da conta, em operação protegida contra gravações simultâneas. Apenas a primeira gravação confirmada pelo servidor prevalece; a segunda é descartada silenciosamente, sem erro visível. Cliques duplos e reenvios não duplicam |
| Contas preexistentes | Mantêm sua origem e registram apenas o canal de entrada deste pedido |
| Aviso de estimativa | Repetido antes do envio |

#### **11.5 Estados da página pública**

| Estado do perfil | O que a página exibe | Ação disponível |
| :---- | :---- | :---- |
| Ativo com assinatura paga | Projeção pública completa e formulário do Estágio 1 | Prosseguir para estimativa |
| Oculto pela profissional | Informações neutras: "Perfil indisponível no momento". Instrução de não indexação. Sem formulário e sem dado da profissional | "Buscar outras profissionais no ZELO" |
| Suspenso por denúncia grave | Idêntico ao anterior, sem menção ao motivo | Idem |
| Sem assinatura paga (retorno ao gratuito) | "Link direto indisponível" | "Buscar profissionais compatíveis no ZELO" |

No estado de retorno ao gratuito é proibido qualquer texto que sugira bloqueio, punição, denúncia ou suspensão. O rebaixamento decorre de status comercial, não de conduta.

#### **11.6 Rastreabilidade na carteira**

Contratante cuja conta nasceu pelo link da profissional recebe o rótulo "Captado pelo seu link" na carteira dela. Conta preexistente que apenas acessou o link recebe "Cliente ZELO". O rótulo é informativo, privado da profissional, e nunca altera a origem gravada nem cria exclusividade de cliente.

---

### **12. Página Pública "Entenda nossos Selos"**

Página institucional, acessível sem conta, linkada a partir do perfil de toda profissional, do rodapé da busca e da tela de assinatura. Somente leitura. Não coleta dados, não permite comentário, reação ou interação. Não gera métrica de comportamento.

Sete blocos obrigatórios, em linguagem comum:

| Bloco | Conteúdo |
| :---- | :---- |
| 1. O que conferimos no cadastro de todas | Conferência matemática do formato do CPF, unicidade na plataforma, maioridade declarada, confirmação de e-mail e telefone. Declaração explícita: sem consulta a órgãos públicos, sem envio de documento, sem checagem de antecedentes |
| 2. O que a conferência documental acrescenta | Validação estática de documento oficial com foto, exclusiva do plano anual pago, com emissão de selo. Declaração explícita: não há biometria, não há chamada de vídeo, não há checagem de antecedentes, não há garantia de conduta futura. O resultado não expira |
| 3. Os três níveis de destaque | Descrição do Nível 1 (gratuito, cadastro básico validado), Nível 2 (assinatura paga) e Nível 3 (mérito ou parceria). Publicação dos motivos admitidos para o Nível 3, incluindo as duas vias de reputação. Esclarecimento de que nível e conferência documental são atributos independentes |
| 4. Como ordenamos os resultados | Quatro fatores com pesos: plano de destaque 35%, avaliação 30%, perfil completo 20%, distância 15%. Compatibilidade técnica verificada antes da ordenação e não negociável |
| 5. O que nunca usamos para ordenar | Volume de recusas; velocidade ou taxa de resposta; horas online, dias consecutivos ou tempo de execução; situação do clube; faturamento; quantidade de clientes atendidos; contagem de recomendações; tempo por tarefa do Checklist; antiguidade da conta; gênero, idade, raça, religião ou características físicas |
| 6. O que a plataforma não faz | Não garante qualidade, pontualidade ou resultado. Não realiza pagamento por danos ou prejuízos. Não decide quem tem razão em desacordos. Não retém, cobra nem movimenta dinheiro de serviço. Não define preço. Não guarda senhas nem códigos de acesso. Não armazena fotos do imóvel. Não confere idoneidade de acompanhantes nem verifica antecedentes de ninguém |
| 7. Como os dados são tratados | Resumo do aviso de privacidade, link para o documento completo, canal do encarregado e canal de direitos acessível sem conta |

Regras vinculantes:

- Os pesos publicados são os mesmos executados. Alteração exige registro de autor, data e justificativa, parecer jurídico sobre impacto trabalhista e aviso prévio de 30 dias às assinantes por e-mail e pelo Mural. A página é atualizada no instante exato da entrada em vigor, nunca antes nem depois.  
- É proibido usar "curadoria", descrever o plano gratuito como menos seguro, sugerir garantia, comparar ganhos entre profissionais, exibir nomes ou fotos de profissionais reais como exemplo, ou mencionar o clube fora do portão.  
- Auditoria trimestral reconstrói amostra de buscas reais e compara a ordem exibida com a fórmula publicada. Divergência é defeito bloqueante e gera incidente com responsável nomeado. Resultado registrado com data, amostra e conclusão.  
- Nenhum texto desta página usa os termos vetados do vocabulário securitário, inclusive em frases negativas. As negações são redigidas com as formas alternativas do bloco 6.

---

### **13. Critérios de Aceite desta Parte**

| # | Cenário | Resultado exigido |
| :---- | :---- | :---- |
| 1 | Conta gratuita conclui cadastro sem enviar documento | Perfil publicado no Nível 1 com rótulo factual; nenhuma rota de conferência documental acessível |
| 2 | Conta em experiência sem cartão tenta acessar conferência | Fluxo inexistente; aviso neutro na tela de assinatura; perfil permanece na busca |
| 3 | Assinante mensal adimplente é encontrado na busca | Nível 2, prioridade de plano, rótulo factual de estado não conferido, nenhum selo de conferência |
| 4 | Assinante anual com conferência concluída é encontrado | Nível 2, selo de conferência, explicação em um toque declarando o que não foi verificado |
| 5 | Profissional declara 2 referências | Superfície pública exibe apenas "2 referências informadas"; zero nome, zero telefone, zero disparo |
| 6 | Gestor tenta rebaixar nível por decurso de prazo | Ação inexistente na interface e no servidor |
| 7 | Gestor atribui Nível 3 sem selecionar motivo | Operação bloqueada |
| 8 | Profissional nova com 32 avaliações em 10 meses, média 4,9 | Elegível ao Nível 3 pela via recente |
| 9 | Assinante perde o pagamento e esgota a cortesia | Nível 1, selo removido, link em estado neutro sem texto de punição, cache invalidado em menos de 5 segundos, carteira e sessões próprias intactas |
| 10 | Profissional oculta o perfil com acordo confirmado para amanhã | Sai da busca e do link; acordo, conversa e prazos permanecem inalterados |
| 11 | Contratante cancela antes da data da sessão | Nome completo e telefone ocultados em até 60 segundos; conversa em somente leitura; profissional não é notificada |
| 12 | Perfil com 2 avaliações | Nota não exibida no perfil nem na prévia; valor neutro na ordenação |
| 13 | Prévia de perfil gratuito e de perfil anual conferido inspecionadas | Nenhuma exibe nome completo, telefone, endereço, chave, situação do clube ou dado de terceiro; apenas a segunda exibe selo |
| 14 | Visitante informa porte acima do limite, ou data sem janela livre, no Estágio 1 | Aviso informativo, navegação e faixa geral preservadas, nenhum bloqueio; data sem janela livre exibe imediatamente as próximas datas compatíveis antes de preencher qualquer dado pessoal do Estágio 2 |
| 15 | Mesmo visitante conclui cadastro por dois links em abas distintas | Registro único de origem; segunda gravação descartada sem erro visível |
| 16 | Profissional abre o próprio link e tenta enviar pedido | Estágio 1 permitido; envio bloqueado com explicação; aparelho não é banido |
| 17 | Mais de 30 acessos por minuto da mesma origem de rede | Resposta neutra sem revelar existência do perfil |
| 18 | Link antigo de ex-assinante acessado | "Link direto indisponível" com busca alternativa; zero palavra de punição |
| 19 | Tentativa de gerar prévia com termo vetado | Bloqueio no servidor, retorno a informações neutras, incidente interno aberto |
| 20 | Leitura da página pública de critérios | Quatro fatores com soma de 100%; nenhum termo securitário, inclusive em negativa; nenhuma descrição do gratuito como menos seguro |

---

## **PARTE 3 — TAXONOMIA DE SERVIÇOS, CAPACIDADES TÉCNICAS, AGENDA AUTÔNOMA E PRECIFICAÇÃO**

### **14. Lista Única de Serviços e Regras de Catálogo**

#### **14.1 Sincronização obrigatória**

Existe uma única lista de serviços, extras e capacidades, com códigos idênticos nos dois cadastros. O que a profissional declara na ALIADA e o que o contratante informa no ZELO são os mesmos campos, com o mesmo significado. Não existe campo de busca sem campo correspondente declarado pela profissional.

Escopo primário: Limpeza Residencial (blocos A, B, C e D). Escopo secundário: Serviços Residenciais Múltiplos (bloco E).

| Regra | Definição |
| :---- | :---- |
| Item novo no catálogo | Entra simultaneamente nos dois cadastros. Enquanto a profissional não responder, conta como "não faz" |
| Prevalência negativa | Se o mesmo item estiver marcado em "faz" e em "não faz", prevalece obrigatoriamente "não faz" |
| Desativação de item | Impede novas seleções. Não remove de perfis já cadastrados nem altera acordos passados |
| Acordos confirmados | Mantêm exatamente os itens vigentes à época do aceite, ainda que o catálogo mude depois |
| Estrutura de cada item | Código único, nome, descrição curta de até 100 caracteres e situação (ativo ou inativo) |
| Classificação obrigatória | Todo campo novo é classificado como rígido, avisável ou ordenável antes de entrar em produção, conforme a Parte 4. Campo sem classificação não é publicado |
| Auditoria | Toda criação, alteração ou desativação registra autor, data, hora e motivo. Guarda de 5 anos |

#### **14.2 Regra de prioridades em limpeza**

Em Limpeza Residencial, o contratante marca cada cômodo como prioritário ou secundário. Prioritários têm execução garantida dentro da duração combinada. Secundários são atendidos apenas se houver tempo hábil. O aceite explícito dessa regra é obrigatório nos dois cadastros, antes da confirmação.

A regra é bilateral e vale somente para acordos entre contas da plataforma. Em compromissos com clientes próprios, a profissional organiza livremente a ordem das tarefas, sem regra bilateral e sem obrigação perante a plataforma.

---

### **15. Bloco A — Tipo de Limpeza**

Escolha de um item, obrigatória quando o pedido inclui limpeza.

| Código | Serviço | O que inclui |
| :---- | :---- | :---- |
| A1 | Manutenção | Varrer ou aspirar, passar pano, tirar pó, bancadas, sanitários, lixo. Imóvel já em estado razoável |
| A2 | Faxina detalhada | Tudo de A1, mais desengordurar, desencrostar, pontos altos e baixos, manchas e interior dos móveis marcados no bloco B |
| A3 | Pós-obra ou pós-mudança | Remoção de resíduo de cimento, tinta, rejunte e poeira fina. Exige obrigatoriamente a capacidade D4 |

Cada tipo possui horas-base próprias, declaradas na tabela de coeficientes da seção 22.2. A1 é o menor esforço; A3 é o maior.

---

### **16. Bloco B — Ambientes e Superfícies**

Extras de múltipla escolha, disponíveis quando há limpeza no pedido.

| Código | Item | Sub-pergunta obrigatória | Acréscimo de tempo |
| :---- | :---- | :---- | :---- |
| B1 | Cozinha completa | — | Por unidade |
| B2 | Coifa ou exaustor (desengordurar) | — | Por unidade |
| B3 | Ilha ou bancada em pedra | — | Por unidade |
| B4 | Churrasqueira | Interna ou externa | Por unidade |
| B5 | Geladeira e freezer (parte interna) | — | Por unidade |
| B6 | Armários e gavetas (parte interna) | Quantidade | Por item |
| B7 | Guarda-roupas e cômodas (parte interna) | Quantidade | Por item |
| B8 | Vidros, janelas e blindex | Até 2 metros ou acima de 2 metros; quantidade | Por item, com acréscimo adicional se acima de 2 metros |
| B9 | Box e blindex do banheiro (desencrostar) | Quantidade de boxes | Por item |
| B10 | Banheiro (azulejo, rejunte, louças) | Quantidade; lavabo contado separado | Por item |
| B11 | Paredes internas (lavar) | Área aproximada | Por faixa de área |
| B12 | Paredes externas (lavar) | Até 2 metros ou acima de 2 metros | Por faixa de área, com acréscimo se acima de 2 metros |
| B13 | Forro e teto | Gesso, PVC, madeira ou laje | Por faixa de área |
| B14 | Áreas externas | Quintal, varanda ou garagem | Por ambiente |
| B15 | Piscina | Especialidade específica | Por unidade |

B8 acima de 2 metros e B12 acima de 2 metros exigem a capacidade D2. Sem D2, o item fica desabilitado no pedido; se o contratante insistir, o pedido é bloqueado.

---

### **17. Bloco C — Pisos e Trava de Compatibilidade**

| Código | Item | Sub-pergunta obrigatória |
| :---- | :---- | :---- |
| C1 | Passar cera | Tipo de piso |
| C2 | Revitalização de piso interno | Tipo de piso e área |
| C3 | Revitalização de piso externo | Tipo de piso e área |

#### **17.1 Condição de habilitação**

O item só aparece habilitado quando as duas condições abaixo são verdadeiras:

1. O tipo de piso do imóvel consta entre os tipos que a profissional declarou atender.  
2. Existe máquina compatível disponível, por **qualquer uma** das duas vias, nunca exigidas cumulativamente:  
   - a profissional declara D3 e possui o equipamento; ou  
   - o contratante declara possuir o equipamento compatível no imóvel.

Piso não declarado, ou ausência de máquina pelas duas vias, bloqueia o item. A trava existe para prevenir dano químico e físico — aplicação de cera comum em laminado ou porcelanato polido, por exemplo.

#### **17.2 Aviso obrigatório na via do equipamento do imóvel**

Quando a compatibilidade se apoia apenas na segunda via, ambas as partes veem, antes da confirmação: "O serviço de piso depende do equipamento existente no imóvel. Confirme o modelo e a compatibilidade com o produto antes do início."

Divergência entre o equipamento declarado e o encontrado no local é alteração de escopo: resolve-se por nova versão do acordo com novo aceite bilateral, ou por composição direta entre as partes. Nunca por punição de conta, nunca por arbitragem da plataforma.

---

### **18. Bloco D — Capacidades Técnicas**

| Código | Capacidade | Cruza com |
| :---- | :---- | :---- |
| D1 | Trabalha em casa de madeira | Tipo de construção do imóvel |
| D2 | Trabalho acima de 2 metros | B8, B12 e E6 |
| D3 | Opera enceradeira ou vaporizador | C1, C2 e C3 |
| D4 | Remove resíduo de obra | A3 |

Natureza das declarações: são autodeclarações da profissional, registradas com data e hora. A plataforma não emite certificação, não valida presencialmente aptidão física e não fornece equipamento.

Para D2, a declaração exige ciência expressa de que a atividade em altura envolve risco e de que a profissional é responsável pelo próprio equipamento de proteção e acesso e pela própria capacitação. Texto do aceite: "Declaro que possuo equipamento de proteção e acesso adequado e capacitação para trabalho acima de 2 metros, e que assumo integralmente essa responsabilidade."

A natureza declaratória é informada ao contratante na tela do acordo, em linguagem comum, para não gerar expectativa de verificação técnica que não existe.

---

### **19. Bloco E — Serviços Residenciais Secundários**

Seleção múltipla, independente da presença de limpeza no pedido.

| Código | Serviço | Sub-perguntas obrigatórias | Unidade de medida do orçamento |
| :---- | :---- | :---- | :---- |
| E1 | Lavar ou passar roupa | Modalidade (só lavar, só passar, ambos); volume estimado | Por quilo ou por peça, conforme escolha da profissional |
| E2 | Lavar louça | Volume (rotina diária, acúmulo, pós-evento) | Por atendimento |
| E3 | Cozinhar | Quantidade de refeições e de pessoas; escolha de cardápio; quem fornece os ingredientes | Por refeição ou por pessoa |
| E5 | Jardinagem | Área aproximada; escopo (corte de grama, poda, recolhimento de folhas); ferramentas disponíveis | Por metro quadrado ou por atendimento |
| E6 | Limpeza de calhas | Altura: até 2 metros ou acima de 2 metros | Por metro linear ou por atendimento |
| E7 | Dedetização | Tipo de praga e ambiente; área | Por metro quadrado ou por atendimento |
| E8 | Mudança de móveis pesados | Quantidade de itens; escadas ou elevador; peso aproximado por item | Por item |
| E9 | Limpeza de fossa | Capacidade e acesso ao local | Por atendimento |

E6 acima de 2 metros exige D2.

O serviço E4 (Cuidar de crianças ou idosos) está fora do escopo do MVP e não integra o catálogo da plataforma neste ciclo. Registrar necessidade de mobilidade ou de cuidado associada a pessoa identificável em residência conhecida configura dado pessoal sensível referente à saúde (LGPD, art. 5º, II, e art. 11), além de atrair responsabilidades estatutárias do ECA e do Estatuto do Idoso. Eventual reintrodução futura exige consentimento específico e destacado nos termos do art. 11, I, da LGPD, inclusão expressa no Relatório de Impacto da seção 64.3 e aprovação prévia de Privacidade e Jurídico da seção 77.

#### **19.1 Trava reforçada para serviços regulados**

E7 e E9 exigem, cumulativamente: declaração de habilitação técnica pela profissional; envio do documento de licença sanitária ou ambiental aplicável; conferência humana desse documento antes da liberação. Sem os três, o serviço permanece indisponível para seleção e o perfil não aparece em buscas que o exijam. A conferência verifica existência e autenticidade aparente do documento, não competência técnica real, e isso é declarado ao contratante.

#### **19.2 Vedação de dado clínico**

Em E3 registram-se apenas preferências operacionais de alimentação: escolha de cardápio e fornecimento de insumos. Não existe campo estruturado de restrição de saúde, alergia ou mobilidade em nenhum serviço do Bloco E. É vedado registrar diagnóstico, doença, medicação ou qualquer informação clínica em qualquer campo. Campos de texto livre passam por bloqueio automático de termos clínicos, com orientação de reescrita.

#### **19.3 Esforço físico em E8**

Não existe campo de tamanho de equipe, número de ajudantes ou composição de grupo em nenhuma superfície. Para E8, a profissional declara o peso máximo por item que consegue movimentar sozinha e o contratante informa o peso aproximado de cada item. Acima do limite declarado, o item é bloqueado.

Texto obrigatório na tela: "Este serviço é executado pela profissional titular da conta. Se ela optar por trabalhar acompanhada, esse arranjo é particular, feito fora da plataforma, que não registra nem confere dados de acompanhantes."

---

### **20. Limites Físicos, Insumos e Área de Atendimento**

Campos declarados pela profissional, usados como bloqueio rígido na busca. Todos possuem campo correspondente no cadastro do contratante.

| Grupo | Campos |
| :---- | :---- |
| Porte | Área máxima atendida (mesmas faixas do contratante); máximo de banheiros por sessão; máximo de quartos por sessão |
| Acesso vertical | Andar máximo sem elevador; aceita escadas íngremes (sim, padrão; ou não, por restrição física de mobilidade); altura máxima que atende (até 2 metros ou acima de 2 metros) |
| Tipos de imóvel | Apartamento, casa térrea, sobrado, casa de madeira, imóvel comercial |
| Convivência | Animais (não atendo com animais; atendo se ficarem em outro cômodo; atendo com animais circulando); presença de crianças ou idosos |
| Acesso ao condomínio | Aceita imóvel com regra de acesso de condomínio (sim ou não) |
| Logística | Usa veículo próprio (sim ou não); se sim, exige vaga garantida no imóvel (sim ou não) |
| Insumos | Levo os meus; uso os do contratante; tanto faz. Lista de produtos que não usa |
| O que não faz | Seleção negativa de códigos A, B, C e E, mais observações livres |
| Área | Bairro-base obrigatório; cidade e UF; raio de 5, 10, 15, 20 ou 30 quilômetros, ou cidade toda; regiões explicitamente excluídas; cobrança de deslocamento (sim, não, faixa ou "combinar") |

Sobre regra de condomínio, texto obrigatório: "Se o imóvel exige liberação na portaria, combine diretamente com o contratante, pelo canal que preferirem, quem será informado à portaria. A plataforma não registra visitantes nem acompanhantes."

---

### **21. Agenda Autônoma**

#### **21.1 Grade semanal**

A profissional define, arrastando blocos por dia da semana: janelas de atendimento (manhã, tarde, dia inteiro, noite), horário de início preferido, duração estimada editável, aceitação de meio período, antecedência mínima para agendar, dias bloqueados e limite próprio de serviços por dia. Exceções por data são permitidas.

Aviso permanente na tela: "Você define. Pode mudar quando quiser. Não há punição por ficar indisponível."

| Regra | Definição |
| :---- | :---- |
| Natureza da janela | Faixa de disponibilidade, nunca compromisso. Compromisso só existe após acordo confirmado ou após registro de sessão com cliente próprio |
| Alteração | Efeito imediato. Não afeta acordos já confirmados |
| Registro | Cada alteração grava data, hora, valor anterior e valor novo. Guarda de 5 anos |
| Recorrência | Acordos recorrentes geram ocorrências futuras. Cada ocorrência pode ser cancelada individualmente, aplicando-se a política civil combinada entre as partes, sem efeito de reputação |
| Ausências estruturais | Não existe contagem de horas disponíveis, dias consecutivos trabalhados, tempo de resposta público, meta de ocupação ou taxa de aceite. O Checklist não alimenta nenhuma dessas contagens |
| Origem dos compromissos | A mesma grade comporta acordos da plataforma e sessões com clientes próprios. A origem de cada compromisso é identificada visualmente |

#### **21.2 Data pretendida e momento do aviso são conceitos distintos**

Esta distinção é vinculante e resolve a ambiguidade que produziria telas contraditórias.

| Conceito | O que é | Onde atua | Efeito |
| :---- | :---- | :---- | :---- |
| Data pretendida | O dia em que o contratante quer o serviço | Filtro rígido de elegibilidade na busca | Se a data pedida não cai em nenhuma janela declarada, a profissional não aparece naquele resultado |
| Momento do envio | O instante em que o contratante envia a solicitação | Supressão de notificação | Se o instante está fora das janelas declaradas, nenhuma notificação é disparada naquele momento. A solicitação fica na caixa e é apresentada na abertura da janela seguinte |

Consequência prática: uma profissional que declarou terça das 8h às 12h pode receber, às 20h de domingo, uma solicitação para terça a partir das 10h. Ela é elegível, porque a data pedida cabe na janela. Ela não é notificada às 20h de domingo, porque o momento do envio está fora da janela. A solicitação aparece na caixa na terça às 8h.

#### **21.3 Início e cômputo do prazo de resposta**

| Regra | Definição |
| :---- | :---- |
| Início do prazo | O prazo começa no primeiro momento elegível de notificação, nunca no instante do envio |
| Duração | 24 horas contadas nesse regime, ou até 2 horas antes do início da janela contratada, o que ocorrer primeiro |
| Pausa noturna | O cômputo pausa automaticamente entre 21h e 8h, independentemente da janela declarada |
| Antecedência mínima | A antecedência mínima declarada pela profissional impede pedidos cuja janela comece antes de o prazo poder correr. O contratante vê a data mais próxima possível antes de escolher |
| Validação cumulativa na submissão | Na submissão da solicitação, o sistema valida cumulativamente: (a) momento_envio + antecedencia_minima ≤ inicio_janela_contratada; e (b) primeiro_momento_elegivel_notificacao + 2 horas ≤ inicio_janela_contratada. Pedidos que não satisfaçam ambas as inequações são bloqueados antes do envio, com indicação das datas válidas |
| Expiração | Não é recusa. Não gera multa, bloqueio, suspensão, perda de posição ou registro negativo |
| Desistência do contratante | Após 12 horas sem resposta, contadas no mesmo regime, o contratante pode desistir e redirecionar sem consumir cota |

Exemplo verificável de bloqueio: solicitação enviada domingo às 20h para início de janela contratada terça às 9h, com única janela declarada de terça 8h–12h. O prazo inicia terça às 8h e terminaria terça às 9h menos 2 horas, ou seja, terça às 7h — antes mesmo de a profissional ser notificada (8h + 2h = 10h > 9h). O sistema aplica a validação cumulativa e bloqueia o pedido na origem, antes da submissão, oferecendo os horários válidos a partir das 10h. A interface impede configuração contraditória: a antecedência mínima não pode ser inferior a 2 horas.

#### **21.4 Sessão com cliente próprio**

A profissional cria, na sua agenda, um compromisso com cliente próprio cadastrado na sua carteira, informando: cliente, data, janela, duração estimada, escopo combinado (serviços e quantidades), valor ou faixa combinada, meio de pagamento informativo e observações operacionais.

| Regra | Definição |
| :---- | :---- |
| Rótulo | "Cliente próprio — fora do ZELO", permanente no cabeçalho |
| Texto na primeira abertura | "Este é um cliente seu, fora do ZELO. O registro é privado e não gera avaliação nem contador público." |
| Efeitos | Não cria conta no ZELO, não dispara convite, não gera acordo digital, não entra no contador público, não alimenta reputação, não consome cota de solicitações do plano gratuito |
| Ferramenta gerada | Exclusivamente a lista privada de tarefas do cliente próprio, descrita na Parte 5 |
| Cancelamento ou não comparecimento | Não gera pendência na plataforma. A profissional registra para seu próprio histórico |
| Endereço | Reside na ficha privada do cliente, na carteira. A sessão apenas o referencia |
| Responsabilidade pelos dados | A profissional é a responsável; a plataforma apenas os guarda em nome dela |
| Registro de autonomia | O preço definido por ela é registrado e mantido por 5 anos |

---

### **22. Precificação Autônoma e Calculadora Dual**

#### **22.1 Princípio**

A plataforma não fixa preço exato único, não impõe piso nem teto, não exibe faixa de referência de mercado por bairro e não cruza dados de outras profissionais para sugerir tarifas. A calculadora opera exclusivamente por faixas editáveis, apoiando-se apenas nas variáveis operacionais individuais da própria profissional.

Toda saída é faixa mínimo–máximo. O sistema jamais sobrescreve, arredonda, trava ou impõe valor unitário. A duração estimada é sugestão editável, exibida como estimativa, nunca como garantia nem como imposição de ritmo.

#### **22.2 Composição da faixa base de limpeza**

A faixa base é composta por quatro parcelas, todas derivadas de dados da própria profissional.

**Passo 1 — horas estimadas.** Somatório de:

| Parcela de tempo | Origem |
| :---- | :---- |
| Horas-base do tipo escolhido | Tabela fixa de A1, A2 ou A3 |
| Acréscimo por porte | Tabela fixa por faixa de área do imóvel |
| Acréscimo por quantidade de itens | Tabela fixa por item de B e de C, multiplicada pela quantidade informada |
| Acréscimo por altura | Valor adicional fixo quando B8 ou B12 estão acima de 2 metros |

**Passo 2 — conversão em valor.** Horas estimadas multiplicadas pelo valor-hora desejado, declarado pela profissional.

**Passo 3 — custos diretos.** Somam-se os insumos que ela declara utilizar e o custo de operação do equipamento próprio, quando aplicável.

**Passo 4 — margem.** Aplica-se o percentual de margem pessoal declarado por ela.

**Passo 5 — amplitude da faixa.** O mínimo é o resultado do cálculo com as horas estimadas no piso da tabela; o máximo é o resultado com as horas estimadas no teto da tabela. A amplitude existe porque o estado real do imóvel varia dentro do mesmo porte declarado.

**Passo 6 — deslocamento.** Somado à parte, em valor ou faixa que ela informou, nunca embutido no valor-hora.

**Natureza dos coeficientes.** Os coeficientes de tempo são valores fixos, genéricos, técnicos e publicados na página institucional de critérios. Expressam esforço estimado por item, não preço. É proibido derivá-los de médias, agregados ou dados de outras profissionais, e é proibido atualizá-los por região. Alteração de coeficiente exige registro de autor, data, justificativa técnica e parecer jurídico sobre impacto concorrencial, com aviso prévio de 30 dias às assinantes.

**Exemplo aritmético verificável.** Profissional declara valor-hora de R$ 30, insumos de R$ 25 por sessão, margem de 15% e deslocamento de R$ 20. Pedido de A2 em imóvel de 101 a 150 metros quadrados, com 2 banheiros, 1 coifa e 6 janelas até 2 metros. Horas estimadas: base de A2 igual a 5 horas no piso e 7 no teto; acréscimo de porte igual a 1 hora; 2 banheiros a 0,5 hora cada, total 1 hora; coifa 0,5 hora; 6 janelas a 0,15 hora cada, total 0,9 hora. Piso de 8,4 horas, teto de 10,4 horas. Valor de mão de obra: R$ 252 a R$ 312. Mais insumos: R$ 277 a R$ 337. Mais margem de 15%: R$ 318,55 a R$ 387,55. Mais deslocamento: R$ 338,55 a R$ 407,55. Faixa sugerida arredondada para exibição: R$ 338 a R$ 408. A profissional digita R$ 420 a R$ 480 e salva. O registro de autonomia grava as diferenças de 24,3% no mínimo e 17,6% no máximo. Nenhum valor foi imposto.

Os coeficientes numéricos deste exemplo são ilustrativos da mecânica. Os valores definitivos da tabela são fixados na parametrização inicial, publicada e submetida a parecer jurídico antes do lançamento.

#### **22.3 Modo Simplificado**

De 5 a 7 campos: tipo de limpeza, porte aproximado, principais extras de B e C, e os custos operacionais da profissional (deslocamento, insumos, horas estimadas, valor-hora desejado, margem). Indicado para clientes recorrentes e imóveis padrão. Saída em faixa editável, calculada pela mesma composição da seção 22.2, com horas estimadas informadas diretamente por ela em vez de derivadas da tabela.

#### **22.4 Modo Detalhado com campos adaptativos**

Monta dinamicamente apenas os blocos pertinentes aos serviços escolhidos, em divulgação progressiva de no máximo 3 a 4 perguntas por tela.

| Serviços selecionados | Blocos exibidos | Blocos suprimidos |
| :---- | :---- | :---- |
| Apenas A, com ou sem B e C | Preferências do imóvel, perfil físico completo, extras B e C, capacidades D | Nenhum |
| A combinado com E | Blocos de limpeza, mais apenas as sub-perguntas dos serviços E escolhidos | Sub-perguntas dos serviços E não escolhidos |
| Apenas E | Sub-perguntas dos serviços E escolhidos; área quando pertinente a E5, E7 e E9; deslocamento, insumos, valor-hora e margem | Todos os campos exclusivos de limpeza: box, coifa, ilha, churrasqueira, guarda-roupas, tipo de piso, forro, vidros e capacidades D1 a D4 |

Uma profissional que orça jardinagem vê área do jardim, escopo e ferramentas. Não vê quantidade de boxes nem tipo de piso.

#### **22.5 Três regimes de cálculo**

Todo orçamento é classificado em um dos três regimes, gravado no salvamento e reavaliado a cada alteração de escopo.

| Regime | Quando | Composição da faixa | Diferença percentual de autonomia |
| :---- | :---- | :---- | :---- |
| Calculado | Só limpeza, com ou sem extras B e C | Faixa base de A, mais extras B e C, mais deslocamento | Apurada sobre a faixa total sugerida, separadamente para mínimo e máximo |
| Misto | Limpeza e serviços E | Faixa base de A, mais extras B e C, mais faixas manuais de E, mais deslocamento | Apurada exclusivamente sobre a parcela de limpeza. As linhas de E ficam fora do numerador e do denominador |
| Manual puro | Só serviços E | Faixas manuais de E, mais deslocamento | "Não aplicável". Nunca zero, nunca vazio com erro, nunca divisão por zero |

Regras de integridade:

- Se a parcela de limpeza de um orçamento misto zerar, o regime é reclassificado para manual puro antes de gravar, com registro do motivo. Divisão por zero é estruturalmente impossível.  
- Remover o último item de limpeza converte o regime e substitui a diferença registrada por "não aplicável", preservando a trilha da alteração.  
- Incluir item de limpeza em orçamento manual puro converte para misto ou calculado e recalcula a diferença sobre a nova parcela.  
- Cada parcela é exibida separadamente na tela de resultado, com rótulo indicando se foi sugerida pela calculadora ou digitada pela profissional.

Rótulos de tela:

| Regime | Rótulo | Diferença exibida |
| :---- | :---- | :---- |
| Calculado | "Faixa sugerida pela calculadora" e "Sua faixa final" | Percentual sobre a faixa total, mínimo e máximo |
| Misto | "Parcela de limpeza (calculada)" e "Serviços adicionais (definidos por você)" | Percentual apenas sobre a parcela de limpeza, com nota explicativa |
| Manual puro | "Preço definido integralmente por você" | "Não aplicável — não há sugestão da ferramenta para estes serviços" |

#### **22.6 Serviços secundários como linhas manuais**

Cada serviço E escolhido gera uma linha própria, com faixa mínima e máxima digitadas pela profissional. A calculadora oferece apenas duas informações de apoio, ambas neutras e sem sugestão de preço: a quantidade informada pelo contratante na unidade de medida daquele serviço, e o tempo estimado que ela própria declarar para executá-lo, se quiser registrar. Multiplicar quantidade por valor unitário é operação opcional dela; a plataforma não sugere valor unitário para nenhum serviço E.

#### **22.7 Registro de autonomia**

Todo cálculo grava: faixa sugerida quando houver, faixa final digitada, diferença percentual ou marcação "não aplicável", regime de cálculo, data e hora. Guarda de 5 anos, exportável no relatório de autonomia.

#### **22.8 Salvamento e clonagem sanitizada**

| Ação | Regra |
| :---- | :---- |
| Salvar modelo | Até 10 modelos ativos no plano gratuito, ilimitado no pago |
| Teto atingido | Bloqueia apenas o salvamento do próximo, com aviso neutro e oferta de melhoria de plano. Não bloqueia o cálculo em tela nem o envio do orçamento |
| Copiar para novo cliente | Duplica exclusivamente escopo de serviços, parâmetros de custo e observações operacionais |
| Nunca copiado | Cliente de origem, nome, contato, bairro, retrato do imóvel, preferências específicas, restrições de insumos do cliente anterior e faixa final |
| Revalidação | Se o novo cliente tiver ficha de imóvel vinculada, a faixa sugerida é recalculada e as travas técnicas são revalidadas antes da edição manual |
| Regime na clonagem | Transportado apenas como ponto de partida. O regime definitivo é reavaliado após a recomposição dos serviços |
| Rastreabilidade | O registro guarda a identificação do orçamento de origem da cópia |

#### **22.9 Privacidade do orçamento**

Nenhum dos modos coleta, exibe ou guarda endereço completo. O retrato do imóvel no orçamento contém apenas características físicas e preferências de insumos, sem localização exata e sem qualquer credencial de acesso.

Quando o orçamento se destina a cliente próprio, ele referencia esse cliente por identificador. O endereço permanece exclusivamente na ficha privada da carteira, lido apenas pela própria profissional na sua agenda. A permissão de guardar endereço de cliente próprio na carteira não cria exceção à vedação de endereço no orçamento: são superfícies distintas, com regimes distintos.

#### **22.10 Formas de pagamento e condições**

| Campo | Conteúdo permitido |
| :---- | :---- |
| Meios aceitos | Chave de pagamento instantâneo cadastrada, exibida apenas como texto informativo; dinheiro ou espécie; transferência bancária; cartão com maquininha própria da profissional |
| Momento do pagamento | Campo único, com valor padrão "ao término da sessão". Não há seletor de antecipação, não há opção de recebimento parcial antes do término, não há campo de percentual |
| Observações de combinado | Texto livre de até 150 caracteres, sem estrutura de adiantamento |
| Política de cancelamento | Texto estruturado livre da própria profissional |
| Aceita negociar valor | Sim ou não |

Aviso fixo, na tela e na minuta: "A plataforma não custodia valores e não recomenda transferências financeiras prévias ao comparecimento da profissional."

É proibido criar campo, seletor, parâmetro ou coluna que formalize exigência de sinal, entrada ou percentual de adiantamento, em qualquer superfície, inclusive administrativa. O que as partes combinarem livremente fora da plataforma é assunto delas; o software não estipula, não registra como parâmetro e não homologa.

#### **22.11 Visita prévia**

Não existe campo de preferência por visita técnica no perfil, no pedido, na busca ou no orçamento. Não existe agendamento, taxa, controle de comparecimento ou registro de encontro prévio.

Texto estático, exibido na tela de solicitação e na de acordo: "Visitas prévias ao imóvel são combinadas diretamente entre vocês, pelo canal que preferirem. A plataforma não agenda, não registra e não interfere nesse combinado."

#### **22.12 Mensagens obrigatórias de precificação**

| Situação | Texto |
| :---- | :---- |
| Busca sem profissional escolhida | "As profissionais compatíveis encontradas informam faixas entre R$ [xx] e R$ [yy]." |
| Busca com profissional escolhida | "Orçamento estimado pelas faixas informadas pela profissional: R$ [xx] a R$ [yy]." |
| Primeiro estágio do link público | "Faixa estimada publicada por esta profissional para o serviço e o porte que você informou: R$ [xx] a R$ [yy]. O valor final é combinado entre vocês após o pedido completo." |
| Busca, solicitação e acordo | "A plataforma não possui ambiente de pagamento, não gera códigos de pagamento e não processa valores. O pagamento do valor combinado deve ser feito diretamente entre as partes pelo canal bancário ou físico de sua preferência." |

---

### **23. Constantes desta Parte**

| Constante | Valor |
| :---- | :---- |
| Janelas de atendimento | Manhã, tarde, dia inteiro, noite |
| Antecedência mínima para agendar | Declarada pela profissional, nunca inferior a 2 horas |
| Prazo de resposta a solicitação | 24 horas contadas desde o primeiro momento elegível de notificação, ou até 2 horas antes do início da janela, o que ocorrer primeiro |
| Pausa noturna do cômputo | 21h às 8h |
| Desistência livre do contratante | Após 12 horas sem resposta, no mesmo regime de contagem |
| Máximo de rodadas de contraproposta | 2 por solicitação |
| Limite de serviços por dia | Declarado pela profissional, sem teto imposto |
| Raio de atendimento | 5, 10, 15, 20 ou 30 quilômetros, ou cidade toda |
| Limite de altura sem capacidade declarada | 2 metros |
| Orçamentos salvos no plano gratuito | 10 modelos ativos |
| Orçamentos salvos no plano pago | Ilimitado |
| Observações de combinado de pagamento | 150 caracteres |
| Descrição curta de item de catálogo | 100 caracteres |
| Guarda de registros de autonomia e de alterações de agenda | 5 anos |
| Aviso prévio de alteração de coeficientes ou pesos | 30 dias |

---

### **24. Critérios de Aceite desta Parte**

| # | Cenário | Resultado exigido |
| :---- | :---- | :---- |
| 1 | Imóvel de madeira solicitado a profissional sem D1 | Bloqueio rígido. Não aparece e não recebe pedido |
| 2 | Vidros acima de 2 metros solicitados a profissional sem D2 | Item desabilitado; se insistido, pedido bloqueado |
| 3 | Pós-obra solicitado a profissional sem D4 | Serviço não oferecido para aquela profissional |
| 4 | Cera em piso cujo tipo não foi declarado | Item bloqueado |
| 5 | Cera com máquina apenas no imóvel | Item habilitado, com aviso obrigatório a ambas as partes antes da confirmação |
| 6 | Mesmo item marcado em "faz" e "não faz" | Prevalece "não faz" |
| 7 | Item novo criado no catálogo, sem resposta da profissional | Conta como "não faz"; acordos anteriores inalterados |
| 8 | Dedetização sem os três elementos de habilitação | Serviço não selecionável; perfil ausente de buscas que o exijam |
| 9 | Móvel de 90 quilos contra limite declarado de 60 | Item bloqueado; nenhuma menção a equipe em qualquer tela |
| 10 | Campo de restrição alimentar preenchido com nome de doença | Bloqueio automático com orientação de reescrita; nenhum dado clínico gravado |
| 11 | Solicitação enviada domingo às 20h para janela contratada de terça a partir das 10h, com única janela declarada de terça 8h–12h | Profissional elegível; zero notificação no domingo; solicitação na caixa na terça às 8h; prazo iniciando na terça às 8h |
| 12 | Solicitação enviada às 22h | Cômputo pausado até 8h; nenhuma notificação disparada às 22h |
| 13 | Profissional deixa solicitação expirar | Zero multa, zero bloqueio, zero perda de posição, zero registro negativo persistente |
| 14 | Profissional altera a grade com acordo confirmado para amanhã | Acordo inalterado; alteração registrada com valor anterior e novo |
| 15 | Tentativa de configurar antecedência mínima de 1 hora | Rejeitada, com explicação do conflito com o prazo de resposta |
| 16 | Calculadora sugere R$ 338 a R$ 408 e a profissional digita R$ 420 a R$ 480 | Perfil, busca, resposta e acordo exibem R$ 420 a R$ 480; diferenças de 24,3% e 17,6% gravadas |
| 17 | Orçamento só com jardinagem e dedetização | Nenhum campo de box, coifa, guarda-roupas ou piso exibido; regime manual puro; diferença "não aplicável"; zero erro |
| 18 | Orçamento misto com limpeza sugerida em R$ 200 a R$ 240 e jardinagem manual em R$ 100 a R$ 150; profissional altera só a limpeza para R$ 300 a R$ 360 | Diferença de 50% apurada sobre a parcela de limpeza; jardinagem fora do numerador e do denominador |
| 19 | Parcela de limpeza zerada durante edição | Reclassificação automática para manual puro antes de gravar, com motivo registrado |
| 20 | Remoção do último item de limpeza e reinclusão | Conversão de regime nos dois sentidos, com trilha preservada |
| 21 | Clonagem de orçamento do cliente A para o cliente B | Zero campos pessoais, preferências ou faixa final copiados; faixa recalculada sobre a ficha de B; travas revalidadas; regime reavaliado |
| 22 | Orçamento para cliente próprio com endereço cadastrado na carteira | Orçamento sem endereço; endereço legível apenas na agenda da profissional |
| 23 | Inspeção da tela de condições de pagamento | Momento único "ao término da sessão"; zero seletor de percentual; zero opção de recebimento parcial antecipado; aviso de não custódia presente |
| 24 | Inspeção de perfil, pedido e busca quanto a visita prévia | Zero campo de preferência, zero agendamento, zero taxa; apenas texto estático de combinado privado |
| 25 | Inspeção da origem dos coeficientes de tempo | Tabela fixa e publicada; zero derivação de dados agregados de outras profissionais; zero variação por região |
| 26 | Duas sessões no mesmo dia, uma de acordo e uma de cliente próprio | Grade única com origens rotuladas; nenhum cruzamento de conteúdo entre elas |
| 27 | Pedido enviado domingo às 20h para início de janela contratada às 9h, com única janela declarada de terça 8h–12h | Bloqueio na origem, antes da submissão (8h + 2h = 10h > 9h), com indicação dos horários válidos a partir das 10h |

---

## **PARTE 4 — MOTOR DE BUSCA, MATRIZ CRUZADA, RELAXAMENTO E GOVERNANÇA DA ORDENAÇÃO**

### **25. Princípio de Simetria**

Todo campo usado para filtrar, bloquear ou ordenar profissionais no ZELO existe, com o mesmo código e o mesmo significado, no cadastro da profissional na ALIADA. É proibido criar filtro sem campo correspondente declarado por ela. É proibido usar na busca informação que ela não teve oportunidade de declarar, revisar ou corrigir.

Consequências vinculantes:

- Nenhum filtro pode ser construído a partir de inferência sobre comportamento: tempo de uso, velocidade de resposta a mensagens, frequência de abertura da aplicação, horário de acesso.  
- Campos novos entram nos dois cadastros simultaneamente e, enquanto não respondidos, contam como "não faz".  
- Toda tela de resultado informa quais critérios foram aplicados e permite ajustá-los, exceto os bloqueios rígidos, que são inajustáveis.  
- Teste automatizado percorre todos os filtros disponíveis e localiza o campo correspondente no cadastro da profissional. Filtro sem par é defeito bloqueante de publicação.

---

### **26. Classificação dos Campos**

Todo campo do motor pertence a exatamente uma das três classes. A classe determina o comportamento e não pode ser alterada sem decisão registrada com autor, data, justificativa e parecer jurídico.

| Classe | Comportamento | Efeito sobre a profissional |
| :---- | :---- | :---- |
| Rígido | A profissional incompatível não aparece no resultado e não recebe o pedido. Inajustável pelo contratante | Exclusão da elegibilidade, sem registro negativo |
| Avisável | A profissional aparece, com aviso explícito da divergência antes do envio. O contratante decide | Nenhuma redução de pontuação, nenhum registro negativo, nenhuma contagem como recusa |
| Ordenável | Define apenas a posição entre as já compatíveis | Nunca exclui ninguém |

**Teste de classificação para campo novo:** "a violação deste campo pode causar dano físico, dano material irreversível ou configurar atividade ilegal?" Se sim, é rígido. Se não, é avisável. Nenhum campo é ordenável se sua variação decorrer de volume acumulado de trabalho ou de pressão comercial. Campo sem classificação não entra em produção.

#### **26.1 Campos rígidos**

Capacidades técnicas D1, D2, D3 e D4; compatibilidade química e física de piso nos serviços C1, C2 e C3; restrição a produtos e insumos; habilitação liberada para dedetização e limpeza de fossa; área máxima atendida; máximo de banheiros; máximo de quartos; andar máximo sem elevador; restrição declarada a escadas íngremes; altura máxima atendida; peso máximo por item em mudança de móveis; política de atendimento com animais; aceitação de condomínio com regra de acesso; exigência de vaga quando usa veículo próprio; raio de atendimento e regiões explicitamente excluídas; existência de janela declarada compatível com a data pretendida; estado ativo e visível do perfil.

#### **26.2 Campos avisáveis**

Fornecimento de insumos divergente; equipamentos disponíveis no imóvel diferentes dos esperados; presença de crianças ou idosos durante o serviço; duração pretendida diferente da estimada; faixa de orçamento pretendida abaixo da faixa publicada; aceitação de pagar deslocamento divergente; datas alternativas informadas.

Não existe campo de preferência por visita técnica em nenhuma das três classes. Visitas prévias são combinado privado entre as partes, tratado apenas por texto estático nas telas de solicitação e de acordo.

#### **26.3 Campos ordenáveis**

Nível de Destaque; média de avaliações com três ou mais; proporção de campos públicos e técnicos preenchidos; distância dentro do raio declarado. São quatro, e apenas quatro.

---

### **27. Camada 1 — Elegibilidade por Bloqueios Rígidos**

Executada primeiro, sobre o conjunto total de profissionais com perfil ativo e visível. Remove toda profissional que viole qualquer campo rígido. Não é influenciada por plano, nível, nota ou qualquer critério comercial.

Ordem de avaliação, do mais restritivo ao menos, por eficiência de processamento:

| Passo | O que se verifica |
| :---- | :---- |
| 1 | O serviço solicitado consta entre os que a profissional realiza. Dedetização e limpeza de fossa apenas com habilitação liberada |
| 2 | Habilitações e capacidades exigidas pelo serviço e pelos extras escolhidos |
| 3 | Compatibilidade química e física de piso, incluindo a existência de máquina por uma das duas vias |
| 4 | Limites físicos declarados: área, banheiros, quartos, andar sem elevador, escadas, altura, peso por item |
| 5 | Restrições de insumos e produtos |
| 6 | Condições de convivência e acesso: animais, condomínio, vaga |
| 7 | Raio de atendimento e regiões explicitamente excluídas |
| 8 | Existência de janela declarada compatível com a data pretendida |

Resultado: conjunto de profissionais tecnicamente elegíveis. Se vazio, aciona-se o relaxamento progressivo. Nunca se exibe tela vazia.

Registro obrigatório: cada bloqueio registra qual campo o causou, em forma agregada e anonimizada, sem identificação da profissional e sem exposição a ela como censura individual. Serve exclusivamente ao indicador de falso positivo técnico e à orientação de preenchimento de perfil.

Distinção vinculante reafirmada: o bloqueio do passo 8 incide sobre a **data pretendida**. A supressão de notificação, descrita na Parte 3, incide sobre o **momento do envio**. São mecanismos independentes e não se substituem.

---

### **28. Camada 2 — Avisos de Divergência**

Executada sobre o conjunto elegível. Não remove ninguém. Para cada profissional, calcula a lista de divergências avisáveis e as exibe no cartão de resultado e na tela de confirmação do pedido.

Formato obrigatório: frase curta, em linguagem comum, enunciando o fato e a consequência prática. Exemplos vinculantes:

| Divergência | Texto exibido |
| :---- | :---- |
| Fornecimento de insumos | "Você informou que fornece os produtos; esta profissional prefere levar os dela. Combinem antes." |
| Equipamento do imóvel como única via de compatibilidade de piso | "O serviço de piso depende do equipamento existente no imóvel. Confirme o modelo e a compatibilidade com o produto antes do início." |
| Duração pretendida menor que a estimada | "Você pretende 4 horas; a estimativa dela para este imóvel é de 6 horas." |
| Faixa pretendida abaixo da publicada | "Sua faixa pretendida está abaixo da faixa publicada por esta profissional. Ela pode contrapropor." |
| Presença de crianças ou idosos | "Você informou que haverá crianças ou idosos no imóvel durante o serviço. Esta profissional não declarou atender nessa condição. Combinem antes." |
| Deslocamento | "Esta profissional cobra deslocamento e você marcou que não pretende pagar. Combinem antes." |

Regra de não penalização: divergência avisável nunca reduz a pontuação de ordenação, nunca gera registro negativo para a profissional, nunca é contabilizada como recusa e nunca alimenta qualquer indicador individual. Sua única função é informar o contratante antes do envio.

---

### **29. Camada 3 — Ordenação Neutra**

A posição de cada profissional elegível é determinada por pontuação de 0 a 100, composta por quatro fatores com pesos fixos e públicos.

| Fator | Peso | Apuração na escala de 0 a 1 |
| :---- | :---- | :---- |
| Nível de Destaque | 35% | Nível 1 vale 0,0 · Nível 2 vale 0,7 · Nível 3 vale 1,0 |
| Avaliação | 30% | Média menos 1, dividida por 4. Com menos de três avaliações, aplica-se valor neutro de 0,5, sem benefício nem prejuízo |
| Perfil completo | 20% | Proporção de campos públicos e técnicos preenchidos, incluindo foto, serviços, capacidades, limites, agenda e faixas |
| Distância | 15% | Um menos o quociente entre a distância e o raio declarado. Fora do raio, a profissional já foi eliminada na Camada 1 |

Pontuação final: 35 vezes o primeiro fator, mais 30 vezes o segundo, mais 20 vezes o terceiro, mais 15 vezes o quarto. Soma dos pesos: 100%.

#### **29.1 Composição do fator de perfil completo**

O fator é a média simples de sete blocos, cada um valendo 1 quando completo e 0 quando ausente, com valor proporcional nos blocos de múltiplos itens:

| Bloco | Critério de completude |
| :---- | :---- |
| Identificação pública | Foto de rosto e descrição curta preenchidas |
| Serviços | Ao menos um serviço declarado, com as sub-perguntas obrigatórias respondidas |
| Capacidades | Todas as quatro capacidades respondidas, positiva ou negativamente |
| Limites físicos | Área, banheiros, quartos, andar e altura declarados |
| Convivência e acesso | Política de animais, condomínio e vaga declaradas |
| Agenda | Ao menos uma janela semanal declarada |
| Faixas de preço | Faixa publicada para cada serviço que declara realizar |

Responder negativamente completa o bloco tanto quanto responder positivamente. Declarar "não atendo com animais" ou "não trabalho acima de 2 metros" pontua igual a declarar o contrário. O fator mede preenchimento, nunca disposição a aceitar trabalho.

#### **29.2 Exemplos aritméticos verificáveis**

| Perfil | Destaque | Avaliação | Perfil completo | Distância | Pontuação |
| :---- | :---- | :---- | :---- | :---- | :---- |
| Gratuita, média 5,0 com 4 avaliações, perfil completo, 1 km em raio de 15 km | 0,00 | 30,00 | 20,00 | 14,00 | **64,00** |
| Assinante Nível 2, média 4,9 com 12 avaliações, perfil completo, 3 km em raio de 15 km | 24,50 | 29,25 | 20,00 | 12,00 | **85,75** |
| Assinante Nível 3, sem avaliações suficientes, perfil 80% completo, 10 km em raio de 15 km | 35,00 | 15,00 | 16,00 | 5,00 | **71,00** |
| Assinante Nível 2, média 3,2 com 20 avaliações, perfil 60% completo, 12 km em raio de 15 km | 24,50 | 16,50 | 12,00 | 3,00 | **56,00** |
| Gratuita nova, sem avaliações, perfil completo, 2 km em raio de 15 km | 0,00 | 15,00 | 20,00 | 13,00 | **48,00** |

Leitura dos exemplos, com trade-off declarado: uma assinante mediana (56,00) fica abaixo de uma profissional gratuita excelente e próxima (64,00). Uma assinante de topo recém-chegada, sem histórico e distante (71,00), supera a gratuita excelente por margem estreita. O peso de 35% torna o plano o fator individual mais pesado, sem tornar qualidade e proximidade irrelevantes — somadas, valem 65%. Elevar o peso do plano aumentaria a receita por assinatura à custa da utilidade da busca e, portanto, da retenção de contratantes, que é o insumo da renda das profissionais. A calibragem é revisável por decisão registrada, com medição do efeito sobre conversão e sobre satisfação de contratantes.

Condição de revisão declarada: se testes mostrarem que assinantes não percebem ganho de visibilidade mensurável, o peso deve subir; se contratantes relatarem resultados irrelevantes no topo, deve descer. Toda alteração segue o procedimento de aviso prévio de 30 dias.

#### **29.3 Desempate determinístico**

Pontuações iguais são desempatadas nesta ordem: menor distância; maior número de avaliações válidas; sorteio estável por semente derivada da combinação de busca e data, de modo que a mesma busca no mesmo dia produza a mesma ordem.

É proibido desempatar por identificador sequencial de conta, por data de cadastro ou por qualquer critério que favoreça sistematicamente contas antigas. É proibido desempatar por velocidade de resposta, volume de aceites ou qualquer medida de prontidão.

#### **29.4 Critérios banidos da ordenação**

A ordenação nunca usa, sob qualquer nomenclatura, direta ou derivada:

- Volume de recusas como penalidade.  
- Velocidade de resposta, tempo médio de retorno, proporção de solicitações respondidas no prazo ou qualquer indicador de prontidão.  
- Horas online, dias consecutivos trabalhados, tempo real de execução ou ocupação de agenda.  
- Situação do clube de benefícios externo.  
- Faturamento da profissional ou receita gerada para a plataforma.  
- Quantidade de clientes atendidos na plataforma.  
- Contagem de recomendações diretas.  
- Tempo por tarefa da lista privada de afazeres, taxa de conclusão de itens ou qualquer métrica derivada dela.  
- Antiguidade da conta como fator autônomo.  
- Gênero, idade, raça, religião ou características físicas.  
- Estado de conferência documental como fator autônomo, distinto do Nível de Destaque.

Os dois atributos de reputação informativa — contador de clientes atendidos e contagem de recomendações — são estritamente públicos no perfil e no cartão, e jamais integram a fórmula.

---

### **30. Matriz Cruzada Completa**

Cruzamento obrigatório entre o que o contratante declara e o que a profissional declara. Todo campo listado existe nos dois cadastros.

| Campo do contratante | Campo correspondente da profissional | Classe | Comportamento exigido |
| :---- | :---- | :---- | :---- |
| Tipo de construção madeira ou mista com madeira | Capacidade D1 | Rígido | Sem D1, não aparece e não recebe pedido |
| Vidros e janelas acima de 2 metros | Capacidade D2 | Rígido | Item desabilitado no pedido; se insistido, bloqueia |
| Paredes externas acima de 2 metros | Capacidade D2 | Rígido | Idem |
| Limpeza de calhas acima de 2 metros | Capacidade D2 | Rígido | Idem |
| Pós-obra ou pós-mudança | Capacidade D4 | Rígido | Serviço não oferecido para aquela profissional |
| Cera ou revitalização, com tipo de piso | Tipos de piso declarados, somados a D3 com equipamento próprio ou a equipamento compatível no imóvel | Rígido | Piso não declarado, ou ausência de máquina pelas duas vias, bloqueia |
| Área do imóvel | Área máxima atendida | Rígido | Acima do limite, não aparece |
| Número de banheiros | Máximo de banheiros por sessão | Rígido | Acima do limite, não aparece |
| Número de quartos | Máximo de quartos por sessão | Rígido | Acima do limite, não aparece |
| Andar do imóvel sem elevador | Andar máximo sem elevador | Rígido | Acima do limite, não aparece |
| Escadas íngremes | Aceita escadas íngremes | Rígido | Restrição física declarada, não aparece |
| Altura exigida pelo serviço | Altura máxima atendida | Rígido | Acima do limite, não aparece |
| Peso aproximado de cada móvel | Peso máximo por item que movimenta sozinha | Rígido | Acima do limite, item bloqueado |
| Produtos proibidos ou restrições de insumos | Produtos que não usa | Rígido | Produto exigido coincide com produto vetado, não aparece |
| Dedetização | Habilitação técnica e licença sanitária conferida | Rígido | Sem liberação, não aparece |
| Limpeza de fossa | Habilitação técnica e licença ambiental conferida | Rígido | Sem liberação, não aparece |
| Condomínio com regra de acesso | Aceita condomínio com regra de acesso | Rígido | Não aceita, não aparece |
| Vaga para estacionar inexistente | Exige vaga garantida quando usa veículo próprio | Rígido | Exige vaga e imóvel não tem, não aparece |
| Animais circulando livremente | Política de atendimento com animais | Rígido | Não atende com animais, não aparece. Atende apenas se ficarem em outro cômodo, também não aparece quando circulam |
| Bairro ou código postal | Bairro-base, raio e regiões excluídas | Rígido | Fora do raio ou em região excluída, não aparece |
| Data e janela pretendidas | Grade semanal de janelas e dias bloqueados | Rígido | Sem janela compatível com a data, não aparece naquele resultado |
| Quem fornece os insumos | Preferência de fornecimento | Avisável | Divergência sinalizada, sem bloqueio |
| Equipamentos que tenho no imóvel | Equipamentos que possui | Avisável | Divergência sinalizada. Quando é a única via de compatibilidade de piso, aviso reforçado obrigatório |
| Crianças ou idosos presentes | Declaração de atendimento nessa condição | Avisável | Divergência sinalizada |
| Duração pretendida | Duração estimada por tipo de serviço | Avisável | Divergência sinalizada |
| Faixa de orçamento pretendida | Faixa publicada | Avisável | Pretensão abaixo da faixa, aviso de possível contraproposta |
| Aceita pagar deslocamento | Cobrança de deslocamento | Avisável | Divergência sinalizada |
| Datas alternativas | Grade semanal e dias bloqueados | Avisável | Usadas no segundo passo do relaxamento |
| — | Nível de Destaque | Ordenável | Peso 35% |
| — | Média e número de avaliações | Ordenável | Peso 30%, com limiar de três |
| — | Proporção de perfil completo | Ordenável | Peso 20% |
| Distância calculada pelo código postal ou bairro | Raio declarado | Ordenável | Peso 15% |

Ausências estruturais da matriz: não existe linha de tamanho ou composição de equipe, de preferência por visita técnica, de antecedentes criminais, de instruções de acesso ao imóvel, de fotos do imóvel, de situação do clube externo ou de qualquer medida de prontidão.

---

### **31. Relaxamento Progressivo**

Quando a Camada 1 retorna zero resultados, o sistema nunca exibe tela vazia. Executa em sequência automática e transparente os quatro passos abaixo, interrompendo assim que obtiver pelo menos um resultado.

| Passo | O que relaxa | O que preserva | Texto obrigatório ao contratante |
| :---- | :---- | :---- | :---- |
| 1 | Raio de atendimento, em degraus de 5 km, depois 10 km, até o teto de 15 km sobre o raio original | Todos os campos rígidos; a data pretendida; a janela declarada | "Não encontramos profissionais compatíveis na sua região imediata. Ampliamos a busca em até 15 km." |
| 2 | Data: considera as datas alternativas informadas e, depois, os 7 dias seguintes, sempre dentro das janelas declaradas | Todos os campos rígidos; o raio já ampliado; as janelas declaradas | "Ampliamos também para os próximos 7 dias, dentro das janelas que as profissionais declararam." |
| 3 | Apenas preferências avisáveis: fornecimento de insumos, equipamentos, duração pretendida, faixa pretendida e deslocamento | Todos os campos rígidos intactos; data e raio ampliados | "Mostramos profissionais que atendem todos os requisitos de segurança, mas com preferências diferentes das suas. Você combina os detalhes com elas." |
| 4 | Reduz o pedido ao núcleo essencial: mantém o serviço principal e os extras que geram trava técnica; sugere remover extras opcionais, com escolha explícita do contratante | Todos os campos rígidos relativos ao que permanecer no pedido | "Alguns extras tornam a busca muito restrita. Quer procurar sem eles e combinar depois? Os requisitos de segurança continuam valendo." |

Esclarecimento vinculante sobre o passo 2: a janela semanal declarada pela profissional nunca é alargada. O que se move é a data procurada, que passa a cair em outro dia onde a mesma janela exista. Alargar a janela seria relaxar campo rígido e é proibido.

Persistindo zero após os quatro passos, o sistema oferece na mesma tela:

- Lista de espera por e-mail, com aviso quando surgir profissional compatível na região.  
- Sugestão de publicar pedido em aberto, quando essa função estiver ativa.  
- Orientação sobre quais campos rígidos estão causando a escassez, em linguagem comum e sem julgamento. Exemplo: "São poucas profissionais na sua região com habilitação para dedetização."

#### **31.1 Vedações absolutas do relaxamento**

É proibido relaxar, em qualquer passo e sob qualquer justificativa comercial: capacidades D1 a D4; compatibilidade de piso; restrição de produtos; habilitação para dedetização e limpeza de fossa; limites físicos de área, banheiros, quartos, andar, escadas, altura e peso; política de animais; regra de condomínio; exigência de vaga; janela semanal declarada.

É proibido exibir profissional incompatível com rótulo "talvez atenda" ou equivalente. É proibido usar a escassez de resultados como argumento de venda de assinatura para a profissional.

#### **31.2 Limite computacional**

Máximo de quatro reavaliações do conjunto, com teto de tempo de resposta de 3 segundos. Ultrapassado o teto, o sistema retorna o melhor conjunto parcial obtido, com aviso de busca parcial e opção de refinar. Nunca retorna tela vazia nem erro genérico. Cada passo reaproveita o conjunto já avaliado nos campos rígidos e reavalia apenas o campo efetivamente relaxado.

Perda residual declarada: em bases muito densas, o resultado parcial pode não conter a profissional de melhor pontuação global. A perda é aceita em troca de nunca exibir tela vazia, e o contratante pode refinar a busca.

---

### **32. Governança da Busca**

| Obrigação | Definição |
| :---- | :---- |
| Publicidade dos critérios | Os quatro fatores e seus pesos são publicados na página institucional de critérios. Alteração exige registro de autor, data e justificativa, parecer jurídico sobre impacto trabalhista e aviso prévio de 30 dias às assinantes por e-mail e pelo mural. A página é atualizada no instante exato da entrada em vigor |
| Auditabilidade | Toda busca registra, de forma amostrada, os quatro fatores e a pontuação de cada resultado, permitindo reconstruir a ordem exibida. Auditoria trimestral compara a ordem reconstruída com a fórmula publicada. Divergência é defeito bloqueante e gera incidente com responsável nomeado |
| Simetria verificável | Teste automatizado percorre todos os filtros e confirma a existência do campo correspondente no cadastro da profissional. Filtro sem par é defeito bloqueante de publicação |
| Neutralidade de segurança | Nenhum campo rígido pode ser desativado, afrouxado ou tornado configurável por plano, por nível, por campanha comercial ou por decisão administrativa individual |
| Vedação de indução | É proibido ordenar, destacar ou notificar de modo a induzir aceite de serviço, pressionar por disponibilidade ou penalizar exercício de autonomia |
| Vedação de leilão | Nenhuma tela exibe valores ofertados por outras profissionais para o mesmo pedido, nem ordena candidatas por preço |
| Coeficientes da calculadora | Os coeficientes de tempo usados na sugestão de faixa são fixos, genéricos e publicados. É proibido derivá-los de médias ou agregados de outras profissionais e é proibido variá-los por região |
| Revisão jurídica periódica | Parecer trimestral avalia se a ordenação passou a configurar indução econômica de comportamento. Parecer desfavorável obriga redução do peso do plano ou substituição do fator por critério não comportamental, com aviso prévio de 30 dias |

#### **32.1 Indicadores-zero monitorados**

Qualquer valor acima de zero gera incidente interno com responsável nomeado e bloqueio de nova publicação até a correção.

| Indicador | Limiar |
| :---- | :---- |
| Falso positivo técnico em campo rígido | 0 |
| Relaxamento de campo rígido em qualquer passo | 0 |
| Filtro de busca sem campo correspondente declarado | 0 |
| Filtro ou ordenação por característica pessoal protegida | 0 |
| Vazamento de dados entre as duas aplicações | 0 |
| Vazamento de dados entre imóveis do mesmo contratante | 0 |
| Uso de medida de prontidão na ordenação, sob qualquer nomenclatura | 0 |
| Soma dos pesos publicados diferente de 100% | 0 |
| Divergência entre a ordem publicada e a executada | 0 |
| Notificação de solicitação fora da janela declarada | 0 |
| Exibição de valor ofertado por outra profissional para o mesmo pedido | 0 |

#### **32.2 Métricas de qualidade da busca**

| Métrica | Meta | Natureza |
| :---- | :---- | :---- |
| Falso negativo: profissional qualificada excluída indevidamente | Abaixo de 10% | Qualidade técnica |
| Buscas sem resultado após os quatro passos | Abaixo de 5% | Densidade de oferta |
| Tempo de resposta da busca | Até 3 segundos | Desempenho |
| Recontratação do mesmo par em 30 dias | Igual ou acima de 40% | Utilidade percebida |

---

### **33. Constantes desta Parte**

| Constante | Valor |
| :---- | :---- |
| Peso do Nível de Destaque | 35% |
| Peso da avaliação | 30% |
| Peso do perfil completo | 20% |
| Peso da distância | 15% |
| Limiar de avaliações para exibição e para peso pleno | 3 |
| Valor neutro abaixo do limiar de avaliações | 0,5 |
| Valor do Nível 1 na escala do fator | 0,0 |
| Valor do Nível 2 na escala do fator | 0,7 |
| Valor do Nível 3 na escala do fator | 1,0 |
| Blocos que compõem o perfil completo | 7 |
| Degraus de ampliação de raio | 5 km, 10 km, 15 km |
| Teto de ampliação de raio | 15 km sobre o raio original |
| Teto de ampliação de data | 7 dias seguintes |
| Máximo de reavaliações do conjunto | 4 |
| Teto de tempo de resposta da busca | 3 segundos |
| Aviso prévio de alteração de pesos ou coeficientes | 30 dias |
| Periodicidade da auditoria de aderência | Trimestral |
| Guarda dos registros amostrados de fatores de busca | 12 meses |

---

### **34. Critérios de Aceite desta Parte**

| # | Cenário | Resultado exigido |
| :---- | :---- | :---- |
| 1 | Imóvel de madeira solicitado a profissional sem D1 | Não aparece e não recebe pedido. Contratante não consegue ajustar o filtro |
| 2 | Vidros acima de 2 metros a profissional sem D2 | Item desabilitado; se insistido, pedido bloqueado |
| 3 | Cera em piso cujo tipo não foi declarado | Item bloqueado |
| 4 | Cera com máquina apenas no imóvel | Item habilitado, com aviso obrigatório a ambas as partes antes da confirmação |
| 5 | Móvel de 90 quilos contra limite declarado de 60 | Item bloqueado. Nenhuma menção a equipe em qualquer tela |
| 6 | Dedetização a profissional sem os três elementos de habilitação | Não aparece |
| 7 | Imóvel com animais circulando a profissional que só atende com animais em outro cômodo | Não aparece |
| 8 | Data pedida sem janela compatível | Não aparece naquele resultado |
| 9 | Solicitação enviada fora do horário da janela, para data compatível | Profissional elegível; nenhuma notificação naquele momento; prazo iniciando no primeiro momento elegível |
| 10 | Contratante fornece insumos e profissional prefere levar os dela | Aparece com aviso; pontuação inalterada; nenhum registro negativo |
| 11 | Faixa pretendida abaixo da publicada | Aparece com aviso de possível contraproposta; pontuação inalterada |
| 12 | Perfil com duas avaliações | Nota não exibida; fator de avaliação em 0,5; pontuação calculada sem prejuízo |
| 13 | Profissional declara "não atendo com animais" e "não trabalho acima de 2 metros" | Blocos de capacidades e de convivência contam como completos; pontuação de perfil igual à de quem respondeu positivamente |
| 14 | Gratuita excelente e próxima contra assinante mediana e distante | Gratuita aparece acima, conforme o exemplo aritmético de 64,00 contra 56,00 |
| 15 | Duas profissionais com pontuação idêntica | Desempate por distância, depois número de avaliações, depois sorteio estável. Mesma busca no mesmo dia reproduz a mesma ordem |
| 16 | Inspeção da fórmula executada | Quatro fatores; soma 100%; nenhuma medida de prontidão, recusa, faturamento, contador ou tempo por tarefa |
| 17 | Busca sem resultado na região imediata | Ampliação de raio em degraus, com texto obrigatório; nunca tela vazia |
| 18 | Zero resultados após ampliação de raio | Ampliação de data dentro das janelas declaradas; janela semanal nunca alargada |
| 19 | Zero resultados após ampliação de data | Relaxamento apenas de preferências avisáveis; todos os rígidos intactos |
| 20 | Zero resultados após o terceiro passo | Sugestão de remover extras opcionais com escolha explícita; travas técnicas dos itens mantidos preservadas |
| 21 | Zero resultados após os quatro passos | Lista de espera, sugestão de pedido em aberto quando ativo, explicação dos campos que causam escassez |
| 22 | Tentativa de relaxar capacidade técnica ou limite físico | Rejeitada em qualquer passo, sob qualquer justificativa |
| 23 | Base densa com busca acima de 3 segundos | Retorno do melhor conjunto parcial com aviso de busca parcial e opção de refinar; nunca erro genérico |
| 24 | Percurso automatizado de todos os filtros | Zero filtro sem campo correspondente declarado no cadastro da profissional |
| 25 | Inspeção da matriz cruzada | Zero linha de equipe, visita técnica, antecedentes, instruções de acesso, fotos do imóvel, clube externo ou prontidão |
| 26 | Reconstrução de amostra de buscas reais | Ordem reconstruída idêntica à exibida; zero divergência em relação à fórmula publicada |
| 27 | Alteração aprovada de peso | Aviso prévio de 30 dias por e-mail e mural; página atualizada no instante exato da entrada em vigor, nunca antes nem depois |
| 28 | Gestor tenta desativar campo rígido para uma campanha comercial | Ação inexistente na interface e no servidor |
| 29 | Escassez de resultados em região | Nenhuma mensagem à profissional sugerindo que assinar resolveria a escassez |
| 30 | Pedido em aberto com candidaturas (quando ativo) | Nenhuma tela exibe valor de outra candidata; nenhuma ordenação por preço |

---

## **PARTE 5 — SOLICITAÇÕES, CONVERSA, ACORDO, CONCLUSÃO, PAGAMENTO E LISTA PRIVADA DE TAREFAS**

### **35. Solicitações**

#### **35.1 Composição da solicitação**

O contratante envia até 3 solicitações simultâneas para o mesmo horário. Cada solicitação contém:

| Bloco | Conteúdo |
| :---- | :---- |
| Serviço | Tipo de limpeza escolhido e/ou serviços secundários, com as sub-perguntas respondidas e quantidades |
| Extras | Ambientes, superfícies e pisos selecionados, com as travas técnicas já validadas |
| Prioridades | Cômodos marcados como prioritários ou secundários, quando há limpeza, com aceite explícito da regra de prioridades |
| Data e janela | Data pretendida, janela, duração pretendida e datas alternativas opcionais |
| Orçamento pretendido | Faixa que o contratante pretende pagar e aceitação de deslocamento |
| Retrato do imóvel | Características físicas e preferências de insumos, sem endereço exato |
| Convivência | Animais, presença de crianças ou idosos, regra de acesso de condomínio, vaga |

Não existe etapa de envio de imagens do imóvel. A tela informa: "Se desejar, envie fotos dos ambientes diretamente à profissional pelo aplicativo de mensagem de sua preferência. A plataforma não armazena fotos do seu imóvel."

Não existe campo de preferência por visita técnica. Visitas prévias são combinado privado entre as partes, tratado apenas por texto estático nas telas de solicitação e de acordo.

#### **35.2 Limites e cotas**

| Limite | Valor | Comportamento ao atingir |
| :---- | :---- | :---- |
| Solicitações simultâneas por pedido | 3 profissionais | Não é possível enviar a quarta para o mesmo horário |
| Solicitações abertas de contratante novo | 3 | Sobe para 10 após o primeiro acordo concluído sem divergência declaratória registrada |
| Solicitações recebidas por mês no plano gratuito | 3 | A quarta não é entregue. O contratante vê aviso neutro de indisponibilidade temporária daquela profissional e sugestão de alternativas compatíveis. A profissional vê aviso agregado de limite atingido, sem identificação de quem enviou e sem registro individual do pedido não entregue |
| Solicitações recebidas no plano pago | Ilimitadas | — |
| Compromissos com clientes próprios | Ilimitados em qualquer plano | Não consomem cota de solicitações |

Ao confirmar uma profissional, as demais solicitações abertas para aquele horário são liberadas automaticamente, com aviso neutro às duas partes e sem identificar qual foi escolhida.

#### **35.3 Prazo de resposta**

O prazo inicia no primeiro momento elegível de notificação, nunca no instante do envio, conforme a distinção estabelecida na Parte 3. Dura 24 horas contadas nesse regime, ou até 2 horas antes do início da janela contratada, o que ocorrer primeiro. O cômputo pausa entre 21h e 8h. A antecedência mínima declarada pela profissional, nunca inferior a 2 horas, impede pedidos cujo prazo não poderia correr.

Após 12 horas sem resposta, contadas no mesmo regime, o contratante pode desistir e redirecionar a solicitação a outra profissional compatível, sem consumir cota.

Expiração não é recusa. Não gera multa, bloqueio, suspensão, perda de posição, redução de visibilidade nem registro negativo persistente.

#### **35.4 Opções de resposta da profissional**

| Opção | Comportamento |
| :---- | :---- |
| Aceitar | Confirma escopo, data, janela e faixa. Gera proposta para aceite do contratante |
| Recusar | Um toque, sem justificativa obrigatória |
| Contrapropor | Novo horário, nova faixa ou novo escopo. Máximo de 2 rodadas por solicitação |
| Deixar expirar | Nenhuma ação. Extingue a solicitação sem consequência |

A contraproposta é sempre apresentada ao contratante como proposta a aceitar, nunca como alteração automática do pedido. O contratante pode aceitar, recusar ou desistir a qualquer momento.

#### **35.5 Recusa e ausência de inventário**

Recusa é um toque, sem justificativa obrigatória, sem penalidade financeira, sem bloqueio, sem suspensão e sem impacto em nota, visibilidade, nível ou acesso futuro. O motivo, se informado voluntariamente, é privado e usado apenas em estatística anônima agregada.

A recusa extingue a transação no ato. O registro existe apenas enquanto a solicitação está viva, para permitir a comunicação às partes, e é eliminado em até 90 dias. **Não existe tabela, relatório ou repositório de histórico de recusas mantido por prazo longo.** Não existe contagem individual de recusas persistida além de 90 dias, em nenhuma superfície, inclusive administrativa.

#### **35.6 Liquidez do funil**

A única métrica de acompanhamento do fluxo de solicitações é agregada e anônima: proporção de solicitações que receberam desfecho — aceite, recusa ou contraproposta — antes da expiração, apurada sobre a base inteira em janela móvel de 30 dias.

Vedações desta métrica: nunca é desagregada por profissional; nunca é exibida a profissional, a contratante ou em qualquer superfície pública; nunca integra a ordenação; nunca gera meta, pressão ou notificação; nunca é retida além de 90 dias. É proibido nomeá-la, rotulá-la ou grafá-la como medida de taxa, velocidade ou prontidão de resposta, em qualquer artefato, inclusive interno.

---

### **36. Conversa Entre as Partes**

#### **36.1 Abertura e duração**

A conversa é liberada a partir da solicitação e permanece aberta por 30 dias após a sessão. Não há filtragem, bloqueio ou mascaramento de contatos. Compartilhar telefone, combinar por aplicativo externo ou negociar fora da plataforma não é infração e não gera punição.

A única exceção é a ocultação protetiva de nome completo e telefone em cancelamento anterior à data da sessão, descrita na Parte 2. Nesse caso a conversa passa a modo somente leitura, com nome de exibição, e o evento é silencioso.

#### **36.2 Conteúdo permitido**

**A conversa transporta exclusivamente texto.** Não existe componente de anexo, envio de imagem, documento, arquivo, áudio ou comprovante. Não existe botão de anexar em nenhuma das duas aplicações.

Comprovantes de transferência, imagens de ambientes e qualquer documento que as partes queiram trocar circulam por canal externo, sob responsabilidade delas. A plataforma não recebe, não transmite e não armazena esses arquivos.

#### **36.3 Vedação de credenciais na conversa**

Aviso fixo, exibido na abertura da conversa e persistente no topo: "Não envie senhas, códigos de portaria, chaves ou instruções de acesso por aqui. Combine a entrada no imóvel pelo aplicativo de mensagem ou por ligação."

Bloqueio automático: sequências que aparentem credencial de acesso — códigos numéricos curtos acompanhados de palavras como senha, portaria, fechadura, chave, código, trinca — são bloqueadas antes do envio, com orientação de reescrita e indicação do canal externo. O conteúdo bloqueado não é gravado, não é transmitido e não é retido em nenhuma forma.

O bloqueio é heurístico e assume perda residual declarada: credenciais digitadas em formato livre não detectável podem passar. A mitigação é o aviso permanente e a cláusula do acordo, não a promessa de detecção total. É proibido criar campo estruturado para credencial em qualquer superfície como alternativa ao bloqueio.

#### **36.4 Retenção**

Mensagens são eliminadas 90 dias após a conclusão ou o cancelamento do atendimento, conforme o gatilho definido na seção 38. Não existe guarda de conversas por prazo longo sem denúncia.

Havendo denúncia formal registrada antes do prazo, as mensagens daquele par específico são preservadas pelo tempo necessário à apuração, com registro do motivo, acesso restrito e trilha auditada de cada consulta. A preservação é excepcional, nominal e nunca se estende a outras conversas.

Registros de acesso ao sistema, distintos do conteúdo das conversas, seguem o prazo legal de 6 meses.

---

### **37. Acordo Digital**

#### **37.1 Natureza e disponibilidade**

Documento gerado a partir da proposta aceita, assinado eletronicamente pelas duas partes por aceite registrado. Disponível em todos os planos, inclusive no gratuito. Instrumento de proteção jurídica não é item de plano pago.

Existe exclusivamente entre contas da plataforma. Compromissos com clientes próprios são registrados como sessão privada externa, descrita na Parte 6, e não geram acordo bilateral.

#### **37.2 Cláusulas obrigatórias**

| # | Cláusula | Conteúdo |
| :---- | :---- | :---- |
| 1 | Identificação das partes | Contratante pessoa física ou jurídica; profissional autônoma ou microempreendedora. Registro factual do estado de conferência documental de cada parte, informando expressamente quando a identidade documental da profissional não foi conferida |
| 2 | Descrição do serviço | Em linguagem comum. Para limpeza: tipo, extras com quantidades, travas atendidas e regra de prioridades. Para serviços secundários: descrição estruturada conforme as sub-perguntas, incluindo confirmação de responsável legal para menores e declaração de habilitação nos serviços regulados |
| 3 | Local, data e duração | Endereço do imóvel, data, janela e duração estimada, identificada como estimativa |
| 4 | Valor e quitação | Valor total combinado, meio de pagamento e momento único "ao término da sessão". Ratificação expressa de inexistência de retenção, custódia, divisão ou garantia financeira pela plataforma. Aviso obrigatório: "A plataforma não custodia valores e não recomenda transferências financeiras prévias ao comparecimento da profissional" |
| 5 | Insumos e equipamentos | Responsabilidade de cada parte. Quando a compatibilidade de piso se apoia apenas no equipamento do imóvel, cláusula de dependência com ciência de ambas as partes sobre a necessidade de conferir modelo e produto no local |
| 6 | Política de cancelamento | Texto estruturado livre de cada parte, com as condições que elas próprias definiram |
| 7 | Acesso ao imóvel | Regras de condomínio e portaria, animais, presença de terceiros. Declaração expressa: "As instruções de entrada no imóvel — senhas, códigos, chaves — não são coletadas nem guardadas pela plataforma. As partes as trocam diretamente pelo canal que preferirem. Se o condomínio exige liberação prévia, as partes combinam diretamente quem será informado à portaria; a plataforma não registra visitantes nem acompanhantes" |
| 8 | Imagens do imóvel | "Qualquer registro fotográfico do imóvel é feito pelas partes por seus próprios meios, fora da plataforma, que não solicita, não recebe e não armazena imagens do imóvel" |
| 9 | Ausência de vínculo | Inexistência de vínculo empregatício entre as partes e com a plataforma, que atua exclusivamente como fornecedora de software e não é parte na prestação do serviço |
| 10 | Limites da plataforma | A plataforma não garante qualidade, pontualidade ou resultado; não realiza pagamento por danos ou prejuízos; não decide quem tem razão em desacordos; não define preço |
| 11 | Tratamento de contato | Ciência de que nome completo e telefone voltam a ser ocultados da interface do contratante em cancelamento anterior à data da sessão, e de que o registro interno do vínculo é preservado pelo prazo legal para eventual apuração de denúncia |
| 12 | Natureza das declarações técnicas | Ciência de que as capacidades técnicas são autodeclarações da profissional, sem certificação, validação presencial de aptidão ou fornecimento de equipamento pela plataforma |
| 13 | Foro, dados e direitos | Foro eleito, resumo do tratamento de dados e canal de direitos acessível sem conta |

As cláusulas estruturais 1 a 13 são imutáveis e travadas no sistema em todos os planos. A personalização disponível ao assinante pago restringe-se exclusivamente ao texto da Cláusula 6 (Política de cancelamento) e às descrições operacionais de escopo da Cláusula 2, vedada qualquer alteração que introduza sinal antecipado, cobrança prévia ou responsabilidade da plataforma.

Ausências estruturais do acordo: não existe cláusula, campo, anexo ou parâmetro de sinal antecipado, entrada, percentual de adiantamento ou recebimento parcial antes do término. Não existe registro de visita técnica, taxa de visita ou desfecho de encontro prévio. Não existe lista nominal de acompanhantes. Não existe autorização de hospedagem de imagens.

#### **37.3 Aceite eletrônico**

O aceite registra: data, hora, origem de rede, identificador do aparelho, versão do documento, resumo criptográfico do conteúdo e código de confirmação enviado ao telefone confirmado da conta. As partes declaram expressamente aceitar este meio como prova.

Não é certificado digital qualificado. A força probatória decorre do aceite mútuo do meio. A limitação é declarada no próprio documento, em linguagem comum.

#### **37.4 Versionamento e guarda**

Qualquer alteração de escopo, data, valor ou condição gera nova versão e novo aceite bilateral. Versões anteriores permanecem acessíveis às duas partes. Marcar itens na lista privada de tarefas não constitui alteração de acordo e não gera nova versão.

Download em formato de documento pelas duas partes, disponível durante todo o prazo de guarda legal de 5 anos após a conclusão, inclusive após cancelamento de assinatura ou exclusão de conta.

#### **37.5 Alteração de escopo descoberta no local**

Divergência entre o declarado e o encontrado no imóvel — equipamento incompatível, quantidade maior de itens, superfície diferente — é alteração de escopo. Resolve-se por nova versão do acordo com novo aceite bilateral, ou por composição direta entre as partes por canal externo. Nunca por punição de conta, nunca por arbitragem da plataforma, nunca por registro negativo de reputação.

---

### **38. Conclusão do Atendimento**

Esta seção define o gatilho que aciona todos os relógios do ciclo pós-serviço. Sem ele, prazos de avaliação, de retenção de conversa e de elegibilidade do contador ficariam indefinidos.

#### **38.1 Gatilho de conclusão**

| Via | Regra |
| :---- | :---- |
| Declaração bilateral | Qualquer das partes pode declarar a conclusão a partir do início da janela contratada. Quando ambas declaram, o atendimento é concluído no instante da segunda declaração |
| Conclusão automática | Na ausência de declaração bilateral, o atendimento é concluído automaticamente 24 horas após o fim da janela contratada |
| Suspensão da conclusão automática | Havendo cancelamento registrado ou divergência declaratória de pagamento aberta, a conclusão automática não ocorre até a resolução ou o encerramento do prazo de composição |
| Antecipação | A declaração bilateral antecipada prevalece sobre a automática. Vale o que ocorrer primeiro |

A conclusão é registro de encerramento do ciclo, não atestado de qualidade. Declarar concluído não significa aprovar o resultado, não homologa itens da lista de tarefas e não constitui garantia de conformidade. A tela informa isso em linguagem comum antes da confirmação.

Não usar a declaração não prejudica ninguém: a conclusão automática produz exatamente os mesmos efeitos, sem penalidade, sem perda de nota, sem redução de visibilidade e sem efeito em plano.

#### **38.2 Relógios que partem da conclusão**

| Relógio | Prazo | Marco inicial |
| :---- | :---- | :---- |
| Avaliação bilateral cega | 7 dias | Conclusão declarada ou automática, o que ocorrer primeiro |
| Eliminação das mensagens da conversa | 90 dias | Conclusão ou cancelamento, o que ocorrer primeiro |
| Visibilidade de nome completo e telefone | 30 dias | Data da sessão, com ocultação antecipada em cancelamento anterior |
| Elegibilidade do contador público de clientes atendidos | Imediata | Conclusão do atendimento |
| Guarda do acordo | 5 anos | Conclusão |
| Composição de divergência de pagamento | 5 dias | Registro da divergência |

#### **38.3 Estados do atendimento**

| Estado | Entrada | Saída |
| :---- | :---- | :---- |
| Confirmado | Aceite bilateral do acordo | Início da janela, cancelamento, ou declaração de conclusão |
| Em execução | Início da janela contratada, ou declaração de início por qualquer das partes | Declaração de conclusão, cancelamento, ou fim da janela |
| Concluído | Declaração bilateral ou conclusão automática | Avaliado, ou encerrado sem avaliação após 7 dias |
| Cancelado antes da sessão | Cancelamento por qualquer das partes ou por força maior, antes da data | Estado terminal. Oculta contato em até 60 segundos |
| Cancelado após início da janela | Cancelamento registrado depois do horário inicial da janela combinada | Estado terminal. Contato permanece pelo prazo padrão |
| Não comparecimento | Declaração de qualquer das partes, confirmada pela outra ou não contestada em 48 horas | Estado terminal. Aplica-se a política civil combinada, sem efeito de reputação |
| Avaliado | Ambas as partes avaliam, ou encerra o prazo de 7 dias | Estado terminal |

Não comparecimento e cancelamento não geram sanção de conta para nenhuma das partes. Geram registro do ocorrido e aplicação da política de cancelamento que elas próprias escreveram no acordo. A plataforma não cobra, não multa e não decide quem deve pagar.

#### **38.4 Ausências estruturais da execução**

Não existe registro de horário de entrada ou saída, cronômetro de execução, captura de coordenadas geográficas, cerca virtual, rastreamento contínuo, medição de tempo por tarefa ou cálculo de ritmo. Não existe botão de iniciar ou encerrar jornada. Não existe foto de execução hospedada.

---

### **39. Pagamento Direto e Quitação Declaratória**

#### **39.1 Exibição da chave e do valor**

A chave de pagamento instantâneo cadastrada pela profissional é exibida ao contratante somente após acordo confirmado, e apenas quando esse meio estiver entre os escolhidos.

| Elemento | Regra |
| :---- | :---- |
| Valor | Exibido em destaque tipográfico, corpo de 24 pontos ou mais, em negrito, imediatamente acima da chave |
| Instrução fixa | "Transfira exatamente este valor no aplicativo do seu banco antes de confirmar o pagamento." |
| Chave | Texto plano, sem formatação de código |
| Botão | "Copiar Chave", nativo do aparelho, com confirmação visual e retorno tátil quando disponível |
| Vedação absoluta | Nenhum código de pagamento, imagem de código de barras ou de resposta rápida, sequência copiável de pagamento, carga de pagamento ou link direto para aplicativo bancário é gerado em qualquer ponto das aplicações |

A transação ocorre fora da plataforma, no aplicativo da instituição financeira do contratante, soberana e direta entre as partes. Cabe ao contratante abrir seu banco, colar a chave e digitar o montante.

Demais meios — dinheiro ou espécie, transferência bancária tradicional, cartão em maquininha própria da profissional — seguem o mesmo regime declaratório. O campo de meio de pagamento é informativo. A plataforma não fornece maquininha, não intermedia cartão e não desaconselha nem pune qualquer desses meios.

#### **39.2 Confirmação declaratória**

O contratante aciona "Pagamento Realizado". A profissional aciona "Pagamento Confirmado".

| Estado | Significado |
| :---- | :---- |
| Aguardando | Nenhuma das partes declarou |
| Contratante marcou realizado | Apenas o contratante declarou |
| Profissional marcou confirmado | Apenas a profissional declarou |
| Confirmado por ambos | Ambas declararam. Estado terminal |
| Divergência declaratória | Uma afirma ter pago e a outra nega |

A confirmação é integralmente declaratória. Não há verificação bancária, conciliação, consulta a instituição financeira ou conferência de comprovante. A plataforma não sabe se o dinheiro chegou e não afirma que sabe.

Não existe upload, trânsito ou armazenamento de comprovante em nenhuma superfície. Se as partes quiserem trocar comprovantes, fazem-no por canal externo.

#### **39.3 Divergência declaratória**

Divergência mantida por mais de 48 horas gera aviso a ambas as partes, com orientação de composição direta e prazo de 5 dias para que registrem o desfecho, se quiserem.

| O que a plataforma faz | O que a plataforma nunca faz |
| :---- | :---- |
| Comunica a divergência às duas partes | Abrir chamado de pendência de pagamento |
| Oferece texto de orientação para composição direta | Auditar comprovante ou conferir valor |
| Registra o desfecho se as partes o informarem | Bloquear, restringir ou suspender conta de contratante por inadimplência declarada |
| Mantém o registro transitório pelo prazo de composição | Decidir quem tem razão |
| Preserva evidências apenas se houver denúncia formal de conduta abusiva | Cobrar em nome da profissional |

Não existe restrição de novas solicitações por inadimplência. Não existe equivalente punitivo para a profissional. O registro da divergência é transitório, serve apenas à comunicação entre as partes e é eliminado após o encerramento do prazo de composição, salvo denúncia formal registrada.

#### **39.4 Vedações financeiras absolutas**

A plataforma nunca emite cobrança em nome da profissional, nunca retém, divide, garante, custodia ou opera sinal antecipado. Não existe carteira digital, saldo, comissão sobre serviço ou taxa de conexão. Não existe campo de percentual de adiantamento em nenhuma entidade, tela ou minuta.

O pagamento da assinatura de software é a única transação financeira em que a plataforma é recebedora.

---

### **40. Segurança no Atendimento**

O bloco oferece exclusivamente dois recursos. Nenhum se apresenta como seguro, proteção financeira ou assistência.

#### **40.1 Compartilhar chegada**

Gera mensagem de texto contendo o endereço da sessão e o horário previsto, para envio manual da profissional por aplicativo de mensagem nativo do aparelho.

| Regra | Definição |
| :---- | :---- |
| Envio | Sempre manual. A profissional aciona o botão, o seletor nativo de contatos do aparelho abre, ela escolhe o destinatário e confirma no aplicativo de mensagem |
| Armazenamento de contatos | **Nenhum contato de confiança é cadastrado, armazenado, importado ou lembrado pela plataforma.** Não existe lista, campo, agenda ou histórico de destinatários. Cada acionamento abre o seletor nativo do zero |
| Conteúdo | Apenas endereço da sessão e horário previsto. Nenhum dado da lista de tarefas, de recomendações, de carteira ou de terceiros |
| Rastreio | Não existe rastreamento contínuo, cerca virtual ou atualização de posição |
| Disponibilidade | Também para compromissos com clientes próprios, usando o endereço privado da ficha do cliente |

#### **40.2 Denúncia posterior ao fato**

Denúncia de assédio, ameaça, cárcere ou conduta abusiva aciona fluxo prioritário com resposta humana em até 24 horas úteis, bloqueio cautelar bilateral de novos acordos entre as partes como medida de segurança sem juízo de mérito, oferta de canais públicos de denúncia e preservação de evidências.

Atua exclusivamente após o fato ou em prevenção planejada. Não é canal de socorro durante ocorrência em andamento.

#### **40.3 Ausência de dever de intervenção**

Não existe alerta de emergência, botão de discagem facilitada, promessa de socorro, mediação de conflito em curso ou contato com forças de segurança em nome dos usuários.

Em situação de violência ou dano relatada em tempo real, o sistema exibe mensagem estática e despersonalizada: "Em caso de emergência, acione diretamente a Polícia Militar (190) ou o SAMU (192). A plataforma não presta serviço de emergência nem intervém em situações de risco."

Nenhum operador tenta diligência, mediação ou contato com autoridades. O suporte opera exclusivamente como canal técnico e funcional do software.

---

### **41. Lista Privada de Tarefas**

Ferramenta estritamente unilateral e privada da profissional, de apoio à execução presencial. Existe em dois formatos lógica e funcionalmente segregados, sem estrutura compartilhada, sem consulta cruzada e sem rota comum.

#### **41.1 Card do dia**

Na data corrente, o card "Serviço de Hoje" aparece no topo da tela inicial da ALIADA, listando em ordem cronológica os acordos confirmados ou em execução e os compromissos com clientes próprios agendados ou em execução.

Cada linha exibe rótulo de origem visualmente distinto: "Cliente ZELO" ou "Cliente próprio". Ao abrir qualquer sessão, cabeçalho fixo identifica o cliente e o imóvel. Alertas, restrições e tarefas nunca se misturam entre imóveis distintos.

Texto na primeira abertura de compromisso com cliente próprio: "Este é um cliente seu, fora do ZELO. O registro é privado e não gera avaliação nem contador público."

#### **41.2 Dois formatos**

| Atributo | Formato 1 — Acordo ZELO | Formato 2 — Cliente Próprio |
| :---- | :---- | :---- |
| Vínculo | Exclusivamente a um acordo. Um para um | Exclusivamente a um compromisso com cliente próprio e à ficha desse cliente. Um para um |
| Endereço de acesso | `/aliada/checklist-acordo/{identificador}` | `/aliada/checklist-privado/{identificador}` |
| Origem do conteúdo | Acordo Digital, preferências e perfil do imóvel | Ficha privada do cliente próprio e anotações da profissional |
| Editabilidade do escopo | Somente leitura. O escopo vem do acordo | Integralmente editável pela profissional |
| Regra de prioridades | Bilateral, conforme o acordo | Inexistente. A profissional organiza livremente |
| Estrutura de seções | Alertas da casa → Prioritários → Secundários → Notas privadas | Mesma arquitetura, alimentada pelas anotações dela |
| Compartilhamento | Não compartilhável | Não compartilhável como documento oficial da plataforma |

Estrutura das seções, comum aos dois formatos:

| Seção | Conteúdo | Comportamento |
| :---- | :---- | :---- |
| 1 — Alertas da casa | Produtos proibidos, restrições de insumos, itens e cômodos em que não mexer, animais, presença de crianças ou idosos, quem fornece os insumos, equipamentos disponíveis | Não marcável. Exibição destacada e persistente durante toda a sessão |
| 2 — Prioritários | Cômodos e extras marcados como prioritários | Marcável |
| 3 — Secundários | Cômodos marcados como secundários | Marcável, visualmente separado dos prioritários |
| 4 — Notas privadas | Texto livre opcional para lembretes próprios daquela sessão | Estritamente privado. Nunca gravado em memória do aparelho |

#### **41.3 Regras vinculantes comuns**

| Regra | Definição |
| :---- | :---- |
| Vínculo exclusivo | Cada lista pertence a exatamente um vínculo. Nunca dois, nunca nenhum, nunca cruzado entre formatos. Tentativa de gravar duplo vínculo, nenhum ou cruzado é rejeitada no servidor e no banco |
| Ausência de tempo | Não existe marca de tempo individual por item, cálculo de velocidade, agregação de produtividade ou taxa de conclusão. Apenas estado marcado ou não marcado |
| Ausência de credenciais | O conteúdo nunca contém instruções de acesso, senhas, códigos ou chaves. Esses dados não existem na plataforma |
| Imutabilidade do combinado | Marcar, desmarcar ou anotar não altera o acordo nem o combinado do compromisso próprio, não gera nova versão e não modifica escopo |
| Privacidade absoluta | Visível apenas à profissional. Nunca exposto ao contratante, à administração ou a algoritmos de ordenação |
| Ausência de homologação | Não existe fluxo em que o contratante assine, homologue ou ateste a entrega de itens. Não existe botão de aprovação de tarefas para o contratante |
| Notas privadas | Nunca gravadas em memória do aparelho, temporária ou persistente |
| Isolamento do Formato 2 | Telefone e endereço do cliente próprio nunca sofrem busca ou correspondência automática contra a base de contratantes ou de imóveis. Nunca há alerta de coincidência, sugestão de vínculo, indicação de perfil existente ou convite de cadastro, mesmo quando os dados coincidem exatamente com os de um contratante real. Nenhum disparo é enviado ao telefone do cliente |

#### **41.4 Persistência local das marcações**

O estado das marcações durante a sessão é preservado em memória persistente não pessoal do navegador, isolada por aplicação.

| Aspecto | Definição |
| :---- | :---- |
| Conteúdo permitido | Exclusivamente os identificadores da lista, a estrutura genérica dos itens do dia (identificação do item, seção e rótulo operacional padrão de catálogo/insumo sem dados pessoais), e o estado marcado ou não marcado. Mantém-se vedação absoluta de gravar nome do cliente, endereço, telefone, notas privadas, valores ou credenciais |
| Conteúdo proibido | Nome de cliente, endereço, telefone, notas privadas, valores, credenciais, qualquer imagem e qualquer registro de tempo |
| Apagamento | Automático e imediato após confirmação de salvamento no servidor para aquele item |
| Validade máxima | 24 horas. Após esse prazo sem confirmação, o estado local é descartado e a aplicação informa que as marcações não foram salvas |
| Troca de usuária | Ao sair da conta ou trocar de usuária no mesmo aparelho, todo estado local é apagado |
| Indicador | Aviso discreto e persistente "Marcações ainda não salvas", com contagem de itens pendentes, enquanto houver item não confirmado |
| Natureza | Não constitui banco de dados de negócio nem fila de operações. Não permite nenhuma ação além de marcar e desmarcar |

Justificativa: em aparelhos de entrada com 1 a 2 gigabytes de memória, abrir a câmera nativa ou alternar de aplicativo frequentemente encerra o processo do navegador, destruindo a memória temporária. A persistência não pessoal elimina a perda de marcações sem reintroduzir dado sensível no aparelho. No Formato 1 (Acordo ZELO), apenas os rótulos mapeados do catálogo estático (blocos A–E e B1–B15) são exibidos offline a partir do bundle da aplicação. No Formato 2 (Cliente Próprio), o rótulo digitado pela profissional só é preservado localmente após passar pelo mesmo filtro heurístico de bloqueio de credenciais, endereços e telefones aplicado à conversa, mantendo-se validade rígida de 24 horas e limpeza integral no logout.

Perda residual declarada: limpeza manual dos dados do navegador, ou mais de 24 horas sem qualquer conexão bem-sucedida, descartam marcações não confirmadas. Perda aceita, com aviso explícito.

#### **41.5 Detecção real de conectividade e reconciliação**

O indicador de conexão do aparelho é tratado como pista, nunca como prova.

| Regra | Definição |
| :---- | :---- |
| Abortamento | Toda tentativa de sincronização sem resposta é cancelada automaticamente após 5 segundos, exibindo "Sem conexão com a internet. Conecte-se para continuar." sem travar a tela |
| Navegação | Permanece possível. O que já está carregado continua legível |
| Nova tentativa | Por ação explícita em "Tentar novamente", ou ao detectar mudança de rede, com intervalo mínimo de 15 segundos entre tentativas automáticas |
| Preservação | O abortamento não perde marcações. Permanecem guardadas localmente e são reenviadas na próxima tentativa bem-sucedida |
| Reconciliação | O servidor é a referência. Marcações locais não confirmadas são reenviadas. Havendo divergência para o mesmo item, prevalece o estado mais recente informado pela profissional, com aviso discreto |
| Escopo da reconciliação | Restrito ao estado marcado ou não marcado de itens da lista. Não existe resolução de conflito sobre qualquer outro objeto |

Todas as demais ações com efeito jurídico ou econômico — aceitar, recusar, contrapropor, confirmar acordo, declarar pagamento, enviar mensagem — exigem conexão ativa e bloqueiam com retorno visual imediato quando ela não existe. Não há fila de escrita transacional.

#### **41.6 Encerramento**

Ao término do atendimento, a lista permanece no histórico privado da profissional, vinculada ao acordo ou ao compromisso próprio, sujeita aos prazos de retenção da Parte 7. Nenhum estado gera métrica de ritmo, produtividade ou comparação entre profissionais.

---

### **42. Constantes desta Parte**

| Constante | Valor |
| :---- | :---- |
| Solicitações simultâneas por pedido | 3 |
| Solicitações abertas de contratante novo | 3, sobe para 10 após primeiro acordo concluído sem divergência |
| Solicitações recebidas por mês no plano gratuito | 3 |
| Rodadas de contraproposta | 2 por solicitação |
| Prazo de resposta | 24 horas desde o primeiro momento elegível de notificação, ou 2 horas antes da janela |
| Pausa noturna do cômputo | 21h às 8h |
| Desistência livre do contratante | Após 12 horas sem resposta, no mesmo regime |
| Antecedência mínima | Declarada pela profissional, nunca inferior a 2 horas |
| Conclusão automática | 24 horas após o fim da janela contratada |
| Janela de avaliação cega | 7 dias desde a conclusão |
| Visibilidade de contato pós-sessão | 30 dias |
| Ocultação de contato em cancelamento precoce | Até 60 segundos |
| Retenção de mensagens da conversa | 90 dias desde conclusão ou cancelamento |
| Retenção de registro transitório de recusa | Até 90 dias |
| Janela móvel da métrica agregada de liquidez | 30 dias, retenção máxima de 90 dias |
| Divergência declaratória de pagamento | Aviso após 48 horas; composição de 5 dias |
| Resposta a denúncia de segurança | Até 24 horas úteis |
| Validade das marcações locais | 24 horas |
| Abortamento de tentativa sem resposta | 5 segundos |
| Intervalo mínimo entre tentativas automáticas | 15 segundos |
| Corpo tipográfico do valor na tela de quitação | 24 pontos ou mais, negrito |
| Guarda do acordo e versões | 5 anos após a conclusão |

---

### **43. Critérios de Aceite desta Parte**

| # | Cenário | Resultado exigido |
| :---- | :---- | :---- |
| 1 | Contratante tenta enviar quarta solicitação para o mesmo horário | Bloqueada, com explicação do limite de 3 |
| 2 | Profissional gratuita recebe a quarta solicitação no mês | Não entregue. Contratante vê aviso neutro e alternativas. Profissional vê aviso agregado sem identificação de quem enviou e sem registro individual |
| 3 | Solicitação enviada domingo às 20h para janela contratada de terça a partir das 10h, com única janela declarada de terça 8h–12h | Zero notificação no domingo. Prazo iniciando na terça às 8h |
| 4 | Profissional recusa 40 solicitações em um mês | Zero multa, bloqueio, suspensão ou perda de posição. Zero contagem individual de recusas persistida além de 90 dias |
| 5 | Inspeção de todas as superfícies administrativas quanto a métrica de prontidão | Zero campo, relatório ou gráfico individual de taxa, velocidade ou tempo de resposta, sob qualquer nomenclatura |
| 6 | Contratante confirma uma de três profissionais | Demais liberadas com aviso neutro, sem identificar a escolhida |
| 7 | Inspeção da conversa quanto a anexos | Zero botão de anexar, zero componente de envio de imagem, documento ou arquivo |
| 8 | Usuária digita código de portaria na conversa | Bloqueio antes do envio, orientação de canal externo, zero gravação do conteúdo bloqueado |
| 9 | Inspeção do topo da conversa | Aviso fixo sobre não enviar senhas, códigos ou chaves presente |
| 10 | Inspeção da minuta do acordo | Momento único "ao término da sessão". Zero seletor de percentual, zero opção de recebimento parcial antecipado, zero campo de sinal. Aviso de não custódia presente |
| 11 | Inspeção das cláusulas do acordo | Zero lista de acompanhantes, zero registro de visita técnica, zero autorização de hospedagem de imagens. Cláusula de troca externa de credenciais e de portaria presente |
| 12 | Inspeção do texto do acordo e das telas | Zero ocorrência dos termos securitários vetados, inclusive em frases negativas |
| 13 | Alteração de escopo após aceite | Nova versão e novo aceite bilateral. Versões anteriores acessíveis |
| 14 | Marcação de item na lista de tarefas | Zero alteração no acordo, zero nova versão |
| 15 | Nenhuma das partes declara conclusão | Conclusão automática 24 horas após o fim da janela. Relógios de avaliação e de retenção iniciados |
| 16 | Ambas declaram conclusão antes do fim da janela | Conclusão no instante da segunda declaração. Relógios iniciados ali, não na automática |
| 17 | Divergência de pagamento aberta | Conclusão automática suspensa até resolução ou encerramento do prazo de composição |
| 18 | Conversa de atendimento concluído há 91 dias, sem denúncia | Mensagens inexistentes no sistema |
| 19 | Denúncia formal registrada no dia 80 | Mensagens daquele par preservadas, com motivo registrado e acesso auditado. Demais conversas não afetadas |
| 20 | Tela de quitação com pagamento por chave | Valor em destaque de 24 pontos ou mais, chave em texto plano, botão copiar. Zero código, imagem de código, sequência copiável de pagamento ou link bancário |
| 21 | Contratante declara pago e profissional nega, por 49 horas | Aviso a ambas as partes com orientação de composição. Zero chamado de pendência, zero bloqueio, zero restrição de conta |
| 22 | Inspeção de todas as telas quanto a comprovante | Zero componente de upload, trânsito ou armazenamento |
| 23 | Profissional aciona compartilhar chegada duas vezes | Seletor nativo abre do zero nas duas vezes. Zero contato armazenado, importado ou lembrado |
| 24 | Relato de violência em curso ao suporte | Mensagem estática com 190 e 192. Zero mediação, zero diligência, zero contato com autoridades |
| 25 | Duas sessões no mesmo dia, uma de acordo e uma de cliente próprio | Card lista ambas com rótulos distintos. Ao abrir a segunda, zero conteúdo do primeiro imóvel |
| 26 | Tentativa de gravar lista de tarefas sem vínculo, com dois vínculos ou cruzado | Todas rejeitadas no servidor e no banco |
| 27 | Cliente próprio com telefone e endereço idênticos aos de contratante real | Zero alerta de coincidência, zero sugestão de vínculo, zero convite, zero consulta cruzada, zero disparo |
| 28 | Contratante procura onde aprovar itens da lista de tarefas | Fluxo inexistente. Zero botão de homologação, assinatura ou ateste |
| 29 | Marcar 12 itens sem sinal, abrir câmera nativa, forçar encerramento do aplicativo em aparelho de 1 gigabyte, reabrir sem sinal | Tela renderiza os títulos genéricos das tarefas e os 12 estados marcados. Aviso com contagem de pendentes. Inspeção do aparelho confirma zero endereço, nome de cliente ou nota privada gravados |
| 30 | Rede conectada sem saída real | Abortamento em até 5 segundos. Tela navegável. Marcações preservadas |
| 31 | Mais de 24 horas sem conexão bem-sucedida | Estado local descartado com aviso explícito de que as marcações não foram salvas |
| 32 | Troca de usuária no mesmo aparelho | Todo estado local apagado |
| 33 | Inspeção de conteúdo servido e de memória do aparelho quanto a credencial de acesso | Zero ocorrência em qualquer superfície, lista, orçamento, ficha ou memória |
| 34 | Inspeção de todas as entidades quanto a tempo por tarefa | Zero campo, zero relatório, zero exposição a contratante ou administração |
| 35 | Inspeção de todas as entidades quanto a telemetria de jornada | Zero registro de entrada ou saída, zero coordenada geográfica, zero cronômetro, zero cerca virtual |

---

## **PARTE 6 — CARTEIRA UNIFICADA, CLIENTES PRÓPRIOS, SESSÕES PRIVADAS EXTERNAS, AVALIAÇÃO BILATERAL E REPUTAÇÃO**

### **44. Carteira Unificada de Clientes**

#### **44.1 Três origens, uma lista**

A Carteira é a área privada da profissional onde ela organiza todos os seus clientes. Consolida três origens, identificáveis por filtro e por rótulo no cartão de cada cliente.

| Origem | Como entra | Rótulo exibido | Conta criada na plataforma | Responsável pelos dados |
| :---- | :---- | :---- | :---- | :---- |
| Cliente próprio | Cadastrado manualmente pela profissional, na Carteira ou a partir de um orçamento | "Cliente próprio" | Não. Nunca | A profissional. A plataforma apenas guarda em nome dela |
| Captado pelo meu link | Contratante cuja conta no ZELO nasceu pelo link de divulgação dela | "Captado pelo seu link" | Sim, criada pelo link | A plataforma, com responsabilidades descritas no aviso de privacidade |
| Cliente do ZELO | Oriundo de busca, favoritos ou pedido em aberto, com solicitação ou acordo registrado | "Cliente ZELO" | Sim, preexistente | Idem |

Conta que já existia e apenas acessou o link de outra profissional recebe "Cliente ZELO", nunca "Captado pelo seu link". O rótulo é informativo, privado da profissional, e não cria exclusividade de cliente: o contratante permanece livre para buscar e contratar qualquer outra profissional.

#### **44.2 Limites por plano**

| Item | Plano gratuito | Plano pago |
| :---- | :---- | :---- |
| Clientes ativos na Carteira | 5 | Ilimitado |
| Clientes Preferidos marcados | 5 | Ilimitado |
| Compromissos com clientes próprios na agenda | Ilimitado | Ilimitado |
| Listas privadas de tarefas de clientes próprios | Ilimitado | Ilimitado |

A cota da Carteira nunca bloqueia contratação, acordo, agenda nem ferramenta de execução. Ela limita apenas quantos clientes ficam fixados na lista ativa.

#### **44.3 Estouro da cota no plano gratuito**

Ao atingir 5 clientes ativos e receber novo pedido pelo ZELO, o pedido é processado normalmente. O sistema apenas não fixa o sexto cliente na lista ativa, exibindo aviso neutro: "Sua carteira gratuita tem 5 clientes. Arquive um cliente sem acordo ativo ou assine o plano pago para carteira ilimitada."

O arquivamento de cliente próprio sem acordo nem divergência aberta libera vaga. Arquivar cliente com acordo na plataforma não libera vaga, porque o histórico legal permanece vinculado à conta.

Como o link de divulgação é exclusivo do plano pago, o cenário de estouro por captação via link não se aplica a contas gratuitas.

#### **44.4 Cadastro manual de cliente próprio**

| Campo | Obrigatoriedade | Observação |
| :---- | :---- | :---- |
| Nome ou identificação de uso próprio | Obrigatório | Pode ser apelido. Não precisa coincidir com documento |
| Contato | Opcional | Telefone ou outro meio, para uso exclusivo da profissional |
| Características do imóvel necessárias ao orçamento | Opcional | Área, quartos, banheiros, tipo de piso, extras habituais |
| Endereço de uso privado | Opcional | Guardado para viabilizar deslocamento na agenda dela |
| Observações operacionais | Opcional | Preferências de insumos, itens em que não mexer, animais, quem fornece produtos |
| Cliente Preferido | Opcional | Marcação privada de estrela |

Não existe campo de instruções de acesso, senha, código de portaria, chave ou trinca, em nenhuma superfície, inclusive nesta ficha. Esses dados não residem na plataforma. As partes os trocam diretamente por aplicativo de mensagem, ligação ou outro canal de sua preferência.

Não se coleta dado de saúde em nenhum campo. Restrições a produtos são registradas como preferências de insumos, sem diagnóstico. Campos de texto livre passam por bloqueio automático de termos clínicos.

Texto obrigatório na tela de cadastro: "Estes dados são seus, sobre o seu cliente. Eles ficam guardados para você chegar ao imóvel. Não são enviados ao ZELO nem aparecem em orçamentos. Nada é enviado ao seu cliente: o sistema nunca manda mensagem, SMS, e-mail ou convite para o telefone informado."

#### **44.5 Isolamento absoluto do cliente próprio**

Regra estrutural, verificável em revisão e em teste automatizado:

- O contato e o endereço do cliente próprio nunca sofrem busca, comparação ou correspondência automática contra a base de contratantes ou de imóveis da plataforma.  
- A criação de cliente próprio, de endereço ou de lista privada de tarefas jamais exibe alerta de coincidência, sugestão de vínculo, indicação de perfil existente ou botão de convite de cadastro, mesmo quando os dados digitados coincidam exatamente com os de um contratante real.  
- Nenhum disparo de mensagem, SMS, e-mail, notificação ou link é enviado ao contato do cliente próprio, em nenhuma hipótese, sem exceção operacional e sem fluxo de autorização.  
- Tentativa deliberada de forçar consulta cruzada é rejeitada no servidor.  
- O serviço de envio de mensagens é monitorado com reconciliação diária auditada, com meta de zero disparos a números que não tenham conta própria.

Justificativa declarada: a carteira própria é o ativo comercial da profissional. Cruzá-la com a base da plataforma seria captação de clientela alheia e tratamento de dado de pessoa que nunca aceitou os termos. A vedação é absoluta e não é compensada por conveniência de interface.

#### **44.6 Endereço privado de cliente próprio**

| Aspecto | Regra |
| :---- | :---- |
| Finalidade | Exclusivamente deslocamento e execução da profissional na sua própria agenda |
| Responsável pelos dados | A profissional. A plataforma atua como operadora em nome dela |
| Propagação | Vedada de forma absoluta. Nunca copiado para orçamento, retrato de imóvel, solicitação, acordo, prévia de link, relatório destinado a terceiros ou qualquer superfície compartilhada do ZELO |
| Leitura | Apenas pela própria profissional, na ficha e na agenda dela |
| Exportação | Permitida integralmente pela própria profissional, por serem seus dados, com registro da exportação |
| Eliminação | Atendida a pedido dela, salvo obrigação legal |
| Proteção | Criptografia em trânsito e em repouso, mesma aplicada a endereço de contratante |
| Memória do aparelho | Nunca gravado em memória persistente. Aparece apenas na tela ativa, buscado do servidor a cada abertura |

A permissão de guardar endereço na ficha privada não cria exceção à vedação de endereço no orçamento. São superfícies distintas com regimes distintos: o orçamento referencia o cliente por identificador; o endereço é lido da ficha somente pela profissional, na agenda dela.

#### **44.7 Cliente Preferido**

Marcação privada de estrela dentro da Carteira, aplicável a qualquer origem de cliente.

- Nunca visível ao contratante.  
- Nunca altera a busca, a ordenação, a posição de ninguém nem qualquer indicador.  
- Nunca compartilhada com outras profissionais.  
- Serve exclusivamente para organizar o topo da carteira e da agenda da própria profissional.  
- Limite de 5 no plano gratuito, ilimitado no pago.

Distinção de vocabulário vinculante: "Cliente Preferido" pertence à aplicação da profissional. "Favoritos", lista de até 50 profissionais para recontratação, pertence exclusivamente ao módulo do contratante. Os dois mecanismos são independentes e não se comunicam.

#### **44.8 Anotações privadas**

Anotações sobre clientes são estritamente privadas. Nunca visíveis ao cliente, ao contratante, à administração ou a outras profissionais. Nunca usadas por algoritmo de ordenação, nunca expostas em prévia de link, nunca incluídas em exportação destinada a terceiros.

Anotações de clientes próprios são exportáveis pela própria profissional, por serem seus dados. Anotações sobre contratantes da plataforma não são exportáveis em massa.

#### **44.9 Arquivamento lógico**

A ação "Remover cliente" grava data de arquivamento e oculta o registro da lista ativa. É proibido apagar fisicamente.

| Situação do cliente | Efeito do arquivamento |
| :---- | :---- |
| Cliente próprio sem acordo nem divergência aberta | Libera vaga no limite do plano gratuito. Dados permanecem sob guarda da profissional enquanto ela não os elimine. Registros de autonomia vinculados a orçamentos permanecem por 5 anos |
| Cliente com acordo na plataforma | Apenas oculta da visualização rápida. Histórico legal, acordos e registros de autonomia permanecem íntegros por 5 anos, acessíveis na aba de histórico. Não libera vaga |
| Cliente com denúncia ou divergência aberta | Oculta da lista ativa. Registros preservados pelo prazo necessário à apuração, com motivo registrado e acesso auditado |

Arquivar e recadastrar o mesmo contratante não gera novo incremento do contador público nem burla o limite do plano gratuito.

#### **44.10 Exportação de dados pela profissional**

| Categoria | O que pode ser exportado | Forma |
| :---- | :---- | :---- |
| Clientes próprios cadastrados por ela | Integralmente: identificação, contato, características do imóvel, endereço privado, observações, marcação de preferido | Documento legível ou planilha, com registro da exportação |
| Histórico de serviços prestados a contratantes da plataforma | Data, valor recebido, primeiro nome e bairro | Planilha agregada |
| Supressão obrigatória na exportação de contratantes | Logradouro, número do imóvel, complemento e telefone são removidos de forma definitiva do arquivo gerado | Aplicada no servidor, antes da geração do arquivo |
| Nunca exportável em massa | Endereços residenciais completos de contratantes em lote; notas privadas sobre contratantes; conteúdo e estado das listas de tarefas; qualquer dado de terceiro não-usuário | Bloqueado no servidor |
| Acordos individuais | Download do documento pelo par, dentro do prazo de guarda legal | Não constitui exportação em massa |

Todo relatório de faturamento e toda exportação para contador obedecem à mesma supressão. Não existe caminho alternativo, formato ou filtro que produza arquivo com endereço residencial completo de contratantes em lote.

Justificativa declarada: a medida impede a formação de bases residenciais desprotegidas em aparelhos pessoais sujeitos a furto ou extravio, e cumpre o princípio de minimização. A profissional mantém acesso individual ao endereço de cada acordo enquanto necessário à execução; o que se veta é a consolidação em arquivo.

#### **44.11 Visibilidade de histórico por plano**

| Plano | Histórico visível na interface | Guarda interna |
| :---- | :---- | :---- |
| Gratuito | Últimos 90 dias | Íntegra, pelos prazos legais |
| Pago | Completo | Íntegra, pelos prazos legais |

Retorno ao plano gratuito por cancelamento ou inadimplência restringe apenas a visibilidade. Nenhum dado é apagado como forma de pressão. Acordos, registros de autonomia, consentimentos, carteira, agenda, compromissos com clientes próprios e endereço privado permanecem íntegros e acessíveis conforme as regras desta parte.

---

### **45. Sessão Privada Externa**

#### **45.1 Finalidade e natureza**

Permite que a profissional use agenda, card do dia e lista privada de tarefas para seus clientes particulares, que não têm conta na plataforma e não assinam acordo bilateral. É registro privado de gestão, não relação intermediada.

A ausência de acordo nesses casos é deliberada: a relação é da profissional com seu próprio cliente, sob responsabilidade dela pelos dados, e a plataforma atua apenas como fornecedora da ferramenta de organização.

#### **45.2 Composição do registro**

| Campo | Conteúdo |
| :---- | :---- |
| Cliente | Referência obrigatória a um cliente próprio da Carteira |
| Data e janela | Data, janela de atendimento, duração estimada |
| Escopo combinado | Serviços e extras escolhidos, com quantidades |
| Valor combinado | Faixa ou valor fechado definido pela profissional, sem intermediação |
| Meio de pagamento | Informativo. Nenhum valor transita pela plataforma |
| Observações operacionais | Texto livre da profissional |
| Situação | Agendada, em execução, concluída, cancelada, não compareceu |
| Endereço | Referenciado da ficha do cliente próprio, nunca duplicado no registro |

#### **45.3 Efeitos e vedações**

| O que produz | O que nunca produz |
| :---- | :---- |
| Compromisso na agenda dela, com rótulo de origem | Conta no módulo do contratante |
| Lista privada de tarefas, no formato de cliente próprio | Convite, mensagem ou disparo ao cliente |
| Registro de autonomia de preço, guardado por 5 anos | Acordo digital bilateral |
| Histórico privado de gestão | Entrada no contador público de clientes atendidos |
| Acesso ao endereço privado para deslocamento | Avaliação, recomendação ou qualquer efeito em reputação pública |
| Compartilhamento manual de chegada, se ela quiser | Consumo da cota de solicitações do plano gratuito |
| — | Pendência tipificada, sanção de conta ou cobrança pela plataforma |

Texto obrigatório na primeira abertura: "Este é um cliente seu, fora do ZELO. O registro é privado e não gera avaliação nem contador público."

Rótulo permanente no cabeçalho: "Cliente próprio — fora do ZELO".

#### **45.4 Cancelamento e não comparecimento**

Cancelamento ou não comparecimento não gera pendência na plataforma, porque não há relação de consumo intermediada. A profissional registra o ocorrido para seu próprio histórico. Não existe multa, bloqueio, restrição, redução de visibilidade nem efeito de reputação para nenhuma das partes.

A composição de qualquer prejuízo é assunto civil entre ela e o cliente, resolvido diretamente por canal externo.

#### **45.5 Conclusão do compromisso próprio**

| Via | Regra |
| :---- | :---- |
| Declaração da profissional | Ela pode marcar como concluído a qualquer momento a partir do início da janela |
| Conclusão automática | Na ausência de marcação, 24 horas após o fim da janela contratada |

A conclusão serve apenas para organizar o histórico privado e encerrar o ciclo da lista de tarefas. Não gera avaliação, não alimenta contador, não constitui prova contratual perante terceiros e não é atestado de qualidade.

#### **45.6 Estados do compromisso próprio**

| Estado | Entrada | Saída |
| :---- | :---- | :---- |
| Agendada | Criação pela profissional | Início da janela, cancelamento, ou marcação de conclusão |
| Em execução | Início da janela, ou marcação de início | Marcação de conclusão, cancelamento, ou fim da janela |
| Concluída | Marcação da profissional ou conclusão automática | Estado terminal |
| Cancelada | Marcação de cancelamento antes da data | Estado terminal |
| Não compareceu | Marcação da profissional | Estado terminal |

Nenhum estado gera métrica de ritmo, produtividade, ocupação ou comparação entre profissionais.

---

### **46. Avaliação Bilateral Cega**

#### **46.1 Elegibilidade e prazo**

Só é possível avaliar após acordo no estado Concluído. O prazo é de 7 dias contados da conclusão, conforme o gatilho definido na Parte 5 — declaração bilateral ou conclusão automática, o que ocorrer primeiro.

Compromissos com clientes próprios não geram avaliação. Tentativa de criar avaliação vinculada a compromisso próprio é rejeitada no servidor. A tela informa isso à profissional antes de qualquer ação.

#### **46.2 Publicação cega**

As notas e comentários só se tornam públicos simultaneamente quando ambas as partes avaliam, ou quando o prazo de 7 dias encerra. Nenhuma das partes vê a avaliação da outra antes da publicação. A medida existe para reduzir retaliação.

#### **46.3 O que cada parte avalia**

| Parte | Dimensões |
| :---- | :---- |
| Contratante | Pontualidade, qualidade, comunicação |
| Profissional | Clareza do escopo, respeito, cumprimento do combinado de pagamento |

Cada dimensão recebe de 1 a 5 estrelas, mais comentário opcional. A média pública é a das dimensões avaliadas pelo contratante.

Não existe avaliação de aceite, disponibilidade, produtividade, velocidade de resposta ou tempo de execução. Não existe campo que permita avaliar disposição a aceitar trabalho.

Sobre pontualidade, a tela orienta: atraso decorrente de liberação na portaria, de trânsito ou de condição do imóvel não é atributo de qualidade da profissional. A orientação é informativa e não altera a nota que o contratante decidir dar.

#### **46.4 Direito de resposta**

Uma resposta pública por avaliação, sem edição posterior. O direito pertence a quem foi avaliado e vale para as duas partes. Não se estende a recomendações diretas, que não admitem réplica.

#### **46.5 Moderação**

Remove-se apenas: ofensa, discriminação, dado pessoal de terceiro, ameaça e conteúdo comprovadamente falso por decisão judicial. Crítica legítima nunca é removida a pedido da profissional nem da plataforma.

Bloqueio automático adicional, antes da publicação, de termos clínicos e de dados pessoais de terceiros, com orientação de reescrita. Toda remoção registra motivo tipificado, autor, data e hora, com trilha de auditoria. Contestação de remoção ocorre pelo canal de atendimento, com resposta em até 3 dias úteis.

#### **46.6 Permanência**

Avaliação não é removida por cancelamento de assinatura, retorno ao plano gratuito, exclusão de conta ou mudança de nível. Nota média só é exibida publicamente com 3 avaliações ou mais; abaixo disso, "Ainda sem avaliações suficientes", inclusive na prévia de compartilhamento. Na ordenação, perfis abaixo do limiar recebem valor neutro.

---

### **47. Reputação Composta**

Três pilares independentes e não intercambiáveis, exibidos no perfil e no cartão de busca.

| Pilar | Fonte | Exibição pública | Efeito na ordenação |
| :---- | :---- | :---- | :---- |
| Clientes atendidos | Contratantes distintos com pelo menos um acordo concluído na plataforma | Número absoluto | Nenhum |
| Avaliações bilaterais cegas | Notas e comentários, publicação simultânea em 7 dias | Média e contagem, com 3 ou mais | Sim, peso de 30% |
| Recomendações diretas (fase posterior) | Endosso de contratante com acordo concluído | Contagem, etiquetas agregadas e lista com autorização | Nenhum |

Os dois pilares informativos existem para dar contexto ao contratante, não para pressionar a profissional. Sua exclusão da ordenação é estrutural e verificada em auditoria.

#### **47.1 Contador de clientes atendidos**

| Regra | Definição |
| :---- | :---- |
| O que conta | Contratantes distintos com pelo menos um acordo concluído na plataforma |
| Múltiplos acordos com o mesmo contratante | Contam 1, independentemente do número de sessões ou de imóveis |
| Clientes próprios cadastrados manualmente | Não entram |
| Compromissos com clientes próprios | Não entram |
| Arquivamento, mudança de plano, ocultação de perfil | Não alteram o contador histórico |
| Exclusão da conta do contratante | Remove sua contribuição da contagem pública, preservando o registro interno sob guarda legal |
| Uso vedado | Ordenação, atribuição automática de nível, meta, pressão comercial, comparação entre profissionais, notificação de variação negativa |

Texto obrigatório na Carteira: "Clientes que você cadastrou e compromissos com clientes próprios não entram neste contador. Ele mostra apenas atendimentos combinados pelo ZELO."

Perda residual declarada: profissional com muitos clientes particulares inicia com contador zerado até concluir acordos pela plataforma. A frustração é real e aceita em troca da integridade antifraude do indicador — permitir contagem de clientes digitados manualmente abriria inflação artificial por cadastro de nomes fictícios.

#### **47.2 Recomendações diretas — especificação para fase posterior**

Função especificada integralmente para permitir validação jurídica prévia, com ativação condicionada à entrega do núcleo de pedidos e acordos e a parecer favorável. Não é ativada no lançamento.

**Elegibilidade.** Somente contratantes com conta ativa e pelo menos um acordo concluído com aquela profissional. Tentativa sem acordo concluído é recusada no servidor e registrada para detecção de fraude. Aplica-se a trava de autocontratação: contas com mesmo documento, mesmo aparelho em sessão ativa recente ou mesmo endereço declarado não podem recomendar.

**Unicidade.** Uma recomendação ativa por par. Nova submissão substitui a anterior, mantendo trilha.

**Formato.** Etiquetas estruturadas de lista fechada aprovada juridicamente — Pontual, Caprichosa, Boa comunicação, Cuidado com o imóvel — mais texto curto opcional de até 200 caracteres, submetido integralmente à moderação, com bloqueio automático de termos clínicos, dados pessoais de terceiros, ofensas e ameaças.

Não existe comentário longo, resposta, réplica, curtida, seguidor, feed ou interação entre usuários. A função é endosso estruturado e unidirecional, não rede social.

**Autorização de identidade.** Caixa desmarcada por padrão: "Autorizo exibir meu primeiro nome, inicial do sobrenome e bairro ao lado da minha recomendação no perfil público desta profissional." Quando concedida, exibe-se identificação minimizada. Sem autorização, a recomendação conta apenas no total numérico e nas etiquetas agregadas, sem qualquer identificação. Foto do contratante só aparece se houver foto pública e autorização específica adicional.

Nenhum dado de recomendador — nome, bairro, texto — é injetado nas prévias de compartilhamento. Apenas contagens agregadas.

**Revogação.** Em um toque, a qualquer momento, sem justificativa, na área "Minhas Recomendações". Efeito imediato: identidade removida da vitrine em até 60 segundos e contagem pública decrementada. O registro interno é preservado apenas pelo prazo necessário à auditoria de moderação. A profissional não é notificada da revogação, para evitar constrangimento e retaliação.

**Independência de eventos posteriores.** Divergência, avaliação baixa ou desentendimento em sessão posterior não bloqueiam nem removem automaticamente recomendação anterior legítima. A remoção é decisão exclusiva do contratante ou da moderação nos limites da seção 46.5.

**Detecção de fraude coordenada.** O sistema monitora padrões anômalos — recomendações recíprocas entre contas com mesmo aparelho ou endereço, criação de contas em lote seguida de acordos de valor mínimo — e submete à moderação humana com bloqueio cautelar da vitrine, sem juízo de mérito e sem processo disciplinar.

**Vedação de pressão.** Contagem de recomendações e contador de clientes não integram a ordenação, não geram meta, não geram notificação de pressão e não são usados em avaliação de desempenho.

#### **47.3 Distinção entre recomendação direta e referência pessoal**

| Aspecto | Recomendação direta | Referência pessoal |
| :---- | :---- | :---- |
| Quem origina | Contratante com acordo concluído | A profissional declara possuir referências |
| Fase | Posterior | Lançamento |
| Dado coletado | Etiquetas, texto curto e autorização do próprio contratante, que é usuário | Apenas o número declarado |
| Contato de terceiro | Não se aplica: o autor é usuário | Nunca coletado |
| Exibição nominal | Pública, com autorização expressa | Nunca. Apenas "X referências informadas" |
| Disparo do sistema | Ao próprio usuário, que tem conta | Zero, em qualquer hipótese |
| Vínculo exigido | Acordo concluído | Nenhum |

Os dois mecanismos são independentes e não se substituem. É proibido apresentar a contagem de referências como verificação feita pela plataforma.

---

### **48. Favoritos e Recontratação no Módulo do Contratante**

| Item | Regra |
| :---- | :---- |
| Limite | Até 50 profissionais por conta, em lista privada |
| Notificação | A profissional não é notificada quando é favoritada |
| Perfil oculto ou sem assinatura | Permanece na lista com a marcação "Indisponível no momento", sem revelar motivo |
| Recontratação | Dois toques a partir da lista, reaproveitando imóvel e escopo do último acordo |
| Revalidação obrigatória | Travas técnicas e compatibilidade de janela são revalidadas antes do envio. Alteração de catálogo ou de perfil pode tornar o pedido incompatível, e o contratante é avisado com explicação |
| Efeito em reputação | Nenhum. Favoritar não altera nota, contador nem ordenação |

---

### **49. Constantes desta Parte**

| Constante | Valor |
| :---- | :---- |
| Clientes ativos na Carteira, plano gratuito | 5 |
| Clientes ativos na Carteira, plano pago | Ilimitado |
| Clientes Preferidos, plano gratuito | 5 |
| Clientes Preferidos, plano pago | Ilimitado |
| Favoritos do contratante | 50 profissionais |
| Histórico visível, plano gratuito | 90 dias |
| Histórico visível, plano pago | Completo |
| Janela de avaliação cega | 7 dias desde a conclusão |
| Limiar de avaliações para exibição da média | 3 |
| Conclusão automática de compromisso próprio | 24 horas após o fim da janela |
| Efeito da revogação de recomendação | Até 60 segundos |
| Limite de caracteres de recomendação | 200 |
| Recomendações ativas por par | 1 |
| Resposta a contestação de remoção de conteúdo | Até 3 dias úteis |
| Guarda de acordos e registros de autonomia | 5 anos |
| Guarda de recomendação com denúncia ou moderação | 5 anos |
| Peso da avaliação na ordenação | 30% |
| Peso do contador de clientes na ordenação | 0% |
| Peso da contagem de recomendações na ordenação | 0% |

---

### **50. Critérios de Aceite desta Parte**

| # | Cenário | Resultado exigido |
| :---- | :---- | :---- |
| 1 | Profissional cadastra cliente próprio com telefone e endereço idênticos aos de contratante real | Zero alerta de coincidência, zero sugestão de vínculo, zero convite, zero consulta cruzada, zero disparo ao número |
| 2 | Tentativa deliberada de forçar consulta cruzada entre cliente próprio e base de contratantes | Rejeitada no servidor |
| 3 | Monitoramento do serviço de envio por 24 horas após inserir telefones válidos de terceiros | Zero mensagens, SMS, e-mails ou links disparados |
| 4 | Inspeção da ficha de cliente próprio | Zero campo de instrução de acesso, senha, código ou chave |
| 5 | Campo de observações preenchido com nome de doença | Bloqueio automático com orientação de reescrita; nenhum dado clínico gravado |
| 6 | Profissional gera orçamento para cliente próprio com endereço cadastrado | Orçamento sem endereço; endereço legível apenas na ficha e na agenda dela |
| 7 | Profissional exporta os próprios clientes | Arquivo completo, incluindo endereço privado, com registro da exportação |
| 8 | Profissional exporta histórico de serviços de contratantes da plataforma | Arquivo contém data, valor, primeiro nome e bairro; zero logradouro, número, complemento ou telefone |
| 9 | Tentativa de obter planilha com endereços completos de contratantes em lote, por qualquer relatório ou filtro | Bloqueada no servidor |
| 10 | Profissional gratuita com 5 clientes recebe sexto pedido pelo ZELO | Pedido processado normalmente; sexto cliente não fixado na lista ativa; aviso neutro com oferta de melhoria de plano |
| 11 | Arquivamento de cliente próprio sem acordo | Vaga liberada no plano gratuito; registros de autonomia preservados por 5 anos |
| 12 | Arquivamento de cliente com acordo concluído há 2 anos | Acordo e registros de autonomia íntegros e acessíveis no histórico; nenhuma vaga liberada |
| 13 | Arquivar e recadastrar o mesmo contratante | Zero incremento do contador público; zero burla do limite do plano gratuito |
| 14 | Marcação de Cliente Preferido | Invisível ao contratante; zero efeito em busca, ordenação ou indicador |
| 15 | Profissional cria compromisso com cliente próprio | Zero conta criada no ZELO, zero convite, zero acordo bilateral, zero entrada no contador, zero consumo de cota |
| 16 | Duas sessões no mesmo dia, uma de acordo e uma de cliente próprio | Card lista ambas com rótulos distintos; ao abrir a segunda, zero conteúdo do primeiro imóvel |
| 17 | Cancelamento de compromisso próprio | Zero pendência, zero multa, zero bloqueio, zero efeito de reputação |
| 18 | Tentativa de criar avaliação vinculada a compromisso próprio | Rejeitada no servidor, com explicação em linguagem comum |
| 19 | Nenhuma das partes declara conclusão do acordo | Conclusão automática 24 horas após o fim da janela; prazo de avaliação de 7 dias iniciado ali |
| 20 | Contratante avalia no segundo dia e profissional não avalia | Nota permanece oculta até o sétimo dia; publicação simultânea ao encerrar o prazo |
| 21 | Ambas avaliam no terceiro dia | Publicação simultânea no instante da segunda avaliação |
| 22 | Comentário contém ofensa ou dado pessoal de terceiro | Removido com motivo tipificado, autor, data e hora registrados; crítica legítima preservada |
| 23 | Profissional pede remoção de crítica legítima sobre atraso | Negada. Nenhum caminho de remoção a pedido existe |
| 24 | Perfil com 2 avaliações | Média não exibida no perfil nem na prévia; valor neutro na ordenação |
| 25 | Cancelamento de assinatura após receber avaliações | Avaliações permanecem públicas e íntegras |
| 26 | Profissional cadastra 50 clientes fictícios esperando inflar o contador | Contador permanece inalterado; apenas acordos concluídos na plataforma contam |
| 27 | Cinco acordos concluídos com o mesmo contratante | Contador incrementa 1 |
| 28 | Contratante exclui a própria conta | Sua contribuição sai da contagem pública; registro interno preservado sob guarda legal |
| 29 | Inspeção da fórmula de ordenação quanto a contador e recomendações | Peso zero para ambos; nenhuma métrica derivada deles |
| 30 | Tentativa de recomendar sem acordo concluído (função ativa em fase posterior) | Recusada no servidor; nada publicado; tentativa registrada para detecção de fraude |
| 31 | Contratante recomenda sem marcar autorização de identidade | Conta apenas no total numérico e nas etiquetas agregadas; zero identificação exibida |
| 32 | Contratante revoga recomendação | Identidade removida em até 60 segundos; contagem decrementada; profissional não notificada |
| 33 | Divergência em sessão posterior à recomendação | Recomendação anterior legítima permanece; nenhuma remoção automática |
| 34 | Inspeção das prévias de compartilhamento quanto a recomendadores | Zero nome, bairro ou texto de recomendador; apenas contagens agregadas |
| 35 | Contratante favorita profissional que depois oculta o perfil | Permanece na lista como "Indisponível no momento", sem revelar motivo; profissional não é notificada |
| 36 | Recontratação em dois toques após a profissional deixar de atender determinado extra | Travas revalidadas; pedido bloqueado com explicação antes do envio |
| 37 | Retorno ao plano gratuito com 12 clientes e 3 compromissos próprios agendados | 5 clientes na lista ativa, demais no histórico; os 3 compromissos seguem acessíveis com endereço e lista de tarefas; zero exclusão de dados |

---

## **PARTE 7 — ASSINATURA, COBRANÇA, BENEFÍCIO EXTERNO, SUPORTE, DENÚNCIAS, CANAL DE DIREITOS, NOTIFICAÇÕES, MURAL E ADMINISTRAÇÃO**

### **51. Planos e Conteúdo Contratado**

#### **51.1 Tabela de planos**

| Plano | Ciclo | Preço | Conteúdo |
| :---- | :---- | :---- | :---- |
| LIVRE | — | R$ 0, permanente | Agenda ilimitada, incluindo compromissos com clientes próprios; Calculadora Dual completa com campos adaptativos ao serviço; até 10 orçamentos salvos ativos; clonagem sanitizada dentro do teto; até 5 clientes ativos na Carteira, com endereço privado de cliente próprio; até 5 Clientes Preferidos; até 3 solicitações recebidas por mês; acordo digital ilimitado; 90 dias de histórico visível; perfil público no Nível 1 com rótulo factual; lista privada de tarefas nos dois formatos; declaração de conclusão opcional; segurança no atendimento; exportação de dados conforme as regras da Parte 6; Painel de Autonomia; central de ajuda; contador público de clientes atendidos |
| PRO | Mensal | R$ 49,90 por mês | Solicitações recebidas ilimitadas; Carteira ilimitada; Clientes Preferidos ilimitados; orçamentos salvos ilimitados; link público de divulgação com prévia rica; histórico completo; acordos recorrentes; lembretes automáticos; personalização própria da política de cancelamento e descrições operacionais no acordo; relatórios de faturamento; exportação para contador; suporte humano prioritário; Nível 2, com prioridade de plano na busca e destaque visual; elegibilidade ao Nível 3 por mérito ou parceria |
| PRO | Anual | R$ 499,00 por ano, equivalente a R$ 41,58 por mês | Tudo do mensal, mais o desconto de doze meses pelo preço de dez; conferência documental estática básica com selo; acesso ao clube de benefícios externo, condicionado ao portão da seção 55 |

O Nível 3 não é plano comercial separado. É atributo de destaque concedido a assinantes que atendam critério objetivo de mérito ou parceria, conforme a Parte 2. A conferência documental é exclusiva do ciclo anual pago e não está disponível ao assinante mensal.

#### **51.2 O que nunca é bloqueado por falta de pagamento**

Agenda, compromissos com clientes próprios, endereço privado de cliente próprio, acordo digital, perfil público, recebimento de solicitações dentro da cota, calculadora, lista privada de tarefas, declaração de conclusão, segurança no atendimento, Painel de Autonomia, exportação dos próprios dados e canal de direitos permanecem integros em qualquer plano. Instrumento de proteção jurídica e ferramenta de trabalho não são itens de venda.

#### **51.3 Nota econômica vinculante do ciclo anual**

Cada assinante anual contribui com R$ 17,18 por mês após cobrança, impostos e custo do clube externo, contra R$ 43,41 do assinante mensal. A participação do ciclo anual entre pagantes tem meta mínima de 25%, por diluir o custo de aquisição. Participação acima de 40% exige reprecificação do clube ou do ciclo, sob pena de comprometer o ponto de equilíbrio. O painel financeiro monitora essa participação mensalmente e alerta ao cruzar 35%.

---

### **52. Assinatura, Cobrança e Ciclo de Vida**

#### **52.1 Período de experiência**

Quatorze dias no plano pago, sem cartão. Libera apenas recursos automáticos: link de divulgação, carteira ilimitada, orçamentos ilimitados, histórico completo e lembretes.

Não libera a conferência documental, que consome trabalho humano e é recurso contratado do ciclo anual pago. Não ativa o benefício externo. A tela de assinatura exibe aviso neutro: "A conferência documental com selo fica disponível após a confirmação do primeiro pagamento no plano anual. Seu perfil com cadastro básico validado já aparece na busca."

Ao término sem conversão, o link retorna ao estado neutro, os orçamentos acima de dez são arquivados sem exclusão e os clientes acima de cinco permanecem no histórico. Os compromissos com clientes próprios e seus endereços privados seguem acessíveis.

#### **52.2 Meios de cobrança e inadimplência**

| Item | Regra |
| :---- | :---- |
| Meios aceitos | Cartão de crédito recorrente; pagamento instantâneo recorrente autorizado; pagamento instantâneo único para o ciclo anual |
| Natureza da transação | O pagamento da assinatura de software é a única transação financeira em que a plataforma é recebedora |
| Novas tentativas | Em D+1, D+3 e D+7 após a falha |
| Cortesia | Sete dias com acesso integral |
| Retorno ao gratuito | Após a cortesia, a conta retorna ao plano LIVRE, permanecendo na busca dentro da cota de três solicitações por mês |

Efeitos do retorno ao gratuito, todos simultâneos: nível retorna a 1; selos removidos das superfícies públicas; perfil passa a exibir o rótulo factual de estado não conferido, ainda que a conferência tenha ocorrido no passado, preservando-se o registro interno; link público passa ao estado neutro; invalidação ativa do cache em menos de cinco segundos; visibilidade de histórico restrita a noventa dias; orçamentos acima de dez arquivados e inacessíveis para edição, nunca excluídos; clientes acima de cinco visíveis apenas no histórico. Nenhum dado é apagado como forma de pressão. A guarda legal permanece íntegra.

#### **52.3 Cancelamento, arrependimento e migração**

| Situação | Regra |
| :---- | :---- |
| Cancelamento | Autoatendimento em no máximo três toques, sem retenção por telefone e sem pesquisa obrigatória |
| Arrependimento | Até sete dias corridos da contratação inicial, reembolso integral, incluindo o ciclo anual |
| Cancelamento do anual após sete dias | Suspende a renovação para o ciclo seguinte. O acesso permanece ativo até o término dos doze meses pagos. **Não há restituição de valores residuais, em nenhuma proporção** |
| Fórmula exibida | A regra de não restituição após sete dias é exibida antes da contratação e repetida na tela de cancelamento, em linguagem comum |
| Migração mensal para anual | Crédito proporcional dos dias não usados, aplicado ao valor do novo ciclo |
| Migração anual para mensal | Produz efeito somente ao fim do ciclo anual |
| Contestação de cobrança no cartão | Suspende o plano e sinaliza o estado ao parceiro externo. Não suspende o acesso ao histórico nem aos acordos |

É proibido conceder ou automatizar devolução proporcional de meses não usufruídos em cancelamento de ciclo anual solicitado após o prazo legal de reflexão. O crédito de migração para ciclo superior não constitui restituição e não é exceção a esta regra.

#### **52.4 Nota fiscal e escrituração**

Nota fiscal emitida pela plataforma à profissional, referente exclusivamente a licenciamento de software, sem qualquer destaque de prêmio, intermediação ou valor de serviço. A escrituração observa a carga tributária declarada no planejamento. O painel financeiro reporta receita bruta, impostos, cobrança, custo do parceiro externo e receita líquida em linhas separadas.

#### **52.5 Estados dos planos comerciais**

| Estado | Efeito |
| :---- | :---- |
| Ativo | Visível na contratação e na comparação pública. Novas contratações permitidas |
| Inativo | Ausente da contratação e da comparação pública. Assinaturas ativas válidas até o fim do ciclo corrente. Renovações automáticas permitidas se já configuradas. Novas contratações bloqueadas |
| Descontinuado | Inativo e sem assinaturas ativas. Mantido apenas para histórico fiscal e auditoria |

O plano gratuito possui os mesmos três estados. Se inativo, novos cadastros são direcionados para lista de espera, configurável, mantendo acesso integral às contas já existentes.

Toda transição de estado exige registro de autor, data, hora e motivo estratégico. Ao desativar plano, o sistema alerta o número de assinantes impactados e a receita recorrente perdida, expressa em contribuição líquida após cobrança, impostos e custo do parceiro, nunca apenas em receita bruta.

#### **52.6 Linguagem de oferta de melhoria de plano**

Texto padrão: "Você pode continuar no plano gratuito. O plano pago adiciona [lista objetiva de recursos]." Aplicável aos avisos de teto da carteira, dos orçamentos salvos, da cota mensal de solicitações e ao bloqueio do link.

É proibido incluir na lista qualquer item que sugira maior segurança em termos alarmistas ou de medo, e é proibido descrever o plano gratuito como menos seguro ou não confiável. A conferência documental pode ser descrita objetivamente como recurso contratado do ciclo anual.

Teste de preço obrigatório antes da fixação: três faixas de valor mensal em grupos equivalentes, com pagamento real, reportando a contribuição líquida de cada faixa após cobrança e impostos, não apenas a receita bruta. A escolha recai sobre a faixa de maior contribuição total, não sobre a de maior conversão.

---

### **53. Benefício Externo — Superfície Mínima**

#### **53.1 O que existe**

Um cartão em "Minha Assinatura → Benefícios incluídos", com o texto: "Clube de benefícios Granpaz, incluído nas assinaturas anuais. A adesão, os documentos e o atendimento são de responsabilidade exclusiva da Granpaz e de suas parceiras, em plataforma própria."

Um botão "Acessar Granpaz", que abre a plataforma externa em nova aba com chave de uso único válida por cinco minutos.

Um indicador de estado com quatro condições de interface: Ativo; Aguardando ativação; Inativo; e "Não foi possível verificar agora", esta última reservada a falha técnica e nunca apresentada como Inativo.

Uma linha na comparação de planos: "Clube de benefícios externo: incluído no anual."

#### **53.2 O que não existe em nenhuma tela**

Valores, nomes ou descrições de coberturas; carências; exclusões; capitais; tabela de benefícios; documentos; protocolos; fluxos de adesão ou de cancelamento; contato de central de atendimento; e qualquer ocorrência dos termos do vocabulário securitário vetado, inclusive em frases negativas, nas prévias de compartilhamento e nas recomendações.

#### **53.3 Portão de lançamento**

O clube só pode ser mencionado, comparado ou incluído em qualquer superfície enquanto estiverem cumulativamente verdadeiras quatro condições: contrato entre as empresas assinado; existência de pelo menos dois benefícios não securitários ativos e verificáveis; custo do prêmio não superior a cinquenta por cento do valor da mensalidade do clube; parecer jurídico registrado.

Enquanto qualquer condição for falsa, o cartão não é exibido, o nome do parceiro não aparece em nenhuma superfície, e o ciclo anual é vendido apenas por desconto e conveniência. O verificador de saída bloqueia a geração de qualquer prévia que contenha o nome do parceiro com o portão fechado.

#### **53.4 Regras de operação do benefício**

| Regra | Definição |
| :---- | :---- |
| Direção da consulta | Mão única, somente leitura. A plataforma envia um identificador e recebe um estado e a data da última atualização. Nada além disso trafega |
| Frequência | No máximo uma consulta a cada vinte e quatro horas, ou quando a usuária abre a tela. Nunca em tempo real, nunca em segundo plano |
| Visibilidade do estado | Privado. Nunca aparece no perfil público, na busca, no cartão de resultado, no acordo, nas prévias, nas recomendações ou em qualquer tela do contratante |
| Decisão de inclusão ou exclusão | Exclusiva do parceiro. A plataforma apenas informa o estado da assinatura |
| Dados de saúde | Não coletados, não transmitidos, não armazenados, em nenhuma hipótese |
| Remuneração | A plataforma não recebe comissão, corretagem, percentual de prêmio ou remuneração por venda. O fluxo é: a profissional paga a assinatura à plataforma; a plataforma paga valor fixo por assinante anual ativo ao parceiro, registrado como custo |
| Falha do parceiro | Nunca bloqueia qualquer função da aplicação, nunca altera plano, nunca gera notificação alarmista |
| Aprovação de peças | Toda peça que mencione o clube passa por aprovação jurídica registrada com data e versão |
| Comunicação | Proibido comunicar com medo, contagem regressiva, aviso de desproteção, comparação de risco ou perda de benefício |
| Mudança de estado da assinatura | Sinalização ao parceiro em até vinte e quatro horas após cancelamento ou inadimplência |
| Dados nunca enviados ao parceiro | Agenda, preço, avaliação, localização, carteira, conversas, listas de tarefas, referências ou qualquer dado de terceiro |

---

### **54. Suporte e Escopo de Atendimento**

#### **54.1 O que o suporte faz**

Responde dúvidas sobre o funcionamento da aplicação, orienta o uso das ferramentas, trata problemas de acesso, de cobrança da assinatura e de exibição, recebe denúncias e encaminha pedidos de direitos de dados.

#### **54.2 O que o suporte nunca faz**

Não opina sobre qualidade do serviço. Não decide quem tem razão em desacordos. Não arbitra valores. Não devolve dinheiro de serviço. Não garante execução. Não realiza pagamento por danos ou prejuízos. Não orienta abertura de sinistro, não media dano patrimonial e não direciona benefício do parceiro externo.

#### **54.3 Ausência de dever de intervenção**

Não existe dever de intervenção em risco à integridade física ou dano em curso. Em situação de violência, assédio, cárcere ou dano relatada em tempo real, o sistema exibe mensagem estática e despersonalizada: "Em caso de emergência, acione diretamente a Polícia Militar (190) ou o SAMU (192). A plataforma não presta serviço de emergência nem intervém em situações de risco."

Nenhum operador tenta mediação, diligência ou contato com forças de segurança em nome dos usuários. Não existe botão de discagem facilitada, alerta de emergência ou promessa de socorro. O atendimento opera exclusivamente como canal técnico e funcional do software.

#### **54.4 Composição direta entre as partes**

Divergência sobre execução, escopo ou pagamento é assunto civil entre as partes. A plataforma comunica a divergência declaratória de pagamento conforme a Parte 5, oferece texto de orientação para composição direta e registra o desfecho se as partes o informarem. Não abre chamado de pendência de pagamento, não audita comprovante, não confere valor, não bloqueia nem restringe conta por inadimplência alegada e não decide o mérito.

Não existem chamados tipificados de pagamento não realizado, visita não paga ou visita não realizada. Visitas prévias não são registradas pela plataforma.

---

### **55. Denúncias e Encerramento de Conta**

#### **55.1 Denúncia de conduta abusiva**

Denúncia de assédio, ameaça, cárcere ou conduta abusiva aciona fluxo prioritário com resposta humana em até vinte e quatro horas úteis, bloqueio cautelar bilateral de novos acordos entre as partes como medida de segurança sem juízo de mérito, oferta de canais públicos de denúncia e preservação de evidências.

Atua após o fato ou em prevenção planejada. Não é canal de socorro durante ocorrência em andamento. Aplica-se também a conteúdo de avaliação ou de recomendação que veicule ameaça ou dado pessoal de terceiro.

#### **55.2 Preservação excepcional de evidências**

Havendo denúncia formal registrada antes do prazo de eliminação, as mensagens daquele par específico são preservadas pelo tempo necessário à apuração, com registro do motivo, acesso restrito e trilha auditada de cada consulta. A preservação é nominal e nunca se estende a outras conversas.

#### **55.3 Encerramento unilateral de conta**

O encerramento do contrato de licença de uso ocorre unilateralmente pela plataforma, com base em quebra expressa dos termos de uso: fraude, documento adulterado, ofensa grave ou denúncia criminal com materialidade aparente. Inclui fraude comprovada em recomendações ou inflação artificial de contadores.

| Elemento | Regra |
| :---- | :---- |
| Momento | Imediato, a partir da decisão registrada |
| Registro | Autor, data, hora, fundamento e material considerado, com trilha imutável |
| Contestação | Canal simples de e-mail pelo atendimento, com resposta final em até dez dias úteis |
| Efeito da contestação | Sem efeito suspensivo. Não suspende o encerramento nem restaura acesso durante a análise |
| Rito | Não existe instância de julgamento interno, prazo de defesa prévia, prazo de recurso, parecer fundamentado obrigatório nem processo administrativo contencioso |
| Superfícies públicas | Invalidação ativa do cache em menos de cinco segundos. Link e perfil passam a informações neutras, sem menção ao motivo |
| Dados | Registros sob prazo legal permanecem íntegros e acessíveis às partes conforme as regras de guarda |

#### **55.4 Vedações absolutas de encerramento e sanção**

Não existe encerramento, suspensão, restrição ou rebaixamento por: recusa de solicitação; cancelamento de sessão; nota baixa isolada; baixo faturamento; inatividade; não comparecimento a encontro prévio; decurso de prazo de qualquer natureza; ausência de conferência documental; ou estar no plano gratuito.

Não existe campo, ação administrativa ou rotina automática para essas finalidades. A ausência é estrutural e verificada em teste de interface e de servidor.

---

### **56. Fale Conosco**

#### **56.1 Estrutura**

Formulário acessível na central de ajuda de ambas as aplicações, com lista fechada de sete assuntos:

| Assunto | Encaminhamento |
| :---- | :---- |
| Reclamação sobre a aplicação, o atendimento ou a cobrança da assinatura | Fila geral de atendimento |
| Sugestão de melhoria | Fila geral, com confirmação automática |
| Elogio | Fila geral, com confirmação automática |
| Dúvida sobre como usar | Fila geral |
| Problema em serviço, pagamento ou segurança | Triagem obrigatória, conforme 56.2 |
| Direitos sobre meus dados pessoais | Canal de direitos da seção 57 |
| Outros assuntos | Fila geral |

Campo de texto curto, mais anexo opcional de até três imagens ou capturas de tela do próprio aplicativo. É vedado o envio de comprovantes bancários. O formulário exibe aviso destacado acima do campo de anexo: "Envie apenas capturas de erro da aplicação. Comprovantes bancários não são analisados e são descartados no atendimento." Caso anexados indevidamente, o atendente aciona descarte imediato do arquivo com resposta informativa padrão. Não existe detecção automática de conteúdo de imagem no cliente nem no servidor.

Ao enviar, gera número de protocolo único. A mensagem fica salva em "Minhas Mensagens", com situação visível: Enviada, Em análise ou Respondida.

#### **56.2 Triagem do assunto de serviço, pagamento ou segurança**

Este assunto não roteia automaticamente para o fluxo de denúncia. A triagem separa três casos:

| Relato | Tratamento |
| :---- | :---- |
| Ameaça, violência, assédio, cárcere ou fraude | Encaminha ao fluxo prioritário de denúncia da seção 55 |
| Divergência de pagamento ou de execução, sem relato de conduta abusiva | Resposta informativa sobre composição direta entre as partes. **Vedado gerar chamado de pendência, bloqueio, restrição de conta, registro de inadimplência ou qualquer efeito sobre a conta de qualquer das partes** |
| Dúvida sobre funcionamento da ferramenta | Fila geral de atendimento |

A triagem é registrada com o motivo da classificação. Reclamação sobre pagamento nunca produz sanção, ainda que reiterada.

#### **56.3 Prazos de resposta**

| Tipo | Prazo |
| :---- | :---- |
| Segurança ou denúncia grave | Até vinte e quatro horas |
| Reclamações, dúvidas e outros assuntos | Até três dias úteis |
| Direitos sobre dados pessoais | Até quinze dias |
| Sugestões e elogios | Confirmação automática imediata, sem garantia de implementação |

Descumprimento gera incidente interno com responsável nomeado.

#### **56.4 Trava anti-abuso e operação conectada**

Máximo de cinco mensagens gerais por dia por conta. Segurança e denúncia são ilimitadas e priorizadas. A trava é por conta, nunca por aparelho. Na sexta mensagem geral, o sistema informa o limite e orienta selecionar o assunto de segurança caso seja urgente.

O formulário exige conexão ativa. O botão de envio é desabilitado sem conexão. O protocolo é gerado exclusivamente no servidor após gravação confirmada, e a situação "Enviada" só aparece após essa confirmação. Campos digitados podem ser preservados na memória temporária da sessão apenas para restauração de rascunho de tela, sem constituir fila de operações. A detecção de ausência de conexão segue o abortamento em cinco segundos definido na Parte 5.

---

### **57. Canal de Direitos de Dados**

#### **57.1 Direitos atendidos**

Acesso, correção, eliminação, portabilidade, informação sobre compartilhamento e revogação de consentimento, com resposta em até quinze dias. Inclui revogação da autorização de identidade em recomendações, com efeito imediato na vitrine pública.

#### **57.2 Acesso sem conta**

O canal é acessível sem criação de conta, para atender titulares que não são usuários e tenham sido citados em conteúdo publicado — por exemplo, pessoa mencionada em texto de avaliação ou de recomendação.

| Regra | Definição |
| :---- | :---- |
| Comprovação de vínculo | Exigida. Pedido sem comprovação entra em fila de análise humana, nunca em atendimento automático |
| Limite | Cinco solicitações por dia por contato informado, com priorização de casos de segurança |
| Vedação de disparo | O sistema não envia mensagem, código, link ou confirmação a telefone de terceiro não-usuário. A comprovação tramita dentro do próprio canal, por iniciativa do solicitante |
| Informação prestada | O titular recebe a relação das categorias de dados que existem sobre ele, a finalidade e o prazo de eliminação de cada uma |

Como a plataforma não coleta contato de referências, não registra acompanhantes e não armazena credenciais de acesso, não existem titulares dessas categorias no sistema. O canal sem conta atende exclusivamente pessoas citadas em conteúdo publicado por usuários.

#### **57.3 Consulta auditada de registro protegido**

Quando o atendimento precisa consultar registro preservado após ocultação protetiva de contato, ou mensagens preservadas por denúncia, o acesso exige vínculo a denúncia aberta, justificativa registrada e trilha auditada com autor, data, hora e finalidade. Consulta sem vínculo é bloqueada no servidor.

O titular pode solicitar relatório de quem acessou seus dados pelo próprio canal de direitos.

#### **57.4 Transparência na eliminação**

Eliminação de conta não apaga registros sob prazo legal. A tela de exclusão e a resposta ao pedido de eliminação listam nominalmente o que será mantido, por que e por quanto tempo. A tabela mestra de retenção consta da Parte 8.

---

### **58. Matriz Unificada de Notificações**

| Evento | Canal | Janela permitida | Pode desativar |
| :---- | :---- | :---- | :---- |
| Nova solicitação, de busca ou de link | Notificação e e-mail | Somente dentro da janela declarada | Não para o evento; sim para o canal |
| Contraproposta recebida | Notificação e e-mail | 8h às 20h | Sim |
| Acordo confirmado | Notificação e e-mail | 8h às 22h | Não |
| Acordo cancelado por qualquer das partes | Notificação e e-mail | 8h às 22h | Não |
| Solicitação liberada por confirmação de outra profissional | Notificação | 8h às 22h | Sim |
| Lembrete de sessão, vinte e quatro horas e quatro horas antes | Notificação | 8h às 22h | Sim |
| Lembrete de compromisso com cliente próprio, vinte e quatro horas e quatro horas antes | Notificação | 8h às 22h | Sim |
| Pagamento declarado por uma das partes | Notificação | 8h às 22h | Sim |
| Divergência declaratória de pagamento mantida por quarenta e oito horas | Notificação e e-mail | 8h às 22h | Não |
| Avaliação recebida | E-mail | 8h às 20h | Sim |
| Recomendação publicada, quando a função estiver ativa | E-mail | 8h às 20h | Sim |
| Recomendação ocultada pela moderação | E-mail ao autor, com motivo tipificado | 8h às 20h | Não |
| Profissional compatível disponível na lista de espera | E-mail | 8h às 20h | Sim |
| Confirmação de alteração de cidade ou unidade federativa | E-mail exclusivamente, com link ou código | Sob solicitação da usuária, qualquer horário | Não, obrigatório para concluir a alteração |
| Cobrança, atraso e cortesia da assinatura | E-mail e notificação | 8h às 20h | Não |
| Primeira cobrança confirmada, com liberação da conferência documental no ciclo anual | E-mail e notificação | 8h às 20h | Não |
| Aviso prévio de trinta dias sobre alteração de pesos de ordenação ou critérios de nível | E-mail e mural | 8h às 20h | Não |
| Perda do critério de mérito do Nível 3, com quinze dias de antecedência | E-mail | 8h às 20h | Não |
| Segurança ou denúncia | Notificação e contato humano | Qualquer horário | Não |

#### **58.1 Regras de silêncio e independência**

Silêncio padrão entre vinte e uma horas e oito horas para tudo que não seja segurança. O cômputo do prazo de resposta a solicitações pausa nesse período, conforme a Parte 3.

Nenhum fluxo essencial depende de notificação recebida. Tudo é acessível pela caixa de entrada dentro da aplicação. Em aparelhos que exigem instalação na tela inicial para receber notificações, a aplicação explica isso em tela de orientação e oferece e-mail como canal alternativo equivalente. Ausência de notificação não reduz visibilidade nem é registrada como comportamento.

#### **58.2 Conteúdo proibido em notificações**

| Vedação | Alcance |
| :---- | :---- |
| Contagem de recusas, individual ou agregada | Toda notificação |
| Medida de prontidão, velocidade ou taxa de resposta, sob qualquer nomenclatura | Toda notificação e todo painel |
| Comparação de faturamento ou de contadores entre profissionais | Toda notificação |
| Alerta de perda de proteção, linguagem de medo ou descrição do plano gratuito como menos seguro | Toda notificação |
| Pressão temporal artificial e linguagem de comando | Toda notificação |
| Revogação de recomendação ou variação negativa do contador de clientes atendidos | Nunca notificado à profissional |
| Ocultação protetiva de contato após cancelamento precoce | Evento silencioso. Nunca notificado |
| Rebaixamento por decurso de prazo | Evento inexistente. Nunca notificado |
| Dado de referência pessoal ou de qualquer terceiro não-usuário | Toda notificação |
| Progresso da lista de tarefas, tarefa não concluída ou tempo de execução | Toda notificação, para ambas as partes |
| Marcações locais não sincronizadas | Comunicadas apenas por aviso discreto dentro da tela da lista, com contagem de itens pendentes. Nunca por notificação |
| Termo do vocabulário securitário vetado, inclusive em negativa | Toda notificação |
| Nome do parceiro externo com o portão fechado | Toda notificação |

---

### **59. Mural de Avisos**

Área unidirecional de comunicação institucional, acessível no menu inicial de ambas as aplicações, com indicador visual quando houver aviso novo não lido.

| Aspecto | Regra |
| :---- | :---- |
| Quem publica | Apenas Gestor ou administrador de topo |
| O que o usuário faz | Lê e marca como lido. Não existe comentário, reação, curtida ou resposta visível a outros usuários |
| Tipos permitidos | Manutenção da aplicação; atualização de regras ou termos; dicas práticas de segurança no atendimento; avisos regionais que afetem disponibilidade; aviso prévio de trinta dias sobre alteração de pesos de ordenação, critérios de nível ou coeficientes de tempo da calculadora |
| Público-alvo | Escolha obrigatória entre apenas profissionais, apenas contratantes ou ambos. Filtro regional opcional por cidade ou unidade federativa. Para avisos de alteração de pesos ou de coeficientes, filtro obrigatório por situação de assinatura, restrito a assinantes |
| Estrutura | Título de até oitenta caracteres; texto simples de até mil e quinhentos caracteres, sem formatação rica, sem imagens incorporadas e sem links externos além de páginas institucionais da plataforma; data de início; data de validade; botão de marcar como lido |
| Notificação | Novo aviso não gera notificação no aparelho. O indicador visual é o único sinal. Duas exceções: aviso de segurança regional grave, que pode ser notificado respeitando o silêncio noturno; e aviso prévio de trinta dias sobre pesos ou coeficientes, enviado também por e-mail às assinantes, porque a antecedência é obrigação contratual e não pode depender de a usuária abrir o mural |
| Auditoria | Toda publicação, edição e remoção registra autor, data, hora, conteúdo anterior e novo, guardado por doze meses após o encerramento |

Conteúdo proibido no mural: cobrança, ameaça ou pressão temporal artificial; comparação de ganhos ou de contadores entre profissionais; linguagem de medo ou de perda de proteção; menção ao parceiro externo fora do portão; promoção comercial de terceiros; sugestão de que profissionais do plano gratuito sejam menos seguras; condicionamento de destaque a qualquer renovação documental; termo do vocabulário securitário vetado.

---

### **60. Painel Administrativo**

#### **60.1 Módulos operacionais**

| Módulo | Conteúdo e limites |
| :---- | :---- |
| Fila de conferência documental | Única fila do sistema, restrita a assinantes anuais com primeira cobrança confirmada. Solicitações de contas gratuitas ou em experiência são recusadas na origem e não chegam à fila. Conferência visual de legibilidade e correspondência com a foto de rosto. Prazo-alvo de vinte e quatro horas úteis, máximo de quarenta e oito. Indicador de taxa de rejeição e reenvio por ilegibilidade ou divergência visível, com alerta ao ultrapassar vinte por cento dos envios — portão de capacidade antes de escalar a aquisição |
| Fila de conferência de licenças | Habilitação técnica e licença sanitária ou ambiental para os serviços regulados. Conferência humana de existência e autenticidade aparente antes da liberação, com registro de autor, data, hora e resultado. Não constitui certificação de competência |
| Moderação de denúncias | Bloqueio cautelar bilateral, preservação de prova e resposta em vinte e quatro horas úteis |
| Moderação de avaliações e recomendações | Remoção apenas nos limites da Parte 6, com motivo tipificado, autor, data e hora. Crítica legítima nunca removida a pedido |
| Atendimento | Fila do Fale Conosco com prazos por tipo, triagem do assunto de serviço e pagamento conforme 56.2, e fila do canal de direitos |
| Gestão de catálogo | Criação, alteração e desativação de serviços, extras e capacidades, sincronizando nos dois cadastros. Classificação obrigatória de campo novo como rígido, avisável ou ordenável, aplicando o teste de dano físico, material ou ilegalidade. Campo sem classificação não entra em produção. Filtro sem campo correspondente declarado é defeito bloqueante |
| Gestão de planos | Criação, edição, estados e cupons, exclusivamente sobre a assinatura de software |
| Portão do benefício externo | Configuração das quatro condições, com histórico de alterações e bloqueio automático de menção enquanto fechado |
| Monitoramento de invalidação de cache | Tempo entre evento de ocultação, retorno ao gratuito ou encerramento e confirmação de descarte no servidor de borda, com alerta acima de cinco segundos e abertura de incidente |
| Auditoria de aderência da ordenação | Reconstrução amostrada de buscas reais a partir dos quatro fatores registrados, comparando a ordem exibida com a fórmula publicada. Divergência é defeito bloqueante. Resultado registrado com data, amostra e conclusão, trimestralmente |
| Painel financeiro | Receita bruta, impostos, cobrança, custo do parceiro externo, contribuição líquida por tipo de pagante, participação do ciclo anual com alerta em trinta e cinco por cento, e distância do ponto de equilíbrio em número de pagantes e em ritmo de cadastros necessário |
| Painel de autonomia agregado | Mesmos indicadores do relatório da profissional, em agregado, como guarda-corpo de conformidade |
| Auditoria de ações | Trilha imutável de toda ação administrativa, com autor, data, hora, origem de rede, estado anterior, estado novo e motivo. Guarda de cinco anos |
| Conteúdo institucional | Publicação e gestão do mural |
| Controle de incidentes | Abertura, responsável nomeado e acompanhamento até correção |

#### **60.2 Indicadores-zero monitorados**

Qualquer valor acima de zero gera incidente interno com responsável nomeado e bloqueia nova publicação até a correção.

| Indicador |
| :---- |
| Perfis gratuitos ou em experiência com fluxo de conferência documental acessível |
| Perfil sem conferência documental exibindo selo ou sugestão de documento conferido, em qualquer plano |
| Mensagens, códigos ou links disparados pelo sistema a telefone de terceiro não-usuário, com reconciliação diária auditada |
| Sugestões de vínculo, consultas cruzadas ou convites entre a carteira de clientes próprios e a base de contratantes |
| Campo, coluna ou conteúdo de instrução de acesso, senha, código ou chave em qualquer superfície |
| Anexo de arquivo no chat interno |
| Componente de upload ou armazenamento de comprovante bancário |
| Hospedagem de imagem de ambiente de imóvel |
| Campo ou seletor de percentual de adiantamento |
| Geração de código de pagamento, imagem de código, sequência copiável de pagamento ou link direto bancário |
| Métrica individual de prontidão, velocidade ou taxa de resposta, sob qualquer nomenclatura |
| Contagem de recusas persistida além de noventa dias |
| Registro de tempo por tarefa exposto a contratante ou à administração |
| Registro de coordenada geográfica, entrada, saída ou cronômetro de execução |
| Cadastro, campo ou relatório de acompanhantes ou de equipe |
| Alerta automático de recorrência doméstica por contagem de sessões semanais |
| Chamado de pendência de pagamento, bloqueio ou restrição por inadimplência alegada |
| Registro, agendamento ou taxa de visita prévia |
| Fluxo de homologação bilateral de itens da lista de tarefas |
| Rebaixamento, ocultação de selo ou perda de posição por decurso de prazo |
| Ação de encerramento ou sanção por recusa, cancelamento, nota baixa, inatividade ou faturamento |
| Rito de defesa prévia ou recurso com prazo vinculante para encerramento de conta |
| Dever de intervenção em risco físico em curso atribuído ao atendimento |
| Reembolso proporcional de ciclo anual após sete dias |
| Exportação em lote contendo endereço residencial completo de contratantes |
| Consulta recorrente automatizada de situação cadastral a base externa |
| Faixa, média ou referência de preço de mercado por região |
| Biometria facial, modelo biométrico ou chamada de vídeo de verificação |
| Termo do vocabulário securitário vetado em qualquer tela, inclusive em negativa não excepcionada |
| Menção ao parceiro externo com o portão fechado |
| Notificação de solicitação fora da janela declarada |
| Vazamento de dados entre as duas aplicações ou entre imóveis do mesmo contratante |
| Relaxamento de campo rígido em qualquer passo da busca |
| Filtro de busca sem campo correspondente declarado |
| Soma dos pesos publicados diferente de cem por cento |
| Divergência entre a ordem publicada e a executada |
| Exposição de perfil oculto, rebaixado ou encerrado acima de cinco segundos |
| Objeto de domínio sem gatilho explícito de entrada e saída de estado |
| Prazo de retenção sem evento de início definido |

#### **60.3 Capacidades ausentes por impossibilidade técnica**

Reafirma-se, como requisito de aceite auditável em revisão e em teste, a lista da Parte 1, seção 4. Nenhuma tela administrativa contém campo para alterar faixa de preço ou janela da profissional, ação de punir recusa ou desempenho, botão de atribuir profissional a serviço, meta obrigatória de aceite, registro de jornada, montagem de código de pagamento, relatório de tempo por tarefa, dado pessoal de não-usuário, cruzamento entre carteira própria e base de contratantes, disparo a terceiro, métrica de prontidão ou rebaixamento por decurso de prazo.

A única exceção auditável permanece sendo a alteração manual do Nível de Destaque por Gestor ou administrador de topo, com motivo obrigatório de lista pré-aprovada ou justificativa textual e registro imutável completo.

---

### **61. Integrações Externas e Modo Degradado**

| Serviço | Direção | O que trafega | Frequência | Comportamento na falha |
| :---- | :---- | :---- | :---- | :---- |
| Parceiro externo — consulta | Leitura | Identificador da assinante, retornando estado do vínculo e data | Uma vez a cada vinte e quatro horas ou sob demanda | Exibe "Não foi possível verificar agora". Nada é bloqueado |
| Parceiro externo — sinalização | Saída | Identificador e estado da assinatura | Em até vinte e quatro horas após mudança | Reenvio automático por setenta e duas horas, com alerta interno |
| Parceiro externo — acesso | Encaminhamento | Chave de uso único, validade de cinco minutos | Sob clique | Link público alternativo |
| Cobrança da assinatura | Recebimento | Valor da assinatura e dados de pagamento | Conforme ciclo | Nova tentativa em D+1, D+3 e D+7 |
| Envio de mensagens | Saída | Telefone e conteúdo, exclusivamente para usuárias autenticadas | Por evento | Alternância para e-mail |
| Emissão de nota fiscal | Saída | Dados da assinatura de software | Mensal ou anual | Fila e reemissão |
| Servidor de borda | Saída e controle | Endereço público do perfil e ordem de invalidação | A cada evento de ocultação, retorno ao gratuito ou encerramento | Incidente interno e geração sem cache na resposta seguinte |

Regras de contorno: nenhuma integração transporta valor de serviço prestado. Nenhuma envia ao parceiro externo dados de agenda, preço, avaliação, localização, carteira, conversas ou listas de tarefas. Toda integração tem modo degradado documentado, e nenhum parceiro pode indisponibilizar a aplicação.

Integrações proibidas: bases policiais ou judiciais; provedores de pagamento para liquidação de serviços entre as partes; consulta externa de CPF; consulta recorrente de situação cadastral de CNPJ. A validação de documento cadastral é integralmente matemática e local, com espelho obrigatório no servidor, conforme a Parte 1.

---

### **62. Constantes desta Parte**

| Constante | Valor |
| :---- | :---- |
| Preço do ciclo mensal | R$ 49,90 |
| Preço do ciclo anual | R$ 499,00, equivalente a R$ 41,58 por mês |
| Período de experiência sem cartão | Quatorze dias |
| Novas tentativas de cobrança | D+1, D+3 e D+7 |
| Cortesia de inadimplência | Sete dias |
| Arrependimento com reembolso integral | Até sete dias corridos da contratação |
| Restituição após sete dias no ciclo anual | Inexistente |
| Histórico visível no plano gratuito | Noventa dias |
| Orçamentos salvos no plano gratuito | Dez modelos ativos |
| Clientes ativos na carteira no plano gratuito | Cinco |
| Solicitações recebidas por mês no plano gratuito | Três |
| Validade da chave de acesso ao parceiro | Cinco minutos |
| Frequência máxima de consulta ao parceiro | Uma a cada vinte e quatro horas |
| Sinalização de mudança de estado ao parceiro | Até vinte e quatro horas |
| Alerta de participação do ciclo anual | Trinta e cinco por cento |
| Limite de participação do ciclo anual sem reprecificação | Quarenta por cento |
| Portão de taxa de rejeição e reenvio por ilegibilidade ou divergência da conferência documental | Alerta em vinte por cento dos envios |
| Prazo-alvo da conferência documental | Vinte e quatro horas úteis |
| Prazo máximo da conferência documental | Quarenta e oito horas úteis |
| Resposta a denúncia de segurança | Até vinte e quatro horas úteis |
| Resposta a assuntos gerais | Até três dias úteis |
| Resposta a direitos de dados | Até quinze dias |
| Resposta a contestação de encerramento | Até dez dias úteis, sem efeito suspensivo |
| Limite de mensagens gerais por dia | Cinco por conta |
| Limite de solicitações no canal de direitos sem conta | Cinco por dia por contato informado |
| Anexos no Fale Conosco | Até três imagens ou capturas de tela |
| Título do mural | Até oitenta caracteres |
| Texto do mural | Até mil e quinhentos caracteres |
| Aviso prévio de alteração de pesos, critérios ou coeficientes | Trinta dias |
| Antecedência de aviso de perda de critério de mérito | Quinze dias |
| Silêncio noturno | Vinte e uma horas às oito horas |
| Janela máxima de exposição residual de cache | Cinco segundos |
| Guarda de registros do mural | Doze meses após encerramento |
| Guarda de mensagens do Fale Conosco | Doze meses após encerramento; cinco anos se versar sobre direitos de dados ou houver denúncia |
| Guarda de trilha administrativa | Cinco anos |

---

### **63. Critérios de Aceite desta Parte**

| # | Cenário | Resultado exigido |
| :---- | :---- | :---- |
| 1 | Conta gratuita ou em experiência tenta acessar conferência documental | Fluxo inexistente. Solicitação recusada na origem, sem chegar à fila |
| 2 | Assinante mensal adimplente consulta a área de conferência | Recurso indisponível, com explicação de que integra o ciclo anual. Perfil mantém Nível 2 e rótulo factual de estado não conferido |
| 3 | Assinante anual tem primeira cobrança confirmada | Conferência liberada automaticamente, sem nova solicitação, com aviso por e-mail e notificação |
| 4 | Usuária cancela o ciclo anual no quarto mês | Renovação suspensa; acesso ativo até o fim dos doze meses; zero restituição proporcional; regra exibida antes da contratação e no cancelamento |
| 5 | Usuária exerçe arrependimento no sexto dia | Reembolso integral, incluindo o ciclo anual |
| 6 | Assinante migra de mensal para anual no meio do ciclo | Crédito proporcional dos dias não usados aplicado ao novo ciclo. Não constitui restituição |
| 7 | Inadimplência esgota a cortesia | Nível 1; selos removidos; rótulo factual; link neutro; cache invalidado em menos de cinco segundos; histórico restrito a noventa dias; orçamentos excedentes arquivados sem exclusão; compromissos com clientes próprios e endereços privados intactos |
| 8 | Administrador desativa plano | Alerta de assinantes impactados e de receita perdida em contribuição líquida, não em receita bruta |
| 9 | Uma das quatro condições do portão do parceiro é falsa | Cartão não exibido; nome do parceiro ausente de todas as superfícies; prévia com o nome bloqueada pelo verificador |
| 10 | Consulta ao parceiro falha por três dias | "Não foi possível verificar agora", nunca apresentado como Inativo. Botão de acesso funcionando. Nenhuma outra função afetada |
| 11 | Inspeção de todas as telas quanto ao vocabulário securitário | Zero ocorrência dos termos vetados, inclusive em frases negativas |
| 12 | Inspeção do tráfego ao parceiro | Apenas identificador e estado. Zero dado de agenda, preço, avaliação, localização, carteira, conversa ou lista de tarefas |
| 13 | Relato de violência em curso ao atendimento | Mensagem estática com os telefones públicos. Zero mediação, zero diligência, zero contato com autoridades |
| 14 | Contratante relata pagamento não recebido, sem conduta abusiva | Resposta informativa sobre composição direta. Zero chamado de pendência, zero bloqueio, zero restrição, zero registro de inadimplência |
| 15 | Mesmo relato reiterado cinco vezes | Nenhuma sanção em nenhuma hipótese |
| 16 | Relato de ameaça pelo mesmo assunto | Triagem encaminha ao fluxo prioritário, com resposta em vinte e quatro horas úteis e bloqueio cautelar bilateral |
| 17 | Conta encerrada por quebra de termos | Encerramento imediato; contestação por e-mail com resposta em até dez dias úteis; sem efeito suspensivo; zero instância de defesa prévia ou recurso |
| 18 | Tentativa de encerrar conta por quarenta recusas no mês | Ação inexistente na interface e no servidor |
| 19 | Tentativa de rebaixar nível por decurso de prazo | Ação inexistente |
| 20 | Pessoa citada em avaliação pede acesso aos seus dados, sem ter conta | Canal acessível sem cadastro; comprovação de vínculo exigida; resposta em até quinze dias; zero disparo do sistema a telefone de terceiro |
| 21 | Pedido sem comprovação de vínculo | Fila de análise humana, nunca atendimento automático |
| 22 | Atendimento tenta consultar registro protegido sem denúncia vinculada | Bloqueado no servidor |
| 23 | Titular pede relatório de quem acessou seus dados | Relatório fornecido pelo canal de direitos |
| 24 | Sexta mensagem geral no mesmo dia | Bloqueada com orientação sobre o assunto de segurança. Denúncias permanecem ilimitadas |
| 25 | Envio do Fale Conosco sem conexão | Botão desabilitado; zero protocolo gerado; rascunho preservado apenas na memória temporária da tela |
| 26 | Tentativa de anexar comprovante bancário no Fale Conosco | Aviso impeditivo visível acima do campo de anexo; arquivo descartado imediatamente pela triagem com resposta informativa padrão; zero detecção automática de imagem |
| 27 | Solicitação enviada fora da janela declarada | Zero notificação naquele momento. Prazo iniciando no primeiro momento elegível |
| 28 | Contratante cancela acordo antes da data | Notificação de cancelamento enviada a ambas as partes; ocultação de contato silenciosa, sem notificação sobre a ocultação |
| 29 | Busca sem resultado com inscrição em lista de espera | E-mail quando surgir profissional compatível, dentro da janela permitida e desativável |
| 30 | Contratante revoga recomendação | Zero notificação à profissional |
| 31 | Contador de clientes atendidos varia negativamente | Zero notificação à profissional |
| 32 | Inspeção de todas as notificações quanto a métrica de prontidão | Zero ocorrência, sob qualquer nomenclatura |
| 33 | Marcações locais pendentes de sincronização | Aviso discreto apenas dentro da tela da lista. Zero notificação no aparelho |
| 34 | Gestor publica aviso no mural | Indicador visual aparece; zero comentário, reação ou resposta disponível; registro de auditoria completo |
| 35 | Aprovada alteração de peso de ordenação | E-mail às assinantes no mesmo dia; aviso no mural filtrado; nova fórmula entra em vigor trinta dias depois; página pública atualizada no instante exato |
| 36 | Novo aviso comum no mural | Zero notificação no aparelho. Indicador visual é o único sinal |
| 37 | Aviso de segurança regional grave | Notificação permitida, respeitando o silêncio noturno |
| 38 | Gestor cria campo novo no catálogo sem classificar | Publicação bloqueada |
| 39 | Gestor cria filtro sem campo correspondente no cadastro da profissional | Defeito bloqueante de publicação |
| 40 | Taxa de rejeição e reenvio por ilegibilidade ou divergência da conferência documental ultrapassa vinte por cento dos envios | Alerta de portão de capacidade, com investimento em melhoria da captura antes de escalar aquisição |
| 41 | Participação do ciclo anual cruza trinta e cinco por cento | Alerta no painel financeiro |
| 42 | Inspeção de todos os painéis administrativos quanto às capacidades interditadas | Zero campo, ação, relatório ou rotina correspondente a qualquer item da lista |
| 43 | Alteração manual de Nível de Destaque sem motivo | Operação bloqueada |
| 44 | Qualquer indicador-zero registra valor acima de zero | Incidente interno aberto com responsável nomeado e bloqueio de nova publicação até correção |
| 45 | Inspeção do catálogo de integrações | Zero integração com base policial ou judicial, com provedor de pagamento para liquidação de serviços, com consulta externa de CPF ou com consulta recorrente de CNPJ |

---

## **PARTE 8 — GOVERNANÇA DE DADOS, REQUISITOS TÉCNICOS, MODELAGEM, LÉXICO, ESTADOS, AUTONOMIA, ECONOMIA, FASES, TESTES E RISCOS**

### **64. Governança de Dados e Retenção**

#### **64.1 Papéis de tratamento**

| Categoria de dados | Quem decide a finalidade e responde pelo tratamento | Papel da plataforma |
| :---- | :---- | :---- |
| Cadastro de profissional e de contratante | A plataforma | Responsável direta |
| Perfil público, busca, acordos, avaliações | A plataforma, com responsabilidades divididas descritas no aviso de privacidade e no acordo entre as partes | Responsável direta |
| Clientes próprios digitados pela profissional, incluindo endereço privado | A profissional | Guarda e trata em nome dela, sem finalidade própria |
| Compromissos com clientes próprios e listas privadas de tarefas desses compromissos | A profissional | Guarda e trata em nome dela |
| Referências pessoais | Não se aplica: apenas o número declarado é registrado, sem dado de pessoa | Sem tratamento de dado de terceiro |
| Contatos de confiança para compartilhamento de chegada | Não se aplica: nenhum contato é registrado | Sem tratamento de dado de terceiro |

Registros de clientes próprios não criam conta no módulo do contratante, não disparam convite e não geram vínculo sistêmico com a base de contratantes.

#### **64.2 Tabela mestra de retenção**

Todo prazo tem evento de início explícito. Prazo sem marco inicial é defeito bloqueante de publicação.

| Informação | Finalidade | Base legal | Guarda | Evento que inicia o prazo |
| :---- | :---- | :---- | :---- | :---- |
| Nome, documento cadastral, nascimento, telefone, e-mail | Identificação e prevenção a fraude | Execução de contrato | Conta ativa mais 90 dias; depois eliminação, salvo obrigação legal | Encerramento da conta |
| Imagem de documento oficial (exclusivo do ciclo anual pago) | Conferência documental contratada | Execução de contrato | Eliminada em até 30 dias; guarda-se resultado, data e responsável | Conclusão da conferência |
| Foto de rosto do perfil | Identificação pública | Execução de contrato | Enquanto a conta estiver ativa | — |
| Resultado da conferência documental | Prova do serviço contratado e histórico do selo | Obrigação legal | 5 anos, com acesso auditado | Conclusão da conferência |
| Documento de licença sanitária ou ambiental dos serviços regulados | Habilitação operacional | Execução de contrato | Eliminada em até 30 dias; guarda-se resultado, data e responsável | Conclusão da conferência |
| Contagem declarada de referências | Organização privada da profissional | Execução de contrato | Apenas o número, enquanto a conta estiver ativa | — |
| Cidade, unidade federativa, bairro-base, raio, perfis de imóvel | Compatibilidade de busca | Execução de contrato | Enquanto a conta estiver ativa | — |
| Endereço de cliente próprio na carteira | Deslocamento da profissional | Execução de contrato, com a profissional como responsável | Enquanto ela não o elimine; nunca trafega em superfície compartilhada | — |
| Histórico operacional visível na tela | Gestão | Execução de contrato | 90 dias no plano gratuito; completo no pago | Data de cada registro |
| Janelas declaradas e alterações, faixas de preço, aceites de termos | Prova de autonomia | Legítimo interesse e obrigação legal | 5 anos | Data de cada registro |
| Registro transitório de recusa | Comunicação às partes durante a solicitação viva | Execução de contrato | Até 90 dias, sem contagem individual persistida além disso | Encerramento da solicitação |
| Métrica agregada e anônima de liquidez do funil | Saúde do produto | Legítimo interesse, sem identificação | Até 90 dias, janela móvel de apuração de 30 dias | Data de cada apuração |
| Acordos e todas as versões | Prova contratual | Execução de contrato | 5 anos | Conclusão do atendimento |
| Mensagens da conversa | Comunicação entre as partes | Execução de contrato | 90 dias | Conclusão ou cancelamento do atendimento, o que ocorrer primeiro |
| Mensagens preservadas por denúncia formal | Apuração | Legítimo interesse com motivo registrado | Tempo necessário à apuração, até 5 anos | Registro da denúncia, obrigatoriamente anterior ao prazo de eliminação |
| Registro interno de contato após ocultação protetiva | Apuração de denúncia | Obrigação legal | 5 anos, acesso restrito e auditado | Cancelamento do acordo |
| Registros de acesso ao sistema | Obrigação legal | Marco Civil da Internet | 6 meses | Data de cada acesso |
| Consentimentos e versões de termos aceitos | Prova | Obrigação legal | 5 anos | Término da relação contratual |
| Estado do benefício externo | Informação à usuária | Execução de contrato | Estado atual mais 12 meses de histórico | Data de cada mudança de estado |
| Orçamentos salvos e modelos | Precificação e histórico comercial | Execução de contrato e legítimo interesse | Enquanto a conta estiver ativa; registros de autonomia por 5 anos | Data de cada cálculo |
| Origem do cadastro | Captação via link | Execução de contrato | Enquanto a conta estiver ativa; eliminada com ela, salvo acordos vinculados | — |
| Canal de entrada de cada pedido | Atribuição do pedido | Execução de contrato | 12 meses | Data do pedido |
| Recomendações diretas (fase posterior) | Prova social verificada | Consentimento e execução de contrato | Até revogação ou exclusão da conta; 5 anos se houver denúncia ou moderação | Revogação, exclusão ou registro da denúncia |
| Estado dos itens da lista privada de tarefas | Controle privado da execução | Execução de contrato | Visível durante a sessão e no histórico privado; sem tempo por item | — |
| Compromisso com cliente próprio | Agenda e execução privada | Execução de contrato, com a profissional como responsável | Enquanto a conta estiver ativa; arquivamento preserva registros de autonomia por 5 anos; eliminação a pedido dela, salvo obrigação legal | — |
| Marcações locais no aparelho | Continuidade sem sinal | Execução de contrato | Exclusivamente identificadores da lista, estrutura genérica dos itens do dia (identificação do item, seção e rótulo operacional padrão de catálogo/insumo sem dados pessoais) e estado marcado ou não marcado. Zero dado pessoal. Apagamento após sincronização confirmada; validade máxima de 24 horas | Primeira marcação não confirmada |
| Consultas anônimas do primeiro estágio do link | Estatística de conversão | Legítimo interesse, sem identificação | Agregadas, 12 meses | Data da consulta |
| Favoritos do contratante | Lista privada de recontratação | Execução de contrato | Enquanto a conta estiver ativa | — |
| Cliente Preferido | Organização privada da profissional | Execução de contrato | Enquanto a conta estiver ativa; nunca exposto | — |
| Avisos do mural e marcação de leitura | Comunicado institucional | Legítimo interesse | Enquanto vigentes; registro por 12 meses | Encerramento do aviso |
| Mensagens do Fale Conosco | Atendimento | Execução de contrato e obrigação legal | 12 meses; 5 anos se versar sobre direitos de dados ou houver denúncia | Encerramento do protocolo |
| Pedidos em aberto e candidaturas (fase posterior) | Conexão entre demanda e interesse | Execução de contrato | Expiração em 7 dias ou 2 horas antes da data; histórico por 12 meses; 5 anos se houver denúncia | Publicação do pedido |
| Registros amostrados dos fatores de busca | Auditoria de aderência da ordenação | Legítimo interesse | 12 meses | Data da busca |
| Trilha de ações administrativas | Auditoria de privilégios | Obrigação legal | 5 anos | Data da ação |

#### **64.3 Regras transversais de privacidade**

| Regra | Definição |
| :---- | :---- |
| Ausência de credenciais | Instruções de acesso ao imóvel — senhas, códigos de portaria, chaves, trincas — não são coletadas, transmitidas nem armazenadas em nenhuma superfície, inclusive carteira privada, lista de tarefas e conversa. As partes as trocam diretamente por canal externo |
| Ausência de imagens do imóvel | Nenhuma imagem de ambiente ou de execução é recebida ou hospedada. A única imagem armazenada é a foto de rosto da profissional, para identificação pública |
| Ausência de comprovantes | Nenhum comprovante de transferência bancária é recebido, transmitido ou armazenado. A conversa transporta apenas texto |
| Ausência de dado de saúde | Nenhum diagnóstico, doença, medicação ou informação clínica é coletado em qualquer campo. Restrições a produtos são registradas como preferências de insumos. Campos livres passam por bloqueio automático de termos clínicos. Necessidades de mobilidade ou de cuidado e restrições alimentares associadas a pessoa ou residência identificável configuram dado pessoal sensível referente à saúde (LGPD, art. 11) e não são coletadas: o serviço de cuidado de crianças ou idosos está fora do escopo do MVP e o serviço E3 restringe-se à escolha de cardápio e ao fornecimento de insumos |
| Ausência de dado de terceiro | Nenhum nome, telefone, documento ou contato de acompanhante, referência ou contato de confiança é coletado. Nenhum disparo do sistema a quem não criou conta própria, com reconciliação diária auditada do serviço de envio |
| Ausência de telemetria | Nenhuma coordenada geográfica, cerca virtual, registro de entrada ou saída, cronômetro de execução ou tempo por tarefa |
| Criptografia | Proteção em trânsito e em repouso para documento cadastral, endereço, telefone, chave de pagamento e documentos enviados. Aplica-se igualmente ao endereço privado de cliente próprio |
| Minimização na exportação | Exportação de dados de contratantes limitada a data, valor recebido, primeiro nome e bairro, com supressão definitiva de logradouro, número, complemento e telefone, aplicada no servidor antes da geração do arquivo. Nenhum relatório, formato ou filtro produz arquivo com endereço residencial completo em lote |
| Transparência na eliminação | Eliminação de conta não apaga registros sob prazo legal. A tela lista nominalmente o que será mantido, por que e por quanto tempo |
| Consulta auditada | Acesso a registro preservado exige denúncia aberta vinculada, justificativa registrada e trilha com autor, data, hora e finalidade. Consulta sem vínculo é bloqueada no servidor. O titular pode pedir relatório de quem acessou seus dados |
| Encarregado | Nomeado e publicado, com canal acessível sem conta |
| Relatório de impacto | Elaborado antes do lançamento, cobrindo: conferência documental exclusiva do ciclo anual pago; validação matemática local do documento cadastral; referências sem coleta de contato; ausência de dado sensível de saúde, com os serviços de cuidado fora do escopo do MVP; ausência de credenciais, imagens e comprovantes; prévias de link; origem do cadastro; autorização de identidade em recomendações; segregação das duas listas de tarefas; persistência local não pessoal; consultas anônimas do primeiro estágio |

---

### **65. Requisitos Não-Funcionais**

| Requisito | Alvo |
| :---- | :---- |
| Instalação | Duas identidades instaláveis independentes na tela inicial do celular, sem passar por loja |
| Isolamento de escopo | Aplicação da profissional sob `/aliada/`, módulo do contratante sob `/zelo/`, ou subdomínios dedicados, impedindo colisão de cache, permissões de notificação e ícones |
| Aparelhos suportados | Android 8 ou superior; iPhone com sistema 16.4 ou superior. Validação obrigatória em aparelho de entrada com 1 a 2 gigabytes de memória |
| Tela mínima | 320 pixels de largura |
| Primeira carga | Até 5 segundos em rede 3G, em aparelho de entrada |
| Peso da primeira carga | Até 300 kilobytes comprimidos por aplicação |
| Consumo por sessão típica | Até 2 megabytes |
| Operação conectada obrigatória | Cache apenas para arquivos estáticos de estrutura. Dados, listas, propostas, acordos, declarações e mensagens exigem conexão ativa. Não há fila de operações de banco no aparelho |
| Exceção única | Marcar e desmarcar itens da lista privada de tarefas funciona sem conexão, com preservação local não pessoal do estado marcado e do esqueleto estrutural dos itens do dia |
| Continuidade em campo | Zero perda de marcações após encerramento da aplicação pelo sistema do aparelho, abertura da câmera nativa ou alternância para outro aplicativo, com renderização dos rótulos genéricos das tarefas a partir do cache estrutural |
| Detecção de rede sem saída | Abortamento de tentativa sem resposta em até 5 segundos, sem travar a tela |
| Intervalo entre tentativas automáticas | Mínimo de 15 segundos |
| Exposição residual de perfil indisponível | Menor que 5 segundos após ocultação, retorno ao gratuito ou encerramento, por invalidação ativa de cache |
| Impacto da lógica de resiliência | Máximo de 5 kilobytes no pacote, implementada com recursos nativos do navegador, sem bibliotecas externas |
| Preparação das prévias | Integralmente no servidor de borda, sem adicionar peso ao pacote carregado no aparelho |
| Desktop | Layout adaptado, mesmas funções, com aproveitamento de largura para agenda e relatórios |
| Contraste | Nível AA das diretrizes de acessibilidade |
| Texto base e alvos de toque | Texto de 16 pixels ou mais; alvos de 44 pixels ou mais |
| Leitura por voz | Compatível com leitores de tela nativos. Selos com texto alternativo descritivo |
| Divulgação progressiva | Máximo de 3 a 4 perguntas por tela nos formulários longos |
| Linguagem | Frases curtas, vocabulário cotidiano, sem estrangeirismo e sem jargão jurídico fora dos contratos |
| Disponibilidade | 99,5% mensal |
| Picos previstos | Domingo das 18h às 22h; segunda-feira das 7h às 10h |
| Fuso horário | Único no lançamento. Expansão exige revisão de todas as regras de janela |
| Tempo de resposta da busca | Até 3 segundos, com retorno parcial e aviso, nunca tela vazia |

#### **65.1 Comportamento sem rede**

Ações com efeito jurídico ou econômico — aceitar, recusar, contrapropor, confirmar acordo, declarar pagamento, enviar mensagem, publicar pedido — bloqueiam com retorno visual imediato: "Sem conexão com a internet. Conecte-se para continuar." A navegação e a leitura do que já está carregado permanecem possíveis.

O indicador de conexão do aparelho é tratado como pista, nunca como prova. O estado exibido deriva do resultado das últimas tentativas reais.

Campos digitados em formulários longos podem ser preservados na memória temporária da sessão apenas para restauração de rascunho de tela, sem constituir motor de execução sem servidor. Exceção da lista de tarefas: o esqueleto não nominal da lista aberta no dia — identificadores, seção e rótulo operacional padrão dos itens, sem dado pessoal — é preservado na memória persistente não pessoal para manter a tela renderizável após encerramento pelo sistema, e é expurgado após a sincronização confirmada ou em até 24 horas, o que ocorrer primeiro. Notas privadas da lista de tarefas, endereço de cliente próprio e qualquer texto livre sensível nunca são gravados em memória do aparelho, temporária ou persistente.

#### **65.2 Reconciliação**

O servidor é a referência. Marcações locais não confirmadas são reenviadas. Havendo divergência para o mesmo item, prevalece o estado mais recente informado pela profissional, com aviso discreto. Não existe resolução de conflito sobre qualquer outro objeto.

Perda residual declarada: limpeza manual dos dados do navegador, ou mais de 24 horas sem qualquer conexão bem-sucedida, descartam marcações não confirmadas. Perda aceita, com aviso explícito. Em redes lentas mas funcionais, uma operação legítima pode ser abortada e exigir nova tentativa manual; o custo é repetição de toque, não perda de dado.

---

### **66. Entidades de Dados**

Relacionamentos descritos em linguagem comum. Cada entidade indica seus campos, suas ausências estruturais e suas invariantes verificáveis.

#### **66.1 Imóvel**

Um contratante possui de zero a dez imóveis ativos.

Campos: identificação; contratante; apelido de uso próprio; código postal; endereço completo; tipo de construção; área em metros quadrados; quartos; banheiros, com lavabo contado separado; pavimentos; andar; presença de elevador; tipo de escadas; piso predominante; material do forro; quantidade de vidros e janelas; presença e quantidade de box de blindex; ilha na cozinha; coifa; churrasqueira interna; áreas externas; quantidade de guarda-roupas e cômodas; regra de acesso de condomínio; vaga para estacionar; observações operacionais; situação ativa; datas de criação e atualização.

**Ausências estruturais:** não existe campo de instruções de acesso, senha, código, chave, trinca ou fotos do imóvel.

Invariantes: limite de dez ativos validado no servidor e na tela. Seletor disponível no cadastro e na finalização do pedido, permitindo alternar ou cadastrar novo no próprio fluxo. Vazamento de dados entre imóveis do mesmo contratante é indicador-zero.

#### **66.2 Contratante**

Campos: identificação; nome completo; nome de exibição; documento cadastral em texto normalizado de até 14 caracteres sem pontuação, aceitando letras e números, protegido por criptografia; data de nascimento; telefone confirmado; e-mail confirmado; forma de pagamento habitual, informativa; origem do cadastro; profissional de origem, preenchida apenas quando a origem é link; canal de entrada do pedido, atualizado a cada solicitação; datas de criação e atualização. Contratante pessoa jurídica: o cadastro é desdobrado em fluxo próprio e exige razao_social, cnpj_empresa (alfanumérico de até 14 caracteres, validação Módulo 11), cpf_responsavel (alfanumérico de até 11 caracteres, validação Módulo 11) e data_nascimento_responsavel com verificação de maioridade de 18 anos, no lugar da data de nascimento da pessoa física; a trava da seção 5.2 cruza simultaneamente o cnpj_empresa e o cpf_responsavel contra o CPF da profissional titular.

Origens possíveis: busca direta, link de profissional, parceria. Canais de entrada possíveis: busca, link, favoritos, pedido em aberto.

Invariantes: a origem é gravada uma única vez, na criação da conta, em operação protegida contra gravações simultâneas — apenas a primeira confirmada pelo servidor prevalece, e a segunda é descartada silenciosamente, sem erro visível. Contas preexistentes registram apenas o canal de entrada. Cliques duplos e reenvios não duplicam. O documento cadastral nunca é exibido publicamente.

#### **66.3 Profissional**

Campos públicos e privados conforme a Parte 2, mais: documento cadastral nas mesmas condições do contratante; data de nascimento; telefone e e-mail confirmados; CNPJ autodeclaratório opcional, com validação matemática local; estado de conferência documental; nível de destaque; motivo do nível, quando atribuído manualmente; capacidades técnicas declaradas com data e hora; limites físicos; política de animais; aceitação de condomínio; exigência de vaga; tipos de piso atendidos; produtos que não usa; fornecimento de insumos; equipamentos que possui; veículo próprio; peso máximo por item que movimenta sozinha; bairro-base; cidade; unidade federativa; raio; regiões excluídas; cobrança de deslocamento; grade semanal de janelas; antecedência mínima; limite próprio de serviços por dia; dias bloqueados; faixas publicadas por serviço e porte; formas de pagamento aceitas; chave de pagamento; momento do pagamento, com valor único padrão ao término; observações de combinado; política de cancelamento; contagem declarada de referências; contador de clientes atendidos; situação de assinatura; datas de criação e atualização.

**Ausências estruturais:** tamanho ou composição de equipe; nome ou documento de acompanhantes; preferência por visita técnica; antecedentes criminais; instruções de acesso; fotos de ambientes; dados de saúde; contatos de terceiros; qualquer medida de prontidão.

Invariantes: um documento cadastral por conta profissional. Prevalência obrigatória de "não faz" sobre "faz" no mesmo item. Alteração de cidade ou unidade federativa só entra em vigor após confirmação por e-mail, com registro imutável de valor anterior e novo.

#### **66.4 Orçamento**

Uma profissional possui zero ou muitos.

Campos: identificação; profissional; modo simplificado ou detalhado; regime calculado, misto ou manual puro; situação rascunho, enviado, convertido em acordo ou arquivado; origem da clonagem; cliente próprio referenciado, quando aplicável; retrato do imóvel com características físicas e preferências de insumos; faixa sugerida mínima e máxima; faixa final mínima e máxima; diferença percentual de autonomia ou marcação "não aplicável"; parâmetros técnicos apenas dos serviços selecionados; custos operacionais declarados por ela; datas de criação, atualização e conversão.

**Ausências estruturais:** endereço completo; instruções de acesso; campo de sinal, entrada ou percentual de adiantamento; custo de equipe.

Invariantes: clonagem copia apenas escopo, custos e observações operacionais, nunca cliente, retrato, preferências ou faixa final. Regime reavaliado a cada alteração de escopo, com trilha. Zeramento da parcela de limpeza reclassifica para manual puro antes de gravar. Divisão por zero é estruturalmente impossível.

#### **66.5 Solicitação**

Campos: identificação; contratante; imóvel; profissional destinatária; serviço e extras com quantidades; prioridades quando há limpeza; data pretendida; janela; duração pretendida; datas alternativas; faixa pretendida; aceitação de deslocamento; retrato do imóvel; condições de convivência; situação; momento do primeiro aviso elegível; momento de início do prazo de resposta; rodadas de contraproposta utilizadas; datas de criação e encerramento.

**Ausências estruturais:** fotos; preferência por visita técnica; agendamento de encontro prévio; instruções de acesso.

Invariantes: até três destinatárias por pedido. Prazo iniciado no primeiro momento elegível de notificação, nunca no envio. Registro transitório eliminado em até 90 dias do encerramento, sem contagem individual de recusas persistida além disso.

#### **66.6 Acordo**

Campos: identificação; contratante; profissional; imóvel; solicitação de origem; versão; descrição estruturada do serviço; endereço; data; janela; duração estimada; valor total combinado; meio de pagamento; momento único ao término; responsabilidade por insumos e equipamentos; política de cancelamento de cada parte; regras de convivência e acesso; cláusulas obrigatórias da Parte 5; registro de aceite de cada parte com data, hora, origem de rede, identificador do aparelho, resumo do conteúdo e código de confirmação; situação; momento da conclusão declarada; momento da conclusão automática prevista; datas de criação e encerramento.

**Ausências estruturais:** cláusula, campo ou anexo de sinal antecipado; lista de acompanhantes; registro de visita técnica; autorização de hospedagem de imagens; instruções de acesso.

Invariantes: alteração gera nova versão e novo aceite bilateral. Marcação na lista de tarefas não gera versão. Guarda de 5 anos a partir da conclusão. Conclusão automática 24 horas após o fim da janela, suspensa por cancelamento ou divergência declaratória aberta.

#### **66.7 Lista privada de tarefas — duas estruturas segregadas**

Estrutura de acordo: vinculada exclusivamente a um acordo, um para um, servida por `/aliada/checklist-acordo/{identificador}`, derivada do acordo, das preferências e do perfil do imóvel, somente leitura quanto ao escopo, com regra bilateral de prioridades.

Estrutura de cliente próprio: vinculada exclusivamente a um compromisso com cliente próprio e à ficha desse cliente, um para um, servida por `/aliada/checklist-privado/{identificador}`, derivada da ficha privada e das anotações da profissional, integralmente editável, sem regra bilateral.

Campos comuns: identificação; vínculo exclusivo; itens com identificação, descrição, seção de alerta, prioritário, secundário ou nota privada, e estado marcado ou não marcado; notas privadas; momento da última gravação confirmada; datas de criação e atualização.

**Ausências estruturais:** tempo por item; velocidade; taxa de conclusão; instruções de acesso; qualquer exposição ao contratante ou à administração; fluxo de homologação bilateral.

Invariantes: sem chave compartilhada, sem consulta cruzada, sem rota comum. Tentativa de gravar duplo vínculo, nenhum ou cruzado é rejeitada no servidor e no banco. Contato e endereço do cliente próprio nunca sofrem correspondência automática contra a base de contratantes ou de imóveis.

#### **66.8 Compromisso com cliente próprio**

Uma profissional possui zero ou muitos; cada um referencia obrigatoriamente um cliente próprio.

Campos: identificação; profissional; cliente próprio; data; janela; duração estimada; escopo combinado com quantidades; valor ou faixa combinada; meio de pagamento informativo; situação agendada, em execução, concluída, cancelada ou não compareceu; observações operacionais; datas de criação, atualização e arquivamento.

Invariantes: não cria conta no módulo do contratante, não dispara convite, não gera acordo bilateral, não entra no contador público, não alimenta reputação, não consome cota do plano gratuito. Endereço referenciado da ficha do cliente, nunca duplicado. Conclusão automática 24 horas após o fim da janela.

#### **66.9 Cliente próprio**

Uma profissional possui zero ou muitos.

Campos: identificação; profissional; nome ou identificação de uso próprio; contato opcional; características do imóvel necessárias ao orçamento; endereço de uso privado; observações operacionais; marcação de Cliente Preferido; datas de criação, atualização e arquivamento.

**Ausências estruturais:** instruções de acesso, senha, código, chave; dados de saúde; qualquer vínculo com a base de contratantes.

Invariantes: contato e endereço nunca sofrem busca ou correspondência automática contra a base de contratantes ou de imóveis. Nenhum disparo do sistema ao contato. Arquivamento é lógico, nunca físico. Exportação integral permitida à própria profissional, com registro.

#### **66.10 Avaliação**

Campos: identificação; acordo; autor; papel do autor; notas por dimensão; comentário; resposta pública única; situação de publicação; momento da publicação; moderação com motivo tipificado, autor, data e hora; datas de criação e atualização.

Invariantes: publicação simultânea quando ambas as partes avaliam ou ao encerrar 7 dias da conclusão. Vinculação exclusiva a acordo, nunca a compromisso com cliente próprio. Média pública apenas com três ou mais. Permanência após cancelamento de assinatura ou exclusão de conta.

#### **66.11 Recomendação direta (fase posterior)**

Campos: identificação; contratante; profissional; acordo de origem, obrigatoriamente concluído; etiquetas de lista fechada; texto curto de até 200 caracteres; autorização de exibição nominal, desmarcada por padrão; situação publicada, moderada ou revogada; momentos de revogação e moderação; moderador responsável; data de criação.

Invariantes: uma ativa por par. Trava de autocontratação aplicada. Revogação em um toque, com efeito na vitrine em até 60 segundos e decremento da contagem. Nunca integra a ordenação. Nenhum dado de recomendador nas prévias de compartilhamento.

#### **66.12 Assinatura**

Campos: identificação; profissional; plano; ciclo; situação; data de início; data de fim do ciclo pago; renovação habilitada; tentativas de cobrança; início e fim da cortesia; momento do arrependimento exercido; momento do cancelamento; crédito de migração; contestação aberta; datas de criação e atualização.

Invariantes: cancelamento do ciclo anual após 7 dias suspende renovação e mantém acesso até o fim dos 12 meses pagos, sem restituição residual. Retorno ao gratuito preserva todos os dados, restringindo apenas visibilidade.

#### **66.13 Pedido em aberto e candidatura (fase posterior)**

Pedido: identificação; contratante; imóvel; bairro; serviço; características gerais; data desejada; situação; validade; momento de encerramento.

Candidatura: identificação; pedido; profissional; faixa própria; janela própria; situação; datas de criação e encerramento.

Invariantes: até três pedidos ativos por conta, máximo um por imóvel. Validade de 7 dias ou 2 horas antes da data. Até três candidaturas ativas por profissional, sem consumo de cota do plano gratuito. Nenhum valor de outra candidata é exibido; nenhuma ordenação por preço. Nome, endereço exato e imagens ficam ocultos até a seleção.

---

### **67. Léxico Canônico**

| Contexto | Usar | Não usar |
| :---- | :---- | :---- |
| Profissional e marca | Diarista, Especialista, Personal Clean, Parceira, Empreendedora | Funcionária, colaboradora, empregada, "nossa diarista" |
| Relação | Cliente, Contratante | Patrão, patroa, chefe, dono da casa |
| Serviço de limpeza | Faxina, Limpeza Residencial, Sessão de Hospitalidade, Higienização Técnica | Bico, quebra-galho |
| Outros serviços | Nome específico: lavar ou passar roupa, lavar louça, cozinhar, cuidar de crianças ou idosos, jardinagem, limpeza de calhas, dedetização, mudança de móveis pesados, limpeza de fossa | "Serviço doméstico", "trabalho doméstico", "emprego doméstico" |
| Dinheiro | Orçamento em faixa, Honorário, pagamento direto por chave informada, assinatura do software | Salário, remuneração, pagamento pelo aplicativo, código de pagamento gerado pelo aplicativo, taxa de intermediação |
| Benefício externo | Clube de benefícios Granpaz, gerido em plataforma própria | Nosso seguro, seguro incluso grátis, a Aliada te protege, cobertura garantida |
| Tempo | Janela de atendimento, agenda da profissional | Escala, jornada, turno, horário de trabalho |
| Reputação | Recomendação Direta, Contador de Clientes Atendidos, Cliente Preferido | Avaliação pública em cadeia, Comentários abertos, Ranking de popularidade |
| Identidade | Selo de conferência documental, quando de fato conferida; "Cadastro com formato de CPF validado e e-mail confirmado; sem conferência de documento oficial ou titularidade", nos demais casos | "Profissional não verificada" aplicado a quem tem cadastro validado; "sem segurança"; "risco de contratar gratuita" |
| Agenda com clientes próprios | Compromisso com cliente próprio, Cliente próprio, Agenda privada | "Serviço fora da plataforma" como infração; "cliente irregular" |
| Estimativa antes do cadastro | Faixa estimada publicada pela profissional; o valor final é combinado entre vocês | Preço fechado; orçamento aprovado; valor garantido; tabela de preços da região |
| Limites da plataforma | Não garante qualidade, pontualidade ou resultado; não realiza pagamento por danos ou prejuízos; não decide quem tem razão em desacordos | Não indeniza; não cobre; não media sinistro; qualquer forma, ainda que negativa, dos termos securitários vetados |

#### **67.1 Regras linguísticas vinculantes**

Os termos populares "diarista" e "faxina" são permitidos em toda comunicação, interface, busca e contrato. Termos de subordinação são proibidos em toda superfície, inclusive nas prévias de compartilhamento.

A palavra "curadoria" é proibida. Usa-se "conferência documental", com descrição objetiva do que foi conferido.

Nenhum texto sugere que a plataforma garante, cobre, paga ou responde pelo serviço. As negações de responsabilidade usam as formas alternativas da tabela, sem os termos securitários vetados, ainda que em frase negativa.

É proibido descrever o plano gratuito como menos seguro ou não confiável, usar linguagem alarmista ou de medo, comparar ganhos entre profissionais, ou sugerir que a plataforma verifica acompanhantes ou referências além do que efetivamente faz.

Toda tela que apresente um tipo de serviço exibe, em linguagem comum e sem eufemismo, o que está incluído e o que não está.

---

### **68. Constantes Universais Consolidadas**

| Constante | Valor |
| :---- | :---- |
| Bloqueio por tentativas falhas de acesso | 30 minutos após 10 falhas consecutivas, por conta |
| Duração de sessão em aparelho confiável | 30 dias |
| Validade de link de recuperação de senha e de confirmação de cidade | 15 minutos |
| Efeito do encerramento remoto de sessões | Até 60 segundos |
| Antecedência mínima para agendar | Declarada pela profissional, nunca inferior a 2 horas |
| Prazo de resposta a solicitação | 24 horas desde o primeiro momento elegível de notificação, ou 2 horas antes do início da janela, o que ocorrer primeiro |
| Pausa noturna do cômputo e silêncio padrão | 21h às 8h |
| Desistência livre do contratante | Após 12 horas sem resposta, no mesmo regime |
| Solicitações simultâneas por pedido | 3 |
| Solicitações abertas de contratante novo | 3, sobe para 10 após primeiro acordo concluído sem divergência |
| Solicitações recebidas por mês no plano gratuito | 3 |
| Rodadas de contraproposta | 2 por solicitação |
| Conclusão automática | 24 horas após o fim da janela contratada |
| Janela de avaliação cega | 7 dias desde a conclusão |
| Limiar de avaliações para exibição da média | 3 |
| Valor neutro abaixo do limiar | 0,5 |
| Visibilidade de contato pós-sessão | 30 dias |
| Ocultação de contato em cancelamento precoce | Até 60 segundos |
| Retenção de mensagens da conversa | 90 dias desde conclusão ou cancelamento |
| Retenção de registro transitório de recusa | Até 90 dias |
| Janela móvel da métrica agregada de liquidez | 30 dias, retenção máxima de 90 dias |
| Divergência declaratória de pagamento | Aviso após 48 horas; composição de 5 dias |
| Imóveis por conta de contratante | Até 10 ativos |
| Favoritos do contratante | 50 profissionais |
| Clientes ativos na carteira, plano gratuito | 5 |
| Clientes Preferidos, plano gratuito | 5 |
| Orçamentos salvos, plano gratuito | 10 modelos ativos |
| Histórico visível, plano gratuito | 90 dias |
| Observações de combinado de pagamento | 150 caracteres |
| Descrição curta do perfil | 300 caracteres |
| Descrição de item de catálogo | 100 caracteres |
| Texto de recomendação | 200 caracteres |
| Recomendações ativas por par | 1 |
| Efeito da revogação de recomendação | Até 60 segundos |
| Período de experiência sem cartão | 14 dias |
| Novas tentativas de cobrança | D+1, D+3 e D+7 |
| Cortesia de inadimplência | 7 dias |
| Arrependimento com reembolso integral | Até 7 dias corridos da contratação |
| Restituição do ciclo anual após 7 dias | Inexistente |
| Participação do ciclo anual, alerta | 35% |
| Participação do ciclo anual, teto sem reprecificação | 40% |
| Prazo-alvo da conferência documental | 24 horas úteis |
| Prazo máximo da conferência documental | 48 horas úteis |
| Alerta de taxa de rejeição e reenvio por ilegibilidade ou divergência da conferência | 20% dos envios |
| Validade da chave de acesso ao parceiro externo | 5 minutos |
| Frequência máxima de consulta ao parceiro | Uma a cada 24 horas |
| Sinalização de mudança de estado ao parceiro | Até 24 horas |
| Resposta a denúncia de segurança | Até 24 horas úteis |
| Resposta a assuntos gerais | Até 3 dias úteis |
| Resposta a direitos de dados | Até 15 dias |
| Resposta a contestação de encerramento | Até 10 dias úteis, sem efeito suspensivo |
| Limite de mensagens gerais por dia | 5 por conta; segurança ilimitada |
| Limite de solicitações no canal de direitos sem conta | 5 por dia por contato informado |
| Anexos no Fale Conosco | Até 3 imagens ou capturas de tela do aplicativo |
| Título do mural | Até 80 caracteres |
| Texto do mural | Até 1.500 caracteres |
| Aviso prévio de alteração de pesos ou coeficientes | 30 dias |
| Antecedência de aviso de perda de critério de mérito | 15 dias |
| Peso do nível de destaque | 35% |
| Peso da avaliação | 30% |
| Peso do perfil completo | 20% |
| Peso da distância | 15% |
| Blocos do fator de perfil completo | 7 |
| Valores dos níveis na escala do fator | 0,0 · 0,7 · 1,0 |
| Degraus de ampliação de raio | 5, 10 e 15 quilômetros |
| Teto de ampliação de data | 7 dias seguintes |
| Máximo de reavaliações do conjunto | 4 |
| Teto de tempo de resposta da busca | 3 segundos |
| Raio de atendimento declarável | 5, 10, 15, 20 ou 30 quilômetros, ou cidade toda |
| Limite de altura sem capacidade declarada | 2 metros |
| Sufixo aleatório do endereço de divulgação | 4 caracteres não sequenciais, cerca de 1,68 milhão de combinações |
| Limite de acessos à rota pública | 30 por minuto por origem de rede |
| Teto passivo de cache da prévia | 300 segundos |
| Janela máxima de exposição residual de cache | 5 segundos |
| Abortamento de tentativa sem resposta | 5 segundos |
| Intervalo mínimo entre tentativas automáticas | 15 segundos |
| Validade das marcações locais | 24 horas |
| Corpo tipográfico do valor na tela de quitação | 24 pontos ou mais, negrito |
| Janela móvel para nível de destaque por mérito | 12 meses, 30 avaliações ou mais, média 4,8 ou mais |
| Via histórica para nível de destaque por mérito | Mais de 50 avaliações, média 4,8 ou mais |
| Pedidos em aberto ativos (fase posterior) | 3 por conta, máximo 1 por imóvel |
| Validade de pedido em aberto (fase posterior) | 7 dias ou 2 horas antes da data |
| Candidaturas ativas (fase posterior) | 3 por profissional |
| Guarda de acordos, registros de autonomia, consentimentos e trilha administrativa | 5 anos |
| Guarda de registros de acesso ao sistema | 6 meses |
| Guarda de imagem de documento e de licença | 30 dias após a conferência |
| Guarda de histórico do benefício externo, mural, Fale Conosco, canal de pedido e fatores de busca | 12 meses |

---

### **69. Máquinas de Estado Consolidadas**

Todo objeto tem gatilho explícito de entrada e de saída. Objeto sem gatilho é defeito bloqueante de publicação.

| Objeto | Fluxo principal | Estados alternativos e terminais | Gatilho de saída terminal |
| :---- | :---- | :---- | :---- |
| Conta | Criada → Ativa | Suspensa cautelarmente; Encerrada; Excluída pela titular | Decisão registrada por quebra de termos, ou autoatendimento |
| Conferência documental | Inexistente no gratuito e na experiência → Liberada após primeira cobrança do ciclo anual → Em análise → Conferida | Rejeitada com motivo e reenvio ilimitado | Resultado registrado. Não existe estado de vencimento |
| Orçamento | Rascunho → Enviado → Convertido em acordo | Arquivado; Clonado em novo rascunho sanitizado | Conversão, arquivamento ou clonagem. Regime reavaliado a cada alteração |
| Solicitação | Enviada → Respondida por aceite ou contraproposta em até 2 rodadas → Confirmada → Convertida em acordo | Recusada em um toque; Expirada; Retirada; Liberada por confirmação de outra; Desistida após 12 horas | Primeiro desfecho que ocorrer. Prazo iniciado no primeiro momento elegível de notificação |
| Acordo | Confirmado → Em execução → Concluído → Avaliado | Cancelado antes da sessão; Cancelado após início da janela; Não comparecimento | Conclusão bilateral declarada ou automática 24 horas após o fim da janela. Cancelamento antes da data oculta contato em até 60 segundos |
| Compromisso com cliente próprio | Agendado → Em execução → Concluído | Cancelado; Não compareceu | Marcação da profissional ou conclusão automática 24 horas após o fim da janela. Sem acordo, avaliação ou contador |
| Lista privada de tarefas | Gerada com vínculo exclusivo → Em uso → Sincronizada → Arquivada no histórico privado | Marcações locais pendentes, com aviso e validade de 24 horas; Descartada por expiração sem conexão | Confirmação de salvamento item a item, ou expiração do prazo local |
| Pagamento declarado | Aguardando → Realizado pelo contratante → Confirmado pela profissional → Confirmado por ambos | Divergência declaratória | Confirmação mútua, ou encerramento do prazo de composição de 5 dias após aviso das 48 horas. Sem pendência tipificada, sem bloqueio |
| Assinatura | Em experiência de 14 dias → Ativa mensal ou anual | Em atraso → Em cortesia de 7 dias → Retornada ao gratuito; Cancelada; Contestada; Reembolsada em até 7 dias | Pagamento confirmado, esgotamento da cortesia, cancelamento ou arrependimento |
| Benefício externo | Não elegível → Elegível → Aguardando ativação → Ativo | Inativo; Indisponível para verificação, nunca exibido como Inativo em falha técnica | Mudança de estado da assinatura, sinalizada em até 24 horas |
| Nível de destaque | 1 → 2 → 3 | Retorno a 2 por perda de mérito; retorno a 1 por perda de assinatura | Confirmação de pagamento, atribuição auditada de mérito, ou perda deles. **Não existe transição por decurso de prazo** |
| Endereço de divulgação | Gerado com sufixo aleatório → Publicado → Acessado no primeiro estágio → Convertido em pedido no segundo estágio | Indisponível por ocultação; Neutro por retorno ao gratuito; Bloqueado por encerramento | Invalidação ativa de cache em menos de 5 segundos após qualquer desses eventos |
| Avaliação | Elegível após conclusão → Registrada → Publicada | Moderada com motivo tipificado; Respondida uma vez | Ambas as partes avaliam, ou encerramento de 7 dias da conclusão |
| Recomendação (fase posterior) | Elegível após acordo concluído → Publicada | Moderada; Revogada em um toque | Revogação pelo autor, com efeito em até 60 segundos, ou moderação |
| Pedido em aberto (fase posterior) | Publicado → Com candidaturas → Convertido com até 3 selecionadas | Encerrado manualmente; Expirado | Fechamento de acordo, encerramento manual, ou 7 dias ou 2 horas antes da data |
| Candidatura (fase posterior) | Enviada → Em análise → Selecionada | Recusada com aviso neutro; Desistida sem penalidade; Expirada | Seleção, recusa, desistência ou encerramento do pedido |
| Mensagem do Fale Conosco | Enviada com protocolo gerado no servidor → Em análise → Respondida | Arquivada | Encerramento do protocolo, com guarda de 12 meses |
| Aviso do mural | Programado → Publicado → Expirado | Removido manualmente com auditoria | Data de validade ou remoção registrada |
| Denúncia | Registrada → Em apuração prioritária → Respondida | Bloqueio cautelar bilateral; Preservação de evidências; Encerramento unilateral de conta | Resposta em até 24 horas úteis; contestação por e-mail em até 10 dias úteis, sem efeito suspensivo |

---

### **70. Painel de Autonomia**

Área privada da profissional e área de auditoria interna. Relatório exportável em um toque, em documento legível, sem custo, em qualquer plano. Artefato imutável guardado por 5 anos, com integridade verificável.

#### **70.1 Conteúdo do artefato guardado por 5 anos**

| # | Item |
| :---- | :---- |
| 1 | Declaração afirmativa de que nenhuma recusa, cancelamento, expiração ou nota baixa gerou punição, multa, bloqueio, suspensão, rebaixamento ou perda de posição, e de que a ordenação não considera velocidade de resposta nem penaliza recusa |
| 2 | Registro de precificação em três blocos separados: calculado, com percentual de diferença sobre a faixa total; misto, com percentual apurado apenas sobre a parcela de limpeza e indicação das parcelas manuais excluídas; manual puro, com contagem e lista e a declaração de que a profissional definiu integralmente o preço, sem sugestão da ferramenta, marcada como "não aplicável" |
| 3 | Percentual global de faixas editadas, apurado apenas sobre os regimes calculado e misto, com os manuais puros reportados em linha própria como evidência de autonomia mais forte, nunca como ausência de dado |
| 4 | Histórico de janelas definidas e alteradas por ela, com valor anterior e novo |
| 5 | Declaração de ausência de escala, turno, meta de aceite, exigência de horário e contagem de horas ou dias trabalhados |
| 6 | Histórico de notificações enviadas, com prova de que nenhuma solicitação foi notificada fora da janela declarada, incluindo pedidos vindos do link |
| 7 | Versões dos termos aceitos, com datas |
| 8 | Registro de que a plataforma não reteve valores, não definiu preços e não estipulou adiantamento |
| 9 | Declaração de que a lista privada de tarefas é ferramenta de apoio à execução, sem registro de tempo por tarefa, sem exposição ao contratante e sem uso em ordenação ou avaliação |
| 10 | Registro de que contador de clientes atendidos e contagem de recomendações são informativos e excluídos da ordenação |
| 11 | Registro de que a conferência documental é recurso contratado do ciclo anual pago, de que o plano gratuito opera com cadastro básico validado e rótulo factual, e de que nenhum selo possui prazo de validade nem produziu rebaixamento por decurso de tempo |
| 12 | Registro dos compromissos com clientes próprios do período, com a declaração de que constituem gestão privada sob responsabilidade dela, sem intermediação, sem acordo bilateral e sem efeito em reputação pública |
| 13 | Registro de que visitas prévias ao imóvel não são agendadas, registradas nem controladas pela plataforma, constituindo combinado privado entre as partes |
| 14 | Registro de que a plataforma não coleta credenciais de acesso, não hospeda imagens do imóvel, não recebe comprovantes bancários e não registra dados de acompanhantes |

#### **70.2 Painel em tela, com janela curta**

A tela do painel exibe, adicionalmente, contagens de solicitações recebidas, aceitas, recusadas e expiradas **em janela móvel de 90 dias**, calculadas sob demanda a partir de registros transitórios. Essas contagens não são gravadas no artefato exportado nem persistidas além de 90 dias. Não existe repositório, tabela ou relatório de histórico de recusas por prazo longo, em nenhuma superfície, inclusive administrativa.

#### **70.3 Auditoria interna**

O painel administrativo exibe os mesmos indicadores em agregado, como guarda-corpo de conformidade. Violação de qualquer indicador-zero gera incidente com responsável nomeado e bloqueia nova publicação até correção. Parecer jurídico trimestral avalia a leitura conjunta dos três regimes de precificação, não o percentual isolado, cujo denominador diminui quando a maioria dos orçamentos migra para serviços secundários.

---

### **71. Fase Posterior — Funções Especificadas e Não Ativadas**

Especificação integral para permitir validação jurídica prévia. Ativação condicionada à entrega do núcleo e a parecer favorável.

#### **71.1 Recomendações diretas**

Especificadas na Parte 6, seção 47.2. Portões prévios à ativação: núcleo de pedidos e acordos entregue; parecer jurídico favorável sobre endosso estruturado sem rede social. Portões de manutenção pós-ativação (60 dias): autorização nominal medida em 50% ou mais nos primeiros 60 dias de uso; zero incidente de recomendação sem acordo concluído.

#### **71.2 Pedido em aberto**

O contratante publica pedido com visibilidade restrita a bairro, tipo de serviço, características gerais do imóvel e data desejada. Nome, endereço exato e imagens ficam ocultos para todas as candidatas. Até três pedidos ativos por conta, máximo um por imóvel. Validade de 7 dias ou 2 horas antes da data, o que ocorrer primeiro.

Encerramento: manual, com motivo opcional; automático ao fechar acordo com qualquer candidata, com aviso neutro às demais sem identificar a escolhida; ou por expiração.

#### **71.3 Candidatura**

A profissional envia interesse com a própria faixa, puxada do perfil e editável, e a própria janela. Limite de três candidaturas ativas. Não consome a cota mensal do plano gratuito. Desistência livre antes da seleção, sem penalidade e sem registro público. Pedidos incompatíveis com as travas de segurança não ficam disponíveis para candidatura — a validação completa é aplicada à lista.

O contratante seleciona até três para avançar à conversa normal; a partir daí o fluxo segue como solicitação direta, com todas as regras da Parte 5.

#### **71.4 Vedações absolutas desta fase**

Proibido exibir valores ofertados por outras candidatas para o mesmo pedido; ordenar candidatas por preço; permitir lances abaixo da faixa mínima declarada; notificar que outra profissional cobrou menos; criar comentário em cadeia, curtida, seguidor ou feed.

Portão trabalhista específico: parecer favorável sobre a dinâmica de candidatura, avaliando se aproxima a plataforma de intermediação de mão de obra. Parecer desfavorável impede a ativação, independentemente da entrega técnica.

---

### **72. Economia Unitária**

#### **72.1 Premissas declaradas**

Base de planejamento de 1.200 profissionais; conversão do gratuito para o pago de 14%; participação do ciclo anual entre pagantes de 30%; perda mensal de pagantes de 9%; custo do clube externo de R$ 19 por assinante anual por mês; comissão de cobrança de 3%; carga tributária sobre receita bruta de 10%; infraestrutura de servidor de borda de R$ 150 por mês.

Premissa financeira vinculante: a aquisição de profissionais até o equilíbrio opera com custo de aquisição de até R$ 10 por cadastro, via tração orgânica, indicação entre profissionais ou indicação reversa pelos parceiros B2B2C; com CAC pago de R$ 35 por cadastro e conversão de 14%, a razão LTV/CAC combinada real é de 1,31 no melhor canal (seção 72.7) e a compra de mídia paga de profissionais não fecha a economia unitária. Enquanto o portão da seção 53.3 permanecer fechado, o custo do clube externo não incide sobre os pagantes anuais; as linhas que deduzem R$ 19,00 representam o cenário de ativação do clube (seção 72.3).

Classificação: a conversão e a perda mensal são heurísticas de mercado para ferramentas de uso profissional com vínculo de renda, não medidas neste produto. A carga tributária é premissa conservadora de planejamento, não apuração contábil; o regime real pode situar-se entre 6% e 16%.

#### **72.2 Composição dos custos fixos mensais**

| Linha | Valor |
| :---- | :---- |
| Equipe de três pessoas | R$ 24.000 |
| Infraestrutura base | R$ 2.500 |
| Jurídico e conformidade, incluindo auditoria trimestral | R$ 3.000 |
| Aquisição de profissionais | R$ 4.200, exclusivamente a custo de aquisição de até R$ 10 por cadastro — tração orgânica, indicação entre profissionais e indicação reversa dos parceiros B2B2C —, sustentando cerca de 420 cadastros por mês, ritmo compatível com a alavanca de retenção da tabela 72.5; atingir o ritmo de 721 cadastros por mês exige até R$ 7.210 por mês, incorporado pela reestimativa orçamentária prevista no parágrafo seguinte |
| Aquisição de contratantes | R$ 6.000 |
| Servidor de borda para prévias e invalidação | R$ 150 |
| **Total** | **R$ 39.850** |

Duas linhas obrigatórias ainda não quantificadas, portão antes do congelamento: programa formal de retenção, com meta de perda mensal de 5% ou menos; e equipe de conferência documental do ciclo anual pago e moderação escalável, dimensionada sobre a base pagante, sem fila gratuita. Os valores são fixados na reestimativa orçamentária e incorporados ao total acima, elevando o ponto de equilíbrio na proporção correspondente.

#### **72.3 Contribuição por pagante**

| Tipo | Cálculo | Contribuição mensal |
| :---- | :---- | :---- |
| Mensal | R$ 49,90 menos R$ 1,50 de cobrança menos R$ 4,99 de impostos | R$ 43,41 |
| Anual | R$ 41,58 menos R$ 1,25 de cobrança menos R$ 4,16 de impostos menos R$ 19,00 do clube | R$ 17,18 |
| Média ponderada, 70% mensal e 30% anual | 0,70 vezes 43,41 mais 0,30 vezes 17,18 | R$ 35,54 |

Enquanto o portão da seção 53.3 permanecer fechado, o custo de R$ 19,00 do clube não incide sobre os pagantes anuais: a contribuição anual temporária é de R$ 36,18 por mês e a média ponderada sobe para R$ 41,24 por mês. As linhas da tabela mantêm a simulação de R$ 17,18 por mês, que permanece como cenário de ativação do clube e base conservadora dos pontos de equilíbrio das seções 72.4 a 72.6.

Projeções que omitam impostos superestimam a contribuição em cerca de 19% e são proibidas em material de investimento.

#### **72.4 Ponto de equilíbrio estático**

R$ 39.850 divididos por R$ 35,54 equivalem a cerca de **1.121 pagantes ativos**, ou base de cerca de **8.010 profissionais** a 14% de conversão.

#### **72.5 Ponto de equilíbrio dinâmico**

O cálculo estático ignora a perda mensal. Com perda, a base pagante estacionária é limitada pelo ritmo de entrada: novos pagantes por mês divididos pela taxa de perda.

| Ritmo de novos cadastros por mês | Teto de pagantes em regime estacionário | Atinge o equilíbrio |
| :---- | :---- | :---- |
| 120 | Cerca de 187 | Não, nunca. Queima indefinida de cerca de R$ 33 mil por mês |
| 350 | Cerca de 544 | Não |
| 600 | Cerca de 933 | Não |
| 721 ou mais | 1.121 ou mais | Sim, limiar mínimo matemático |
| 800 | Cerca de 1.244 | Sim, por volta do mês 25, com queima acumulada de cerca de R$ 300 mil |

Alavanca alternativa: com perda de 5% ao mês, o ritmo necessário cai para cerca de **400 cadastros por mês** e o valor gerado por profissional sobe para cerca de R$ 711. Reduzir a perda de 9% para 5% tem efeito financeiro equivalente a quase dobrar o ritmo de aquisição, a custo muito menor.

#### **72.6 Cenário de estresse**

Com impostos de 15% e perdas operacionais de 3%, a contribuição ponderada cai para cerca de R$ 31,75, o equilíbrio sobe para cerca de **1.255 pagantes** (base de cerca de 8.965) e o ritmo mínimo dinâmico sobe para cerca de **807 cadastros por mês**.

#### **72.7 Custo de aquisição combinado**

Para sustentar seis sessões por mês, uma profissional precisa de cerca de quatro contratantes recorrentes. Valor gerado por profissional pagante: 11 meses vezes R$ 35,54, igual a **R$ 391**. A razão combinada compara esse valor com o custo real por pagante: gerar um pagante exige cerca de 7,14 cadastros de profissional (1 dividido por 0,14 de conversão) mais os quatro contratantes recorrentes dela.

| Canal | Custo por contratante | CAC real por assinante pagante (CAC de cadastro de profissional dividido por 0,14, mais o custo dos quatro contratantes) | Razão valor sobre custo | Leitura |
| :---- | :---- | :---- | :---- | :---- |
| Busca paga direta ao consumidor | R$ 50 | R$ 35 dividido por 0,14, igual a R$ 250, mais R$ 200, igual a R$ 450 | 0,87 | Inviável. Mínimo aceitável é 3 |
| Parceiros com recorrência estrutural | R$ 12 | R$ 250 mais R$ 48, igual a R$ 298 | 1,31 | Inviável com CAC pago de R$ 35 por cadastro. Mínimo aceitável é 3 |
| Indicação entre contratantes | R$ 18 | R$ 250 mais R$ 72, igual a R$ 322 | 1,21 | Inviável com CAC pago de R$ 35 por cadastro |

Explicitação aritmética: com CAC pago de profissional a R$ 35 e conversão de 14%, até o canal B2B2C de parceiros apresenta razão inviável (391 dividido por 298, igual a 1,31). Premissa financeira vinculante: a aquisição de profissionais até o equilíbrio deve operar com custo de aquisição de até R$ 10 por cadastro — tração orgânica, indicação entre profissionais ou indicação reversa pelos parceiros B2B2C —, elevando o CAC real por pagante no canal de parceiros para R$ 10 dividido por 0,14, mais R$ 48, igual a R$ 119,40, e a razão combinada para 391 dividido por 119,40, igual a 3,27 — viável.

Implicação de produto: priorizar, no lançamento, a entrada por parceiros com recorrência estrutural — imobiliárias e anfitriões de temporada —, não a busca paga por consumidor final. Isso antecipa a relevância do suporte a até dez imóveis sob uma mesma conta, sem subusuários.

O canal de parceiros só é declarado validado quando demonstrar, com tráfego real, custo de aquisição de R$ 15 ou menos por contratante **e** 40% ou mais dos anfitriões operando integralmente com o perfil de até dez imóveis, sem exigir portal multiusuário, faturamento centralizado ou responsabilização contratual da plataforma. Reprovação obriga decisão registrada entre antecipar o painel corporativo para fase posterior ou redirecionar a verba para indicação estruturada.

#### **72.8 Decisões de planejamento vinculantes**

Meta de crescimento de 350 ou mais novas profissionais por mês até o fim do primeiro ano, com trajetória para 721 ou mais no segundo, ou aporte de capital dimensionado para a queima real. Programa formal de retenção com meta de perda mensal de 5% ou menos até o mês 12, com linha orçamentária e responsável nomeado. Revalidação trimestral da carga tributária efetiva com a contabilidade. Participação do ciclo anual acima de 40% exige reprecificação do clube ou do ciclo. Projeções que ignorem impostos ou perda mensal são proibidas em material de investimento.

---

### **73. Métricas de Negócio Consolidadas**

| Tipo | Métrica | Meta | Natureza e observação |
| :---- | :---- | :---- | :---- |
| Estrela-guia | Sessões concluídas por profissional ativa por mês | 6 ou mais em regime | Proxy de renda, não de volume. Na fase assistida, 5 é limiar mínimo de validação da tese, não meta de operação |
| Negócio | Conversão do gratuito para o pago em 90 dias | 12% ou mais | Heurística de mercado, a validar com pagamento real |
| Negócio | Participação do ciclo anual entre pagantes | 25% ou mais, teto de 40% | Dilui custo de aquisição, mas cada anual contribui menos. Alerta em 35% |
| Negócio | Perda mensal de pagantes | 9% ou menos, com meta de 5% ou menos até o mês 12 | Alavanca de equilíbrio equivalente à aquisição |
| Produto | Liquidez do funil: proporção de solicitações com desfecho antes da expiração | 60% ou mais | Agregada e anônima, sobre a base inteira, janela móvel de 30 dias. Nunca desagregada por profissional, nunca na ordenação, nunca retida além de 90 dias |
| Produto | Acordos concluídos sem divergência declaratória registrada | 70% ou mais | Substitui a antiga noção de pendência, que não existe |
| Produto | Recontratação do mesmo par em 30 dias | 40% ou mais | Utilidade percebida |
| Produto | Conclusão do funil do link, do primeiro estágio ao pedido enviado | 45% ou mais | Abaixo de 40%, reabrir a decisão de fricção antes de escalar o canal |
| Produto | Adoção do link de divulgação por assinantes em 60 dias | 35% ou mais | Portão de escala do canal |
| Produto | Autorização nominal em recomendações, quando ativadas | 50% ou mais | Medida nos primeiros 60 dias após ativação |
| Aquisição | Custo de aquisição por contratante | R$ 15 ou menos no canal de parceiros; R$ 60 ou menos no canal direto | O canal direto permanece inviável na razão combinada, ainda que o custo unitário seja aceitável |
| Guarda-corpo | Propostas com faixa editada pela profissional | 30% ou mais | Apurado sobre os regimes calculado e misto; manuais puros reportados separadamente |
| Guarda-corpo | Notificações de solicitação fora da janela declarada | Zero | Qualquer valor acima é incidente |
| Qualidade técnica | Perda de marcações após encerramento da aplicação em aparelho de entrada | Zero | Validado em campo |
| Qualidade técnica | Tempo de detecção de rede sem saída | Até 5 segundos | Abortamento automático |
| Conformidade | Todos os indicadores-zero da seção 60.2 | Zero | Incidente com responsável nomeado e bloqueio de publicação |

---

### **74. Fases de Lançamento e Portões**

#### **74.1 Fase 0 — Operação assistida (semanas 1 a 8)**

Dez profissionais e um parceiro com recorrência estrutural, operados manualmente por planilha e mensageiro. Escopo técnico permitido: apenas modelagem de dados e provas de conceito de arquitetura. Nenhum desenvolvimento de interface final.

| Portão de saída | Limiar | Ação em caso de reprovação |
| :---- | :---- | :---- |
| Parecer jurídico pré-código | Aprovado sem condicionantes impeditivas | Não iniciar desenvolvimento de servidor |
| Custo de aquisição por contratante via parceiro | R$ 15 ou menos | Trocar canal antes de escalar |
| Anfitriões operando sem portal multiusuário | 40% ou mais | Decisão registrada: antecipar painel corporativo ou redirecionar verba para indicação |
| Prova técnica em campo | Zero perda de marcações; detecção em até 5 segundos, em aparelho de entrada, alternando lista de tarefas, câmera nativa, queda de rede e rede sem saída | Adotar persistência isolada para o estado não pessoal. Proibido voltar à memória temporária |
| Profissionais pagando por dois meses consecutivos | Seis de dez ou mais | Reposicionar valor antes de desenvolver |
| Sessões por profissional por mês | Cinco ou mais, como limiar de validação | Priorizar parceiros; não desenvolver busca direta ao consumidor |
| Recontratação do mesmo par em 30 dias | 40% ou mais | Investigar qualidade e escopo |

Critério de encerramento: se menos de quatro de dez pagarem por dois meses consecutivos **e** a recontratação ficar abaixo de 25%, a tese de assinatura por gestão não se sustenta neste formato. Reavaliar o modelo antes de investir em desenvolvimento.

#### **74.2 Fase 1 — Núcleo fechado (semanas 9 a 20, sujeito a reestimativa)**

Construção das ordens 1 a 6 da sequência. Operação com 30 a 50 profissionais convidadas e 20 a 40 contratantes. Portão do MVP integralmente atendido.

#### **74.3 Fase 2 — Abertura controlada (semanas 21 a 32)**

Ordens 7 a 11. Abertura de cadastro público em uma praça. Ativação do link com funil em dois estágios e teste comparativo.

Portões: conclusão do funil de 45% ou mais; adoção do link por assinantes de 35% ou mais em 60 dias; adoção da conferência documental monitorada como indicador comercial do ciclo anual, não como portão de inclusão.

#### **74.4 Fase 3 — Expansão de funções (semanas 33 a 44)**

Recomendações diretas; pedido em aberto e candidaturas, se o portão trabalhista for favorável; segunda praça.

Portões: autorização nominal de 50% ou mais; zero incidente de leilão de preços; parecer trabalhista favorável sobre candidaturas.

#### **74.5 Fase 4 — Densidade e retenção (semana 45 em diante)**

Programa formal de retenção; expansão de praças; reavaliação de pesos com dados reais.

Portões: perda mensal em trajetória de queda; ritmo de cadastros compatível com o equilíbrio dinâmico — 721 ou mais por mês com perda de 9%, ou cerca de 400 com perda de 5%.

#### **74.6 Sequência de construção e dependências**

| Ordem | Bloco | Depende de |
| :---- | :---- | :---- |
| 1 | Identidade, contas, autenticação, papéis administrativos | Nada |
| 2 | Catálogo, taxonomia classificada, motor de busca | 1 |
| 3 | Agenda, orçamento, calculadora com três regimes | 2 |
| 4 | Solicitação, conversa, acordo, gatilho de conclusão | 2 e 3 |
| 5 | Pagamento declarado, lista privada de tarefas resiliente | 4 |
| 6 | Carteira unificada, clientes próprios, compromissos próprios | 1 e 4 |
| 7 | Assinatura, cobrança, trava de fila humana | 1 e 4 |
| 8 | Link público, funil em dois estágios, blindagem de superfície | 2, 3 e 7 |
| 9 | Avaliação, suporte, denúncias, painel de autonomia | 4 e 5 |
| 10 | Página pública de critérios, auditoria de ordenação | 2 e 7 |
| 11 | Administração, mural, painéis de monitoramento | Todas |
| 12 | Recomendações diretas, pedido em aberto e candidaturas | 4, 5 e 9, com portões favoráveis |

Nota de prazo vinculante: a estimativa de construção é portão, não formalidade. A reestimativa técnica formal, considerando o escopo saneado, é obrigatória antes do congelamento e não pode ser substituída por decisão de produto.

---

### **75. Portão do MVP — Critérios de Aceite Consolidados**

Qualquer valor fora do limiar bloqueia a publicação.

| Critério | Limiar |
| :---- | :---- |
| Falso positivo técnico em campo rígido | 0 |
| Relaxamento de campo rígido em qualquer passo da busca | 0 |
| Falso negativo: profissional qualificada excluída indevidamente | Abaixo de 10% |
| Buscas sem resultado após os quatro passos | Abaixo de 5%, sempre com relaxamento e nunca tela vazia |
| Filtro de busca sem campo correspondente declarado | 0 |
| Soma dos pesos publicados diferente de 100% | 0 |
| Divergência entre ordem publicada e executada | 0 |
| Uso de medida de prontidão na ordenação, sob qualquer nomenclatura | 0 |
| Vazamento de dados entre as duas aplicações | 0 |
| Vazamento de dados entre imóveis do mesmo contratante, ou criação acima de 10 | 0 |
| Notificação de solicitação fora da janela declarada | 0 |
| Capacidade interditada existente no painel administrativo | 0 |
| Geração de código de pagamento, imagem de código, sequência copiável ou link bancário | 0 |
| Campo ou seletor de percentual de adiantamento, em qualquer entidade ou tela | 0 |
| Opção estruturada de recebimento parcial antes do término | 0 |
| Registro de tempo por tarefa exposto a contratante ou administração | 0 |
| Registro de coordenada geográfica, entrada, saída ou cronômetro de execução | 0 |
| Cadastro, campo ou relatório de acompanhantes ou de equipe | 0 |
| Alerta automático de recorrência doméstica por contagem de sessões semanais | 0 |
| Campo de instrução de acesso, senha, código ou chave em qualquer tabela ou tela | 0 |
| Hospedagem de imagem de ambiente de imóvel | 0 |
| Anexo de arquivo no chat interno | 0 |
| Componente de upload ou armazenamento de comprovante bancário | 0 |
| Chamado de pendência de pagamento, bloqueio ou restrição por inadimplência alegada | 0 |
| Registro, agendamento, taxa ou campo de preferência de visita prévia | 0 |
| Fluxo de homologação bilateral de itens da lista de tarefas | 0 |
| Contagem de recusas persistida além de 90 dias | 0 |
| Grafia de métrica de prontidão em qualquer artefato, inclusive painel interno | 0 |
| Reembolso proporcional do ciclo anual após 7 dias | 0 |
| Exportação em lote com endereço residencial completo de contratantes | 0 |
| Consulta recorrente automatizada de situação cadastral a base externa | 0 |
| Faixa, média ou referência de preço de mercado por região | 0 |
| Coeficiente de tempo derivado de dados agregados de outras profissionais | 0 |
| Biometria facial, modelo biométrico ou chamada de vídeo de verificação | 0 |
| Perfis gratuitos ou em experiência com fluxo de conferência documental acessível | 0 |
| Perfil sem conferência documental sem rótulo factual, em qualquer plano | 0 |
| Selo ou texto sugerindo documento conferido sem conferência ocorrida | 0 |
| Rebaixamento, ocultação de selo ou perda de posição por decurso de prazo | 0 |
| Ação de encerramento ou sanção por recusa, cancelamento, nota baixa, inatividade ou faturamento | 0 |
| Rito de defesa prévia ou recurso com prazo vinculante para encerramento de conta | 0 |
| Dever de intervenção em risco físico em curso atribuído ao atendimento | 0 |
| Contato de confiança armazenado, importado ou lembrado | 0 |
| Nome, telefone ou dado de terceiro exibido ou disparado pelo sistema | 0 |
| Sugestão de vínculo, consulta cruzada ou convite entre carteira própria e base de contratantes | 0 |
| Termo securitário vetado em qualquer tela, inclusive em negativa não excepcionada | 0 |
| Menção ao parceiro externo com o portão fechado | 0 |
| Perda de marcações após encerramento da aplicação em aparelho de entrada | 0 |
| Tempo de detecção de rede sem saída | Até 5 segundos |
| Dado pessoal gravado na memória persistente do aparelho | 0 |
| Exposição de perfil oculto, rebaixado ou encerrado no servidor de borda | Menor que 5 segundos |
| Endereço de divulgação sem sufixo aleatório | 0 |
| Texto sugerindo punição em link de ex-assinante | 0 |
| Diferença percentual indefinida, zerada indevidamente ou com erro em orçamento manual puro | 0 |
| Lista de tarefas sem vínculo, com dois vínculos ou com vínculo cruzado | 0 |
| Gravação duplicada de origem de cadastro em execuções simultâneas | 0 |
| Registro gravado diretamente no servidor com documento cadastral de formato inválido | 0 |
| Objeto de domínio sem gatilho explícito de entrada e saída de estado | 0 |
| Prazo de retenção sem evento de início definido | 0 |
| Tratamento de indisponibilidade de rede sem quebra da aplicação | 100% |
| Peso da primeira carga por aplicação | Até 300 kilobytes comprimidos |
| Tempo de primeira carga em rede 3G, em aparelho de entrada | Até 5 segundos |
| Contraste, texto base e alvos de toque | Nível AA; 16 pixels ou mais; 44 pixels ou mais |

---

### **76. Testes Obrigatórios Antes da Fixação de Regras**

| Teste | Método | Métrica de aprovação | Duração |
| :---- | :---- | :---- | :---- |
| Preço da assinatura | Três faixas de valor mensal em grupos equivalentes, com pagamento real, não pesquisa de intenção | Contribuição líquida por faixa após cobrança e impostos; escolha da de maior contribuição total, não da de maior conversão | 8 semanas |
| Estresse de cruzamento | Bateria completa de combinações de imóveis, perfis e serviços, incluindo os cenários-limite da seção 78 | Zero falso positivo; falso negativo abaixo de 10%; buscas vazias abaixo de 5% | 4 semanas |
| Cota do plano gratuito | Grupo gratuito recebendo a quarta solicitação no mês | Conversão de 12% ou mais em 90 dias; nenhuma interrupção de agenda, carteira, compromissos próprios ou acordos ativos | 8 semanas |
| Compreensão do rótulo factual | Mostrar perfis com e sem conferência, em planos diferentes, e perguntar o que foi conferido | Zero interpretação de que destaque pago equivale a identidade conferida; zero interpretação de que o gratuito é inseguro | 3 semanas |
| Texto do benefício externo | Compreensão com usuárias reais sobre o cartão do clube | Zero interpretação de que a plataforma oferece proteção financeira ou pagamento por danos | 3 semanas |
| Origem da demanda | Medir o canal dos contratantes efetivamente convertidos em acordo | Custo de aquisição de R$ 15 ou menos no canal de parceiros; 40% ou mais dos anfitriões sem portal multiusuário | 8 semanas |
| Conclusão do funil do link | Comparação entre cadastro antes da faixa e faixa antes do cadastro, com medição de abandono por etapa | Conclusão de 45% ou mais; adoção de 35% ou mais em 60 dias. Abaixo de 40%, reabrir a decisão de fricção | 6 semanas |
| Compreensão da estimativa | Mostrar a faixa do primeiro estágio e perguntar se é preço final; depois apresentar contraproposta | Zero interpretação de preço fechado após leitura do aviso; reclamação por divergência abaixo de 10% dos pedidos | 4 semanas |
| Resiliência em campo | Aparelho de entrada: marcar 12 itens sem sinal, abrir câmera nativa, alternar de aplicativo, forçar encerramento do processo, quedas de 30 segundos e de 5 minutos, rede sem saída | Zero perda de marcações; detecção em até 5 segundos; zero dado pessoal gravado; expurgo confirmado após salvamento | 3 semanas |
| Barreira de conferência no gratuito | Criar conta gratuita e conta em experiência; inspecionar todas as telas e rotas | Zero fluxo de conferência documental acessível; perfil exibido com rótulo factual e filtro disponível ao contratante | 4 semanas |
| Blindagem da superfície pública | Enumeração de endereços; exceder 30 acessos por minuto; ocultar, rebaixar e encerrar perfis e cronometrar exposição | Zero descoberta por enumeração simples; resposta neutra acima do limite; exposição abaixo de 5 segundos nos três eventos | 3 semanas |
| Silêncio absoluto a terceiros | Inserir telefones válidos de terceiros em cliente próprio e lista de tarefas; monitorar o serviço de envio por 24 horas | Zero mensagens, SMS, e-mails ou links disparados; zero telefones expostos | 3 semanas |
| Isolamento da carteira própria | Cadastrar cliente próprio com telefone e endereço idênticos aos de contratante real | Zero alerta de coincidência, zero sugestão de vínculo, zero convite, zero consulta cruzada; separação total no card do dia | 2 semanas |
| Regimes de cálculo e painel | Criar 10 orçamentos calculados, 5 mistos e 8 manuais puros; zerar parcela de limpeza; remover e reincluir item; exportar o painel | Zero divisão por zero ou diferença indefinida; percentual global sobre o denominador correto; reclassificação registrada; contagem de recusas ausente do artefato de 5 anos | 2 semanas |
| Aderência da ordenação publicada | Reconstruir amostra de buscas reais a partir dos fatores registrados e comparar com a fórmula publicada | Zero divergência; soma igual a 100%; desempate reproduzível | 2 semanas, e trimestralmente |
| Gatilho de conclusão e relógios | Criar acordo sem declaração de conclusão; criar acordo com declaração antecipada; abrir divergência declaratória | Conclusão automática em 24 horas após o fim da janela no primeiro caso; antecipação prevalecendo no segundo; suspensão no terceiro; relógios de avaliação e de retenção iniciados no marco correto | 2 semanas |
| Autenticação e sessão | Dez falhas consecutivas; acesso em aparelho novo; encerramento remoto; recuperação de senha; exclusão com acordos futuros | Bloqueio de 30 minutos por conta; alerta e confirmação em aparelho novo; desconexão em até 60 segundos com confirmação por e-mail; link de 15 minutos; listagem nominal do que permanece | 2 semanas |
| Autorização nominal em recomendações | Medição nos primeiros 60 dias após ativação | Autorização de 50% ou mais | 60 dias |

#### **76.1 Testes dinâmicos acoplados à bateria**

| Teste | Método | Critério |
| :---- | :---- | :---- |
| Concorrência de gravação de origem | Duas abas ou dois aparelhos concluindo cadastro a partir de links distintos, simultaneamente | Registro único; segunda gravação descartada sem erro visível |
| Interrupção de rede na lista de tarefas | Quedas de 30 segundos e de 5 minutos, com encerramento forçado do processo entre elas | Zero perda; reconciliação com o servidor como referência |
| Rede sem saída real | Conexão que reporta conectividade mas não alcança o servidor | Abortamento em 5 segundos; tela navegável; marcações preservadas |
| Invalidação de cache após evento | Ocultar, rebaixar e encerrar perfil, acessando o link em intervalos de 1, 3, 6 e 10 segundos | Informações neutras a partir de menos de 5 segundos; alerta interno em falha |
| Prévia em mensageiro após rebaixamento | Encaminhar link, rebaixar assinante e reabrir a conversa | Página de destino reflete o estado atual; imagem antiga pode persistir na conversa — limitação declarada, não defeito |
| Card do dia com duas origens | Duas sessões de origens diferentes, com restrições de insumos distintas, nas três combinações possíveis | Particionamento rígido; cabeçalho fixo por sessão; zero mistura de alertas |
| Quarta solicitação no plano gratuito | Enviar a quarta solicitação no mês a uma profissional gratuita | Não entregue; aviso neutro ao contratante com alternativas; aviso agregado à profissional sem identificação de quem enviou |

---

### **77. Aprovações Necessárias Antes do Desenvolvimento**

| Área | O que aprova |
| :---- | :---- |
| Jurídico trabalhista | Ausência de telemetria de jornada, escala, turno, meta de aceite, punição por recusa e medida de prontidão na ordenação; ausência de cadastro de equipes e de alerta de recorrência doméstica; lista privada de tarefas sem medição de tempo; contador e recomendações fora da ordenação; pesos publicados com parecer trimestral e gatilho de redução; compromissos com clientes próprios reforçando a tese de ferramenta de gestão; dinâmica de candidatura em fase posterior |
| Privacidade e proteção de dados | Relatório de impacto cobrindo conferência documental exclusiva do ciclo anual pago, validação matemática local, referências sem coleta de contato, ausência de credenciais, imagens e comprovantes, prévias de link, origem do cadastro, autorização em recomendações, segregação das listas de tarefas, persistência local não pessoal, consultas anônimas, retenção de conversas em 90 dias com gatilho definido, ausência de exportação em massa de endereços, ausência de dado sensível de saúde no MVP com exigência de consentimento específico e destacado nos termos do art. 11, I, da LGPD, inclusão no Relatório de Impacto e reaprovação desta área para qualquer reintrodução de coleta de mobilidade, cuidado ou restrição alimentar associada a pessoa identificável; definição de responsabilidade sobre clientes próprios |
| Jurídico consumerista | Rótulo factual único por estado de conferência, independente de plano; filtro opcional objetivo; declaração de não conferência de idoneidade de terceiros; ocultação protetiva de contato; natureza informativa da estimativa; ausência de gestão de visitas e de pendências de pagamento; ausência de homologação bilateral; formas alternativas de negação de responsabilidade sem termo securitário |
| Jurídico regulatório e sanitário | Ausência integral de superfície securitária, inclusive em frases negativas; portão de quatro condições do clube; ausência de comissão; ausência de geração de carga de pagamento; ausência de campo de adiantamento; habilitação e licença para os serviços regulados com conferência humana; coeficientes de tempo fixos e não derivados de dados agregados |
| Engenharia e arquitetura | Duas aplicações instaláveis sobre banco único com isolamento de escopo; prévias no servidor de borda sem ultrapassar o teto de pacote; reuso de campos entre cadastro e modo detalhado; persistência local não pessoal com recursos nativos e impacto limitado; abortamento em 5 segundos; invalidação ativa com monitoramento; vínculo exclusivo das listas de tarefas validado no servidor e no banco; gravação única protegida da origem; gatilho de conclusão e relógios dependentes; reestimativa formal de prazo |
| Contabilidade e fiscal | Nota de licenciamento de software sem destaque de prêmio; clube como custo fixo por assinante; carga tributária efetiva validada; economia unitária recalculada com custos fixos itemizados; equilíbrio estático e dinâmico; linhas de programa de retenção e de equipe de conferência quantificadas; ausência de restituição proporcional após 7 dias |
| Conselho de profissionais | Clareza da calculadora e dos três regimes; usabilidade da lista de tarefas em residências; utilidade da carteira e dos Clientes Preferidos; aceitabilidade do cadastro sem documento no gratuito e do rótulo factual; diferenciação visual das duas listas de tarefas; utilidade da agenda para clientes próprios; clareza de que compromisso próprio não gera avaliação nem contador; compreensão de que credenciais e imagens circulam por canal externo |
| Operações e atendimento | Dimensionamento da fila de conferência do ciclo anual pago, com capacidade nomeada e plantão; dimensionamento do canal de direitos sem conta; plano de resposta a crise com porta-voz nomeado e texto aprovado juridicamente, pronto antes do lançamento; mensagem estática de emergência sem dever de intervenção |

---

### **78. Cenários-Limite Consolidados**

Comportamento exigido do sistema em cada situação. Substitui qualquer catálogo anterior e é requisito de teste.

#### **78.1 Identidade, conta e acesso**

| Situação | Comportamento exigido |
| :---- | :---- |
| Duas contas com o mesmo documento cadastral de profissional | Segunda recusada, com oferta de recuperação da conta original |
| Perda do celular com sessão ativa | Encerramento remoto desconecta o aparelho anterior em até 60 segundos, com confirmação por e-mail |
| Dez falhas consecutivas de acesso | Bloqueio de 30 minutos por conta, nunca por aparelho |
| Mãe e filha compartilham o mesmo celular | Trava de autocontratação opera sobre sessões ativas recentes ou vínculo de documento e endereço, exigindo confirmação adicional. Nunca banimento do aparelho |
| Cadastro de contratante pessoa jurídica sem cpf_responsavel ou com responsável menor de 18 anos | Rejeitado no servidor, com indicação do campo faltante ou inválido |
| Profissional titular de MEI tenta contratar a si mesma por conta de contratante pessoa jurídica com o próprio CNPJ | Pedido bloqueado pelo cruzamento simultâneo do documento cadastral e do cpf_responsavel contra o CPF da profissional titular na ALIADA |
| Menor de 18 anos tenta cadastrar-se em qualquer papel | Bloqueio no cadastro, com explicação em linguagem comum |
| Conta existente quer também contratar | Identidades, rotas e telas de entrada separadas, com aceite explícito dos termos de cada aplicação. Nunca troca automática |
| Profissional tenta contratar colega dentro da própria aplicação | Não existe busca, proposta ou acordo entre profissionais. O atalho abre a entrada do módulo do contratante |
| Conta pede exclusão exigindo apagamento de tudo | Tela lista nominalmente o que será mantido, por que e por quanto tempo |
| Exclusão de conta com acordos futuros | Aviso, cancelamento comunicado às contrapartes, guarda legal preservada, perfil sai da busca imediatamente |
| Primeira conta administrativa de topo em ambiente recém-instalado | Provisionamento protegido cria exatamente duas contas fundadoras, com segundo fator no primeiro acesso e registro auditado. Depois, nova conta de topo exige aprovação conjunta de duas existentes |
| Alteração de cidade ou unidade federativa | Confirmação exclusiva por e-mail, com validade de 15 minutos. Sem nova conferência documental, sem consulta cadastral, sem código por mensagem de telefone |

#### **78.2 Conferência, selos e níveis**

| Situação | Comportamento exigido |
| :---- | :---- |
| Conta gratuita conclui cadastro sem documento | Perfil publicado no nível 1 com rótulo factual. Nenhuma rota de conferência acessível |
| Conta em experiência tenta acessar conferência | Fluxo inexistente, com aviso neutro na tela de assinatura. Perfil permanece na busca |
| Assinante mensal adimplente encontrado na busca | Nível 2, prioridade de plano, rótulo factual de estado não conferido, nenhum selo de conferência |
| Documento ilegível ou nome divergente, em assinante anual | Rejeição na conferência estática com motivo específico em até 48 horas úteis e reenvio ilimitado |
| Taxa de rejeição e reenvio por ilegibilidade ou divergência da conferência ultrapassa 20% dos envios | Alerta de portão de capacidade; investir em melhoria da captura antes de escalar aquisição |
| Gestor tenta rebaixar nível por decurso de prazo | Ação inexistente na tela e no servidor |
| Gestor atribui nível 3 sem motivo | Operação bloqueada |
| Profissional nova com 32 avaliações em 10 meses, média 4,9 | Elegível ao nível 3 pela via recente |
| Assinante perde o pagamento e esgota a cortesia | Nível 1, selos removidos, rótulo factual, link neutro sem texto de punição, cache invalidado em menos de 5 segundos, carteira e compromissos próprios intactos |
| Perfil com duas avaliações | Média não exibida no perfil nem na prévia; valor neutro na ordenação |
| Contratante tenta filtrar por gênero, idade ou raça | Filtro inexistente |
| Profissional declara "não atendo com animais" e "não trabalho acima de 2 metros" | Blocos contam como completos; pontuação de perfil igual à de quem respondeu positivamente |

#### **78.3 Catálogo, travas e busca**

| Situação | Comportamento exigido |
| :---- | :---- |
| Imóvel de madeira a profissional sem a capacidade correspondente | Não aparece e não recebe pedido. Filtro inajustável |
| Vidros, paredes externas ou calhas acima de 2 metros a profissional sem capacidade de altura | Item desabilitado; se insistido, pedido bloqueado |
| Pós-obra a profissional sem capacidade de resíduo | Serviço não oferecido para ela |
| Cera em piso não declarado, ou sem máquina pelas duas vias | Item bloqueado |
| Cera com máquina apenas no imóvel | Item habilitado, com aviso obrigatório a ambas as partes antes da confirmação |
| Móvel de 90 quilos contra limite declarado de 60 | Item bloqueado. Nenhuma menção a equipe em qualquer tela |
| Mesmo item marcado em "faz" e "não faz" | Prevalece "não faz" |
| Item novo no catálogo sem resposta da profissional | Conta como "não faz"; acordos anteriores inalterados |
| Item desativado no catálogo | Impede novas seleções; não remove de perfis nem altera acordos passados |
| Serviço regulado sem os três elementos de habilitação | Não selecionável; perfil ausente de buscas que o exijam |
| Animais circulando a profissional que só atende com animais em outro cômodo | Não aparece |
| Data pedida sem janela compatível | Não aparece naquele resultado |
| Campo de restrição alimentar preenchido com nome de doença | Bloqueio automático com orientação de reescrita; nenhum dado clínico gravado |
| Busca sem resultado na região imediata | Ampliação de raio em degraus, com texto obrigatório; nunca tela vazia |
| Zero resultados após ampliação de raio | Ampliação de data dentro das janelas declaradas; janela semanal nunca alargada |
| Zero resultados após ampliação de data | Relaxamento apenas de preferências avisáveis; todos os rígidos intactos |
| Zero resultados após o terceiro passo | Sugestão de remover extras opcionais com escolha explícita; travas dos itens mantidos preservadas |
| Zero resultados após os quatro passos | Lista de espera, sugestão de pedido em aberto quando ativo, explicação dos campos que causam escassez |
| Base densa com busca acima de 3 segundos | Melhor conjunto parcial com aviso e opção de refinar; nunca erro genérico |
| Gestor cria campo sem classificar, ou filtro sem campo correspondente | Publicação bloqueada |
| Escassez de resultados em região | Nenhuma mensagem à profissional sugerindo que assinar resolveria a escassez |

#### **78.4 Agenda, solicitação, conversa e acordo**

| Situação | Comportamento exigido |
| :---- | :---- |
| Solicitação enviada domingo às 20h para janela contratada de terça a partir das 10h, com única janela declarada de terça das 8h às 12h | Profissional elegível; zero notificação no domingo; caixa na terça às 8h; prazo iniciando na terça às 8h |
| Solicitação enviada às 22h | Cômputo pausado até 8h; nenhuma notificação disparada |
| Configuração de antecedência mínima inferior a 2 horas | Rejeitada, com explicação do conflito com o prazo de resposta |
| Profissional deixa solicitação expirar | Zero multa, bloqueio, suspensão ou perda de posição; zero contagem individual persistida além de 90 dias |
| Profissional recusa 40 solicitações no mês | Mesma posição na busca que teria se tivesse aceitado todas |
| Quarta solicitação no mês a profissional gratuita | Não entregue; aviso neutro ao contratante com alternativas; aviso agregado à profissional sem identificação de quem enviou |
| Contratante confirma uma de três | Demais liberadas com aviso neutro, sem identificar a escolhida |
| Usuária digita código de portaria na conversa | Bloqueio antes do envio, orientação de canal externo, zero gravação do conteúdo bloqueado |
| Usuária procura botão de anexar arquivo na conversa | Inexistente |
| Inspeção da minuta do acordo | Momento único ao término; zero seletor de percentual; zero opção de recebimento parcial antecipado; aviso de não custódia presente |
| Alteração de escopo após aceite | Nova versão e novo aceite bilateral; versões anteriores acessíveis |
| Marcação de item na lista de tarefas | Zero alteração no acordo, zero nova versão |
| Nenhuma das partes declara conclusão | Conclusão automática 24 horas após o fim da janela; relógios de avaliação e de retenção iniciados |
| Ambas declaram conclusão antes do fim da janela | Conclusão no instante da segunda declaração; relógios iniciados ali |
| Divergência declaratória aberta | Conclusão automática suspensa até resolução ou encerramento do prazo de composição |
| Contratante cancela antes da data da sessão | Notificação de cancelamento a ambas as partes; nome e telefone ocultados em até 60 segundos; conversa em somente leitura; ocultação silenciosa, sem notificação sobre ela |
| Acordo cancelado 10 minutos após o início da janela | Estado "Cancelado após início da janela"; formulário de avaliação não liberado para nenhuma das partes |
| Três ou mais confirmações seguidas de cancelamento precoce pelo mesmo contratante | Sinalização para análise humana e possibilidade de restrição cautelar de novas confirmações, sem juízo de mérito |
| Conversa de atendimento concluído há 91 dias, sem denúncia | Mensagens inexistentes no sistema |
| Denúncia formal registrada no dia 80 | Mensagens daquele par preservadas, com motivo e acesso auditado; demais conversas não afetadas |
| Acordo cancelado e contratante quer baixar o documento | Disponível durante todo o prazo de guarda de 5 anos, em qualquer plano |
| Condomínio exige liberação na portaria | Combinado diretamente entre as partes por canal externo. Plataforma não registra visitantes nem acompanhantes |

#### **78.5 Pagamento, execução e lista de tarefas**

| Situação | Comportamento exigido |
| :---- | :---- |
| Contratante procura botão de pagar dentro da aplicação | Inexistente. Chave em texto plano com botão copiar e valor em destaque acima |
| Contratante declara pago e profissional nega, por 49 horas | Aviso a ambas as partes com orientação de composição. Zero chamado de pendência, zero bloqueio, zero restrição |
| Mesmo relato de não pagamento reiterado cinco vezes | Nenhuma sanção em nenhuma hipótese |
| Pagamento em espécie ou em maquininha própria | Permitido e registrável com confirmação bilateral. Campo informativo |
| Profissional aciona compartilhar chegada duas vezes | Seletor nativo abre do zero nas duas vezes. Zero contato armazenado |
| Relato de violência em curso ao atendimento | Mensagem estática com os telefones públicos. Zero mediação, diligência ou contato com autoridades |
| Duas sessões no mesmo dia, de origens diferentes | Card lista ambas com rótulos distintos; ao abrir a segunda, zero conteúdo do primeiro imóvel, nas três combinações possíveis |
| Tentativa de gravar lista de tarefas sem vínculo, com dois ou cruzado | Todas rejeitadas no servidor e no banco |
| Contratante procura onde aprovar itens da lista de tarefas | Fluxo inexistente |
| Marcar 12 itens sem sinal, abrir câmera, forçar encerramento em aparelho de 1 gigabyte, reabrir | 12 itens permanecem marcados; aviso com contagem de pendentes; zero nota, endereço ou texto livre gravado |
| Rede conectada sem saída real | Abortamento em até 5 segundos; tela navegável; marcações preservadas |
| Mais de 24 horas sem conexão bem-sucedida, ou limpeza manual dos dados do navegador | Estado local descartado com aviso explícito de que as marcações não foram salvas |
| Troca de usuária no mesmo aparelho | Todo estado local apagado |
| Inspeção de todas as entidades quanto a tempo por tarefa, coordenada, entrada, saída ou cronômetro | Zero campo, zero relatório, zero exposição |

#### **78.6 Carteira, clientes próprios e reputação**

| Situação | Comportamento exigido |
| :---- | :---- |
| Cliente próprio com telefone e endereço idênticos aos de contratante real | Zero alerta, sugestão, convite, consulta cruzada ou disparo |
| Tentativa deliberada de forçar consulta cruzada | Rejeitada no servidor |
| Orçamento para cliente próprio com endereço cadastrado | Orçamento sem endereço; endereço legível apenas na ficha e na agenda da profissional |
| Exportação dos próprios clientes | Arquivo completo, incluindo endereço privado, com registro |
| Exportação de histórico de contratantes da plataforma | Data, valor, primeiro nome e bairro; zero logradouro, número, complemento ou telefone |
| Tentativa de obter planilha com endereços completos em lote, por qualquer relatório ou filtro | Bloqueada no servidor |
| Profissional gratuita com 5 clientes recebe sexto pedido | Pedido processado normalmente; sexto não fixado na lista ativa; aviso neutro |
| Arquivamento de cliente próprio sem acordo | Vaga liberada; registros de autonomia preservados por 5 anos |
| Arquivamento de cliente com acordo concluído há 2 anos | Acordo e registros íntegros no histórico; nenhuma vaga liberada |
| Arquivar e recadastrar o mesmo contratante | Zero incremento do contador; zero burla do limite |
| Compromisso com cliente próprio criado | Zero conta criada, convite, acordo, entrada no contador ou consumo de cota |
| Cancelamento de compromisso próprio | Zero pendência, multa, bloqueio ou efeito de reputação |
| Tentativa de criar avaliação vinculada a compromisso próprio | Rejeitada no servidor, com explicação |
| Contratante avalia no segundo dia e profissional não avalia | Nota oculta até o sétimo dia; publicação simultânea ao encerrar o prazo |
| Comentário com ofensa ou dado de terceiro | Removido com motivo tipificado e trilha; crítica legítima preservada |
| Profissional pede remoção de crítica legítima sobre atraso | Negada. Nenhum caminho de remoção a pedido existe |
| Cinquenta clientes fictícios cadastrados esperando inflar o contador | Contador inalterado |
| Cinco acordos concluídos com o mesmo contratante | Contador incrementa 1 |
| Contratante exclui a própria conta | Contribuição sai da contagem pública; registro interno preservado |
| Recomendação sem acordo concluído, quando a função estiver ativa | Recusada no servidor; nada publicado; tentativa registrada |
| Contratante revoga recomendação | Identidade removida em até 60 segundos; contagem decrementada; profissional não notificada |
| Divergência em sessão posterior à recomendação | Recomendação anterior legítima permanece |
| Profissional favorita ocultou o perfil | Permanece na lista como indisponível, sem revelar motivo; profissional não notificada |
| Recontratação após a profissional deixar de atender determinado extra | Travas revalidadas; pedido bloqueado com explicação antes do envio |

#### **78.7 Assinatura, benefício externo e superfícies públicas**

| Situação | Comportamento exigido |
| :---- | :---- |
| Cancelamento do ciclo anual no quarto mês | Renovação suspensa; acesso até o fim dos 12 meses; zero restituição proporcional; regra exibida antes da contratação e no cancelamento |
| Arrependimento no sexto dia | Reembolso integral, incluindo o ciclo anual |
| Migração de mensal para anual no meio do ciclo | Crédito proporcional dos dias não usados. Não constitui restituição |
| Administrador desativa plano | Alerta de assinantes impactados e de receita perdida em contribuição líquida |
| Uma das quatro condições do portão do clube é falsa | Cartão não exibido; nome do parceiro ausente de todas as superfícies; prévia com o nome bloqueada |
| Consulta ao parceiro falha por três dias | "Não foi possível verificar agora", nunca apresentado como inativo. Botão funcionando. Nenhuma outra função afetada |
| Visitante informa porte acima do limite no primeiro estágio | Aviso informativo; navegação e faixa geral preservadas; nenhum bloqueio |
| Mesmo visitante conclui cadastro por dois links em abas distintas | Registro único de origem; segunda gravação descartada sem erro visível |
| Profissional abre o próprio link e tenta enviar pedido | Primeiro estágio permitido; envio bloqueado com explicação; aparelho não banido |
| Mais de 30 acessos por minuto da mesma origem de rede | Resposta neutra sem revelar existência do perfil |
| Link antigo de ex-assinante acessado | "Link direto indisponível" com busca alternativa; zero palavra de punição |
| Prévia encaminhada há três dias, com perfil agora oculto | Página de destino exibe informações neutras; imagem antiga no mensageiro persiste — limitação declarada, não defeito |
| Tentativa de gerar prévia com termo vedado | Bloqueio no servidor, retorno a informações neutras, incidente interno aberto |
| Pessoa citada em avaliação pede acesso aos seus dados, sem ter conta | Canal acessível sem cadastro; comprovação exigida; resposta em até 15 dias; zero disparo do sistema a telefone de terceiro |
| Atendimento tenta consultar registro protegido sem denúncia vinculada | Bloqueado no servidor |
| Sexta mensagem geral no mesmo dia | Bloqueada com orientação sobre o assunto de segurança; denúncias ilimitadas |
| Envio do Fale Conosco sem conexão | Botão desabilitado; zero protocolo gerado; rascunho apenas na memória temporária da tela |
| Tentativa de anexar comprovante bancário no Fale Conosco | Aviso impeditivo exibido; arquivo descartado pela triagem com resposta informativa padrão; zero detecção automática de imagem |
| Aprovada alteração de peso de ordenação | Aviso por e-mail e mural no mesmo dia; nova fórmula em vigor 30 dias depois; página atualizada no instante exato |
| Novo aviso comum no mural | Zero notificação no aparelho; indicador visual é o único sinal |
| Conta encerrada por quebra de termos | Encerramento imediato; contestação por e-mail em até 10 dias úteis, sem efeito suspensivo; zero instância de defesa prévia ou recurso |
| Tentativa de encerrar conta por 40 recusas no mês | Ação inexistente na tela e no servidor |

---

### **79. Riscos Residuais Declarados**

Nenhum risco é tratado como resolvido sem prova. Cada um tem estado, mitigação e perda aceita.

| Risco | Estado | Mitigação vinculante | Perda residual aceita |
| :---- | :---- | :---- | :---- |
| Incidente grave envolvendo profissional sem conferência documental | Vigente sob vigilância | Rótulo factual obrigatório em toda superfície de decisão; filtro opcional objetivo; validação matemática e unicidade do documento; plano de resposta a crise pronto antes do lançamento | A validação matemática confere apenas o formato, não a titularidade. Geradores públicos produzem documentos sintaticamente válidos; probabilidade estimada de contornar o bloqueio cadastral por contas descartáveis entre 0,45 e 0,65. Risco de responsabilidade civil permanece |
| Ordenação por peso de plano lida como indução econômica de conduta | Vigente sob vigilância | Parecer trabalhista trimestral; gatilho de redução do peso; recusas não penalizadas; ausência de qualquer medida comportamental; pesos publicados | Interpretação judicial desfavorável é possível. Contingência: migrar para ferramenta pura sem marketplace, ou constituir intermediação regularizada. Nenhuma executável em prazo curto; ambas exigem capital não previsto. É o risco de maior severidade do documento |
| Formação de vínculo doméstico entre as partes sem alerta automático | Vigente, decorrente de interdição | Ciência estática na minuta e nos termos, sem contagem algorítmica de sessões e sem alerta condicionado a frequência | A plataforma não fiscaliza periodicidade e não avisa caso a caso. O risco é das partes, que decidem livremente a frequência. Assumir a fiscalização transferiria responsabilidade civil por falha de identificação do algoritmo |
| Acesso ao imóvel sem custódia de credencial | Vigente, decorrente de interdição | Aviso permanente na conversa; bloqueio de padrões de credencial; cláusula expressa de troca por canal externo | Credenciais digitadas em formato livre não detectável podem passar pelo bloqueio heurístico. Troca por canal externo não tem trilha na plataforma. Se a combinação falhar, a sessão pode não ocorrer, sem recurso sistêmico |
| Portaria sem registro de visitantes | Vigente, decorrente de interdição | Texto explícito de que a liberação é combinada diretamente entre as partes; campo de aceitação de condomínio com regra de acesso | Condomínio pode negar entrada e a sessão fracassar. Não há registro de quem ingressou. A plataforma não assume dever de rastreabilidade de terceiros |
| Ausência de conferência documental em perfis pagos sem o recurso anual | Vigente, decorrente do desenho de plano | Rótulo factual idêntico ao do gratuito; separação explícita entre nível e conferência; teste de compreensão como portão | Contratante pode confundir destaque pago com identidade conferida, apesar do rótulo. Mitigação é comunicação clara, não extensão do recurso |
| Ritmo de aquisição insuficiente com perda de 9% | Vigente | Meta de 350 ou mais cadastros por mês no primeiro ano, trajetória para 721 ou mais no segundo; programa de retenção com meta de 5% até o mês 12 | A 120 cadastros por mês, teto de cerca de 187 pagantes e queima indefinida de cerca de R$ 33 mil por mês. O equilíbrio nunca é atingido nesse ritmo |
| Clube reclassificado como venda de proteção financeira | Mitigado | Portão de quatro condições; modo degradado; ausência de menção enquanto fechado; ausência de comissão | O ciclo anual perde diferencial e passa a competir por desconto. Participação pode cair abaixo de 25% — efeito colateral favorável à contribuição unitária |
| Vazamento por erro de fronteira entre aplicações | Mitigado | Isolamento de escopo; projeção pública alimentada apenas por campos marcados; teste de vazamento com meta zero em cada publicação | Erro humano de configuração é sempre possível. A defesa é teste automatizado, não promessa de ausência de erro |
| Extração em massa por atacante distribuído | Mitigado | Sufixo aleatório de cerca de 1,68 milhão de combinações; limite por origem de rede; monitoramento de picos anômalos | Ataque com muitas origens é tecnicamente possível. A mitigação torna caro e detectável, não impede |
| Estimativa do primeiro estágio percebida como preço fechado | Mitigado | Aviso permanente nos dois estágios; repetição antes do envio; teste de compreensão como portão | Parte dos usuários não lê avisos. Mitigação adicional: amplitude explícita, nunca fixar preço |
| Contaminação cruzada de alertas entre imóveis | Mitigado | Particionamento rígido; cabeçalho fixo por sessão; teste nas três combinações de origem | Desatenção humana não é eliminável por interface |
| Página de pesos usada como manual de otimização artificial | Vigente sob vigilância | Transparência é obrigação de conformidade; auditoria trimestral de distribuição anômala; fator de perfil mede preenchimento, não desempenho; resposta negativa pontua igual a positiva | Concentração anômala obriga substituir fator, com aviso de 30 dias |
| Frustração por contador zerado com carteira cheia | Aceito | Comunicação clara na carteira e no compromisso próprio; integridade antifraude do indicador | Permitir contagem de clientes digitados abriria inflação por nomes fictícios. Perda aceita |
| Perda de marcações não confirmadas | Aceito | Persistência local não pessoal; expurgo após confirmação; aviso de pendentes | Limpeza manual dos dados do navegador ou mais de 24 horas sem conexão descartam marcações. Perda aceita em troca de não gravar dado sensível no aparelho |
| Abortamento de operação legítima em rede lenta | Aceito | Abortamento em 5 segundos; nova tentativa explícita | Custo de repetição de toque, não de perda de dado |
| Prévia antiga persistindo em conversa de mensageiro | Aceito, não eliminável | Invalidação ativa no servidor de borda em menos de 5 segundos | O cache do mensageiro não é controlável pela plataforma. A página de destino reflete sempre o estado atual |
| Contato já visto antes da ocultação protetiva | Aceito, não eliminável | Ocultação em até 60 segundos; trilha para responsabilização | Quem viu ou anotou conserva a informação. Nenhuma medida retroage sobre a memória de terceiros |
| Fila de conferência saturada | Mitigado | Volume limitado a assinantes anuais pagantes; alerta de taxa de rejeição e reenvio por ilegibilidade ou divergência em 20% dos envios; capacidade nomeada | Se a taxa de rejeição for alta e irredutível, o custo incide sobre assinantes. Relação monitorada no painel financeiro |
| Canal de direitos sem conta usado para pedido fraudulento | Mitigado | Comprovação de vínculo exigida; fila humana; limite de 5 por dia | Processo mais lento para o titular sem conta. Prazo legal de 15 dias continua valendo |

---

### **80. Pendências Obrigatórias Antes do Congelamento**

| Pendência | Responsável | Critério de conclusão |
| :---- | :---- | :---- |
| Reestimativa formal de prazo de desenvolvimento | Engenharia | Estimativa revisada sobre o escopo saneado, registrada como portão, não substituível por decisão de produto |
| Parecer jurídico pré-código, em todas as áreas | Jurídico | Aprovado sem condicionantes impeditivas |
| Quantificação das linhas de programa de retenção e de equipe de conferência e moderação | Financeiro e Operações | Valores fixados, aprovados e incorporados ao total de custos fixos, com o ponto de equilíbrio recalculado |
| Dimensionamento da fila de conferência do ciclo anual pago | Operações | Capacidade nomeada, plantão definido, taxa de rejeição e reenvio por ilegibilidade ou divergência monitorada com alerta em 20% dos envios |
| Plano de resposta a crise | Operações, Jurídico e Comunicação | Porta-voz nomeado, texto aprovado juridicamente, pronto antes do lançamento |
| Validação da carga tributária efetiva | Contabilidade | Regime confirmado; premissa de 10% validada ou ajustada, com cenário de estresse recalculado |
| Teste de densidade do canal de parceiros | Produto e Comercial | Custo de aquisição de R$ 15 ou menos e 40% ou mais dos anfitriões operando sem portal multiusuário |
| Fixação e publicação da tabela de coeficientes de tempo | Produto e Jurídico | Valores fixos, genéricos, publicados, com parecer sobre impacto concorrencial e vedação de derivação de dados agregados |
| Lista de exceções lexicais, se houver | Jurídico | Formas negativas de negação de responsabilidade aprovadas expressamente, ou substituídas pelas formas alternativas |

---

### **81. Glossário Operacional**

| Termo | Significado em linguagem comum |
| :---- | :---- |
| ALIADA | Aplicação da profissional autônoma, instalável na tela inicial do celular sem passar por loja |
| ZELO | Módulo do contratante, sobre o mesmo banco de dados, com identidade visual e entrada próprias |
| Aplicação web progressiva | Site que se comporta como aplicativo: instalável, com ícone próprio e tela cheia, sem loja |
| Janela de atendimento | Faixa de disponibilidade declarada pela profissional. Não é compromisso nem escala |
| Data pretendida | Dia em que o contratante quer o serviço. É o que o filtro rígido de busca verifica |
| Momento do envio | Instante em que o contratante envia a solicitação. É o que determina se a notificação é disparada agora ou na abertura da janela seguinte |
| Faixa de orçamento | Valor mínimo e máximo informados pela profissional, sempre editáveis. Nunca preço único fechado |
| Trava técnica | Condição declarada que impede atendimento incompatível: madeira, altura, tipo de piso, resíduo de obra, peso por item, habilitação sanitária |
| Campo rígido | Critério cuja violação pode causar dano físico, material irreversível ou ilegalidade. Bloqueia e é inajustável |
| Campo avisável | Preferência negociável. A profissional aparece com aviso; ninguém é excluído nem penalizado |
| Campo ordenável | Critério que define apenas a posição entre as já compatíveis. São quatro |
| Relaxamento progressivo | Sequência de quatro passos que amplia raio, data, preferências e escopo opcional quando a busca não encontra ninguém. Nunca afrouxa segurança |
| Acordo | Documento digital aceito pelas duas partes, com escopo, data, valor e regras. Não é certificado digital qualificado |
| Conclusão do atendimento | Encerramento do ciclo, por declaração de ambas as partes ou automaticamente 24 horas após o fim da janela. Não é atestado de qualidade |
| Confirmação declarada | Cada parte afirma ter pago ou recebido. A plataforma não confere com banco |
| Divergência declaratória | Uma parte afirma ter pago e a outra nega. Gera aviso de composição direta, nunca pendência nem bloqueio |
| Lista privada de tarefas | Ferramenta unilateral da profissional, em dois formatos separados: um derivado do acordo, outro derivado da ficha do cliente próprio |
| Compromisso com cliente próprio | Registro privado de agenda com cliente que não tem conta na plataforma. Sem acordo bilateral, sem avaliação, sem contador |
| Cliente próprio | Cliente cadastrado manualmente pela profissional na carteira. Ela é a responsável pelos dados; a plataforma apenas os guarda em nome dela |
| Cliente Preferido | Marcação privada da profissional na carteira, para organizar sua agenda. Nunca visível ao contratante |
| Favoritos | Lista privada do contratante com até 50 profissionais para recontratar. Pertence ao módulo do contratante |
| Conferência documental | Validação estática de documento oficial com foto, exclusiva do ciclo anual pago, para repasse ao clube parceiro e emissão de selo. Não expira |
| Rótulo factual | Texto que informa o estado real de conferência, idêntico em qualquer plano sem documento conferido |
| Nível de destaque | Atributo de posição na busca e de destaque gráfico, em três níveis. Independente do estado de conferência |
| Endereço de divulgação | Link público da profissional com sufixo aleatório de 4 caracteres. Exclusivo do plano pago |
| Prévia de compartilhamento | Cartão que aparece quando o link é enviado em aplicativo de mensagem: título, descrição e imagem. Preparado no servidor |
| Servidor de borda | Servidor próximo do usuário que prepara a página antes de entregá-la, sem pesar o aplicativo no celular |
| Invalidação ativa de cache | Ordem imediata para descartar a cópia guardada, fazendo a mudança aparecer em segundos |
| Funil em dois estágios | O visitante primeiro vê a faixa estimada informando só localização, serviço e porte; só depois cria conta e preenche o pedido completo |
| Origem do cadastro | Como a conta do contratante nasceu: busca direta, link de profissional ou parceria. Gravado uma única vez |
| Canal de entrada do pedido | Por onde veio cada pedido específico. Muda a cada pedido, sem alterar a origem |
| Regime de cálculo | Classificação do orçamento: calculado (só limpeza), misto (limpeza e outros serviços) ou manual puro (só outros serviços) |
| Diferença percentual de autonomia | Quanto a profissional mudou o valor em relação ao sugerido. Nos manuais puros, "não aplicável" |
| Memória persistente não pessoal | Espaço no navegador onde ficam apenas quais itens estão marcados, sem dado de pessoa, endereço ou texto. Apagado após confirmação |
| Rede sem saída real | Conexão em que o aparelho diz estar conectado mas nada chega à internet. Detectada por tentativa que se cancela em 5 segundos |
| Operação conectada obrigatória | Dados e operações exigem conexão ativa; apenas a estrutura visual fica no aparelho |
| Painel de Autonomia | Documento exportável com as evidências de que a profissional decide preço, agenda e recusas |
| Liquidez do funil | Proporção de solicitações com desfecho antes da expiração, apurada sobre a base inteira. Nunca individual, nunca na ordenação |
| Portão de lançamento | Conjunto de condições que precisam ser todas verdadeiras para uma função aparecer ao público |
| Modo degradado | Comportamento previsto quando um serviço externo falha, sem bloquear o resto |
| Indicador-zero | Métrica cujo único valor aceitável é zero. Qualquer valor acima gera incidente e bloqueia publicação |
| Contribuição por pagante | O que sobra da mensalidade após cobrança, impostos e custo do clube. R$ 43,41 no mensal; R$ 17,18 no anual |
| Ponto de equilíbrio dinâmico | Pagantes necessários considerando cancelamentos mensais. Com perda de 9%, exige 721 ou mais cadastros por mês; com 5%, cerca de 400 |
| Custo de aquisição combinado | Custo de trazer a profissional mais os contratantes de que ela precisa para gerar renda. Determina qual canal é viável |
| Recomendação direta | Endosso estruturado de contratante com acordo concluído, com autorização de identidade revogável. Fase posterior |
| Referência pessoal | Contagem declarada pela profissional, sem coleta de nome ou contato e sem disparo. Apenas o número aparece |
| Mural de Avisos | Comunicados institucionais, somente leitura, sem comentário nem reação |
| Fale Conosco | Formulário de atendimento com sete assuntos, protocolo e prazos por tipo |
| Rescisão unilateral | Encerramento imediato por quebra de termos, com contestação por e-mail em até 10 dias úteis, sem efeito suspensivo |

---

**Pendências antes do congelamento:** as nove da seção 80 permanecem abertas e são portões, não formalidades. O documento está completo e coerente; a aptidão para início de desenvolvimento depende do fechamento delas, com destaque para a reestimativa formal de prazo, o parecer jurídico pré-código e a quantificação das duas linhas orçamentárias obrigatórias.

---

