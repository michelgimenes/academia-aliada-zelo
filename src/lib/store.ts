"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useCallback, useState, useEffect } from "react";
import type { DB, User, Profissional, Contratante, Role, Sessao, AppId } from "./types";
import { seedDB, DB_VERSION } from "./seed";
import { nowISO, uid } from "./utils";
import { K } from "./constants";
import type { ProfissionalApi, ContratanteApi, ImovelApi, SolicitacaoApi, ConversaApi, MensagemApi, AcordoApi, PagamentoApi, CarteiraClienteApi, CompromissoProprioApi, OrcamentoApi, AvaliacaoApi, FavoritoApi, RecomendacaoApi, NotificacaoApi, FilaConferenciaItemApi, FilaLicencaItemApi, IncidenteApi } from "./api/client";
import { api } from "./api/client";

// Coleções que agora vivem no PostgreSQL (via API) — não mais no localStorage
export const API_COLLECTIONS = [
  "users", "profissionais", "contratantes", "imoveis", "solicitacoes", "conversas",
  "acordos", "pagamentos", "checklistAcordo", "checklistPrivado", "carteira",
  "compromissos", "orcamentos", "avaliacoes", "favoritos", "recomendacoes",
  "faleConosco", "mural", "notificacoes", "denuncias", "listaEspera",
  "adminUsers", "filaConferencia", "filaLicencas", "trilha", "incidentes",
  "dispositivos", "consultaRegistroProtegido", "demandaReprimida",
  "pedidosAbertos", "candidaturas", "planos",
  // [2.26.0]/C161: "certificados" saiu daqui — o certificado é dado canônico no
  // banco, registrado pela API CRUD (/api/certificados); nunca no localStorage.
] as const;

export type ApiCollectionKey = (typeof API_COLLECTIONS)[number];

// Mapa coleção → endpoint da API PostgreSQL (fonte canônica de verdade).
// Toda leitura (loadCollection) e toda escrita (add/update/remove/apiAdd/...)
// passa por estes endpoints — o banco real passa a ser a fonte de verdade.
export const ENDPOINT_MAP: Record<ApiCollectionKey, string> = {
  users: "/users",
  profissionais: "/profissionais",
  contratantes: "/contratantes",
  imoveis: "/imoveis",
  solicitacoes: "/solicitacoes",
  conversas: "/conversas",
  acordos: "/acordos",
  pagamentos: "/pagamentos",
  checklistAcordo: "/checklist-acordo",
  checklistPrivado: "/checklist-privado",
  carteira: "/carteira",
  compromissos: "/compromissos",
  orcamentos: "/orcamentos",
  avaliacoes: "/avaliacoes",
  favoritos: "/favoritos",
  recomendacoes: "/recomendacoes",
  faleConosco: "/fale-conosco",
  mural: "/mural",
  notificacoes: "/notificacoes",
  denuncias: "/denuncias",
  listaEspera: "/lista-espera",
  adminUsers: "/admin-users",
  filaConferencia: "/admin/fila-conferencia",
  filaLicencas: "/admin/fila-licenca",
  trilha: "/trilha",
  incidentes: "/admin/incidentes",
  dispositivos: "/dispositivos",
  consultaRegistroProtegido: "/consulta-registro-protegido",
  demandaReprimida: "/demanda-reprimida",
  pedidosAbertos: "/pedidos-abertos",
  candidaturas: "/candidaturas",
  planos: "/planos",
};

// Estado que permanece no localStorage (sessão, auth, UI preferences)
interface LocalState {
  sessao: Sessao | null;
  adminSessao: string | null;
  // Preferências de UI que ficam no cliente
  themePreference: "light" | "dark" | "system";
  // Cache local para coleções API (para selectors síncronos)
  // Preenchido sob demanda via loadCollection()
  cache: {
    profissionais: ProfissionalApi[];
    contratantes: ContratanteApi[];
    imoveis: ImovelApi[];
    solicitacoes: SolicitacaoApi[];
    conversas: ConversaApi[];
    acordos: AcordoApi[];
    pagamentos: PagamentoApi[];
    carteira: CarteiraClienteApi[];
    compromissos: CompromissoProprioApi[];
    orcamentos: OrcamentoApi[];
    avaliacoes: AvaliacaoApi[];
    favoritos: FavoritoApi[];
    recomendacoes: RecomendacaoApi[];
    notificacoes: NotificacaoApi[];
    filaConferencia: FilaConferenciaItemApi[];
    filaLicenca: FilaLicencaItemApi[];
    incidentes: IncidenteApi[];
    users: User[];
    // Coleções auxiliares para compatibilidade com getDB()
    faleConosco: any[];
    mural: any[];
    denuncias: any[];
    listaEspera: any[];
    trilha: any[];
    dispositivos: any[];
    // Coleções canônicas no PostgreSQL (carregadas sob demanda)
    checklistAcordo: any[];
    checklistPrivado: any[];
    adminUsers: any[];
    planos: any[];
    consultaRegistroProtegido: any[];
    demandaReprimida: any[];
    pedidosAbertos: any[];
    candidaturas: any[];
  };
  cacheLoaded: Partial<Record<ApiCollectionKey, boolean>>;
}

