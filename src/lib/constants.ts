// Constantes universais consolidadas (PRD §68) + microcopy canônica verbatim (UI/UX A11)

export const K = {
  bloqueioTentativas: 10,
  bloqueioDuracaoMin: 30,
  sessaoDias: 30,
  linkValidadeMin: 15,
  encerramentoRemotoSeg: 60,
  antecedenciaMinimaHoras: 2,
  prazoRespostaHoras: 24,
  pausaNoturnaInicio: 21,
  pausaNoturnaFim: 8,
  desistenciaHoras: 12,
  solicitacoesSimultaneas: 3,
  solicitacoesAbertasNovo: 3,
  solicitacoesAbertasPosAcordo: 10,
  solicitacoesMesLivre: 3,
  rodadasContraproposta: 2,
  conclusaoAutomaticaHoras: 24,
  avaliacaoCegaDias: 7,
  limiarAvaliacoes: 3,
  valorNeutro: 0.5,
  contatoPosSessaoDias: 30,
  ocultacaoCancelamentoSeg: 60,
  retencaoMensagensDias: 90,
  retencaoRecusaDias: 90,
  liquidezJanelaDias: 30,
  divergenciaAvisoHoras: 48,
  divergenciaComposicaoDias: 5,
  imoveisPorContratante: 10,
  favoritosMax: 50,
  carteiraLivre: 5,
  preferidosLivre: 5,
  orcamentosLivre: 10,
  historicoLivreDias: 90,
  obsPagamentoMax: 150,
  descricaoPerfilMax: 300,
  descItemCatalogoMax: 100,
  textoRecomendacaoMax: 200,
  experienciaDias: 14,
  tentativasCobranca: ["D+1", "D+3", "D+7"],
  cortesiaDias: 7,
  arrependimentoDias: 7,
  participacaoAnualAlerta: 35,
  participacaoAnualTeto: 40,
  conferenciaAlvoHoras: 24,
  conferenciaMaxHoras: 48,
  conferenciaAlertaRejeicao: 20,
  chaveGranpazMin: 5,
  respostaDenunciaHoras: 24,
  respostaGeralDias: 3,
  respostaDireitosDias: 15,
  respostaContestacaoDias: 10,
  mensagensGeraisDia: 5,
  anexosFaleConosco: 3,
  muralTituloMax: 80,
  muralTextoMax: 1500,
  avisoPesoDias: 30,
  avisoPerdaMeritoDias: 15,
  relaxamentoRaioDegraus: [5, 10, 15],
  relaxamentoDataDias: 7,
  buscaTetoSeg: 3,
  acessoPublicoPorMin: 30,
  cachePassivoSeg: 300,
  cacheExposicaoSeg: 5,
  abortSeg: 5,
  retryIntervaloSeg: 15,
  marcaLocalValidadeHoras: 24,
  valorQuitacaoPt: 24,
  planoMensal: 49.9,
  planoAnual: 499.0,
  planoAnualMensalEq: 41.58,
} as const;

