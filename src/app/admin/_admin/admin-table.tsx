"use client";

// K65 AdminTable — tabela semântica densa com ordenação estável simples por coluna.
// Nunca exibe dados proibidos (a seleção de colunas é responsabilidade de cada tela).
import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ColunaAdmin<T> {
  key: string;
  label: string;
  /** Valor usado na ordenação (padrão: campo homônimo da linha). */
  valor?: (row: T) => string | number;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

interface AdminTableProps<T> {
  colunas: ColunaAdmin<T>[];
  linhas: T[];
  ariaLabel: string;
  ordenacaoInicial?: { key: string; dir: "asc" | "desc" } | null;
  /** Rola verticalmente quando a lista é longa. */
  rolar?: boolean;
  textoVazio?: string;
  onLinhaClick?: (row: T) => void;
  /** Legenda acessível opcional acima da tabela. */
  legenda?: string;
}

export function AdminTable<T extends { id: string }>({
  colunas,
  linhas,
  ariaLabel,
  ordenacaoInicial = null,
  rolar,
  textoVazio = "Nenhum registro no momento.",
  onLinhaClick,
  legenda,
}: AdminTableProps<T>) {
  const [ordem, setOrdem] = React.useState<{ key: string; dir: "asc" | "desc" } | null>(ordenacaoInicial);

  const linhasOrdenadas = React.useMemo(() => {
    if (!ordem) return linhas;
    const col = colunas.find((c) => c.key === ordem.key);
    const valorDe = (r: T): string | number => {
      if (col?.valor) return col.valor(r);
      const v = (r as unknown as Record<string, unknown>)[ordem.key];
      return typeof v === "number" ? v : String(v ?? "");
    };
    // Array.prototype.sort é estável: empates preservam a ordem original.
    return [...linhas].sort((a, b) => {
      const va = valorDe(a);
      const vb = valorDe(b);
      const cmp =
        typeof va === "number" && typeof vb === "number"
          ? va - vb
          : String(va).localeCompare(String(vb), "pt-BR", { numeric: true });
      return ordem.dir === "asc" ? cmp : -cmp;
    });
  }, [linhas, ordem, colunas]);

  const alternar = (key: string) => {
    setOrdem((atual) => {
      if (!atual || atual.key !== key) return { key, dir: "asc" };
      if (atual.dir === "asc") return { key, dir: "desc" };
      return null;
    });
  };

  return (
    // AD-32 (WCAG 1.4.4/2.1.1) — em zoom de 200% (ou viewport estreito) as colunas que
    // não couberem passam a rolar horizontalmente DENTRO da tabela (antes: cortadas por
    // overflow-hidden e inalcançáveis). A região é focalizável por teclado (tabIndex) e
    // nomeada, para que a rolagem também seja operável sem mouse.
    <div
      className={cn(
        "overflow-x-auto rounded-xl border border-border bg-elevated",
        rolar && "max-h-96 overflow-y-auto"
      )}
      tabIndex={0}
      role="region"
      aria-label={legenda ?? ariaLabel}
    >
      <table className="w-full text-sm">
        <caption className="sr-only">{legenda ?? ariaLabel}</caption>
        <thead className="sticky top-0 bg-surface">
          <tr>
            {colunas.map((c) => {
              const ativa = ordem?.key === c.key;
              const estadoSort = ativa ? (ordem?.dir === "asc" ? "ascending" : "descending") : undefined;
              const estadoRotulo = ativa ? (ordem?.dir === "asc" ? " — crescente" : " — decrescente") : "";
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={estadoSort}
                  className={cn("border-b border-border px-3 py-2 text-left", c.className)}
                >
                  <button
                    onClick={() => alternar(c.key)}
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold uppercase tracking-wide focus-visible:outline-2 focus-visible:outline-ring",
                      ativa ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    )}
                    aria-label={`Ordenar por ${c.label}${estadoRotulo}`}
                  >
                    {c.label}
                    {ativa ? (
                      ordem?.dir === "asc" ? (
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                      )
                    ) : (
                      <ArrowUpDown className="h-3.5 w-3.5 opacity-50" aria-hidden />
                    )}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {linhasOrdenadas.length === 0 ? (
            <tr>
              <td colSpan={colunas.length} className="px-3 py-6 text-center text-sm text-muted-foreground">
                {textoVazio}
              </td>
            </tr>
          ) : (
            linhasOrdenadas.map((l) => (
              <tr
                key={l.id}
                onClick={onLinhaClick ? () => onLinhaClick(l) : undefined}
                onKeyDown={onLinhaClick ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onLinhaClick(l);
                  }
                } : undefined}
                tabIndex={onLinhaClick ? 0 : undefined}
                className={cn(
                  "border-b border-border/60 last:border-b-0",
                  onLinhaClick && "cursor-pointer hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                )}
              >
                {colunas.map((c) => (
                  <td key={c.key} className={cn("px-3 py-2 align-middle", c.className)}>
                    {c.render ? c.render(l) : String((l as unknown as Record<string, unknown>)[c.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