const emptyCache = {
  profissionais: [],
  contratantes: [],
  imoveis: [],
  solicitacoes: [],
  conversas: [],
  acordos: [],
  pagamentos: [],
  carteira: [],
  compromissos: [],
  orcamentos: [],
  avaliacoes: [],
  favoritos: [],
  recomendacoes: [],
  notificacoes: [],
  filaConferencia: [],
  filaLicenca: [],
  incidentes: [],
  users: [],
  // Coleções auxiliares para compatibilidade com getDB()
  faleConosco: [],
  mural: [],
  denuncias: [],
  listaEspera: [],
  trilha: [],
  dispositivos: [],
  // Coleções canônicas no PostgreSQL (carregadas sob demanda)
  checklistAcordo: [],
  checklistPrivado: [],
  adminUsers: [],
  planos: [],
  consultaRegistroProtegido: [],
  demandaReprimida: [],
  pedidosAbertos: [],
  candidaturas: [],
};

const initialLocalState: LocalState = {
  sessao: null,
  adminSessao: null,
  themePreference: "system",
  cache: emptyCache,
  cacheLoaded: {},
};

export interface AppState extends LocalState {
  _hydrated: boolean;
  // true após o bootstrap carregar as coleções canônicas do PostgreSQL
  _bootstrapConcluido: boolean;
  // db computado é anexado como getter não-enumerável (anexarDb) — ver abaixo
  // Sessão / Auth
  login: (userId: string, role: Role, app: AppId, confiavel?: boolean) => void;
  loginAdmin: (adminId: string) => void;
  logout: () => void;
  // Cache management
  loadCollection: <T extends ApiCollectionKey>(key: T) => Promise<void>;
  getCached: <T extends ApiCollectionKey>(key: T) => LocalState["cache"][T];
  invalidateCache: (key?: ApiCollectionKey) => void;
  // Async CRUD via API
  apiAdd: <T extends ApiCollectionKey>(key: T, item: unknown) => Promise<string>;
  apiUpdate: <T extends ApiCollectionKey>(key: T, id: string, patch: Record<string, unknown>) => Promise<void>;
  apiRemove: <T extends ApiCollectionKey>(key: T, id: string) => Promise<void>;
  // Utilitários legados (para compatibilidade gradual)
  add: (k: ApiCollectionKey, item: unknown) => string;
  update: (k: ApiCollectionKey, id: string, patch: Record<string, unknown>) => void;
  remove: (k: ApiCollectionKey, id: string) => void;
  setDB: (patch: Partial<LocalState["cache"]>) => void;
  resetDemo: () => void;
  // C83 — expiração canônica
  varrerExpiracoes: () => void;
  markHydrated: () => void;
  // Bootstrap: carrega em paralelo as coleções canônicas do PostgreSQL
  bootstrapDados: () => Promise<void>;
}

// ---------- db computado (getter não-enumerável, vivo a cada estado) ----------
// Histórico (causa raiz da "página em branco" em produção): `db` era um getter
// no objeto de estado que usava get(). O persist do zustand v5 roda hydrate()
// sincronamente AINDA DURANTE a criação da store — antes de `state` ser
// atribuído — e a merge default faz {...currentState}, avaliando o getter com
// get() === undefined → TypeError → onRehydrateStorage recebe (undefined,
// error) → markHydrated nunca roda → _hydrated fica false para sempre →
// HydrationGate trava no skeleton. Além disso, qualquer set() (Object.assign)
// "congelava" o getter como valor estático, fosilizando o db.
// Solução canônica: db é um getter NÃO-ENUMERÁVEL (não é copiado por spread /
// Object.assign) reanexado a cada novo objeto de estado via apiStore.subscribe.
type EstadoAlvo = Record<string, unknown>;

