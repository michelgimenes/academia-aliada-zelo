"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useCallback, useState, useEffect } from "react";
import type { DB, User, Profissional, Contratante, Role, Sessao, AppId } from "./types";
import { seedDB, DB_VERSION } from "./seed";
import { nowISO, uid } from "./utils";
import { K } from "./constants";
import type { ProfissionalApi, ContratanteApi, ImovelApi, SolicitacaoApi, ConversaApi, MensagemApi, AcordoApi, PagamentoApi, CarteiraClienteApi, CompromissoProprioApi, OrcamentoApi, AvaliacaoApi, FavoritoApi, RecomendacaoApi, NotificacaoApi, FilaConferenciaItemApi, FilaLicencaItemApi, IncidenteApi } from "./api/client";
import {
  profissionaisApi,
  contratantesApi,
  imoveisApi,
  solicitacoesApi,
  conversasApi,
  acordosApi,
  carteiraApi,
  compromissosApi,
  orcamentosApi,
  avaliacoesApi,
  favoritosApi,
  recomendacoesApi,
  notificacoesApi,
  filaConferenciaApi,
  filaLicencaApi,
  incidentesApi,
} from "./api/client";

// Coleções que agora vivem no PostgreSQL (via API) — não mais no localStorage
export const API_COLLECTIONS = [
  "profissionais", "contratantes", "imoveis", "solicitacoes", "conversas",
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
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialLocalState,
      _hydrated: false,

      // Computed DB for backward compatibility — derived from cache
      get db() {
        const cache = get().cache;
        return {
          users: cache.users,
          profissionais: cache.profissionais,
          contratantes: cache.contratantes,
          imoveis: cache.imoveis,
          solicitacoes: cache.solicitacoes,
          conversas: cache.conversas,
          acordos: cache.acordos,
          pagamentos: cache.pagamentos,
          checklistAcordo: [],
          checklistPrivado: [],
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
          adminUsers: [],
          filaConferencia: cache.filaConferencia,
          filaLicencas: cache.filaLicenca,
          trilha: cache.trilha ?? [],
          incidentes: cache.incidentes,
          dispositivos: cache.dispositivos ?? [],
          consultaRegistroProtegido: [],
          demandaReprimida: [],
          pedidosAbertos: [],
          candidaturas: [],
          planos: [],
          sessao: get().sessao,
          adminSessao: get().adminSessao,
          portaoGranpaz: "aberto",
          coeficientesVersao: "COEF-2026-1",
          pesosVersao: "PESOS-2026-1",
        };
      },

      markHydrated: () => set({ _hydrated: true }),

      // ---------- Sessão / Auth (síncrono, localStorage) ----------
      login: (userId, role, app, confiavel = true) => {
        const state = get();
        const disp = state.cache.users.flatMap(u => u.id === userId ? [] : []).find(() => false); // placeholder
        // Dispositivos agora vêm da API; aqui só criamos a sessão local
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

        let data: unknown[] = [];
        try {
          switch (key) {
            case "profissionais": data = (await profissionaisApi.list()).data; break;
            case "contratantes": data = (await contratantesApi.list()).data; break;
            case "imoveis": data = (await imoveisApi.list()).data; break;
            case "solicitacoes": data = (await solicitacoesApi.list()).data; break;
            case "conversas": data = (await conversasApi.list()).data; break;
            case "acordos": data = (await acordosApi.list()).data; break;
            case "pagamentos": data = (await pagamentosApi.list()).data; break;
            case "carteira": data = (await carteiraApi.list()).data; break;
            case "compromissos": data = (await compromissosApi.list()).data; break;
            case "orcamentos": data = (await orcamentosApi.list()).data; break;
            case "avaliacoes": data = (await avaliacoesApi.list()).data; break;
            case "favoritos": data = (await favoritosApi.list()).data; break;
            case "recomendacoes": data = (await recomendacoesApi.list()).data; break;
            case "notificacoes": data = (await notificacoesApi.list()).data; break;
            case "filaConferencia": data = (await filaConferenciaApi.list()).data; break;
            case "filaLicencas": data = (await filaLicencaApi.list()).data; break;
            case "incidentes": data = (await incidentesApi.list()).data; break;
            default: return;
          }
          set((s) => ({
            cache: { ...s.cache, [key]: data },
            cacheLoaded: { ...s.cacheLoaded, [key]: true },
          }));
        } catch (error) {
          console.error(`[Store] Failed to load collection ${key}:`, error);
        }
      },

      getCached: (key) => get().cache[key],

      invalidateCache: (key) =>
        set((s) => ({
          cacheLoaded: key ? { ...s.cacheLoaded, [key]: false } : {},
        })),

      // ---------- Async CRUD via API ----------
      apiAdd: async (key, item) => {
        // This is a placeholder - actual implementation calls specific API
        console.warn(`apiAdd not fully implemented for ${key}`);
        return "";
      },

      apiUpdate: async (key, id, patch) => {
        console.warn(`apiUpdate not fully implemented for ${key}`);
      },

      apiRemove: async (key, id) => {
        console.warn(`apiRemove not fully implemented for ${key}`);
      },

      // ---------- Legacy Sync CRUD (delegates to async with cache update) ----------
      add: (k, item) => {
        const newId = uid(k.slice(0, -1)); // simple id generation
        const withId = { ...item as Record<string, unknown>, id: newId };
        set((s) => ({
          cache: { ...s.cache, [k]: [...(s.cache[k] as unknown[]), withId] },
        }));
        return newId;
      },

      update: (k, id, patch) =>
        set((s) => ({
          cache: {
            ...s.cache,
            [k]: ((s.cache[k] as Record<string, unknown>[]) ?? []).map((it) =>
              it.id === id ? { ...it, ...patch } : it
            ),
          },
        })),

      remove: (k, id) =>
        set((s) => ({
          cache: { ...s.cache, [k]: ((s.cache[k] as Record<string, unknown>[]) ?? []).filter((it) => it.id !== id) },
        })),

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
    }),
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
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
    }
  )
);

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
    // Admin users não estão no cache - retorna undefined se não tiver adminSessao
    if (!aid) return undefined;
    // Em produção, isso buscaria da API
    return undefined;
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
    checklistAcordo: [],
    checklistPrivado: [],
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
    adminUsers: [],
    filaConferencia: cache.filaConferencia,
    filaLicencas: cache.filaLicenca,
    trilha: cache.trilha ?? [],
    incidentes: cache.incidentes,
    dispositivos: cache.dispositivos ?? [],
    consultaRegistroProtegido: [],
    demandaReprimida: [],
    pedidosAbertos: [],
    candidaturas: [],
    planos: [],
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