// ---------- Microcopy canônica (verbatim, não parafraseável) ----------
export const TXT = {
  chatCredenciais:
    "Não envie senhas, códigos de portaria, chaves ou instruções de acesso por aqui. Combine a entrada no imóvel pelo aplicativo de mensagem ou por ligação.",
  acessoAcordo:
    "Combine a entrada no imóvel diretamente com a outra parte, pelo canal que preferirem. A plataforma não guarda senhas, códigos nem chaves.",
  imagens:
    "Se desejar, envie fotos dos ambientes diretamente à profissional pelo aplicativo de mensagem de sua preferência. A plataforma não armazena fotos do seu imóvel.",
  visita:
    "Visitas prévias ao imóvel são combinadas diretamente entre vocês, pelo canal que preferirem. A plataforma não agenda, não registra e não interfere nesse combinado.",
  naoCustodia:
    "A plataforma não custodia valores e não recomenda transferências financeiras prévias ao comparecimento da profissional.",
  instrucaoQuitacao:
    "Transfira exatamente este valor no aplicativo do seu banco antes de confirmar o pagamento.",
  avisoQuitacaoFaixa:
    "Este acordo registra faixa. Confirme o valor exato com a outra parte antes de transferir.",
  avisoConversaoFaixa:
    "A faixa final é estimativa de pesquisa. O valor do serviço deve ser convertido em valor único, aceito por ambas as partes no Acordo Digital.",
  estagio1:
    "Estimativa baseada nas faixas publicadas pela profissional. O valor final é combinado entre vocês após o pedido completo.",
  avisoLink:
    "Este link é para seus clientes pedirem orçamento para a casa deles. Você não pode solicitar serviço para si mesma por este link.",
  referencias:
    "A plataforma não guarda nomes nem telefones das suas referências e não envia nada a elas. Guarde esses contatos onde você preferir.",
  carteiraContador:
    "Clientes que você cadastrou e sessões com clientes próprios não entram neste contador. Ele mostra apenas atendimentos combinados pelo ZELO.",
  clienteProprio:
    "Este é um cliente seu, fora do ZELO. O registro é privado e não gera avaliação nem contador público.",
  cadastroClienteProprio:
    "Estes dados são seus, sobre o seu cliente. Eles ficam guardados para você chegar ao imóvel. Não são enviados ao ZELO nem aparecem em orçamentos. Nada é enviado ao seu cliente: o sistema nunca manda mensagem, SMS, e-mail ou convite para o telefone informado.",
  agenda:
    "Você define. Pode mudar quando quiser. Não há punição por ficar indisponível.",
  pisoEquipamento:
    "O serviço de piso depende do equipamento existente no imóvel. Confirme o modelo e a compatibilidade com o produto antes do início.",
  E8:
    "Este serviço é executado pela profissional titular da conta. Se ela optar por trabalhar acompanhada, esse arranjo é particular, feito fora da plataforma, que não registra nem confere dados de acompanhantes.",
  D2:
    "Declaro que possuo equipamento de proteção e acesso adequado e capacitação para trabalho acima de 2 metros, e que assumo integralmente essa responsabilidade.",
  emergencia:
    "Em caso de emergência, acione diretamente a Polícia Militar (190) ou o SAMU (192). A plataforma não presta serviço de emergência nem intervém em situações de risco.",
  conferenciaLivre:
    "A conferência documental com selo fica disponível após a confirmação do primeiro pagamento no plano anual. Seu perfil com cadastro básico validado já aparece na busca.",
  upsell: "Você pode continuar no plano gratuito. O plano pago adiciona",
  carteiraCheia:
    "Sua carteira gratuita tem 5 clientes. Arquive um cliente sem acordo ativo ou assine o plano pago para carteira ilimitada.",
  rede: "Sem conexão com a internet. Conecte-se para continuar.",
  rotuloNaoConferido:
    "Cadastro com formato de CPF validado e e-mail confirmado; sem conferência de documento oficial ou titularidade.",
  manualPuro:
    "Não aplicável — não há sugestão da ferramenta para estes serviços.",
  portaoClube:
    "Clube de benefícios Granpaz, incluído nas assinaturas anuais. A adesão, os documentos e o atendimento são de responsabilidade exclusiva da Granpaz e de suas parceiras, em plataforma própria.",
  conclusaoNaoAtesta:
    "Concluir o registro encerra o ciclo no sistema. Não significa aprovar o resultado, não homologa itens da lista de tarefas e não constitui garantia de conformidade.",
  prioridades:
    "Prioritários têm execução garantida dentro da duração combinada. Secundários são atendidos apenas se houver tempo hábil.",
  // PRD §22.12 — mensagens obrigatórias de precificação (verbatim, não parafraseável)
  semAmbientePagamento:
    "A plataforma não possui ambiente de pagamento, não gera códigos de pagamento e não processa valores. O pagamento do valor combinado deve ser feito diretamente entre as partes pelo canal bancário ou físico de sua preferência.",
} as const;