const criarDb = (estado: LocalState) => ({
  users: estado.cache.users,
  profissionais: estado.cache.profissionais,
  contratantes: estado.cache.contratantes,
  imoveis: estado.cache.imoveis,
  solicitacoes: estado.cache.solicitacoes,
  conversas: estado.cache.conversas,
  acordos: estado.cache.acordos,
  pagamentos: estado.cache.pagamentos,
  checklistAcordo: estado.cache.checklistAcordo,
  checklistPrivado: estado.cache.checklistPrivado,
  carteira: estado.cache.carteira,
  compromissos: estado.cache.compromissos,
  orcamentos: estado.cache.orcamentos,
  avaliacoes: estado.cache.avaliacoes,
  favoritos: estado.cache.favoritos,
  recomendacoes: estado.cache.recomendacoes,
  faleConosco: estado.cache.faleConosco ?? [],
  mural: estado.cache.mural ?? [],
  notificacoes: estado.cache.notificacoes,
  denuncias: estado.cache.denuncias ?? [],
  listaEspera: estado.cache.listaEspera ?? [],
  adminUsers: estado.cache.adminUsers,
  filaConferencia: estado.cache.filaConferencia,
  filaLicencas: estado.cache.filaLicenca,
  trilha: estado.cache.trilha ?? [],
  incidentes: estado.cache.incidentes,
  dispositivos: estado.cache.dispositivos ?? [],
  consultaRegistroProtegido: estado.cache.consultaRegistroProtegido,
  demandaReprimida: estado.cache.demandaReprimida,
  pedidosAbertos: estado.cache.pedidosAbertos,
  candidaturas: estado.cache.candidaturas,
  planos: estado.cache.planos,
  sessao: estado.sessao,
  adminSessao: estado.adminSessao,
  portaoGranpaz: "aberto",
  coeficientesVersao: "COEF-2026-1",
  pesosVersao: "PESOS-2026-1",
});

const anexarDb = (alvo: unknown) => {
  if (!alvo || typeof alvo !== "object") return;
  const estado = alvo as EstadoAlvo;
  const desc = Object.getOwnPropertyDescriptor(estado, "db");
  if (desc && desc.get) return; // já possui getter vivo
  // Memoização por objeto de estado: enquanto o estado não muda, db é SEMPRE o
  // mesmo objeto (requisito do useSyncExternalStore do React 19 — getSnapshot
  // estável; sem isso, useApp((s) => s.db) causa re-render infinito, erro #185).
  const dbMemo = new WeakMap<object, unknown>();
  Object.defineProperty(estado, "db", {
    enumerable: false,
    configurable: true,
    get() {
      let valor = dbMemo.get(estado);
      if (!valor) {
        valor = criarDb(estado as unknown as LocalState);
        dbMemo.set(estado, valor);
      }
      return valor;
    },
  });
};

