"use client";

// Infra local do painel administrativo (Task AD) — guard de papel com 404 estrutural,
// hook do administrador atual, gravação de trilha e rodapé obrigatório de interdições.
// Arquivos compartilhados (shell.tsx, kit.tsx, lib/*) NÃO são editados.
import * as React from "react";
import { usePathname, notFound } from "next/navigation";
import { useApp } from "@/lib/store";
import { verificarAcessoAdmin } from "@/components/shell";
import { nowISO } from "@/lib/utils";
import type { AdminUser, Incidente } from "@/lib/types";

type AddFn = (k: "trilha", item: Record<string, unknown> & { id?: string }) => string;

/** Administrador autenticado (reativo). */
export function useAdminAtual(): AdminUser | undefined {
  return useApp((s) => s.db.adminUsers.find((a) => a.id === s.db.adminSessao));
}

/** Rótulo de trilha do autor: "Nome (Papel)". */
export function rotuloAutor(admin: AdminUser | undefined): string {
  return admin ? `${admin.nome} (${admin.papel})` : "—";
}

/** §70.3/§60.2 — bloqueio de nova publicação vigente enquanto houver incidente aberto
 *  com bloqueiaPublicacao. Aplicado em pesos de ordenação, catálogo e mural:
 *  "Violação de qualquer indicador-zero gera incidente com responsável nomeado e
 *  bloqueia nova publicação até correção". Liberação só pela fila de incidentes. */
export function bloqueioPublicacaoAtivo(incidentes: Incidente[]): boolean {
  return incidentes.some((i) => i.estado === "aberto" && i.bloqueiaPublicacao);
}

/** Texto canônico do bloqueio (reutilizado nos avisos visíveis das superfícies afetadas). */
export const TEXTO_BLOQUEIO_PUBLICACAO =
  "Publicação bloqueada: há incidente aberto com bloqueio de publicação vigente. A liberação ocorre somente após a correção confirmada pelo responsável nomeado, na fila de incidentes.";

/** Guard pós-hidratação: 404 estrutural (notFound) para rota sem permissão do papel.
 *  Usa verificarAcessoAdmin de shell.tsx, que aplica a matriz de papéis do menu lateral. */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const papel = useApp((s) => s.db.adminUsers.find((a) => a.id === s.db.adminSessao)?.papel ?? "");
  const autorizado = verificarAcessoAdmin(pathname, papel);
  if (!autorizado) notFound();
  return <>{children}</>;
}

/** Grava entrada imutável na trilha de ações (autor, data/hora, origem de rede, alvo, estados, motivo). */
export function gravarTrilha(
  add: AddFn,
  autor: string,
  alvo: string,
  estadoAnterior: string,
  estadoNovo: string,
  motivo: string
): void {
  add("trilha", {
    autor,
    dataHora: nowISO(),
    origemRede: "10.0.0.4 (rede interna — demo)",
    alvo,
    estadoAnterior,
    estadoNovo,
    motivo,
  });
}

/** Rodapé fixo obrigatório de interdições (AD-03 em diante) — redação canônica do PRD §4. */
export function RodapeInterdicoes() {
  return (
    <footer role="contentinfo" className="mt-8 border-t border-border pt-4">
      <p className="text-xs leading-relaxed text-muted-foreground">
        Nenhum painel exibe conteúdo de checklist, notas privadas, carteira de cliente próprio, endereço privado de
        cliente próprio, telefone/endereço de não-usuário, ou métrica individual de prontidão. Nenhum painel altera
        faixa de preço ou janela da profissional, suspende conta ou aplica punição por recusa, cancelamento ou nota,
        atribui profissional a serviço, registra jornada ou tempo por tarefa, monta código de pagamento ou exibe dado
        pessoal de não-usuário. A única exceção auditável é a alteração manual do nível de destaque.
      </p>
    </footer>
  );
}

/** Estado local persistido em localStorage (chaves exclusivas de demonstração). */
export function useLocalState<T>(chave: string, inicial: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [valor, setValor] = React.useState<T>(inicial);
  const [restaurado, setRestaurado] = React.useState(false);
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(chave);
      if (raw) setValor(JSON.parse(raw) as T);
    } catch {
      setValor(inicial);
    }
    setRestaurado(true);
  }, [chave]);
  const gravar = React.useCallback(
    (novo: T) => {
      setValor(novo);
      try {
        localStorage.setItem(chave, JSON.stringify(novo));
      } catch {
        // storage indisponível — mantém apenas em memória
      }
    },
    [chave]
  );
  const set = React.useCallback(
    (acao: React.SetStateAction<T>) => {
      const novo = typeof acao === "function" ? (acao as (prev: T) => T)(valor) : acao;
      gravar(novo);
    },
    [gravar, valor]
  );
  return restaurado ? [valor, set] : [inicial, set];
}

/** Formata classificação do catálogo para exibição. */
export function rotuloClassificacao(c: string): string {
  if (c === "rigido") return "Rígido";
  if (c === "avisavel") return "Avisável";
  if (c === "ordenavel") return "Ordenável";
  return c;
}
