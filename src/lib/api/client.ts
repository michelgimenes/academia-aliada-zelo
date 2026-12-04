// API Client — ALIADA · ZELO
// Cliente Type-safe para chamar as API Routes do servidor.
// Substitui o acesso direto ao localStorage no store.

const API_BASE = "/api";

async function fetchJson<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ erro: "Erro desconhecido" }));
    throw new Error(error.erro || `HTTP ${response.status}`);
  }

  if (response.status === 204) return undefined as T;
  return response.json();
}

// Response types matching the API
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Generic CRUD helpers
export const api = {
  // List with pagination - API returns PaginatedResult directly
  list: <T>(endpoint: string, params?: Record<string, string>) => {
    const search = params ? `?${new URLSearchParams(params).toString()}` : "";
    return fetchJson<PaginatedResponse<T>>(`${endpoint}${search}`);
  },

  // Get by ID
  get: <T>(endpoint: string, id: string) => fetchJson<T>(`${endpoint}/${id}`),

  // Create - returns the created entity
  create: <T>(endpoint: string, data: unknown) => fetchJson<T>(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // Update - returns the updated entity
  update: <T>(endpoint: string, id: string, data: unknown) => fetchJson<T>(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),

  // Delete - returns void (204)
  delete: (endpoint: string, id: string) => fetchJson<void>(`${endpoint}/${id}`, {
    method: "DELETE",
  }),

  // Custom action (POST to sub-endpoint)
  action: <T>(endpoint: string, id: string, action: string, data?: unknown) => fetchJson<T>(`${endpoint}/${id}/${action}`, {
    method: "POST",
    body: JSON.stringify(data),
  }),
};

// Specific API clients for each collection
export const profissionaisApi = {
  list: async (params?: { page?: number; pageSize?: number; conferencia?: string; nivel?: number; oculto?: boolean; search?: string }) => {
    const resp = await api.list<ProfissionalApi>("/profissionais", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<ProfissionalApi>("/profissionais", id),
  create: (data: any) => api.create<ProfissionalApi>("/profissionais", data),
  update: (id: string, data: any) => api.update<ProfissionalApi>("/profissionais", id, data),
  delete: (id: string) => api.delete("/profissionais", id),
};

export const contratantesApi = {
  list: async (params?: { page?: number; pageSize?: number }) => {
    const resp = await api.list<ContratanteApi>("/contratantes", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<ContratanteApi>("/contratantes", id),
  create: (data: any) => api.create<ContratanteApi>("/contratantes", data),
  update: (id: string, data: any) => api.update<ContratanteApi>("/contratantes", id, data),
  delete: (id: string) => api.delete("/contratantes", id),
};

export const imoveisApi = {
  list: async (params?: { page?: number; pageSize?: number; contratanteId?: string; profissionalId?: string; ativo?: boolean }) => {
    const resp = await api.list<ImovelApi>("/imoveis", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<ImovelApi>("/imoveis", id),
  create: (data: any) => api.create<ImovelApi>("/imoveis", data),
  update: (id: string, data: any) => api.update<ImovelApi>("/imoveis", id, data),
  delete: (id: string) => api.delete("/imoveis", id),
};

export const solicitacoesApi = {
  list: async (params?: { page?: number; pageSize?: number; contratanteId?: string; profissionalId?: string; imovelId?: string; estado?: string }) => {
    const resp = await api.list<SolicitacaoApi>("/solicitacoes", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<SolicitacaoApi>("/solicitacoes", id),
  create: (data: any) => api.create<SolicitacaoApi>("/solicitacoes", data),
  update: (id: string, data: any) => api.update<SolicitacaoApi>("/solicitacoes", id, data),
  delete: (id: string) => api.delete("/solicitacoes", id),
};

export const conversasApi = {
  list: async (params?: { page?: number; pageSize?: number; solicitacaoId?: string; acordoId?: string; parteA?: string; parteB?: string }) => {
    const resp = await api.list<ConversaApi>("/conversas", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<ConversaApi>("/conversas", id),
  create: (data: any) => api.create<ConversaApi>("/conversas", data),
  update: (id: string, data: any) => api.update<ConversaApi>("/conversas", id, data),
  delete: (id: string) => api.delete("/conversas", id),
  mensagens: {
    list: async (conversaId: string, params?: { page?: number; pageSize?: number }) => {
      const resp = await api.list<MensagemApi>(`/conversas/${conversaId}/mensagens`, params as any);
      return resp.data;
    },
    create: (conversaId: string, data: any) => api.create<MensagemApi>(`/conversas/${conversaId}/mensagens`, data),
  },
};

export const acordosApi = {
  list: async (params?: { page?: number; pageSize?: number; contratanteId?: string; profissionalId?: string; imovelId?: string; estado?: string; solicitacaoId?: string }) => {
    const resp = await api.list<AcordoApi>("/acordos", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<AcordoApi>("/acordos", id),
  create: (data: any) => api.create<AcordoApi>("/acordos", data),
  update: (id: string, data: any) => api.update<AcordoApi>("/acordos", id, data),
  delete: (id: string) => api.delete("/acordos", id),
  pagamentos: {
    list: async (acordoId: string, params?: { page?: number; pageSize?: number }) => {
      const resp = await api.list<PagamentoApi>(`/acordos/${acordoId}/pagamentos`, params as any);
      return resp.data;
    },
    create: (acordoId: string, data: any) => api.create<PagamentoApi>(`/acordos/${acordoId}/pagamentos`, data),
  },
  checklist: {
    get: (acordoId: string) => api.get<any>(`/acordos/${acordoId}/checklist`, ""),
    update: (acordoId: string, data: any) => api.update<any>(`/acordos/${acordoId}/checklist`, "", data),
  },
};

export const carteiraApi = {
  list: async (params?: { page?: number; pageSize?: number; profissionalId?: string; arquivado?: boolean }) => {
    const resp = await api.list<CarteiraClienteApi>("/carteira", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<CarteiraClienteApi>("/carteira", id),
  create: (data: any) => api.create<CarteiraClienteApi>("/carteira", data),
  update: (id: string, data: any) => api.update<CarteiraClienteApi>("/carteira", id, data),
  delete: (id: string) => api.delete("/carteira", id),
};

export const compromissosApi = {
  list: async (params?: { page?: number; pageSize?: number; profissionalId?: string; clienteId?: string; estado?: string }) => {
    const resp = await api.list<CompromissoProprioApi>("/compromissos", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<CompromissoProprioApi>("/compromissos", id),
  create: (data: any) => api.create<CompromissoProprioApi>("/compromissos", data),
  update: (id: string, data: any) => api.update<CompromissoProprioApi>("/compromissos", id, data),
  delete: (id: string) => api.delete("/compromissos", id),
  checklist: {
    get: (compromissoId: string) => api.get<any>(`/compromissos/${compromissoId}/checklist`, ""),
    update: (compromissoId: string, data: any) => api.update<any>(`/compromissos/${compromissoId}/checklist`, "", data),
  },
};

export const orcamentosApi = {
  list: async (params?: { page?: number; pageSize?: number; profissionalId?: string; clienteCarteiraId?: string; estado?: string }) => {
    const resp = await api.list<OrcamentoApi>("/orcamentos", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<OrcamentoApi>("/orcamentos", id),
  create: (data: any) => api.create<OrcamentoApi>("/orcamentos", data),
  update: (id: string, data: any) => api.update<OrcamentoApi>("/orcamentos", id, data),
  delete: (id: string) => api.delete("/orcamentos", id),
};

export const avaliacoesApi = {
  list: async (params?: { page?: number; pageSize?: number; profissionalId?: string; contratanteId?: string; acordoId?: string; publicada?: boolean }) => {
    const resp = await api.list<AvaliacaoApi>("/avaliacoes", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<AvaliacaoApi>("/avaliacoes", id),
  create: (data: any) => api.create<AvaliacaoApi>("/avaliacoes", data),
  update: (id: string, data: any) => api.update<AvaliacaoApi>("/avaliacoes", id, data),
  delete: (id: string) => api.delete("/avaliacoes", id),
};

export const favoritosApi = {
  list: async (params?: { page?: number; pageSize?: number; contratanteId?: string; profissionalId?: string }) => {
    const resp = await api.list<FavoritoApi>("/favoritos", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<FavoritoApi>("/favoritos", id),
  create: (data: any) => api.create<FavoritoApi>("/favoritos", data),
  delete: (id: string) => api.delete("/favoritos", id),
};

export const recomendacoesApi = {
  list: async (params?: { page?: number; pageSize?: number; profissionalId?: string; autorId?: string; publicada?: boolean }) => {
    const resp = await api.list<RecomendacaoApi>("/recomendacoes", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<RecomendacaoApi>("/recomendacoes", id),
  create: (data: any) => api.create<RecomendacaoApi>("/recomendacoes", data),
  update: (id: string, data: any) => api.update<RecomendacaoApi>("/recomendacoes", id, data),
  delete: (id: string) => api.delete("/recomendacoes", id),
};

export const notificacoesApi = {
  list: async (params?: { page?: number; pageSize?: number; userId?: string; lida?: boolean }) => {
    const resp = await api.list<NotificacaoApi>("/notificacoes", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<NotificacaoApi>("/notificacoes", id),
  create: (data: any) => api.create<NotificacaoApi>("/notificacoes", data),
  update: (id: string, data: any) => api.update<NotificacaoApi>("/notificacoes", id, data),
  delete: (id: string) => api.delete("/notificacoes", id),
};

// Admin APIs
export const filaConferenciaApi = {
  list: async (params?: { page?: number; pageSize?: number; profissionalId?: string; estado?: string }) => {
    const resp = await api.list<FilaConferenciaItemApi>("/admin/fila-conferencia", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<FilaConferenciaItemApi>("/admin/fila-conferencia", id),
  update: (id: string, data: any) => api.update<FilaConferenciaItemApi>("/admin/fila-conferencia", id, data),
  aprovar: (id: string, responsavel: string) => api.action<any>("/admin/fila-conferencia", id, "aprovar", { responsavel }),
  rejeitar: (id: string, motivo: string, responsavel: string) => api.action<any>("/admin/fila-conferencia", id, "rejeitar", { motivo, responsavel }),
};

export const filaLicencaApi = {
  list: async (params?: { page?: number; pageSize?: number; profissionalId?: string; estado?: string }) => {
    const resp = await api.list<FilaLicencaItemApi>("/admin/fila-licenca", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<FilaLicencaItemApi>("/admin/fila-licenca", id),
  update: (id: string, data: any) => api.update<FilaLicencaItemApi>("/admin/fila-licenca", id, data),
  aprovar: (id: string) => api.action<any>("/admin/fila-licenca", id, "aprovar"),
  rejeitar: (id: string, motivo: string) => api.action<any>("/admin/fila-licenca", id, "rejeitar", { motivo }),
};

export const incidentesApi = {
  list: async (params?: { page?: number; pageSize?: number; estado?: string; responsavel?: string; profissionalId?: string }) => {
    const resp = await api.list<IncidenteApi>("/admin/incidentes", params as any);
    return resp.data;
  },
  get: (id: string) => api.get<IncidenteApi>("/admin/incidentes", id),
  update: (id: string, data: any) => api.update<IncidenteApi>("/admin/incidentes", id, data),
  resolver: (id: string) => api.action<any>("/admin/incidentes", id, "resolver"),
};

// Type definitions matching the API responses
export interface ProfissionalApi {
  id: string;
  userId: string;
  descricao: string;
  experiencia: number;
  cnpj?: string;
  servicos: Record<string, string>;
  capacidades: { D1: boolean; D2: boolean; D3: boolean; D4: boolean };
  D2AceiteRisco?: boolean;
  limites: any;
  insumos: any;
  animais: string;
  condominioRegra: boolean;
  vagaExigida: boolean;
  veiculoProprio: boolean;
  tiposPiso: string[];
  area: any;
  agenda: any;
  faixas: any[];
  pagamento: any;
  politicaCancelamento: string;
  referenciasCount: number;
  conferencia: string;
  nivel: number;
  nivelMotivo?: string;
  oculto: boolean;
  clientesAtendidos: number;
  notaMedia?: number;
  avaliacoesCount: number;
  plano: any;
  notificacoesPrefs: any;
  slugPersonalizado?: string;
  user: {
    id: string;
    nomeCompleto: string;
    nomeExibicao: string;
    email: string;
    telefone: string;
    cpf: string;
    cidade: string;
    uf: string;
    fotoRosto?: string;
  };
}

export interface ContratanteApi {
  id: string;
  userId: string;
  formaPagamentoHabitual: string;
  insumosPref: string;
  convivenciaCriancaIdoso: boolean;
  user: {
    id: string;
    nomeCompleto: string;
    nomeExibicao: string;
    email: string;
    telefone: string;
    cpf: string;
    cidade: string;
    uf: string;
    fotoRosto?: string;
  };
}

export interface ImovelApi {
  id: string;
  contratanteId: string;
  profissionalId?: string;
  apelido: string;
  cep: string;
  enderecoCompleto: string;
  tipoConstrucao: string;
  areaM2: number;
  quartos: number;
  banheiros: number;
  lavabos: number;
  pavimentos: number;
  andar: number;
  elevador: boolean;
  escadas: string;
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

export interface SolicitacaoApi {
  id: string;
  contratanteId: string;
  imovelId: string;
  profissionalId: string;
  origem: string;
  estado: string;
  servicoA?: string;
  extrasB: any[];
  extrasC: any[];
  servicosE: any[];
  prioridades: Record<string, string>;
  aceitePrioridades: boolean;
  data: string;
  janela: string;
  duracaoPretendida: number;
  datasAlternativas: string[];
  faixaPretendidaMin: number;
  faixaPretendidaMax: number;
  aceitaDeslocamento: boolean;
  retrato: any;
  convivencia: any;
  rodadasContraproposta: number;
  primeiroAvisoElegivel?: string;
  inicioPrazo?: string;
  criadoEm: string;
  encerradoEm?: string;
  contratante?: ContratanteApi;
  imovel?: ImovelApi;
  profissional?: ProfissionalApi;
}

export interface ConversaApi {
  id: string;
  solicitacaoId?: string;
  acordoId?: string;
  parteA: string;
  parteB: string;
  somenteLeitura: boolean;
  criadoEm: string;
  encerradaEm?: string;
  mensagens?: MensagemApi[];
}

export interface MensagemApi {
  id: string;
  conversaId: string;
  autorId: string;
  texto: string;
  criadoEm: string;
  sistema: boolean;
}

export interface AcordoApi {
  id: string;
  solicitacaoId: string;
  contratanteId: string;
  profissionalId: string;
  imovelId: string;
  versao: number;
  estado: string;
  clausula2Descricao: string;
  clausula6Texto: string;
  data: string;
  janela: string;
  duracaoEstimada: number;
  valorTotalMin: number;
  valorTotalMax: number;
  meioPagamento: string;
  escopo: any[];
  prioridades: Record<string, string>;
  aceiteProfissional?: any;
  aceiteContratante?: any;
  declaracaoConclusao: any;
  recorrencia: boolean;
  criadoEm: string;
  cancelamento?: any;
  naoComparecimento?: any;
  historicoVersoes: any[];
  contratante?: ContratanteApi;
  profissional?: ProfissionalApi;
  imovel?: ImovelApi;
}

export interface PagamentoApi {
  id: string;
  acordoId: string;
  estado: string;
  valorMin: number;
  valorMax: number;
  chavePix: string;
  meioPagamento: string;
  desfechoDivergencia?: string;
  aviso48h?: string;
  criadoEm: string;
}

export interface CarteiraClienteApi {
  id: string;
  profissionalId: string;
  nomeCompleto: string;
  telefone: string;
  endereco: string;
  bairro: string;
  origem: string;
  preferido: boolean;
  observacoes: string;
  arquivado: boolean;
  arquivadoEm?: string;
  criadoEm: string;
}

export interface CompromissoProprioApi {
  id: string;
  profissionalId: string;
  clienteId: string;
  data: string;
  janela: string;
  inicioPreferida: string;
  duracaoEstimada: number;
  escopo: any[];
  valorMin: number;
  valorMax: number;
  meioPagamento: string;
  observacoes: string;
  estado: string;
  criadoEm: string;
  cliente?: CarteiraClienteApi;
}

export interface OrcamentoApi {
  id: string;
  profissionalId: string;
  clienteCarteiraId?: string;
  modo: string;
  regime: string;
  estado: string;
  servicoA?: string;
  extrasB: any[];
  extrasC: any[];
  servicosE: any[];
  retrato: any;
  custos: any;
  horasPiso: number;
  horasTeto: number;
  faixaSugeridaMin?: number;
  faixaSugeridaMax?: number;
  faixaFinalMin: number;
  faixaFinalMax: number;
  diferencaMin: string;
  diferencaMax: string;
  observacoes: string;
  clonadoDe?: string;
  trilha: any[];
  criadoEm: string;
  atualizadoEm: string;
  clienteCarteira?: CarteiraClienteApi;
}

export interface AvaliacaoApi {
  id: string;
  acordoId: string;
  autorId: string;
  autorRole: string;
  alvoId: string;
  profissionalId?: string;
  contratanteId?: string;
  autorProfissionalId?: string;
  autorContratanteId?: string;
  pontualidade: number;
  qualidade: number;
  comunicacao: number;
  clarezaEscopo?: number;
  respeito?: number;
  cumprimentoPagamento?: number;
  comentario: string;
  resposta?: string;
  moderada: boolean;
  motivoModeracao?: string;
  publicadaEm?: string;
  criadoEm: string;
}

export interface FavoritoApi {
  id: string;
  contratanteId: string;
  profissionalId: string;
  criadoEm: string;
  contratante?: ContratanteApi;
  profissional?: ProfissionalApi;
}

export interface RecomendacaoApi {
  id: string;
  profissionalId: string;
  autorId: string;
  etiquetas: string[];
  texto: string;
  autorizacaoNominal: boolean;
  revogada: boolean;
  publicada: boolean;
  criadoEm: string;
  profissional?: ProfissionalApi;
}

export interface NotificacaoApi {
  id: string;
  userId: string;
  evento: string;
  titulo: string;
  texto: string;
  canal: string[];
  lida: boolean;
  criadoEm: string;
}

export interface FilaConferenciaItemApi {
  id: string;
  profissionalId: string;
  documentoEnviado: boolean;
  estado: string;
  motivoRejeicao?: string;
  enviadoEm: string;
  prazoAlvo: string;
  responsavel?: string;
}

export interface FilaLicencaItemApi {
  id: string;
  profissionalId: string;
  servico: string;
  declaracaoHabilitacao: boolean;
  documentoEnviado: boolean;
  estado: string;
  motivoRejeicao?: string;
  enviadoEm: string;
}

export interface IncidenteApi {
  id: string;
  tipo: string;
  indicadorZero: string;
  responsavel: string;
  estado: string;
  bloqueiaPublicacao: boolean;
  criadoEm: string;
  descricao: string;
  profissionalId?: string;
}