"use client";

// C-20 — Cidade e UF do contratante. Alteração segue com confirmação por e-mail
// (demonstração: mensagem informativa, sem envio real).
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Field, Input, toast , Skeleton } from "@/components/kit";
import { UFS } from "../_components/uf-lista";
import { useApp, useContratanteAtual } from "@/lib/store";

export default function CidadeUfPage() {
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();
  const [cidade, setCidade] = React.useState("");
  const [uf, setUf] = React.useState("");
  const [bairroBase, setBairroBase] = React.useState("");
  const [erro, setErro] = React.useState("");
  const carregado = React.useRef(false);

  // Sincroniza APÓS a hidratação: inicializar os estados a partir de `contratante`
  // antes dela deixava os campos vazios (e um salvar descuidado apagaria o valor).
  React.useEffect(() => {
    if (contratante && !carregado.current) {
      setCidade(contratante.cidade);
      setUf(contratante.uf);
      setBairroBase(contratante.bairroBase ?? "");
      carregado.current = true;
    }
  }, [contratante]);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const salvar = () => {
    if (!cidade.trim()) {
      setErro("Informe a cidade.");
      return;
    }
    if (!uf) {
      setErro("Selecione a UF.");
      return;
    }
    const patch = { cidade: cidade.trim(), uf, bairroBase: bairroBase.trim() || undefined };
    update("contratantes", contratante.id, patch);
    update("users", contratante.id, patch);
    setErro("");
    toast.sucesso("Cidade, UF e bairro-base atualizados. Enviaremos um link de confirmação ao seu e-mail.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Cidade e UF</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">A cidade é a referência inicial da busca; o bairro do imóvel detalha a distância.</Caption>
        </div>
        <Card className="space-y-3">
          <Field label="Cidade" required error={erro}>
            <Input value={cidade} onChange={(e) => setCidade(e.target.value)} />
          </Field>
          <Field label="UF" required>
            <select
              value={uf}
              onChange={(e) => setUf(e.target.value)}
              aria-label="UF"
              className="flex h-11 w-full rounded-lg border border-input bg-elevated px-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
            >
              <option value="">Selecione</option>
              {UFS.map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Bairro-base (opcional)" help="Referência da região onde você costuma contratar — cada imóvel tem o próprio bairro no cadastro do imóvel.">
            <Input value={bairroBase} onChange={(e) => setBairroBase(e.target.value)} />
          </Field>
          <Button onClick={salvar}>Salvar</Button>
        </Card>
        <Caption>Imóveis continuam com o próprio endereço; a alteração aqui não muda os pedidos em aberto nem os acordos existentes.</Caption>
      </div>
    </AppShell>
  );
}