export const useApp = create<AppState>()(
  persist(
    (set, get, apiStore) => {
      const estado = ({
      ...initialLocalState,
      _hydrated: false,
      _bootstrapConcluido: false,

      markHydrated: () => set({ _hydrated: true }),

      // ---------- Bootstrap de dados (PostgreSQL — fonte canônica) ----------
      // As páginas leem as coleções de forma síncrona via db.* (invariante do
      // app desde a era localStorage). Carrega TODAS as coleções em paralelo
      // logo após a reidratação e sinaliza conclusão para os guards de shell.
      bootstrapDados: async () => {
        try {
          await Promise.all(API_COLLECTIONS.map((k) => get().loadCollection(k)));
        } finally {
          set({ _bootstrapConcluido: true });
        }
      },

      // ---------- Sessão / Auth (síncrono, localStorage) ----------
      login: (userId, role, app, confiavel = true) => {
        // Dispositivos/sessões canônicos ficam no banco; a sessão ativa
        // permanece client-local (localStorage) por design do app.
        const dispId = uid("disp");
        const sessao: Sessao = { userId, role, app, dispositivoId: dispId, iniciadaEm: nowISO(), confiavel };
        set({ sessao });
      },

      loginAdmin: (adminId) => set({ adminSessao: adminId }),

      logout: () => set({ sessao: null, adminSessao: null }),

      // ---------- Cache Management ----------
      loadCollection: async (key) => {
        const { cacheLoaded } = get();
        if (cacheLoaded[key]) return;

        // Carrega a coleção direto do PostgreSQL via API canônica
        // (ENDPOINT_MAP é a fonte única de verdade dos endpoints).
        try {
          const resp = await api.list<unknown>(ENDPOINT_MAP[key], { pageSize: "100" });
          set((s) => ({
            cache: { ...s.cache, [key]: resp.data },
            cacheLoaded: { ...s.cacheLoaded, [key]: true },
          }));
        } catch (error) {
          console.error(`[Store] Falha ao carregar coleção ${key}:`, error);
        }
      },

      getCached: (key) => get().cache[key],

      invalidateCache: (key) =>
        set((s) => ({
          cacheLoaded: key ? { ...s.cacheLoaded, [key]: false } : {},
        })),

      // ---------- Async CRUD via API (PostgreSQL — fonte canônica) ----------
      apiAdd: async (key, item) => {
        if (key === "sessao") {
          // Sessão permanece client-local (localStorage); não há endpoint canônico.
          console.info(`[Store] "sessao" é estado client-local; escrita ignorada na API.`);
          return "";
        }
        const endpoint = ENDPOINT_MAP[key];
        try {
          const created = await api.create<Record<string, unknown>>(endpoint, item);
          const newId = (created?.id as string) ?? "";
          // Atualiza o cache local com a versão canônica do servidor
          set((s) => ({
            cache: { ...s.cache, [key]: [...(s.cache[key] as unknown[]), created] },
          }));
          return newId;
        } catch (error) {
          console.error(`[Store] apiAdd(${key}) falhou:`, error);
          throw error;
        }
      },

      apiUpdate: async (key, id, patch) => {
        if (key === "sessao") {
          console.info(`[Store] "sessao" é estado client-local; escrita ignorada na API.`);
          return;
        }
        const endpoint = ENDPOINT_MAP[key];
        try {
          const updated = await api.update<Record<string, unknown>>(endpoint, id, patch);
          set((s) => ({
            cache: {
              ...s.cache,
              [key]: (s.cache[key] as Record<string, unknown>[]).map((it) =>
                it.id === id ? updated : it
              ),
            },
          }));
        } catch (error) {
          console.error(`[Store] apiUpdate(${key}, ${id}) falhou:`, error);
          throw error;
        }
      },

      apiRemove: async (key, id) => {
        if (key === "sessao") {
          console.info(`[Store] "sessao" é estado client-local; escrita ignorada na API.`);
          return;
        }
        const endpoint = ENDPOINT_MAP[key];
        try {
          await api.delete(endpoint, id);
          set((s) => ({
            cache: {
              ...s.cache,
              [key]: (s.cache[key] as Record<string, unknown>[]).filter((it) => it.id !== id),
            },
          }));
        } catch (error) {
          console.error(`[Store] apiRemove(${key}, ${id}) falhou:`, error);
          throw error;
        }
      },

      // ---------- Legacy Sync CRUD ----------
      // Mantém a assinatura síncrona (páginas legadas) mas PERSISTE no PostgreSQL
      // via API (fire-and-forget): escrita otimista no cache + envio ao servidor.
      add: (k, item) => {
        const newId = uid(k.slice(0, -1)); // simple id generation
        const withId = { ...item as Record<string, unknown>, id: newId };
        set((s) => ({
          cache: { ...s.cache, [k]: [...(s.cache[k] as unknown[]), withId] },
        }));
        if (k !== "sessao") {
          // Persistência no banco real em segundo plano; o cache já reflete a
          // intenção do usuário (padrão otimista).
          void apiAddPersist(k, withId);
        }
        return newId;
      },

      update: (k, id, patch) => {
        set((s) => ({
          cache: {
            ...s.cache,
            [k]: ((s.cache[k] as Record<string, unknown>[]) ?? []).map((it) =>
              it.id === id ? { ...it, ...patch } : it
            ),
          },
        }));
        if (k !== "sessao") {
          void apiUpdatePersist(k, id, patch);
        }
      },

      remove: (k, id) => {
        set((s) => ({
          cache: { ...s.cache, [k]: ((s.cache[k] as Record<string, unknown>[]) ?? []).filter((it) => it.id !== id) },
        }));
        if (k !== "sessao") {
          void apiRemovePersist(k, id);
        }
      },

      setDB: (patch) => set((s) => ({ cache: { ...s.cache, ...patch } })),

      resetDemo: () => set({ ...initialLocalState, cache: { ...emptyCache, ...seedDB() } }),

      // C83 — expiração canônica (PRD §21.3): solicitação vencida passa a "expirada"
      varrerExpiracoes: () =>
        set((s) => {
          const agora = Date.now();
          let mudou = false;
          const inicioMap: Record<string, number> = { manha: 8, tarde: 12, dia_inteiro: 8, noite: 18 };
          const solicitacoes = (s.cache.solicitacoes as SolicitacaoApi[]).map((sol) => {
            if (sol.estado !== "enviada" && sol.estado !== "em_conversa") return sol;
            const base = new Date(sol.primeiroAvisoElegivel ?? sol.criadoEm).getTime();
            if (!Number.isFinite(base)) return sol;
            const inicio = new Date(sol.data + "T12:00:00");
            inicio.setHours(inicioMap[sol.janela] ?? 8);
            const fim = inicio.getTime() + K.janelaToleranciaHoras * 3600_000;
            if (agora > fim) {
              mudou = true;
              return { ...sol, estado: "expirada" as const, encerradoEm: new Date(fim).toISOString() };
            }
            return sol;
          });
          if (mudou) return { cache: { ...s.cache, solicitacoes } };
          return s;
        }),
      }) as AppState;

      // db computado: anexa na store inicial e reanexa a cada novo estado
      anexarDb(estado);
      apiStore.subscribe((s) => anexarDb(s));

      return estado;
    },
    {
      name: "aliada-zelo-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        sessao: s.sessao,
        adminSessao: s.adminSessao,
        themePreference: s.themePreference,
      }),
      version: DB_VERSION,
      migrate: (state: unknown, version: number) => {
        if (version < DB_VERSION) {
          const s = state as Partial<AppState>;
          return { ...initialLocalState, sessao: s.sessao, adminSessao: s.adminSessao, themePreference: s.themePreference };
        }
        return state as AppState;
      },
      onRehydrateStorage: () => (state, error) => {
        if (error && typeof window !== "undefined") {
          // eslint-disable-next-line no-console
          console.error("[store] falha na reidratação persistida:", error);
        }
        state?.markHydrated();
        // Bootstrap: TODAS as coleções canônicas vêm do PostgreSQL (fonte
        // canônica de dados) — páginas assumem db.* completo após o gate.
        void state?.bootstrapDados();
      },
    }
  )
);

