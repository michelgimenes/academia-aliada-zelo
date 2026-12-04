"use client";

// A-53 — Avaliar contratante: acordo concluído elegível, três dimensões
// profissional→contratante (clareza do escopo, respeito, cumprimento do combinado
// de pagamento), comentário opcional, orientação sobre atraso de portaria/trânsito
// e publicação cega (simultânea ou 7 dias).
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  EmptyState,
  Field,
  FixedNotice,
  ScreenTitle,
  SectionTitle,
  Select,
  Textarea,
  toast,
} from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { Estrelas } from "../../_kit4b/compartilhado";
import { addDays, dataBR } from "@/lib/utils";
import type { Acordo } from "@/lib/types";

export default function AvaliarContratantePage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();
  const add = useApp((s) => s.add);

  const [acordoId, setAcordoId] = React.useState<string>("");
  const [clareza, setClareza] = React.useState(0);
  const [respeito, setRespeito] = React.useState(0);
  const [pagamento, setPagamento] = React.useState(0);
  const [comentario, setComentario] = React.useState("");
  const [erro, setErro] = React.useState("");

  const profissionalId = pro?.id ?? "";
  const hoje = new Date().toISOString().slice(0, 10);

  const elegiveis = db.acordos
    .filter((a) => a.profissionalId === profissionalId && ["concluido", "avaliado"].includes(a.estado))
    .filter((a) => {
      const momento = a.declaracaoConclusao.momento ?? a.data;
      return addDays(momento, K.avaliacaoCegaDias) >= hoje;
    })
    .filter((a) => !db.avaliacoes.some((av) => av.acordoId === a.id && av.autorRole === "profissional" && av.autorId === profissionalId));

  const acordoSelecionado: Acordo | undefined = elegiveis.find((a) => a.id === acordoId) ?? elegiveis[0];

  React.useEffect(() => {
    if (!acordoId && elegiveis[0]) setAcordoId(elegiveis[0].id);
  }, [acordoId, elegiveis]);

  if (!pro) return null;

  function salvar() {
    if (!acordoSelecionado) return;
    if (clareza === 0 || respeito === 0 || pagamento === 0) {
      setErro("Dê estrelas às três dimensões antes de enviar.");
      return;
    }
    const jaAvaliadaPeloContratante = db.avaliacoes.some(
      (av) => av.acordoId === acordoSelecionado.id && av.autorRole === "contratante"
    );
    add("avaliacoes", {
      acordoId: acordoSelecionado.id,
      autorId: profissionalId,
      autorRole: "profissional",
      alvoId: acordoSelecionado.contratanteId,
      // As três dimensões abaixo só têm significado na direção contratante → profissional.
      pontualidade: 0,
      qualidade: 0,
      comunicacao: 0,
      clarezaEscopo: clareza,
      respeito,
      cumprimentoPagamento: pagamento,
      comentario: comentario.trim(),
      publicadaEm: jaAvaliadaPeloContratante ? new Date().toISOString() : undefined,
      criadoEm: new Date().toISOString(),
    });
    if (jaAvaliadaPeloContratante) {
      // C87 — a avaliação do PRIMEIRO avaliador (contratante) também se torna pública
      // na paridade; sem isto, ela permanecia em publicação cega indefinidamente.
      useApp.getState().updateWhere(
        "avaliacoes",
        (av) => av.acordoId === acordoSelecionado.id && av.autorRole === "contratante" && !av.publicadaEm,
        { publicadaEm: new Date().toISOString() }
      );
    }
    toast.sucesso(
      jaAvaliadaPeloContratante
        ? "Avaliação registrada e publicada: ambas as partes já avaliaram este acordo."
        : `Avaliação registrada em publicação cega: fica pública quando o contratante também avaliar, ou em ${K.avaliacaoCegaDias} dias.`
    );
    router.push("/aliada/avaliacoes");
  }

  if (elegiveis.length === 0) {
    return (
      <div className="space-y-4">
        <ScreenTitle className="mb-6">Avaliar contratante</ScreenTitle>
        <EmptyState
          titulo="Nenhum acordo elegível agora"
          texto="Só é possível avaliar após acordo no estado Concluído, dentro do prazo de 7 dias da conclusão, e uma única vez por acordo. Compromissos com clientes próprios não geram avaliação."
          acao={{ label: "Ver minhas avaliações", href: "/aliada/avaliacoes" }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Avaliar contratante</ScreenTitle>
      <Caption className="mt-1.5 mb-6">
        Avaliação cega: as notas ficam públicas quando ambas as partes avaliam o mesmo acordo, ou quando o prazo de
        {` ${K.avaliacaoCegaDias} dias`} encerra. Nenhuma das partes vê a avaliação da outra antes da publicação.
      </Caption>

      <SectionTitle>Acordo elegível</SectionTitle>
      <Card>
        <Field label="Acordo concluído">
          <Select
            options={elegiveis.map((a) => ({
              value: a.id,
              label: `${a.id} · ${dataBR(a.data)} · ${a.clausula2Descricao.slice(0, 40)}…`,
            }))}
            value={acordoSelecionado?.id ?? ""}
            onChange={(e) => {
              setAcordoId(e.target.value);
              setClareza(0);
              setRespeito(0);
              setPagamento(0);
              setComentario("");
              setErro("");
            }}
            aria-label="Acordo concluído a avaliar"
          />
        </Field>
        {acordoSelecionado && (
          <Caption className="mt-2">
            Concluído em {dataBR(acordoSelecionado.declaracaoConclusao.momento ?? acordoSelecionado.data)}. Uma
            avaliação por acordo, dentro do prazo de {K.avaliacaoCegaDias} dias.
          </Caption>
        )}
      </Card>

      <SectionTitle>Suas três dimensões sobre a contratante</SectionTitle>
      <div className="space-y-2">
        <Estrelas valor={clareza} onChange={setClareza} rotulo="Clareza do escopo" />
        <Estrelas valor={respeito} onChange={setRespeito} rotulo="Respeito" />
        <Estrelas valor={pagamento} onChange={setPagamento} rotulo="Cumprimento do combinado de pagamento" />
      </div>
      {erro && <p className="text-sm text-destructive-texto" role="alert">{erro}</p>}

      <Card>
        <CardTitle>Comentário opcional</CardTitle>
        <div className="mt-3">
          <Field label="Comentário">
            <Textarea value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={400} aria-label="Comentário da avaliação" />
          </Field>
          <Caption className="mt-1">Opcional. Passa por moderação: crítica legítima nunca é removida a pedido.</Caption>
        </div>
      </Card>

      <FixedNotice>
        Sobre atrasos: atraso decorrente de liberação na portaria, de trânsito ou de condição do imóvel não é atributo
        de qualidade. Avalie aqui clareza do escopo, respeito e cumprimento do combinado de pagamento — não existe
        avaliação de disponibilidade, de aceite ou de tempo de resposta.
      </FixedNotice>

      <Button onClick={salvar}>Enviar avaliação</Button>
    </div>
  );
}
