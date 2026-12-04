"use client";

// A-06 — Recusar: confirmação em um toque + motivo opcional privado.
// Extingue no ato. Zero penalidade. Não existe histórico de recusas nem contagem persistida.

import * as React from "react";
import { useRouter } from "next/navigation";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, Field, ListRow, StatusPill, Textarea, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { brl, dataBR, nowISO } from "@/lib/utils";
import { nomeJanela } from "@/components/aliada-blocos";
import { ChevronRight } from "lucide-react";

export default function RecusarPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Recusar</ScreenTitle>
<Caption className="mt-1.5 mb-6">Recuse com motivo registrado, sem penalidade e sem afetar seu perfil.</Caption>
      <RecusarInner />
    </AppShell>
  );
}

function RecusarInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();
  const router = useRouter();

  const sol = db.solicitacoes.find((s) => s.id === id && s.profissionalId === me?.id);
  if (!me || !sol) notFound();

  const contratante = db.contratantes.find((c) => c.id === sol.contratanteId);
  const [motivo, setMotivo] = React.useState("");
  const [recusando, setRecusando] = React.useState(false);

  const recusar = () => {
    setRecusando(true);
    update("solicitacoes", sol.id, { estado: "recusada", encerradoEm: nowISO() });
    // O motivo, se informado, é privado e usado apenas em estatística anônima agregada.
    // Não existe tabela ou histórico de recusas mantido por prazo longo.
    toast.sucesso("Solicitação recusada. Nenhuma penalidade aplicada.");
    router.push("/aliada/solicitacoes");
  };

  return (
    <div className="space-y-4">
        <Card className="space-y-2" highlight="primary">
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Recusar solicitação</CardTitle>
            <StatusPill estado={sol.estado} />
          </div>
          <p className="text-sm">
            {contratante?.nomeExibicao ?? "Contratante"} · {dataBR(sol.data)} · janela da {nomeJanela(sol.janela).toLowerCase()} · faixa pretendida {brl(sol.faixaPretendidaMin)} a {brl(sol.faixaPretendidaMax)}
          </p>
          <Caption>A recusa extingue esta transação no ato.</Caption>
        </Card>

        <Card className="space-y-3">
          <Field label="Motivo (opcional e privado)" help="Usado apenas em estatística anônima agregada. Ninguém recebe este texto.">
            <Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Opcional — não é obrigatório justificar." />
          </Field>
          <Button variant="danger" className="w-full" onClick={recusar} loading={recusando}>
            Recusar
          </Button>
        </Card>

        <Card className="space-y-2">
          <CardTitle>O que a recusa não faz</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Não gera penalidade financeira, bloqueio ou suspensão.</li>
            <li>• Não afeta nota, visibilidade, nível nem acesso futuro.</li>
            <li>• Não cria histórico de recusas nem contagem persistida de recusas.</li>
            <li>• Expirar a solicitação também é uma resposta válida, sem consequência.</li>
          </ul>
        </Card>

        <ListRow href={`/aliada/solicitacoes/${sol.id}`}>
          <span className="text-sm font-semibold">Voltar ao detalhe sem recusar</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
        </ListRow>
    </div>
  );
}
