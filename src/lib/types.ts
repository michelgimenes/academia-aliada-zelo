// ALIADA · ZELO — Tipos de domínio (derivados do PRD v1.00 Canônica)
// Ausências estruturais do PRD NÃO são modeladas (sem campo de credencial,
// sem foto de ambiente, sem sinal antecipado, sem métrica de prontidão...).

export type AppId = "aliada" | "zelo" | "admin";
export type Role = "profissional" | "contratante" | "admin";
export type PlanoId = "livre" | "pro_mensal" | "pro_anual";
export type ConferenciaEstado = "nao_conferida" | "em_analise" | "conferida";
export type Nivel = 1 | 2 | 3;
export type Janela = "manha" | "tarde" | "dia_inteiro" | "noite";
export type ServicoResposta = "faz" | "nao_faz" | "nao_respondido";

// ---------- Usuários ----------
export interface TermosAceite {
  aliada?: string; // versão + data ISO
  zelo?: string;
  privacidade_aliada?: string;
  privacidade_zelo?: string;
}

export interface User {
  id: string;
  role: Role;
  nomeCompleto: string;
  nomeExibicao: string;
  email: string;
  emailConfirmado: boolean;
  telefone: string;
  telefoneConfirmado: boolean;
  cpf: string; // texto normalizado ≤11
  nascimento: string;
  cidade: string;
  uf: string;
  // Referência inicial de distância (opcional nos dois cadastros, AD-51/§C-20):
  // a profissional usa como centro do raio de atendimento; o contratante, como
  // referência dos seus imóveis. O bairro exato do imóvel fica no cadastro do imóvel.
  bairroBase?: string;
  senha: string;
  fotoRosto?: string;
  termos: TermosAceite;
  criadoEm: string;
  origemCadastro?: "busca" | "link" | "parceria";
  profissionalDeOrigem?: string; // id, só quando origem = link
  canalEntrada?: "busca" | "link" | "favoritos" | "pedido_aberto";
  bloqueadoAte?: string; // bloqueio por 10 falhas (por conta)
  // PJ
  tipoPessoa?: "pf" | "pj";
  razaoSocial?: string;
  cnpjEmpresa?: string;
  cpfResponsavel?: string;
  nascimentoResponsavel?: string;
}

// ---------- Profissional ----------
export interface GradeJanela {
  dia: number; // 0=dom
  janela: Janela;
  inicioPreferida: string; // "08:00"
  duracaoEstimada: number; // horas
  meioPeriodo: boolean;
}

export interface AgendaState {
  grade: GradeJanela[];
  antecedenciaMinima: number; // ≥2h
  limiteServicosDia: number;
  diasBloqueados: string[]; // ISO dates
  excecoes: { data: string; janelas: Janela[] }[];
  // Registro de alterações §21.1 (anterior → novo, com data/hora; guarda de 5 anos).
  // Opcional para compatibilidade com bancos persistidos anteriores ao campo.
  registro?: RegistroAgenda[];
}

export interface RegistroAgenda {
  campo: string;
  anterior: string;
  novo: string;
  quando: string; // ISO
}

