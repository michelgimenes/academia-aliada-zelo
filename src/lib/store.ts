"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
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
  faleConosco: [],
  mural: [],
  denuncias: [],
  listaEspera: [],
  trilha: [],
  dispositivos: [],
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
  updateWhere: (k: ApiCollectionKey, pred: (item: Record<string, unknown>) => boolean, patch: Record<string, unknown>) => void;
  remove: (k: ApiCollectionKey, id: string) => void;
  setDB: (patch: Partial<DB>) => void;
  resetDemo: () => void;
  varrerExpiracoes: () => void;
  markHydrated: () => void;
  // Theme
  setThemePreference: (pref: "light" | "dark" | "system") => void;
}

const initialLocalState: LocalState = {
  sessao: null,
  adminSessao: null,
  themePreference: "system",
  cache: emptyCache,
  cacheLoaded: {},
};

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

        try {
          let data: any[] = [];
          switch (key) {
            case "profissionais": data = (await profissionaisApi.list()).data; break;
            case "contratantes": data = (await contratantesApi.list()).data; break;
            case "imoveis": data = (await imoveisApi.list()).data; break;
            case "solicitacoes": data = (await solicitacoesApi.list()).data; break;
            case "conversas": data = (await conversasApi.list()).data; break;
            case "acordos": data = (await acordosApi.list()).data; break;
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
          console.error(`[Store] Failed to load ${key}:`, error);
        }
      },

      getCached: (key) => get().cache[key],

      invalidateCache: (key) =>
        set((s) => ({
          cache: key ? { ...s.cache, [key]: [] } : emptyCache,
          cacheLoaded: key ? { ...s.cacheLoaded, [key]: false } : {},
        })),

      // ---------- Async CRUD via API ----------
      apiAdd: async (key, item) => {
        let result: { id: string } | null = null;
        try {
          switch (key) {
            case "profissionais": result = await profissionaisApi.create(item); break;
            case "contratantes": result = await contratantesApi.create(item); break;
            case "imoveis": result = await imoveisApi.create(item); break;
            case "solicitacoes": result = await solicitacoesApi.create(item); break;
            case "conversas": result = await conversasApi.create(item); break;
            case "acordos": result = await acordosApi.create(item); break;
            case "carteira": result = await carteiraApi.create(item); break;
            case "compromissos": result = await compromissosApi.create(item); break;
            case "orcamentos": result = await orcamentosApi.create(item); break;
            case "avaliacoes": result = await avaliacoesApi.create(item); break;
            case "favoritos": result = await favoritosApi.create(item); break;
            case "recomendacoes": result = await recomendacoesApi.create(item); break;
            case "notificacoes": result = await notificacoesApi.create(item); break;
            default: throw new Error(`Unsupported collection for create: ${key}`);
          }
          if (result?.id) {
            get().invalidateCache(key);
          }
          return result?.id ?? uid(key.slice(0, 4));
        } catch (error) {
          console.error(`[Store] apiAdd ${key}:`, error);
          throw error;
        }
      },

      apiUpdate: async (key, id, patch) => {
        try {
          switch (key) {
            case "profissionais": await profissionaisApi.update(id, patch); break;
            case "contratantes": await contratantesApi.update(id, patch); break;
            case "imoveis": await imoveisApi.update(id, patch); break;
            case "solicitacoes": await solicitacoesApi.update(id, patch); break;
            case "conversas": await conversasApi.update(id, patch); break;
            case "acordos": await acordosApi.update(id, patch); break;
            case "carteira": await carteiraApi.update(id, patch); break;
            case "compromissos": await compromissosApi.update(id, patch); break;
            case "orcamentos": await orcamentosApi.update(id, patch); break;
            case "avaliacoes": await avaliacoesApi.update(id, patch); break;
            case "recomendacoes": await recomendacoesApi.update(id, patch); break;
            case "notificacoes": await notificacoesApi.update(id, patch); break;
            case "filaConferencia": await filaConferenciaApi.update(id, patch); break;
            case "filaLicencas": await filaLicencaApi.update(id, patch); break;
            case "incidentes": await incidentesApi.update(id, patch); break;
            default: throw new Error(`Unsupported collection for update: ${key}`);
          }
          get().invalidateCache(key);
        } catch (error) {
          console.error(`[Store] apiUpdate ${key}/${id}:`, error);
          throw error;
        }
      },

      apiRemove: async (key, id) => {
        try {
          switch (key) {
            case "profissionais": await profissionaisApi.delete(id); break;
            case "contratantes": await contratantesApi.delete(id); break;
            case "imoveis": await imoveisApi.delete(id); break;
            case "solicitacoes": await solicitacoesApi.delete(id); break;
            case "conversas": await conversasApi.delete(id); break;
            case "acordos": await acordosApi.delete(id); break;
            case "carteira": await carteiraApi.delete(id); break;
            case "compromissos": await compromissosApi.delete(id); break;
            case "orcamentos": await orcamentosApi.delete(id); break;
            case "avaliacoes": await avaliacoesApi.delete(id); break;
            case "favoritos": await favoritosApi.delete(id); break;
            case "recomendacoes": await recomendacoesApi.delete(id); break;
            case "notificacoes": await notificacoesApi.delete(id); break;
            default: throw new Error(`Unsupported collection for delete: ${key}`);
          }
          get().invalidateCache(key);
        } catch (error) {
          console.error(`[Store] apiRemove ${key}/${id}:`, error);
          throw error;
        }
      },

      // ---------- Legacy Sync API (mantidos para compatibilidade gradual) ----------
      // ATENÇÃO: estes agora operam apenas no cache local — NÃO persistem no banco.
      // Use apiAdd/apiUpdate/apiRemove para operações reais.
      add: (k, item) => {
        const id = (item as { id?: string }).id ?? uid(k.slice(0, 4));
        set((s) => ({
          cache: { ...s.cache, [k]: [...(s.cache[k] ?? []), { ...(item as Record<string, unknown>), id }] },
        }));
        return id;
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

      updateWhere: (k, pred, patch) =>
        set((s) => ({
          cache: {
            ...s.cache,
            [k]: ((s.cache[k] as Record<string, unknown>[]) ?? []).map((it) =>
              pred(it) ? { ...it, ...patch } : it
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
            if (Number.isNaN(inicio.getTime())) return sol;
            inicio.setHours(inicioMap[sol.janela] ?? 8, 0, 0, 0);
            const limite = Math.min(base + K.prazoRespostaHoras * 3600000, inicio.getTime() - 2 * 3600000);
            if (limite < agora) {
              mudou = true;
              return { ...sol, estado: "expirada" as const, encerradoEm: new Date(agora).toISOString() };
            }
            return sol;
          });
          return mudou ? { cache: { ...s.cache, solicitacoes } } : {};
        }),

      // ---------- Theme ----------
      setThemePreference: (pref) => {
        try { localStorage.setItem("aliada_theme_preference", pref); } catch { /* noop */ }
        set({ themePreference: pref });
        if (pref === "dark") document.documentElement.classList.add("dark");
        else if (pref === "light") document.documentElement.classList.remove("dark");
        else {
          const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
          document.documentElement.classList.toggle("dark", prefersDark);
        }
      },
    }),
    {
      name: "aliada_zelo_session", // Apenas sessão/auth/UI prefs — NÃO o banco completo
      storage: createJSONStorage(() => ({
        getItem: (name: string) => {
          try {
            const raw = localStorage.getItem(name);
            if (raw === null) return null;
            JSON.parse(raw);
            return raw;
          } catch { return null; }
        },
        setItem: (name: string, value: string) => {
          try { localStorage.setItem(name, value); } catch { /* noop */ }
        },
        removeItem: (name: string) => {
          try { localStorage.removeItem(name); } catch { /* noop */ }
        },
      })),
      partialize: (s) => ({
        sessao: s.sessao,
        adminSessao: s.adminSessao,
        themePreference: s.themePreference,
      }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
        // Aplica tema salvo na hidratação
        if (state?.themePreference) {
          if (state.themePreference === "dark") document.documentElement.classList.add("dark");
          else if (state.themePreference === "light") document.documentElement.classList.remove("dark");
          else {
            const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            document.documentElement.classList.toggle("dark", prefersDark);
          }
        }
      },
    }
  )
);

