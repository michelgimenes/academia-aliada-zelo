"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { DB, User, Profissional, Contratante, Role, Sessao, AppId } from "./types";
import { seedDB, DB_VERSION } from "./seed";
import { nowISO, uid } from "./utils";
import { K } from "./constants";

export const COLLECTIONS = [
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

export type CollectionKey = (typeof COLLECTIONS)[number];

interface AppState {
  db: DB;
  _hydrated: boolean;
  add: (k: CollectionKey, item: unknown) => string;
  update: (k: CollectionKey, id: string, patch: Record<string, unknown>) => void;
  updateWhere: (k: CollectionKey, pred: (item: Record<string, unknown>) => boolean, patch: Record<string, unknown>) => void;
  remove: (k: CollectionKey, id: string) => void;
  setDB: (patch: Partial<DB>) => void;
  // sessão
  login: (userId: string, role: Role, app: AppId, confiavel?: boolean) => void;
  loginAdmin: (adminId: string) => void;
  logout: () => void;
  resetDemo: () => void;
  varrerExpiracoes: () => void;
  markHydrated: () => void;
}

const emptyDB: DB = {
  version: DB_VERSION,
  users: [], profissionais: [], contratantes: [], imoveis: [], solicitacoes: [],
  conversas: [], acordos: [], pagamentos: [], checklistAcordo: [], checklistPrivado: [],
  carteira: [], compromissos: [], orcamentos: [], avaliacoes: [], favoritos: [],
  recomendacoes: [], faleConosco: [], mural: [], notificacoes: [], denuncias: [],
  listaEspera: [], adminUsers: [], filaConferencia: [], filaLicencas: [], trilha: [],
  incidentes: [], dispositivos: [], consultaRegistroProtegido: [], demandaReprimida: [],
  pedidosAbertos: [], candidaturas: [], planos: [],
  sessao: null, adminSessao: null,
  portaoGranpaz: "aberto", coeficientesVersao: "COEF-2026-1", pesosVersao: "PESOS-2026-1",
};

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      db: emptyDB,
      _hydrated: false,
      markHydrated: () => set({ _hydrated: true }),
      add: (k, item) => {
        const id = (item as { id?: string }).id ?? uid(k.slice(0, 4));
        set((s) => ({
          db: { ...s.db, [k]: [...((s.db[k] as unknown[]) ?? []), { ...(item as Record<string, unknown>), id }] },
        }));
        return id;
      },
      update: (k, id, patch) =>
        set((s) => ({
          db: {
            ...s.db,
            [k]: ((s.db[k] as Record<string, unknown>[]) ?? []).map((it) =>
              it.id === id ? { ...it, ...patch } : it
            ),
          },
        })),
      updateWhere: (k, pred, patch) =>
        set((s) => ({
          db: {
            ...s.db,
            [k]: ((s.db[k] as Record<string, unknown>[]) ?? []).map((it) =>
              pred(it) ? { ...it, ...patch } : it
            ),
          },
        })),
      remove: (k, id) =>
        set((s) => ({
          db: { ...s.db, [k]: ((s.db[k] as Record<string, unknown>[]) ?? []).filter((it) => it.id !== id) },
        })),
      setDB: (patch) => set((s) => ({ db: { ...s.db, ...patch } })),
      login: (userId, role, app, confiavel = true) => {
        const disp = get().db.dispositivos.find((d) => d.userId === userId);
        const dispId = disp?.id ?? uid("disp");
        if (!disp) {
          set((s) => ({
            db: {
              ...s.db,
              dispositivos: [
                ...s.db.dispositivos,
                { id: dispId, userId, nome: "Navegador atual", confiavel, ultimoAcesso: nowISO() },
              ],
            },
          }));
        }
        const sessao: Sessao = { userId, role, app, dispositivoId: dispId, iniciadaEm: nowISO(), confiavel };
        set((s) => ({ db: { ...s.db, sessao } }));
      },
      loginAdmin: (adminId) => set((s) => ({ db: { ...s.db, adminSessao: adminId } })),
      logout: () => set((s) => ({ db: { ...s.db, sessao: null, adminSessao: null } })),
      resetDemo: () => set({ db: { ...seedDB(), sessao: null, adminSessao: null } }),
      // C83 — expiração canônica (PRD §21.3): solicitação vencida passa a "expirada" sem penalidade.
      // Não é recusa; o estado é aplicado na carga das listas de solicitações.
      varrerExpiracoes: () =>
        set((s) => {
          const agora = Date.now();
          let mudou = false;
          const inicioMap: Record<string, number> = { manha: 8, tarde: 12, dia_inteiro: 8, noite: 18 };
          const solicitacoes = s.db.solicitacoes.map((sol) => {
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
          return mudou ? { db: { ...s.db, solicitacoes } } : {};
        }),
    }),
    {
      name: "aliada_zelo_db",
      // C106 — storage cheio/indisponível (§10/E09): leitura/escrita protegidas; o estado
      // segue em memória, o handler da ação nunca vê a exceção e o aviso canônico é
      // exibido pelo ouvinte em Providers (evento "aliada:storage-indisponivel").
      storage: createJSONStorage(() => {
        let ultimoAviso = 0;
        const avisa = () => {
          if (typeof window === "undefined") return;
          const agora = Date.now();
          if (agora - ultimoAviso < 15000) return; // uma vez por janela de 15 s
          ultimoAviso = agora;
          window.dispatchEvent(new CustomEvent("aliada:storage-indisponivel"));
        };
        return {
          getItem: (name: string) => {
            try {
              const raw = localStorage.getItem(name);
              if (raw === null) return null;
              JSON.parse(raw); // C107 — JSON corrompido vira "sem estado persistido": o merge aplica o seed canônico em vez de quebrar a rehidratação
              return raw;
            } catch { return null; }
          },
          setItem: (name: string, value: string) => {
            try { localStorage.setItem(name, value); } catch { avisa(); }
          },
          removeItem: (name: string) => {
            try { localStorage.removeItem(name); } catch { avisa(); }
          },
        };
      }),
      partialize: (s) => ({ db: s.db }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
      // Aplica seed se não existir estado persistido válido.
      // Banco persistido SEM usuários (estado criado antes do seed) é descartado —
      // sem isso, todo login falha com "Não encontramos conta" até "Recriar dados".
      merge: (persisted, current) => {
        const p = persisted as { db?: DB } | undefined;
        if (!p?.db || !p.db.version || (p.db.users?.length ?? 0) === 0) {
          return { ...current, db: seedDB() };
        }
        // Banco válido: respeita o persistido e preenche coleções novas (ex.: planos de AD-25)
        // com os valores vazios do estado atual. [2.26.0]/C161: resíduo da antiga
        // coleção "certificados" (bases da versão ≤ 8) é descartado na
        // rehidratação — o certificado não é dado local: vive no banco, via API.
        const resto = p.db as unknown as Record<string, unknown>;
        if (resto && "certificados" in resto) delete resto.certificados;
        return { ...current, db: { ...current.db, ...p.db } };
      },
    }
  )
);