export interface Profissional extends User {
  role: "profissional";
  descricao: string; // ≤300
  experiencia: number;
  cnpj?: string; // autodeclaratório opcional
  servicos: Record<string, ServicoResposta>; // códigos A1..E9 → resposta
  capacidades: { D1: boolean; D2: boolean; D3: boolean; D4: boolean };
  D2AceiteRisco?: boolean;
  limites: {
    areaMax: number;
    banheirosMax: number;
    quartosMax: number;
    andarMax: number;
    alturaMax: number;
    pesoMaxItem: number;
    escadasIngremes: boolean;
    madeira: boolean;
  };
  insumos: {
    fornecimento: "levo" | "contratante" | "tanto_faz";
    produtosNaoUsados: string[];
    equipamentosPossui: string[];
  };
  animais: "livre" | "outro_comodo" | "nao";
  condominioRegra: boolean;
  vagaExigida: boolean;
  veiculoProprio: boolean;
  tiposPiso: string[];
  area: { raio: number; regioesExcluidas: string[]; deslocamento: "sim" | "nao" | "faixa" | "combinar" };
  agenda: AgendaState;
  faixas: { servico: string; porte: string; min: number; max: number }[];
  pagamento: {
    meios: string[]; // "pix" | "dinheiro" | "transferencia" | "maquininha"
    chave: string;
    observacoes: string; // ≤150
    aceitaNegociar: boolean;
  };
  politicaCancelamento: string;
  referenciasCount: number;
  conferencia: ConferenciaEstado;
  nivel: Nivel;
  nivelMotivo?: string;
  oculto: boolean;
  clientesAtendidos: number;
  notaMedia?: number;
  avaliacoesCount: number;
  plano: {
    id: string; // "livre" | "pro_mensal" | "pro_anual" ou id de plano criado na administração (AD-25)
    emExperiencia: boolean;
    experienciaFim?: string;
    status: "ativa" | "atraso" | "cortesia" | "cancelada" | "contestado";
    primeiraCobrancaConfirmada: boolean;
    canceladoEm?: string;
  };
  notificacoesPrefs: Record<string, { push: boolean; email: boolean }>;
  // C111 (N4) — slug personalizado do link público (plano pago), persistido no registro
  // (independente de navegador). Ausente = slug automático com sufixo (§11.1 + AD-44).
  slugPersonalizado?: string;
}

// ---------- Contratante ----------
export interface Imovel {
  id: string;
  contratanteId: string;
  apelido: string;
  cep: string;
  enderecoCompleto: string;
  tipoConstrucao: "alvenaria" | "madeira" | "mista";
  areaM2: number;
  quartos: number;
  banheiros: number;
  lavabos: number;
  pavimentos: number;
  andar: number;
  elevador: boolean;
  escadas: "normais" | "ingremes";
  pisoPredominante: string;
  forro: string;
  vidrosJanelas: number;
  boxesBlindex: number;
  ilha: boolean;
  coifa: boolean;
  churrasqueiraInterna: boolean;
  areasExternas: string[];
  guardasRoupas: number;
  condominioRegraAcesso: boolean;
  vagaEstacionamento: boolean;
  equipamentosImovel: string[];
  observacoes: string;
  ativo: boolean;
  criadoEm: string;
}

export interface Contratante extends User {
  role: "contratante";
  formaPagamentoHabitual: string;
  insumosPref: "contratante" | "profissional" | "tanto_faz";
  convivenciaCriancaIdoso: boolean;
}

// ---------- Catálogo / pedido ----------
export interface ItemQuantidade {
  codigo: string; // A1, B1..B15, C1..C3, E1..E9
  quantidade: number;
  subRespostas?: Record<string, string | number>;
}

export interface RetratoImovel {
  tipoConstrucao: Imovel["tipoConstrucao"];
  areaM2: number;
  quartos: number;
  banheiros: number;
  andar: number;
  elevador: boolean;
  escadas: Imovel["escadas"];
  pesoMovel?: number;
  produtosRestricao: string[];
}

export type SolicitacaoEstado =
  | "enviada" | "em_conversa" | "respondida" | "aceita" | "confirmada"
  | "recusada" | "expirada" | "retirada" | "liberada" | "desistida" | "convertida";

export interface Solicitacao {
  id: string;
  contratanteId: string;
  imovelId: string;
  profissionalId: string;
  origem: "busca" | "link" | "favoritos" | "pedido_aberto";
  estado: SolicitacaoEstado;
  servicoA?: string;
  extrasB: ItemQuantidade[];
  extrasC: ItemQuantidade[];
  servicosE: ItemQuantidade[];
  prioridades: Record<string, "prioritario" | "secundario">;
  aceitePrioridades: boolean;
  data: string; // ISO date
  janela: Janela;
  duracaoPretendida: number;
  datasAlternativas: string[];
  faixaPretendidaMin: number;
  faixaPretendidaMax: number;
  aceitaDeslocamento: boolean;
  retrato: RetratoImovel;
  convivencia: { animaisLivre: boolean; criancasIdosos: boolean; condominioRegra: boolean; vaga: boolean };
  rodadasContraproposta: number;
  primeiroAvisoElegivel?: string;
  inicioPrazo?: string;
  criadoEm: string;
  encerradoEm?: string;
}

