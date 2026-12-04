"use client";

// K68 TwoPersonApproval — aprovação conjunta de duas contas de topo (SuperAdmin)
// para criação de novo administrador de topo (PRD §6.6).
import * as React from "react";
import { Field, Select } from "@/components/kit";
import type { AdminUser } from "@/lib/types";

interface TwoPersonApprovalProps {
  admins: AdminUser[];
  aprovador1: string;
  aprovador2: string;
  onChange: (a1: string, a2: string) => void;
}

export function aprovacaoConjuntaValida(admins: AdminUser[], a1: string, a2: string): boolean {
  const topo = admins.filter((a) => a.papel === "SuperAdmin").map((a) => a.id);
  return a1.length > 0 && a2.length > 0 && a1 !== a2 && topo.includes(a1) && topo.includes(a2);
}

export function TwoPersonApproval({ admins, aprovador1, aprovador2, onChange }: TwoPersonApprovalProps) {
  const topo = admins.filter((a) => a.papel === "SuperAdmin");
  const opcoes = topo.map((a) => ({ value: a.id, label: `${a.nome} — SuperAdmin` }));
  const erros: string[] = [];
  if (!aprovador1) erros.push("Selecione o primeiro aprovador de topo.");
  if (!aprovador2) erros.push("Selecione o segundo aprovador de topo.");
  if (aprovador1 && aprovador2 && aprovador1 === aprovador2) erros.push("Os dois aprovadores precisam ser contas distintas.");
  if (aprovador1 && aprovador2 && aprovador1 !== aprovador2) {
    const p1 = topo.find((a) => a.id === aprovador1)?.papel;
    const p2 = topo.find((a) => a.id === aprovador2)?.papel;
    if (p1 !== "SuperAdmin" || p2 !== "SuperAdmin") erros.push("Os dois aprovadores precisam ser de topo (SuperAdmin).");
  }

  return (
    <div className="rounded-xl border border-primary/40 bg-primary-soft/40 p-4">
      <p className="font-heading text-base font-semibold">Aprovação conjunta de topo (K68)</p>
      <p className="mt-1 text-sm text-muted-foreground">
        A criação de novo administrador de topo exige a aprovação conjunta de duas contas existentes de topo. O
        provisionamento inicial criou exatamente 2 contas fundadoras, com segundo fator obrigatório.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Primeiro aprovador de topo" required>
          <Select
            value={aprovador1}
            onChange={(e) => onChange(e.target.value, aprovador2)}
            placeholder="Selecione"
            options={opcoes}
            aria-label="Primeiro aprovador de topo"
          />
        </Field>
        <Field label="Segundo aprovador de topo" required>
          <Select
            value={aprovador2}
            onChange={(e) => onChange(aprovador1, e.target.value)}
            placeholder="Selecione"
            options={opcoes}
            aria-label="Segundo aprovador de topo"
          />
        </Field>
      </div>
      {erros.length > 0 && (
        <ul className="mt-2 space-y-1" role="alert">
          {erros.map((e) => (
            <li key={e} className="text-sm text-destructive-texto">{e}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
