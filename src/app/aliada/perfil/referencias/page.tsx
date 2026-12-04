"use client";

// A-42 — Referências pessoais: apenas o número declarado (2 a 3), com microcopy
// canônica. Zero nome, telefone, inicial, bairro e zero disparo a terceiros.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { Button, Caption, Card, CardTitle, FixedNotice, ScreenTitle, Stepper, toast } from "@/components/kit";
import { TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";

export default function ReferenciasPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();
  const [n, setN] = React.useState(0);
  const carregado = React.useRef(false);

  React.useEffect(() => {
    if (pro && !carregado.current) {
      setN(pro.referenciasCount ?? 0);
      carregado.current = true;
    }
  }, [pro]);

  if (!pro) return null;
  const proN = pro;

  function salvar() {
    useApp.getState().update("profissionais", proN.id, { referenciasCount: n });
    toast.sucesso(`Referências informadas: ${n}. A superfície pública mostra apenas o número.`);
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Referências</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Declaração opcional de que você possui referências pessoais. A plataforma registra exclusivamente o número.</Caption>

      <Card highlight="primary">
        <CardTitle>Quantas referências você possui?</CardTitle>
        <div className="mt-3 flex items-center gap-4">
          <Stepper label="Referências" value={n} onChange={setN} min={0} max={3} />
          <Caption>De 2 a 3 é o usual; 0 é válido e não reduz nada.</Caption>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          A superfície pública mostra apenas "{n} referências informadas".
        </p>
      </Card>

      <FixedNotice>{TXT.referencias}</FixedNotice>

      <Card>
        <CardTitle>O que nunca é coletado</CardTitle>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Nenhum nome, telefone, inicial ou bairro de terceiro</li>
          <li>Nenhum disparo de mensagem, SMS, e-mail ou link a terceiros</li>
          <li>A contagem nunca é pré-requisito de participação, de nível ou de posição na busca</li>
        </ul>
        <Caption className="mt-2">
          Se um contratante quiser verificar referências, solicita diretamente a você após o contato aberto pelo
          acordo; você encaminha por canal externo, sob sua responsabilidade.
        </Caption>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button onClick={salvar}>Salvar referências</Button>
      </div>
    </div>
  );
}
