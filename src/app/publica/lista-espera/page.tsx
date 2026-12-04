"use client";

// P-11 — Confirmação de lista de espera. Somente leitura: mostra o texto de
// confirmação e o resumo do pedido guardado na lista de espera (por id na query ou
// pelo registro mais recente da demonstração).
import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PublicShell } from "@/components/shell";
import { ScreenTitle, LegalFooter, Card, CardTitle, Caption, Badge, Button } from "@/components/kit";
import { useApp } from "@/lib/store";
import { dataBR } from "@/lib/utils";

export default function ListaEsperaPage() {
  return (
    <PublicShell>
      <React.Suspense fallback={<Card className="h-40" />}>
        <Conteudo />
      </React.Suspense>
      <LegalFooter />
    </PublicShell>
  );
}

function Conteudo() {
  const params = useSearchParams();
  return <ConteudoInterno id={params.get("id") ?? ""} />;
}

function ConteudoInterno({ id }: { id: string }) {
  const db = useApp((s) => s.db);
  // C81 — id informado e inexistente não exibe o resumo de outro registro: mostra estado explícito.
  // Sem id (acesso direto pela demonstração), o registro mais recente é exibido.
  const registro = id
    ? db.listaEspera.find((l) => l.id === id)
    : [...db.listaEspera].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))[0];
  const idNaoIdentificado = Boolean(id) && !registro;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <ScreenTitle>Lista de espera confirmada</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Confirmação do registro na lista de espera quando não há profissional compatível disponível agora.
        </Caption>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="ativo">Registro confirmado</Badge>
          {registro && <Caption>em {dataBR(registro.criadoEm)}</Caption>}
        </div>
        {idNaoIdentificado ? (
          <p className="text-sm text-foreground/90">
            Registro não identificado para este link. Confira o link recebido no e-mail de confirmação ou consulte a
            lista de espera no ZELO, em Pedidos em aberto. Nenhum dado de outro registro é exibido aqui.
          </p>
        ) : registro ? (
          <div className="rounded-lg border border-border bg-surface p-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Resumo do pedido</p>
            <p className="mt-1">{registro.resumo}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nenhum resumo de pedido foi encontrado nesta demonstração. A confirmação do seu registro chegou pelo canal
            onde o pedido foi feito.
          </p>
        )}
        <p className="text-sm text-foreground/90">
          Quando uma profissional compatível com o seu pedido ficar disponível na sua região, você recebe um e-mail —
          entre 8h e 20h. O envio desse e-mail pode ser desativado nas preferências de notificação do ZELO. Nenhum
          outro canal é usado e nenhuma mensagem é enviada a telefone.
        </p>
        <Caption>
          A lista de espera não cria prioridade artificial e não é ordenada por pagamento: a recomendação segue os
          mesmos critérios públicos da busca.
        </Caption>
      </Card>

      <Card className="space-y-3">
        <CardTitle>O que você pode fazer agora</CardTitle>
        <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
          <li>Consultar a lista de espera a qualquer momento no ZELO, em Pedidos em aberto.</li>
          <li>Cancelar a espera quando quiser, sem penalidade nem efeito sobre a conta.</li>
          <li>Fazer uma nova busca com critérios relaxados, se preferir não esperar.</li>
        </ul>
        <Link href="/zelo/entrar">
          <Button variant="secondary">Abrir o ZELO</Button>
        </Link>
      </Card>
    </div>
  );
}