// Debug: expõe a store no window (temporário, diagnóstico de deploy)
if (typeof window !== "undefined") {
  (window as unknown as { __useApp: typeof useApp }).__useApp = useApp;
}

// ---------- Selectors por coleção (carregamento sob demanda) ----------
export function useCollection<T extends ApiCollectionKey>(key: T) {
  const { cache, cacheLoaded, loadCollection } = useApp();
  const data = cache[key] as LocalState["cache"][T];
  const loaded = cacheLoaded[key];

  // Dispara carregamento se ainda não carregado
  if (!loaded && typeof window !== "undefined") {
    // Usamos setTimeout para não bloquear o render
    setTimeout(() => loadCollection(key), 0);
  }

  return data ?? ([] as LocalState["cache"][T]);
}

// Helpers específicos para DX
export function useProfissionais() { return useCollection("profissionais"); }
export function useContratantes() { return useCollection("contratantes"); }
export function useImoveis() { return useCollection("imoveis"); }
export function useSolicitacoes() { return useCollection("solicitacoes"); }
export function useConversas() { return useCollection("conversas"); }
export function useAcordos() { return useCollection("acordos"); }
export function useCarteira() { return useCollection("carteira"); }
export function useCompromissos() { return useCollection("compromissos"); }
export function useOrcamentos() { return useCollection("orcamentos"); }
export function useAvaliacoes() { return useCollection("avaliacoes"); }
export function useFavoritos() { return useCollection("favoritos"); }
export function useRecomendacoes() { return useCollection("recomendacoes"); }
export function useNotificacoes() { return useCollection("notificacoes"); }
export function useFilaConferencia() { return useCollection("filaConferencia"); }
export function useFilaLicencas() { return useCollection("filaLicencas"); }
export function useIncidentes() { return useCollection("incidentes"); }

// ---------- Async Mutation Hooks ----------
// Fornece métodos assíncronos com loading state para substituir add/update/remove legados

