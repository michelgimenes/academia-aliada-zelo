"use client";

// Z-04 — Cadastro completo de imóvel (§66.1) com validação.
// Ausências estruturais: zero campo de credencial de acesso e zero foto do imóvel.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, toast , Skeleton } from "@/components/kit";
import { useApp, useContratanteAtual } from "@/lib/store";
import { nowISO } from "@/lib/utils";
import { K } from "@/lib/constants";
import { ImovelForm, imovelVazio, validarImovel, type ImovelFormDados } from "../../_components/imovel-form";

export default function NovoImovelPage() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const contratante = useContratanteAtual();
  const [dados, setDados] = React.useState<ImovelFormDados>(imovelVazio());
  const [erros, setErros] = React.useState<Record<string, string>>({});

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const ativos = db.imoveis.filter((i) => i.contratanteId === contratante.id && i.ativo);

  const salvar = () => {
    const v = validarImovel(dados);
    setErros(v);
    if (Object.keys(v).length > 0) {
      toast.erro("Corrija os campos destacados antes de salvar.");
      return;
    }
    if (ativos.length >= K.imoveisPorContratante) {
      toast.erro(`Limite de ${K.imoveisPorContratante} imóveis ativos. Desative um imóvel antes de cadastrar outro.`);
      return;
    }
    const id = add("imoveis", { contratanteId: contratante.id, ...dados, criadoEm: nowISO() });
    toast.sucesso("Imóvel cadastrado.");
    router.push(`/zelo/imoveis/${id}`);
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Cadastrar imóvel</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">O retrato físico deste imóvel alimenta a busca. Endereço completo é usado apenas para chegar ao local.</Caption>
        </div>

        <Card className="space-y-2">
          <CardTitle>Imóveis ativos: {ativos.length} de {K.imoveisPorContratante}</CardTitle>
          <Caption>O cadastro nunca pede senha, código, chave, trinca ou foto do imóvel. A entrada é combinada direto com a profissional.</Caption>
        </Card>

        <ImovelForm dados={dados} setDados={setDados} erros={erros} onSalvar={salvar} onCancelar={() => router.push("/zelo/imoveis")} tituloSalvar="Salvar imóvel" />
      </div>
    </AppShell>
  );
}