// ---------- Seletores de conveniência ----------
export function useHydrated(): boolean {
  return useApp((s) => s._hydrated);
}

export function useSessao(): Sessao | null {
  return useApp((s) => s.sessao);
}

export function useAdminSessao(): string | null {
  return useApp((s) => s.adminSessao);
}

export function useThemePreference(): "light" | "dark" | "system" {
  return useApp((s) => s.themePreference);
}

export function useUsuarioAtual(): User | Profissional | Contratante | undefined {
  return useApp((s) => {
    const sid = s.sessao?.userId;
    return s.cache.users.find((u) => u.id === sid);
  });
}

export function useProfissionalAtual(): ProfissionalApi | undefined {
  return useApp((s) => {
    const sid = s.sessao?.userId;
    return s.cache.profissionais.find((p) => p.id === sid);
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

export function getUsuario(id: string): User | undefined {
  return getCache().users.find((u) => u.id === id);
}

export function getProfissional(id: string): ProfissionalApi | undefined {
  return getCache().profissionais.find((p) => p.id === id);
}

export function getContratante(id: string): ContratanteApi | undefined {
  return getCache().contratantes.find((c) => c.id === id);
}

export function getSolicitacao(id: string): SolicitacaoApi | undefined {
  return getCache().solicitacoes.find((s) => s.id === id);
}

export function getAcordo(id: string): AcordoApi | undefined {
  return getCache().acordos.find((a) => a.id === id);
}

export function nomeUsuario(id: string): string {
  const u = getCache().users.find((x) => x.id === id);
  return u?.nomeExibicao ?? "—";
}

// Limite por plano
export function limitePlano(profissional: ProfissionalApi, recurso: "carteira" | "orcamentos" | "solicitacoes_mes"): number {
  if (profissional.plano?.id !== "livre") return Infinity;
  if (recurso === "carteira") return K.carteiraLivre;
  if (recurso === "orcamentos") return K.orcamentosLivre;
  return K.solicitacoesMesLivre;
}

export function nivelFator(nivel: number): number {
  return nivel === 3 ? 1 : nivel === 2 ? 0.7 : 0;
}

// ---------- Hooks para carregar coleções sob demanda ----------
import { useEffect, useState } from "react";

export function useCollection<T extends ApiCollectionKey>(key: T): LocalState["cache"][T] {
  const data = useApp((s) => s.cache[key]);
  const loaded = useApp((s) => s.cacheLoaded[key]);
  const load = useApp((s) => s.loadCollection);
  const [loading, setLoading] = useState(!loaded);

  useEffect(() => {
    if (!loaded && !loading) {
      setLoading(true);
      load(key).finally(() => setLoading(false));
    }
  }, [key, loaded, load, loading]);

  return data;
}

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