export function useApiMutations() {
  const apiAdd = useApp((s) => s.apiAdd);
  const apiUpdate = useApp((s) => s.apiUpdate);
  const apiRemove = useApp((s) => s.apiRemove);
  const invalidateCache = useApp((s) => s.invalidateCache);
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const add = useCallback(async <T extends ApiCollectionKey>(key: T, item: unknown) => {
    setLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const id = await apiAdd(key, item);
      return id;
    } finally {
      setLoading((prev) => ({ ...prev, [key]: false }));
    }
  }, [apiAdd]);

  const update = useCallback(async <T extends ApiCollectionKey>(key: T, id: string, patch: Record<string, unknown>) => {
    const loadingKey = `${key}:${id}`;
    setLoading((prev) => ({ ...prev, [loadingKey]: true }));
    try {
      await apiUpdate(key, id, patch);
      invalidateCache(key);
    } finally {
      setLoading((prev) => ({ ...prev, [loadingKey]: false }));
    }
  }, [apiUpdate, invalidateCache]);

  const remove = useCallback(async <T extends ApiCollectionKey>(key: T, id: string) => {
    const loadingKey = `${key}:${id}`;
    setLoading((prev) => ({ ...prev, [loadingKey]: true }));
    try {
      await apiRemove(key, id);
      invalidateCache(key);
    } finally {
      setLoading((prev) => ({ ...prev, [loadingKey]: false }));
    }
  }, [apiRemove, invalidateCache]);

  const isLoading = useCallback((key: ApiCollectionKey, id?: string) => {
    if (id) return loading[`${key}:${id}`] === true;
    return loading[key] === true;
  }, [loading]);

  return { add, update, remove, isLoading };
}

// Hooks específicos por coleção para DX
export function useProfissionaisMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("profissionais", item),
    update: (id: string, patch: any) => update("profissionais", id, patch),
    remove: (id: string) => remove("profissionais", id),
    isLoading: (id?: string) => isLoading("profissionais", id),
  };
}

export function useContratantesMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("contratantes", item),
    update: (id: string, patch: any) => update("contratantes", id, patch),
    remove: (id: string) => remove("contratantes", id),
    isLoading: (id?: string) => isLoading("contratantes", id),
  };
}

export function useImoveisMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("imoveis", item),
    update: (id: string, patch: any) => update("imoveis", id, patch),
    remove: (id: string) => remove("imoveis", id),
    isLoading: (id?: string) => isLoading("imoveis", id),
  };
}

export function useSolicitacoesMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("solicitacoes", item),
    update: (id: string, patch: any) => update("solicitacoes", id, patch),
    remove: (id: string) => remove("solicitacoes", id),
    isLoading: (id?: string) => isLoading("solicitacoes", id),
  };
}

export function useAcordosMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("acordos", item),
    update: (id: string, patch: any) => update("acordos", id, patch),
    remove: (id: string) => remove("acordos", id),
    isLoading: (id?: string) => isLoading("acordos", id),
  };
}

export function useCarteiraMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("carteira", item),
    update: (id: string, patch: any) => update("carteira", id, patch),
    remove: (id: string) => remove("carteira", id),
    isLoading: (id?: string) => isLoading("carteira", id),
  };
}

export function useCompromissosMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("compromissos", item),
    update: (id: string, patch: any) => update("compromissos", id, patch),
    remove: (id: string) => remove("compromissos", id),
    isLoading: (id?: string) => isLoading("compromissos", id),
  };
}

export function useOrcamentosMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("orcamentos", item),
    update: (id: string, patch: any) => update("orcamentos", id, patch),
    remove: (id: string) => remove("orcamentos", id),
    isLoading: (id?: string) => isLoading("orcamentos", id),
  };
}

export function useAvaliacoesMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("avaliacoes", item),
    update: (id: string, patch: any) => update("avaliacoes", id, patch),
    remove: (id: string) => remove("avaliacoes", id),
    isLoading: (id?: string) => isLoading("avaliacoes", id),
  };
}

export function useFavoritosMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("favoritos", item),
    update: (id: string, patch: any) => update("favoritos", id, patch),
    remove: (id: string) => remove("favoritos", id),
    isLoading: (id?: string) => isLoading("favoritos", id),
  };
}

export function useRecomendacoesMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("recomendacoes", item),
    update: (id: string, patch: any) => update("recomendacoes", id, patch),
    remove: (id: string) => remove("recomendacoes", id),
    isLoading: (id?: string) => isLoading("recomendacoes", id),
  };
}

export function useNotificacoesMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("notificacoes", item),
    update: (id: string, patch: any) => update("notificacoes", id, patch),
    remove: (id: string) => remove("notificacoes", id),
    isLoading: (id?: string) => isLoading("notificacoes", id),
  };
}

export function useFaleConoscoMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("faleConosco", item),
    update: (id: string, patch: any) => update("faleConosco", id, patch),
    remove: (id: string) => remove("faleConosco", id),
    isLoading: (id?: string) => isLoading("faleConosco", id),
  };
}