export interface Mensagem {
  id: string;
  conversaId: string;
  autorId: string;
  texto: string;
  criadoEm: string;
  sistema?: boolean;
}

export interface Conversa {
  id: string;
  solicitacaoId?: string;
  acordoId?: string;
  parteA: string; // profissional
  parteB: string; // contratante
  somenteLeitura: boolean;
  mensagens: Mensagem[];
  criadoEm: string;
  encerradaEm?: string;
}

export type AcordoEstado =
  | "confirmado" | "em_execucao" | "concluido" | "avaliado"
  | "cancelado_antes" | "cancelado_janela" | "nao_comparecimento";

export interface AceiteEletronico {
  parte: "profissional" | "contratante";
  dataHora: string;
  origemRede: string;
  aparelho: string;
  versao: string;
  resumo: string;
  codigo: string;
}

export interface Acordo {
  id: string;
  solicitacaoId: string;
  contratanteId: string;
  profissionalId: string;
  imovelId: string;
  versao: number;
  estado: AcordoEstado;
  clausula2Descricao: string;
  clausula6Texto: string;
  data: string;
  janela: Janela;
  duracaoEstimada: number;
  valorTotalMin: number;
  valorTotalMax: number;
  meioPagamento: string;
  escopo: ItemQuantidade[];
  prioridades: Record<string, "prioritario" | "secundario">;
  aceiteProfissional?: AceiteEletronico;
  aceiteContratante?: AceiteEletronico;
  declaracaoConclusao: { por: ("profissional" | "contratante")[]; momento?: string };
  recorrencia?: boolean;
  criadoEm: string;
  cancelamento?: { por: Role; antesJanela: boolean; momento: string };
  naoComparecimento?: { declaradoPor: Role; contestadoPor?: Role; momento: string };
  historicoVersoes: { versao: number; motivo: string; momento: string; escopo: ItemQuantidade[] }[];
}

export type PagamentoEstado =
  | "aguardando" | "realizado_contratante" | "confirmado_profissional"
  | "confirmado_ambos" | "divergencia";

export interface Pagamento {
  id: string;
  acordoId: string;
  estado: PagamentoEstado;
  valorMin: number;
  valorMax: number;
  chavePix: string;
  meioPagamento: string;
  desfechoDivergencia?: string;
  aviso48h?: string;
  criadoEm: string;
}

// ---------- Checklist (duas estruturas segregadas) ----------
export interface ChecklistItem {
  id: string;
  descricao: string;
  secao: "alertas" | "prioritarios" | "secundarios" | "notas";
  marcado: boolean;
}

export interface ChecklistAcordo {
  id: string;
  acordoId: string;
  itens: ChecklistItem[];
  ultimaGravacao?: string;
}

export interface ChecklistPrivado {
  id: string;
  compromissoId: string;
  itens: ChecklistItem[];
  ultimaGravacao?: string;
}

// ---------- Agenda / clientes próprios ----------
export interface CarteiraCliente {
  id: string;
  profissionalId: string;
  nomeCompleto: string;
  telefone: string;
  endereco: string; // privado — nunca cruza com base ZELO
  bairro: string;
  origem: "proprio" | "captado_link" | "zelo";
  preferido: boolean;
  observacoes: string;
  arquivado: boolean;
  arquivadoEm?: string;
  criadoEm: string;
}

export type CompromissoEstado = "agendado" | "em_execucao" | "concluido" | "cancelado" | "nao_compareceu";

export interface CompromissoProprio {
  id: string;
  profissionalId: string;
  clienteId: string;
  data: string;
  janela: Janela;
  inicioPreferida: string;
  duracaoEstimada: number;
  escopo: ItemQuantidade[];
  valorMin: number;
  valorMax: number;
  meioPagamento: string;
  observacoes: string;
  estado: CompromissoEstado;
  criadoEm: string;
}

// ---------- Orçamento ----------
export type Regime = "calculado" | "misto" | "manual_puro";
export type OrcamentoEstado = "rascunho" | "enviado" | "convertido" | "arquivado";

