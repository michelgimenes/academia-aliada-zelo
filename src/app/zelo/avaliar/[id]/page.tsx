"use client";

// Z-24 — Avaliação cega contratante → profissional (K61). Notas de pontualidade,
// qualidade e comunicação (1–5) + comentário opcional. A orientação sobre atrasos
// por portaria, elevador e trânsito é informativa e não altera o sentido da nota.
// Publicação cega: só quando ambas as partes avaliarem, ou 7 dias após o envio.
import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Card, CardTitle, Caption, EmptyState, FixedNotice, Button, toast, ScreenTitle } from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { addDays, dataBR, dataHoraBR, nowISO } from "@/lib/utils";
import { BlindReviewForm } from "@/app/zelo/_components/kit-extra";

export default function AvaliarPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  const acordo = db.acordos.find((a) => a.id === params?.id);
  const minhaAvaliacao = acordo ? db.avaliacoes.find((a) => a.acordoId === acordo.id && a.autorRole === "contratante") : undefined;
  const avaliacaoProfissional = acordo ? db.avaliacoes.find((a) => a.acordoId === acordo.id && a.autorRole === "profissional") : undefined;

  const [pontualidade, setPontualidade] = React.useState(0);
  const [qualidade, setQualidade] = React.useState(0);
  const [comunicacao, setComunicacao] = React.useState(0);
  const [comentario, setComentario] = React.useState("");
  const [enviando, setEnviando] = React.useState(false);

  if (!acordo || (contratante && acordo.contratanteId !== contratante.id)) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Avaliar profissional</ScreenTitle>
        <EmptyState titulo="Acordo não encontrado" texto="Este acordo não existe ou pertence a outra conta." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const pro = db.profissionais.find((p) => p.id === acordo.profissionalId);
  const concluido = acordo.estado === "concluido" || acordo.estado === "avaliado";

  if (!concluido) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Avaliar profissional</ScreenTitle>
        <EmptyState
          titulo="Avaliação indisponível"
          texto="A avaliação cega fica disponível após a conclusão do atendimento — por declaração bilateral ou pela conclusão automática 24 horas após o fim da janela."
          acao={{ href: `/zelo/atendimento/${acordo.id}`, label: "Abrir atendimento" }}
        />
      </AppShell>
    );
  }

  if (minhaAvaliacao) {
    return (
      <AppShell app="zelo">
        <div className="mx-auto max-w-2xl space-y-4">
          <ScreenTitle className="mb-6">Avaliação registrada</ScreenTitle>
          <Card className="space-y-2">
            <p className="text-sm">
              Registrada em {dataHoraBR(minhaAvaliacao.criadoEm)} ·{" "}
              {minhaAvaliacao.publicadaEm ? `publicada em ${dataBR(minhaAvaliacao.publicadaEm)}` : `publicação cega prevista para ${dataBR(addDays(minhaAvaliacao.criadoEm, K.avaliacaoCegaDias))}, ou antes, se a profissional também avaliar.`}
            </p>
            <Caption>O que você escreveu só se torna público com a publicação cega. Nenhum dado seu é mostrado antes disso.</Caption>
            <Button variant="secondary" onClick={() => router.push(`/zelo/atendimento/${acordo.id}`)}>Voltar ao atendimento</Button>
          </Card>
        </div>
      </AppShell>
    );
  }

  const enviar = () => {
    if (pontualidade === 0 || qualidade === 0 || comunicacao === 0) {
      toast.erro("Informe as três notas antes de enviar.");
      return;
    }
    setEnviando(true);
    const criadoEm = nowISO();
    const publicaDireto = !!avaliacaoProfissional;
    add("avaliacoes", {
      acordoId: acordo.id,
      autorId: db.sessao?.userId ?? "",
      autorRole: "contratante" as const,
      alvoId: acordo.profissionalId,
      pontualidade,
      qualidade,
      comunicacao,
      comentario: comentario.trim(),
      publicadaEm: publicaDireto ? criadoEm : undefined,
      criadoEm,
    });
    if (publicaDireto) {
      update("acordos", acordo.id, { estado: "avaliado" });
      // C87 — a avaliação do PRIMEIRO avaliador também se torna pública na paridade;
      // sem isto, ela permanecia em publicação cega indefinidamente.
      useApp.getState().updateWhere(
        "avaliacoes",
        (av) => av.acordoId === acordo.id && av.autorRole === "profissional" && !av.publicadaEm,
        { publicadaEm: criadoEm }
      );
    }
    setEnviando(false);
    toast.sucesso(publicaDireto ? "Avaliação registrada e publicada (ambas as partes já avaliaram)." : "Avaliação registrada. Ela se torna pública quando a profissional avaliar, ou em 7 dias.");
    router.push(`/zelo/atendimento/${acordo.id}`);
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Avaliar {pro?.nomeExibicao ?? "profissional"}</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Atendimento concluído em {dataBR(acordo.declaracaoConclusao.momento ?? acordo.data)}.</Caption>
        </div>

        <FixedNotice>
          Avaliação cega: você avalia a profissional e ela avalia você. Cada texto só se torna público quando as duas partes avaliarem, ou {K.avaliacaoCegaDias} dias após o envio. Nenhuma nota ou comentário aparece antes disso.
        </FixedNotice>

        <Card className="space-y-4">
          <BlindReviewForm
            pontualidade={pontualidade}
            qualidade={qualidade}
            comunicacao={comunicacao}
            comentario={comentario}
            onNota={(campo, v) => {
              if (campo === "pontualidade") setPontualidade(v);
              if (campo === "qualidade") setQualidade(v);
              if (campo === "comunicacao") setComunicacao(v);
            }}
            onComentario={setComentario}
            onEnviar={enviar}
            enviando={enviando}
          />
        </Card>

        <Caption>
          As notas alimentam a média pública da profissional apenas quando houver três ou mais avaliações; abaixo disso, nada é exibido e a ordenação usa valor neutro. Avaliar ou não avaliar não gera penalidade para ninguém.
        </Caption>
      </div>
    </AppShell>
  );
}