export function useMuralMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("mural", item),
    update: (id: string, patch: any) => update("mural", id, patch),
    remove: (id: string) => remove("mural", id),
    isLoading: (id?: string) => isLoading("mural", id),
  };
}

export function useDenunciasMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("denuncias", item),
    update: (id: string, patch: any) => update("denuncias", id, patch),
    remove: (id: string) => remove("denuncias", id),
    isLoading: (id?: string) => isLoading("denuncias", id),
  };
}

export function useListaEsperaMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("listaEspera", item),
    update: (id: string, patch: any) => update("listaEspera", id, patch),
    remove: (id: string) => remove("listaEspera", id),
    isLoading: (id?: string) => isLoading("listaEspera", id),
  };
}

export function useIncidentesMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("incidentes", item),
    update: (id: string, patch: any) => update("incidentes", id, patch),
    remove: (id: string) => remove("incidentes", id),
    isLoading: (id?: string) => isLoading("incidentes", id),
  };
}

// AD-04 — Fila de conferência documental
export function useFilaConferenciaMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("filaConferencia", item),
    update: (id: string, patch: any) => update("filaConferencia", id, patch),
    remove: (id: string) => remove("filaConferencia", id),
    isLoading: (id?: string) => isLoading("filaConferencia", id),
  };
}

// AD-05 — Fila de conferência de licenças de serviços regulados
export function useFilaLicencasMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("filaLicencas", item),
    update: (id: string, patch: any) => update("filaLicencas", id, patch),
    remove: (id: string) => remove("filaLicencas", id),
    isLoading: (id?: string) => isLoading("filaLicencas", id),
  };
}

// Conversas
export function useConversasMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("conversas", item),
    update: (id: string, patch: any) => update("conversas", id, patch),
    remove: (id: string) => remove("conversas", id),
    isLoading: (id?: string) => isLoading("conversas", id),
  };
}

// Pagamentos
export function usePagamentosMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("pagamentos", item),
    update: (id: string, patch: any) => update("pagamentos", id, patch),
    remove: (id: string) => remove("pagamentos", id),
    isLoading: (id?: string) => isLoading("pagamentos", id),
  };
}

// Checklist Acordo
export function useChecklistAcordoMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("checklistAcordo", item),
    update: (id: string, patch: any) => update("checklistAcordo", id, patch),
    remove: (id: string) => remove("checklistAcordo", id),
    isLoading: (id?: string) => isLoading("checklistAcordo", id),
  };
}

// Checklist Privado
export function useChecklistPrivadoMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("checklistPrivado", item),
    update: (id: string, patch: any) => update("checklistPrivado", id, patch),
    remove: (id: string) => remove("checklistPrivado", id),
    isLoading: (id?: string) => isLoading("checklistPrivado", id),
  };
}

// Dispositivos
export function useDispositivosMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("dispositivos", item),
    update: (id: string, patch: any) => update("dispositivos", id, patch),
    remove: (id: string) => remove("dispositivos", id),
    isLoading: (id?: string) => isLoading("dispositivos", id),
  };
}

// Sessão
export function useSessaoMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("sessao", item),
    update: (id: string, patch: any) => update("sessao", id, patch),
    remove: (id: string) => remove("sessao", id),
    isLoading: (id?: string) => isLoading("sessao", id),
  };
}

// Usuários
export function useUsuariosMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("users", item),
    update: (id: string, patch: any) => update("users", id, patch),
    remove: (id: string) => remove("users", id),
    isLoading: (id?: string) => isLoading("users", id),
  };
}

// Admin Users
export function useAdminUsersMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("adminUsers", item),
    update: (id: string, patch: any) => update("adminUsers", id, patch),
    remove: (id: string) => remove("adminUsers", id),
    isLoading: (id?: string) => isLoading("adminUsers", id),
  };
}

// Trilha
export function useTrilhaMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("trilha", item),
    update: (id: string, patch: any) => update("trilha", id, patch),
    remove: (id: string) => remove("trilha", id),
    isLoading: (id?: string) => isLoading("trilha", id),
  };
}

// AD-21 — Consulta a registro protegido
export function useConsultaRegistroProtegidoMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("consultaRegistroProtegido", item),
    update: (id: string, patch: any) => update("consultaRegistroProtegido", id, patch),
    remove: (id: string) => remove("consultaRegistroProtegido", id),
    isLoading: (id?: string) => isLoading("consultaRegistroProtegido", id),
  };
}