/* Trilha de alteração de precificação do orçamento (ADENDO AD-36; PRD §22.5/§22.7).
   Uma entrada por salvamento que altere regime ou faixa final, autossuficiente
   (guarda o estado anterior e o novo) e exportável no Painel de Autonomia. */
export interface TrilhaPrecificacao {
  quando: string;
  regimeAnterior: Regime;
  regimeNovo: Regime;
  faixaFinalAnteriorMin: number;
  faixaFinalAnteriorMax: number;
  faixaFinalMin: number;
  faixaFinalMax: number;
  faixaSugeridaMin?: number;
  faixaSugeridaMax?: number;
  diferencaMin: number | "nao_aplicavel";
  diferencaMax: number | "nao_aplicavel";
  motivo: string;
}

export interface Orcamento {
  id: string;
  profissionalId: string;
  clienteCarteiraId?: string;
  modo: "simplificado" | "detalhado";
  regime: Regime;
  estado: OrcamentoEstado;
  servicoA?: string;
  extrasB: ItemQuantidade[];
  extrasC: ItemQuantidade[];
  servicosE: { codigo: string; sub: Record<string, string | number>; min: number; max: number; tempo?: number }[];
  retrato: RetratoImovel;
  custos: {
    valorHora: number;
    insumos: number;
    custoEquipamento: number;
    margem: number; // %
    deslocamento: number;
  };
  horasPiso: number;
  horasTeto: number;
  faixaSugeridaMin?: number;
  faixaSugeridaMax?: number;
  faixaFinalMin: number;
  faixaFinalMax: number;
  diferencaMin: number | "nao_aplicavel";
  diferencaMax: number | "nao_aplicavel";
  observacoes: string;
  clonadoDe?: string;
  trilha?: TrilhaPrecificacao[];
  criadoEm: string;
  atualizadoEm: string;
}

// ---------- Reputação ----------
export interface Avaliacao {
  id: string;
  acordoId: string;
  autorId: string;
  autorRole: Role;
  alvoId: string;
  pontualidade: number;
  qualidade: number;
  comunicacao: number;
  clarezaEscopo?: number;
  respeito?: number;
  cumprimentoPagamento?: number;
  comentario: string;
  resposta?: string;
  moderada?: boolean;
  motivoModeracao?: string;
  publicadaEm?: string;
  criadoEm: string;
}

export interface Favorito {
  id: string;
  contratanteId: string;
  profissionalId: string;
  criadoEm: string;
}

export interface Recomendacao {
  id: string;
  profissionalId: string;
  autorId: string;
  etiquetas: string[];
  texto: string;
  autorizacaoNominal: boolean;
  revogada: boolean;
  publicada: boolean;
  criadoEm: string;
}

// ---------- Suporte, mural, direitos ----------
export interface FaleConoscoMsg {
  id: string;
  userId: string;
  assunto: string;
  texto: string;
  anexos: number;
  protocolo: string;
  estado: "enviada" | "em_analise" | "respondida";
  resposta?: string;
  criadoEm: string;
}

export interface MuralAviso {
  id: string;
  titulo: string;
  texto: string;
  publicoAlvo: "todas" | "profissionais" | "contratantes";
  filtroRegional?: string;
  filtroAssinatura?: boolean;
  validade: string;
  publicadoEm: string;
  lidoPor: string[];
  expirado?: boolean;
}

export interface Notificacao {
  id: string;
  userId: string;
  evento: string;
  titulo: string;
  texto: string;
  canal: ("push" | "email")[];
  lida: boolean;
  criadoEm: string;
}

export interface Denuncia {
  id: string;
  denuncianteId: string;
  denunciadoId: string;
  tipo: "assedio" | "ameaca" | "carcere" | "conduta_abusiva";
  relato: string;
  estado: "registrada" | "em_apuracao" | "respondida";
  bloqueioCautelar: boolean;
  resposta?: string;
  criadoEm: string;
}

export interface ListaEspera {
  id: string;
  contratanteId: string;
  resumo: string;
  criadoEm: string;
}