/* Interpolações canônicas de §22.12 — os valores vêm das faixas publicadas; a frase é verbatim. */
export function msgBuscaSemEscolhida(min: number, max: number): string {
  return `As profissionais compatíveis encontradas informam faixas entre ${brlConst(min)} e ${brlConst(max)}.`;
}

export function msgBuscaComEscolhida(min: number, max: number): string {
  return `Orçamento estimado pelas faixas informadas pela profissional: ${brlConst(min)} a ${brlConst(max)}.`;
}

export function msgFaixaEstimadaLink(min: number, max: number): string {
  return `Faixa estimada publicada por esta profissional para o serviço e o porte que você informou: ${brlConst(min)} a ${brlConst(max)}. O valor final é combinado entre vocês após o pedido completo.`;
}

function brlConst(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Rótulo factual por estado de conferência (PRD §8.1)
export function rotuloFactual(estado: "nao_conferida" | "em_analise" | "conferida"): string {
  if (estado === "conferida") return "Identidade confirmada";
  if (estado === "em_analise")
    return "Cadastro com formato de CPF validado e e-mail confirmado; sem conferência de documento oficial ou titularidade. Conferência de documento em análise.";
  return TXT.rotuloNaoConferido;
}

export const PLANOS = [
  {
    id: "livre" as const,
    nome: "LIVRE",
    preco: "R$ 0",
    ciclo: "permanente",
    recursos: [
      "Agenda ilimitada, incluindo compromissos com clientes próprios",
      "Calculadora Dual completa com campos adaptativos",
      "Até 10 orçamentos salvos ativos",
      "Até 5 clientes ativos na Carteira, com endereço privado",
      "Até 5 Clientes Preferidos",
      "Até 3 solicitações recebidas por mês",
      "Acordo digital ilimitado",
      "90 dias de histórico visível",
      "Perfil público no Nível 1 com rótulo factual",
      "Lista privada de tarefas nos dois formatos",
      "Painel de Autonomia e exportação de dados",
    ],
  },
  {
    id: "pro_mensal" as const,
    nome: "PRO Mensal",
    preco: "R$ 49,90/mês",
    ciclo: "mensal",
    recursos: [
      "Solicitações recebidas ilimitadas",
      "Carteira e Clientes Preferidos ilimitados",
      "Orçamentos salvos ilimitados",
      "Link público de divulgação com prévia rica",
      "Histórico completo e acordos recorrentes",
      "Lembretes automáticos",
      "Personalização da política de cancelamento no acordo",
      "Relatórios de faturamento e exportação para contador",
      "Nível 2 com prioridade de plano na busca",
    ],
  },
  {
    id: "pro_anual" as const,
    nome: "PRO Anual",
    preco: "R$ 499,00/ano",
    ciclo: "anual",
    recursos: [
      "Tudo do mensal",
      "Doze meses pelo preço de dez (R$ 41,58/mês)",
      "Conferência documental estática básica com selo",
      "Acesso ao clube de benefícios Granpaz (condicionado ao portão)",
    ],
  },
];

export const JANELAS: { id: "manha" | "tarde" | "dia_inteiro" | "noite"; nome: string }[] = [
  { id: "manha", nome: "Manhã" },
  { id: "tarde", nome: "Tarde" },
  { id: "dia_inteiro", nome: "Dia inteiro" },
  { id: "noite", nome: "Noite" },
];

export const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export const ASSUNTOS_FALE_CONOSCO = [
  "Dúvida sobre a conta",
  "Serviço ou atendimento",
  "Pagamento entre as partes",
  "Segurança",
  "Dados e privacidade",
  "Assinatura",
  "Sugestão ou erro no aplicativo",
];

export const DIREITOS = [
  "Confirmar quais dos seus dados a plataforma guarda",
  "Acessar os seus dados em formato legível",
  "Corrigir dados incompletos ou desatualizados",
  "Anonimizar, bloquear ou eliminar dados desnecessários",
  "Pedir a portabilidade dos seus dados",
  "Revogar consentimentos que você tenha dado",
];
