"use client";

// A-44 — Política de cancelamento: texto estruturado livre; personalização é recurso
// pago e vira a cláusula 6 do acordo. Upsell neutro no LIVRE.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { Button, Caption, Card, CardTitle, FixedNotice, ScreenTitle, Textarea, UpsellNotice, toast } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";

export default function CancelamentoPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();
  const [texto, setTexto] = React.useState("");
  const carregado = React.useRef(false);

  React.useEffect(() => {
    if (pro && !carregado.current) {
      setTexto(pro.politicaCancelamento ?? "");
      carregado.current = true;
    }
  }, [pro]);

  if (!pro) return null;
  const proN = pro;
  const livre = proN.plano.id === "livre";

  function salvar() {
    useApp.getState().update("profissionais", proN.id, { politicaCancelamento: texto });
    toast.sucesso("Política de cancelamento salva. Ela vira a cláusula 6 do acordo.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Política de cancelamento</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Texto estruturado livre, definido por você. Na assinatura paga, a personalização vira a cláusula 6 do acordo.</Caption>

      <Card>
        <CardTitle>Sua política</CardTitle>
        <Caption className="mt-1">
          Exemplo de estrutura: aviso mínimo antes da janela; o que acontece com cancelamentos no mesmo dia; como
          vocês combinam reposição. Escreva no seu jeito.
        </Caption>
        <div className="mt-3">
          <Textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            className="min-h-[140px]"
            aria-label="Política de cancelamento"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button onClick={salvar}>Salvar política</Button>
          <Caption>Sua política atual entra nos acordos criados a partir de agora.</Caption>
        </div>
      </Card>

      <FixedNotice>
        A personalização da política de cancelamento é recurso da assinatura paga e vira a cláusula 6 do acordo. As
        cláusulas restantes permanecem travadas para as duas partes.
      </FixedNotice>

      {livre && (
        <UpsellNotice
          lista={[
            "personalização da política de cancelamento e das descrições operacionais do acordo",
            "link público de divulgação",
            "carteira ilimitada",
          ]}
        />
      )}
    </div>
  );
}