// AD-25 — Planos de assinatura
export function usePlanosMutations() {
  const { add, update, remove, isLoading } = useApiMutations();
  return {
    add: (item: any) => add("planos", item),
    update: (id: string, patch: any) => update("planos", id, patch),
    remove: (id: string) => remove("planos", id),
    isLoading: (id?: string) => isLoading("planos", id),
  };
}

// ---------- Hydration guard ----------
export function useHydrated(): boolean {
  return useApp((s) => s._hydrated);
}

// ---------- Local state hook (para estado local persistido no localStorage) ----------
export function useLocalState<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }, [key, value]);

  return [value, setValue];
}

// ---------- Selectors específicos ----------
export function useProfissionalAtual() {
  return useApp((s) => {
    const sid = s.sessao?.userId;
    return s.cache.profissionais.find((p) => p.id === sid);
  });
}

export function useAdminAtual() {
  return useApp((s) => {
    const aid = s.adminSessao;
    return s.cache.adminUsers.find((a) => a.id === aid);
  });
}

export function useContratanteAtual(): ContratanteApi | undefined {
  return useApp((s) => {
    const sid = s.sessao?.userId;
    return s.cache.contratantes.find((c) => c.id === sid);
  });
}

// Helper síncrono fora do React (para guards) — lê do CACHE LOCAL
export function getCache(): LocalState["cache"] {
  return useApp.getState().cache;
}

// Backward compatibility alias — retorna o cache local (estrutura antiga DB)
export function getDB() {
  const cache = useApp.getState().cache;
  return {
    users: cache.users,
    profissionais: cache.profissionais,
    contratantes: cache.contratantes,
    imoveis: cache.imoveis,
    solicitacoes: cache.solicitacoes,
    conversas: cache.conversas,
    acordos: cache.acordos,
    pagamentos: cache.pagamentos,
    checklistAcordo: cache.checklistAcordo,
    checklistPrivado: cache.checklistPrivado,
    carteira: cache.carteira,
    compromissos: cache.compromissos,
    orcamentos: cache.orcamentos,
    avaliacoes: cache.avaliacoes,
    favoritos: cache.favoritos,
    recomendacoes: cache.recomendacoes,
    faleConosco: cache.faleConosco ?? [],
    mural: cache.mural ?? [],
    notificacoes: cache.notificacoes,
    denuncias: cache.denuncias ?? [],
    listaEspera: cache.listaEspera ?? [],
    adminUsers: cache.adminUsers,
    filaConferencia: cache.filaConferencia,
    filaLicencas: cache.filaLicenca,
    trilha: cache.trilha ?? [],
    incidentes: cache.incidentes,
    dispositivos: cache.dispositivos ?? [],
    consultaRegistroProtegido: cache.consultaRegistroProtegido,
    demandaReprimida: cache.demandaReprimida,
    pedidosAbertos: cache.pedidosAbertos,
    candidaturas: cache.candidaturas,
    planos: cache.planos,
    sessao: useApp.getState().sessao,
    adminSessao: useApp.getState().adminSessao,
    portaoGranpaz: "aberto",
    coeficientesVersao: "COEF-2026-1",
    pesosVersao: "PESOS-2026-1",
  };
}

export function nomeUsuario(userId?: string): string {
  if (!userId) return "—";
  const u = useApp.getState().cache.users.find((x) => x.id === userId);
  return u?.nomeExibicao ?? u?.nome ?? "Usuário";
}

// ---------- Persistência fire-and-forget (escritas legadas → PostgreSQL) ----------
// Usadas pelos métodos síncronos add/update/remove do store: a UI continua
// síncrona, enquanto a persistência no banco real acontece em segundo plano.
// Falhas são registradas no console sem quebrar a interação (padrão otimista).

async function apiAddPersist(key: ApiCollectionKey, item: unknown): Promise<void> {
  try {
    await api.create(ENDPOINT_MAP[key], item);
  } catch (error) {
    console.error(`[Store] Persistência de criação falhou (${key}):`, error);
  }
}

async function apiUpdatePersist(key: ApiCollectionKey, id: string, patch: Record<string, unknown>): Promise<void> {
  try {
    await api.update(ENDPOINT_MAP[key], id, patch);
  } catch (error) {
    console.error(`[Store] Persistência de atualização falhou (${key}/${id}):`, error);
  }
}

async function apiRemovePersist(key: ApiCollectionKey, id: string): Promise<void> {
  try {
    await api.delete(ENDPOINT_MAP[key], id);
  } catch (error) {
    console.error(`[Store] Persistência de remoção falhou (${key}/${id}):`, error);
  }
}
