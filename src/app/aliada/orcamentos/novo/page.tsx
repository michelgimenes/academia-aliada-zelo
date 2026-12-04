"use client";

// A-30 — Seletor de modo: Simplificado (5–7 campos) ou Detalhado (adaptativo).
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Button, Caption, Card, CardTitle, ScreenTitle } from "@/components/kit";
import { Calculator, ListChecks } from "lucide-react";

export default function NovoOrcamentoPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const router = useRouter();

  return (
    <div className="space-y-4">
      <ScreenTitle>Novo orçamento</ScreenTitle>
      <Caption className="mt-1.5 mb-6">
        Todo resultado é faixa mínima–máxima, sempre editável. A plataforma não impõe piso nem teto e não sugere
        valor de mercado por bairro.
      </Caption>

      <div className="grid gap-3 md:grid-cols-2">
        <Card highlight="primary" className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-soft text-primary" aria-hidden>
              <Calculator className="h-6 w-6" />
            </div>
            <CardTitle className="mt-3">Simplificado</CardTitle>
            <Caption className="mt-1">
              De 5 a 7 campos: tipo de limpeza ou serviços secundários, porte aproximado, principais extras e custos
              operacionais. As horas são informadas diretamente por você, sem derivar da tabela.
            </Caption>
          </div>
          <Button onClick={() => router.push("/aliada/orcamentos/novo/simplificado")}>Começar no simplificado</Button>
        </Card>

        <Card highlight="primary" className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-soft text-primary" aria-hidden>
              <ListChecks className="h-6 w-6" />
            </div>
            <CardTitle className="mt-3">Detalhado</CardTitle>
            <Caption className="mt-1">
              Campos adaptativos: só aparecem os blocos pertinentes aos serviços escolhidos, em 3 a 4 perguntas por
              tela. Orça jardinagem sem ver quantidade de boxes nem tipo de piso.
            </Caption>
          </div>
          <Button onClick={() => router.push("/aliada/orcamentos/novo/detalhado")}>Começar no detalhado</Button>
        </Card>
      </div>
    </div>
  );
}
