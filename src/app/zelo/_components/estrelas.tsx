"use client";

// K61 auxiliar — seletor de 1–5 estrelas com rótulo e aria-label
export function StarPicker({
  valor,
  onChange,
  rotulo,
}: {
  valor: number;
  onChange: (v: number) => void;
  rotulo: string;
}) {
  return (
    <div role="group" aria-label={rotulo} className="space-y-1">
      <p className="text-sm font-semibold">{rotulo}</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            aria-label={`${n} de 5`}
            aria-pressed={valor === n}
            className={
              "h-11 w-11 rounded-lg border text-lg font-bold transition-colors focus-visible:outline-2 focus-visible:outline-ring " +
              (valor >= n ? "border-warning bg-amber text-ink" : "border-border bg-elevated text-muted-foreground")
            }
          >
            ★
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {valor === 0 ? "Toque nas estrelas para avaliar." : `${valor} de 5`}
      </p>
    </div>
  );
}
