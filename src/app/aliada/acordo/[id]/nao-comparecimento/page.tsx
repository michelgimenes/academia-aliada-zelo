"use client";

// A-15 — Não comparecimento: declarar + contestação em 48 horas (simulação do contestador no demo).
// Estado terminal sem efeito de reputação.

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, FixedNotice, ListRow, Modal, StateTimeline, StatusPill, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataBR, dataHoraBR, nowISO } from "@/lib/utils";
import { nomeJanela } from "@/components/aliada-blocos";
import { ChevronRight } from "lucide-react";

export default function NaoComparecimentoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Não comparecimento</ScreenTitle>
<Caption className="mt-1.5 mb-6">Registro declaratório de não comparecimento e da cobrança combinada.</Caption>
      <NaoComparecimentoInner />
    </AppShell>
  );
}

function NaoComparecimentoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();

  const acordo = db.acordos.find((a) => a.id === id && a.profissionalId === me?.id);
  if (!me || !acordo) notFound();

  const contratante = db.contratantes.find((c) => c.id === acordo.contratanteId);
  const nc = acordo.naoComparecimento;
  const [modalDeclarar, setModalDeclarar] = React.useState(false);
  const [modalContestar, setModalContestar] = React.useState(false);

  const declarar = () => {
    update("acordos", acordo.id, {
      estado: "nao_comparecimento",
      naoComparecimento: { declaradoPor: "profissional", momento: nowISO() },
    });
    setModalDeclarar(false);
    toast.sucesso("Não comparecimento declarado. A outra parte pode contestar em até 48 horas.");
  };

  const simularContestacao = () => {
    if (!nc) return;
    update("acordos", acordo.id, {
      naoComparecimento: { ...nc, contestadoPor: "contratante" },
    });
    setModalContestar(false);
    toast.sucesso("Contestação registrada pela contraparte (demo).");
  };

  return (
    <div className="space-y-4">
        <Card className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Caption>Sessão de {dataBR(acordo.data)} · janela da {nomeJanela(acordo.janela).toLowerCase()} · {contratante?.nomeExibicao ?? "Contratante"}</Caption>
            </div>
            <StatusPill estado={acordo.estado} />
          </div>
        </Card>

        {!nc ? (
          <Card className="space-y-3">
            <CardTitle>Declarar</CardTitle>
            <p className="text-sm text-muted-foreground">
              Declare quando a outra parte não comparecer à sessão combinada. A declaração é confirmada pela outra parte ou, sem contestação em 48 horas, o estado terminal se aplica.
            </p>
            <Button className="w-full" onClick={() => setModalDeclarar(true)}>Declarar não comparecimento</Button>
          </Card>
        ) : (
          <>
            <Card className="space-y-3">
              <CardTitle>Registro atual</CardTitle>
              <StateTimeline
                eventos={[
                  { rotulo: `Declarado por ${nc.declaradoPor === "profissional" ? "profissional" : "contratante"}`, quando: dataHoraBR(nc.momento) },
                  ...(nc.contestadoPor
                    ? [{ rotulo: `Contestado por ${nc.contestadoPor === "profissional" ? "profissional" : "contratante"}`, quando: dataHoraBR(nc.momento) }]
                    : [{ rotulo: "Contestação disponível por 48 horas após a declaração", quando: undefined }]),
                ]}
              />
              {!nc.contestadoPor && (
                <Button variant="secondary" className="w-full" onClick={() => setModalContestar(true)}>
                  Simular contestação da contraparte (demo)
                </Button>
              )}
            </Card>

            <FixedNotice>
              Estado terminal. Aplica-se a política civil combinada entre as partes — a mesma que vocês escreveram na cláusula 6 do acordo — sem efeito de reputação para nenhuma das partes.
            </FixedNotice>
          </>
        )}

        <Card className="space-y-2">
          <CardTitle>O que este registro não faz</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Não gera sanção de conta para nenhuma das partes.</li>
            <li>• Não altera nota, visibilidade, nível nem acesso futuro.</li>
            <li>• A plataforma não cobra, não multa e não decide quem deve pagar.</li>
          </ul>
        </Card>

        <ListRow href={`/aliada/acordo/${acordo.id}`}>
          <span className="text-sm font-semibold">Voltar ao acordo digital</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
        </ListRow>

        <Modal
          open={modalDeclarar}
          onClose={() => setModalDeclarar(false)}
          titulo="Declarar não comparecimento"
          actions={
            <>
              <Button variant="secondary" onClick={() => setModalDeclarar(false)}>Voltar</Button>
              <Button onClick={declarar}>Confirmar declaração</Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">
            A declaração entra como registro do ocorrido. A outra parte pode contestar em até 48 horas. Sem contestação nesse prazo, o estado terminal se aplica, com a política civil combinada entre as partes.
          </p>
        </Modal>

        <Modal
          open={modalContestar}
          onClose={() => setModalContestar(false)}
          titulo="Contestação da contraparte"
          actions={
            <>
              <Button variant="secondary" onClick={() => setModalContestar(false)}>Fechar</Button>
              <Button onClick={simularContestacao}>Registrar contestação</Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">
            Na demonstração, este botão registra a contestação que, na plataforma real, é feita pela outra parte em até 48 horas após a declaração.
          </p>
        </Modal>
    </div>
  );
}
