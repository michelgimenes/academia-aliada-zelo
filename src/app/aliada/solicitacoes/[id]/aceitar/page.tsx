"use client";

// A-04 — Aceitar e propor: resumo do que será confirmado + DualMoneyRange pré-preenchida.
// Enviar proposta cria a conversa (se não houver) e marca a solicitação como aceita.
// O aceite NÃO confirma o acordo unilateralmente: aguarda o contratante.
// Botão de demonstração converte a solicitação em acordo (Acordo + Pagamento + Lista privada derivada).

import * as React from "react";
import { useRouter } from "next/navigation";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, DualMoneyRange, Field, FixedNotice, Input, ListRow, StatusPill, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { cat } from "@/lib/catalog";
import { brl, dataBR, nowISO, uid } from "@/lib/utils";
import type { Acordo, ChecklistItem, Mensagem, Pagamento } from "@/lib/types";
import type { Contraproposta } from "@/app/zelo/_components/pedido";
import { escopoLinhas, nomeJanela, ROTULOS_PRIORIDADE } from "@/components/aliada-blocos";

const MEIO_LABEL: Record<string, string> = {
  pix: "Pix",
  dinheiro: "Dinheiro",
  transferencia: "Transferência bancária",
  maquininha: "Cartão na maquininha",
};

// Checklist inicial do acordo (A-04): 2 alertas genéricos + prioritários do escopo +
// secundários declarados + uma nota privada. Estrutura de seções do PRD §41.2.
function itensChecklistInicial(escopo: Acordo["escopo"], prioridades: Acordo["prioridades"]): ChecklistItem[] {
  const itens: ChecklistItem[] = [
    { id: uid("it"), descricao: "Combinar a chegada com a portaria ou com o contratante", secao: "alertas", marcado: false },
    { id: uid("it"), descricao: "Confirmar produtos com restrição e equipamentos disponíveis no imóvel", secao: "alertas", marcado: false },
  ];
  for (const [k, v] of Object.entries(prioridades)) {
    if (v === "secundario")
      itens.push({ id: uid("it"), descricao: `${ROTULOS_PRIORIDADE[k] ?? k} — secundário`, secao: "secundarios", marcado: false });
  }
  for (const it of escopo) {
    itens.push({ id: uid("it"), descricao: escopoLinhas([it])[0], secao: "prioritarios", marcado: false });
  }
  itens.push({ id: uid("it"), descricao: "Lembretes próprios desta sessão", secao: "notas", marcado: false });
  return itens;
}

export default function AceitarSolicitacaoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Aceitar e propor</ScreenTitle>
<Caption className="mt-1.5 mb-6">Confirme data e janela e registre o valor combinado do serviço.</Caption>
      <AceitarSolicitacaoInner />
    </AppShell>
  );
}

function AceitarSolicitacaoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();
  const router = useRouter();

  const sol = db.solicitacoes.find((s) => s.id === id && s.profissionalId === me?.id);
  if (!me || !sol) notFound();

  const contratante = db.contratantes.find((c) => c.id === sol.contratanteId);
  const imovel = db.imoveis.find((i) => i.id === sol.imovelId);
  const conversa = db.conversas.find((c) => c.solicitacaoId === sol.id);

  // C112 (N5) — valor combinado único como caminho padrão da proposta. O campo primário
  // pré-preenche com o PONTO MÉDIO da faixa pretendida; registrar faixa é excepcional e
  // exige confirmação explícita. O acordo nasce, por padrão, com min = max.
  const pontoMedio =
    sol.faixaPretendidaMax > 0 || sol.faixaPretendidaMin > 0
      ? Math.round(((sol.faixaPretendidaMin + sol.faixaPretendidaMax) / 2) * 100) / 100
      : 0;
  const [valorUnico, setValorUnico] = React.useState<number | undefined>(pontoMedio > 0 ? pontoMedio : undefined);
  const [modoFaixa, setModoFaixa] = React.useState(false);
  const [confirmaFaixa, setConfirmaFaixa] = React.useState(false);
  const [min, setMin] = React.useState<number | undefined>(sol.faixaPretendidaMin);
  const [max, setMax] = React.useState<number | undefined>(sol.faixaPretendidaMax);
  const erroFaixa = modoFaixa && min !== undefined && max !== undefined && min > max ? "O mínimo não pode ser maior que o máximo." : undefined;

  const valores = modoFaixa
    ? { min: min ?? sol.faixaPretendidaMin, max: max ?? sol.faixaPretendidaMax }
    : { min: valorUnico ?? pontoMedio, max: valorUnico ?? pontoMedio };
  const erroValorUnico = !modoFaixa && (valorUnico ?? pontoMedio) <= 0 ? "Informe o valor combinado do serviço." : undefined;
  const podeEnviar = modoFaixa ? !erroFaixa && confirmaFaixa : !erroValorUnico && valores.min > 0;
  const [enviando, setEnviando] = React.useState(false);

  const escopo: { codigo: string; quantidade: number; subRespostas?: Record<string, string | number> }[] = [
    ...(sol.servicoA ? [{ codigo: sol.servicoA, quantidade: 1 }] : []),
    ...sol.extrasB,
    ...sol.extrasC,
    ...sol.servicosE,
  ];

  const jaRespondida = ["aceita", "convertida"].includes(sol.estado);

  const enviarProposta = () => {
    if (erroFaixa || erroValorUnico || jaRespondida || !podeEnviar) return;
    setEnviando(true);
    const agora = nowISO();
    const texto = modoFaixa
      ? `Proposta enviada por ${me.nomeExibicao}: ${dataBR(sol.data)}, janela da ${nomeJanela(sol.janela).toLowerCase()}, faixa de ${brl(valores.min)} a ${brl(valores.max)}. Aguardando seu aceite.`
      : `Proposta enviada por ${me.nomeExibicao}: ${dataBR(sol.data)}, janela da ${nomeJanela(sol.janela).toLowerCase()}, valor combinado de ${brl(valores.min)}. Aguardando seu aceite.`;
    const mensagem: Mensagem = { id: uid("m"), conversaId: "", autorId: me.id, texto, criadoEm: agora };
    if (conversa) {
      update("conversas", conversa.id, { mensagens: [...conversa.mensagens, mensagem] });
    } else {
      add("conversas", {
        solicitacaoId: sol.id,
        parteA: me.id,
        parteB: sol.contratanteId,
        somenteLeitura: false,
        mensagens: [mensagem],
        criadoEm: agora,
      });
    }
    update("solicitacoes", sol.id, { estado: "aceita" });
    // C86 — a proposta da profissional grava o objeto estruturado que a ponta do
    // contratante lê (Z-15). Sem isto, o estado "aceita" não tinha controle de
    // confirmação no contratante e nunca convertia em acordo.
    const proposta: Contraproposta = {
      rodada: Math.max(1, sol.rodadasContraproposta),
      data: sol.data,
      janela: sol.janela,
      faixaMin: valores.min,
      faixaMax: valores.max,
      mensagem: texto,
      momento: agora,
    };
    update("solicitacoes", sol.id, { contraproposta: proposta } as unknown as Record<string, unknown>);
    toast.sucesso("Proposta enviada. Sua proposta aguarda o aceite do contratante.");
    router.push(`/aliada/solicitacoes/${sol.id}`);
  };

  const meio = MEIO_LABEL[me.pagamento.meios[0] ?? "pix"] ?? "Pix";

  const simularAceiteContratante = () => {
    const agora = nowISO();
    const vMin = valores.min;
    const vMax = valores.max;

    const descricao = sol.servicoA
      ? `${cat(sol.servicoA)?.nome ?? sol.servicoA}` +
        (escopo.length > 1 ? ` com extras: ${escopoLinhas(escopo.slice(1)).join("; ")}` : "") +
        ` — ${sol.retrato.areaM2} m², janela da ${nomeJanela(sol.janela).toLowerCase()}.`
      : `Serviço secundário: ${escopoLinhas(escopo).join("; ")}.`;

    const acordoId = add("acordos", {
      solicitacaoId: sol.id,
      contratanteId: sol.contratanteId,
      profissionalId: me.id,
      imovelId: sol.imovelId,
      versao: 1,
      estado: "confirmado",
      clausula2Descricao: descricao,
      clausula6Texto: me.politicaCancelamento,
      data: sol.data,
      janela: sol.janela,
      duracaoEstimada: sol.duracaoPretendida,
      valorTotalMin: vMin,
      valorTotalMax: vMax,
      meioPagamento: meio,
      escopo,
      prioridades: sol.prioridades,
      aceiteContratante: {
        parte: "contratante",
        dataHora: agora,
        origemRede: "192.168.0.22",
        aparelho: "Aparelho do contratante (demonstração)",
        versao: "v1",
        resumo: "sha256:demo0001",
        codigo: "000000",
      },
      declaracaoConclusao: { por: [] },
      criadoEm: agora,
      historicoVersoes: [],
    } as unknown as Acordo) as string;

    const pagamento: Omit<Pagamento, "id"> = {
      acordoId,
      estado: "aguardando",
      valorMin: vMin,
      valorMax: vMax,
      chavePix: me.pagamento.chave,
      meioPagamento: meio,
      criadoEm: agora,
    };
    add("pagamentos", pagamento);

    add("checklistAcordo", {
      acordoId,
      itens: itensChecklistInicial(escopo, sol.prioridades),
    });

    if (conversa) {
      const msg: Mensagem = {
        id: uid("m"),
        conversaId: conversa.id,
        autorId: sol.contratanteId,
        texto: "Aceite registrado pelo contratante. O acordo foi gerado a partir da proposta.",
        criadoEm: agora,
        sistema: true,
      };
      update("conversas", conversa.id, { mensagens: [...conversa.mensagens, msg] });
    }

    update("solicitacoes", sol.id, { estado: "convertida", encerradoEm: agora });
    toast.sucesso("Solicitação convertida em acordo. Registre seu aceite eletrônico no acordo.");
    router.push(`/aliada/acordo/${acordoId}`);
  };

  return (
    <div className="space-y-4">
        <Card className="space-y-2" highlight="primary">
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Resumo do que será confirmado</CardTitle>
            <StatusPill estado={sol.estado} />
          </div>
          <p className="text-sm">{dataBR(sol.data)} · janela da {nomeJanela(sol.janela).toLowerCase()} · {sol.duracaoPretendida} horas</p>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {escopoLinhas(escopo).map((l) => <li key={l}>• {l}</li>)}
          </ul>
          <p className="text-sm">Contratante: {contratante?.nomeExibicao ?? "—"} · Imóvel: {imovel?.apelido ?? "—"}</p>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Valor da proposta</CardTitle>
          <Field
            label="Valor combinado (R$)"
            help={`Valor único, aceito por ambas as partes no Acordo Digital. Pré-preenchido com o ponto médio da faixa pretendida (${brl(sol.faixaPretendidaMin)} a ${brl(sol.faixaPretendidaMax)}).`}
          >
            <Input
              type="number"
              min={0}
              step={0.5}
              value={valorUnico ?? ""}
              onChange={(e) => setValorUnico(e.target.value === "" ? undefined : Number(e.target.value))}
              disabled={modoFaixa}
              aria-label="Valor combinado em reais"
            />
          </Field>
          {erroValorUnico && <p className="text-sm text-destructive-texto" role="alert">{erroValorUnico}</p>}
          <div>
            <Button variant="secondary" onClick={() => setModoFaixa(!modoFaixa)} aria-expanded={modoFaixa}>
              {modoFaixa ? "Voltar para valor único" : "Registrar como faixa (excepcional)"}
            </Button>
          </div>
          {modoFaixa && (
            <div className="space-y-3 rounded-lg border border-border bg-surface p-3">
              <p className="text-sm font-semibold">Faixa da proposta (excepcional)</p>
              <DualMoneyRange min={min} max={max} onMin={setMin} onMax={setMax} labelMin="Mínimo (R$)" labelMax="Máximo (R$)" />
              {erroFaixa && <p className="text-sm text-destructive-texto" role="alert">{erroFaixa}</p>}
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={confirmaFaixa}
                  onChange={(e) => setConfirmaFaixa(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0"
                />
                <span>
                  Confirmo que esta negociação ainda não fechou em um valor único e que a faixa será registrada no
                  acordo. A faixa é estimativa de pesquisa; o valor combinado deve ser único e aceito por ambas as
                  partes.
                </span>
              </label>
            </div>
          )}
          <Caption>A proposta é apresentada ao contratante como proposta a aceitar, nunca como alteração automática do pedido.</Caption>
          <Button className="w-full" onClick={enviarProposta} loading={enviando} disabled={!podeEnviar || jaRespondida}>
            Enviar proposta
          </Button>
          <FixedNotice>
            O aceite não confirma o acordo unilateralmente. Sua proposta aguarda a confirmação do contratante; o acordo digital só nasce quando a solicitação é convertida.
          </FixedNotice>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Simulação de demonstração</CardTitle>
          {sol.estado === "convertida" ? (
            <Caption>Esta solicitação já foi convertida em acordo.</Caption>
          ) : (
            <>
              <Caption>
                Nesta demonstração você pode simular o aceite do contratante para ver o fluxo completo: geração do acordo digital, do painel de quitação e da lista privada derivada do escopo e das preferências.
              </Caption>
              <Button variant="secondary" className="w-full" onClick={simularAceiteContratante}>
                Simular aceite do contratante (demo)
              </Button>
            </>
          )}
        </Card>

        {conversa && (
          <ListRow href={`/aliada/conversa/${conversa.id}`}>
            <span className="text-sm font-semibold">Abrir conversa com {contratante?.nomeExibicao ?? "contratante"}</span>
          </ListRow>
        )}
    </div>
  );
}