// ---------- Academia — certificado de conclusão ([2.25.0]/C158) ----------
// [2.26.0]/C161: o registro canônico do certificado (código único, nome, CPF,
// curso, data) NÃO vive mais nesta base local — foi para o banco, via API CRUD
// (/api/certificados, tipo CertPublico em src/lib/certificado.ts). O tipo foi
// removido daqui junto com a coleção "certificados"; o que permanece no
// cadastro local é só a promoção do nível (atributo do profissional).

// ---------- Administração ----------
export interface AdminUser {
  id: string;
  nome: string;
  email: string;
  papel: "SuperAdmin" | "Admin" | "Gestor" | "Suporte" | "Financeiro";
  twoFA: boolean;
  ativa?: boolean; // AD-24: registros antigos sem o campo são considerados ativos
}

// Plano criado na administração (AD-25) — a tabela base do PRD §51.1 permanece em PLANOS (constants)
export interface PlanoExtra {
  id: string;
  nome: string;
  ciclo: string;
  preco: string;
  recursos: string[];
  estado: "ativo" | "inativo" | "descontinuado";
  criadoEm: string;
}

export interface FilaConferenciaItem {
  id: string;
  profissionalId: string;
  documentoEnviado: boolean;
  estado: "em_analise" | "conferida" | "rejeitada";
  motivoRejeicao?: string;
  enviadoEm: string;
  prazoAlvo: string;
  responsavel?: string;
}

export interface FilaLicencaItem {
  id: string;
  profissionalId: string;
  servico: "E7" | "E9";
  declaracaoHabilitacao: boolean;
  documentoEnviado: boolean;
  estado: "em_analise" | "conferida" | "rejeitada";
  motivoRejeicao?: string;
  enviadoEm: string;
}

export interface TrilhaAcao {
  id: string;
  autor: string;
  dataHora: string;
  origemRede: string;
  alvo: string;
  estadoAnterior: string;
  estadoNovo: string;
  motivo: string;
}

export interface Incidente {
  id: string;
  tipo: string;
  indicadorZero: string;
  responsavel: string;
  estado: "aberto" | "resolvido";
  bloqueiaPublicacao: boolean;
  criadoEm: string;
  descricao: string;
}

export interface Dispositivo {
  id: string;
  userId: string;
  nome: string;
  confiavel: boolean;
  ultimoAcesso: string;
}

// ---------- Sessão ----------
export interface Sessao {
  userId: string;
  role: Role;
  app: AppId;
  dispositivoId: string;
  iniciadaEm: string;
  confiavel: boolean;
}

export interface DB {
  version: number;
  users: User[];
  profissionais: Profissional[];
  contratantes: Contratante[];
  imoveis: Imovel[];
  solicitacoes: Solicitacao[];
  conversas: Conversa[];
  acordos: Acordo[];
  pagamentos: Pagamento[];
  checklistAcordo: ChecklistAcordo[];
  checklistPrivado: ChecklistPrivado[];
  carteira: CarteiraCliente[];
  compromissos: CompromissoProprio[];
  orcamentos: Orcamento[];
  avaliacoes: Avaliacao[];
  favoritos: Favorito[];
  recomendacoes: Recomendacao[];
  faleConosco: FaleConoscoMsg[];
  mural: MuralAviso[];
  notificacoes: Notificacao[];
  denuncias: Denuncia[];
  listaEspera: ListaEspera[];
  adminUsers: AdminUser[];
  filaConferencia: FilaConferenciaItem[];
  filaLicencas: FilaLicencaItem[];
  trilha: TrilhaAcao[];
  incidentes: Incidente[];
  dispositivos: Dispositivo[];
  sessao: Sessao | null;
  adminSessao: string | null;
  portaoGranpaz: "aberto" | "fechado";
  coeficientesVersao: string;
  pesosVersao: string;
  pedidosAbertos: unknown[];
  candidaturas: unknown[];
  consultaRegistroProtegido: { autor: string; dataHora: string; finalidade: string }[];
  demandaReprimida: { regiao: string; servico: string; pedidos: number }[];
  planos: PlanoExtra[];
}