// ---------- Seletores de conveniência ----------
export function useHydrated(): boolean {
  return useApp((s) => s._hydrated);
}

export function useSessao(): Sessao | null {
  return useApp((s) => s.db.sessao);
}

export function useUsuarioAtual(): User | Profissional | Contratante | undefined {
  return useApp((s) => {
    const sid = s.db.sessao?.userId;
    return s.db.users.find((u) => u.id === sid);
  });
}

export function useProfissionalAtual(): Profissional | undefined {
  return useApp((s) => {
    const sid = s.db.sessao?.userId;
    return s.db.profissionais.find((p) => p.id === sid);
  });
}

export function useContratanteAtual(): Contratante | undefined {
  return useApp((s) => {
    const sid = s.db.sessao?.userId;
    return s.db.contratantes.find((c) => c.id === sid);
  });
}

// Helper síncrono fora do React (para guards)
export function getDB(): DB {
  return useApp.getState().db;
}

export function getUsuario(id: string): User | undefined {
  return getDB().users.find((u) => u.id === id);
}

export function getProfissional(id: string): Profissional | undefined {
  return getDB().profissionais.find((p) => p.id === id);
}

export function getContratante(id: string): Contratante | undefined {
  return getDB().contratantes.find((c) => c.id === id);
}

export function nomeUsuario(id: string): string {
  const u = getDB().users.find((x) => x.id === id);
  return u?.nomeExibicao ?? "—";
}

// Limite por plano
export function limitePlano(profissional: Profissional, recurso: "carteira" | "orcamentos" | "solicitacoes_mes"): number {
  if (profissional.plano.id !== "livre") return Infinity;
  if (recurso === "carteira") return K.carteiraLivre;
  if (recurso === "orcamentos") return K.orcamentosLivre;
  return K.solicitacoesMesLivre;
}

export function nivelFator(nivel: number): number {
  return nivel === 3 ? 1 : nivel === 2 ? 0.7 : 0;
}
