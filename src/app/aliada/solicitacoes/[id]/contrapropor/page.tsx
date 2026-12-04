"use client";

// A-05 — Contrapropor: novo horário OU nova faixa OU novo escopo (Segmented).
// Indicador "rodada X de 2" (máximo de 2 rodadas). Enviada como proposta, nunca como alteração automática.

import * as React from "react";
import { useRouter } from "next/navigation";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, DatePicker, DualMoneyRange, Field, FixedNotice,
  Input, RigidBlockAlert, Segmented, Stepper, StatusPill, toast, WindowPicker,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { K, JANELAS } from "@/lib/constants";
import { brl, dataBR, nowISO, uid } from "@/lib/utils";
import type { Mensagem } from "@/lib/types";
import type { Contraproposta } from "@/app/zelo/_components/pedido";
import { escopoLinhas, nomeJanela, rotuloItem } from "@/components/aliada-blocos";

type Motivo = "horario" | "faixa" | "escopo";

export default function ContraproporPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Contrapropor</ScreenTitle>
<Caption className="mt-1.5 mb-6">Proponha outra data, janela ou faixa de valores para o pedido.</Caption>
      <ContraproporInner />
    </AppShell>
  );
}

function ContraproporInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const add = useApp((s) => s.add);
  const me = useProfissionalAtual();
  const router = useRouter();

  const sol = db.solicitacoes.find((s) => s.id === id && s.profissionalId === me?.id);
  if (!me || !sol) notFound();

  const contratante = db.contratantes.find((c) => c.id === sol.contratanteId);
  const conversa = db.conversas.find((c) => c.solicitacaoId === sol.id);

  const [motivo, setMotivo] = React.useState<Motivo>("horario");
  const [data, setData] = React.useState(sol.data);
  const [janela, setJanela] = React.useState<string>(sol.janela);
  const [duracao, setDuracao] = React.useState(sol.duracaoPretendida);
  const [min, setMin] = React.useState<number | undefined>(sol.faixaPretendidaMin);
  const [max, setMax] = React.useState<number | undefined>(sol.faixaPretendidaMax);
  const [quantidades, setQuantidades] = React.useState<Record<string, number>>(() => {
    const inicial: Record<string, number> = {};
    for (const it of [...sol.extrasB, ...sol.extrasC, ...sol.servicosE]) inicial[it.codigo] = it.quantidade;
    return inicial;
  });
  const [enviando, setEnviando] = React.useState(false);

  const rodadaAtual = sol.rodadasContraproposta;
  const rodadaNova = Math.min(rodadaAtual + 1, K.rodadasContraproposta);
  const bloqueada = rodadaAtual >= K.rodadasContraproposta;

  const itensAjustaveis = [...sol.extrasB, ...sol.extrasC, ...sol.servicosE];
  const erroFaixa = motivo === "faixa" && min !== undefined && max !== undefined && min > max ? "O mínimo não pode ser maior que o máximo." : undefined;

  const resumoContraproposta = () => {
    if (motivo === "horario") return `nova janela: ${dataBR(data)}, ${nomeJanela(janela).toLowerCase()}, duração pretendida ${duracao} horas`;
    if (motivo === "faixa") return `nova faixa: ${brl(min ?? 0)} a ${brl(max ?? 0)}`;
    return "novo escopo: " + itensAjustaveis
      .filter((it) => (quantidades[it.codigo] ?? 0) > 0)
      .map((it) => `${rotuloItem(it)} × ${quantidades[it.codigo]}`)
      .join("; ");
  };

  const enviar = () => {
    if (erroFaixa) return;
    setEnviando(true);
    const agora = nowISO();
    const texto = `Contraproposta de ${me.nomeExibicao} — ${resumoContraproposta()}. Esta contraproposta aguarda seu aceite, recusa ou contraproposta.`;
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
    update("solicitacoes", sol.id, { estado: "respondida", rodadasContraproposta: rodadaNova });
    // C84 — a contraproposta real grava o objeto estruturado que a ponta do contratante lê
    // (Z-15: aceite/recusa/contraproposta no detalhe), além da mensagem na conversa.
    const cp: Contraproposta = {
      rodada: rodadaNova,
      data: motivo === "horario" ? data : sol.data,
      janela: janela as Contraproposta["janela"],
      faixaMin: motivo === "faixa" ? (min ?? sol.faixaPretendidaMin) : sol.faixaPretendidaMin,
      faixaMax: motivo === "faixa" ? (max ?? sol.faixaPretendidaMax) : sol.faixaPretendidaMax,
      mensagem: resumoContraproposta(),
      momento: agora,
    };
    update("solicitacoes", sol.id, { contraproposta: cp } as unknown as Record<string, unknown>);
    toast.sucesso(`Contraproposta enviada (rodada ${rodadaNova} de ${K.rodadasContraproposta}).`);
    router.push(`/aliada/solicitacoes/${sol.id}`);
  };

  const escopoAtual = escopoLinhas([
    ...(sol.servicoA ? [{ codigo: sol.servicoA, quantidade: 1 }] : []),
    ...sol.extrasB,
    ...sol.extrasC,
    ...sol.servicosE,
  ]);

  return (
    <div className="space-y-4">
        <Card className="space-y-2" highlight="primary">
          <div className="flex items-center justify-end gap-2">
            <StatusPill estado={sol.estado} />
          </div>
          <p className="text-sm">Solicitação original: {dataBR(sol.data)} · janela da {nomeJanela(sol.janela).toLowerCase()} · faixa pretendida {brl(sol.faixaPretendidaMin)} a {brl(sol.faixaPretendidaMax)}</p>
          <Caption>Rodada {rodadaNova} de {K.rodadasContraproposta} · contratante: {contratante?.nomeExibicao ?? "—"}</Caption>
        </Card>

        {bloqueada ? (
          <RigidBlockAlert motivo={`Limite de ${K.rodadasContraproposta} rodadas de contraproposta atingido nesta solicitação. Você pode aceitar a solicitação como está ou recusar em um toque.`} />
        ) : (
          <>
            <Card className="space-y-3">
              <CardTitle>O que você quer mudar</CardTitle>
              <Segmented
                value={motivo}
                onChange={setMotivo}
                options={[
                  { value: "horario", label: "Novo horário" },
                  { value: "faixa", label: "Nova faixa" },
                  { value: "escopo", label: "Novo escopo" },
                ]}
              />

              {motivo === "horario" && (
                <div className="space-y-3">
                  <Field label="Nova data">
                <Input type="date" value={data} onChange={(e) => setData(e.target.value)} />
              </Field>
                  <Field label="Nova janela">
                    <WindowPicker value={janela} onChange={setJanela} />
                  </Field>
                  <Field label="Duração pretendida (horas)" help="A duração é uma estimativa declarada por você.">
                    <Stepper value={duracao} onChange={setDuracao} min={1} max={12} label="Duração pretendida" />
                  </Field>
                </div>
              )}

              {motivo === "faixa" && (
                <div className="space-y-3">
                  <DualMoneyRange min={min} max={max} onMin={setMin} onMax={setMax} labelMin="Mínimo (R$)" labelMax="Máximo (R$)" />
                  {erroFaixa && <p className="text-sm text-destructive-texto" role="alert">{erroFaixa}</p>}
                </div>
              )}

              {motivo === "escopo" && (
                <div className="space-y-3">
                  <Caption>Ajuste as quantidades dos itens extras. Definir 0 remove o item da proposta.</Caption>
                  <ul className="space-y-3">
                    {itensAjustaveis.map((it) => (
                      <li key={it.codigo} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-elevated p-3">
                        <span className="text-sm">{rotuloItem(it)}</span>
                        <Stepper
                          value={quantidades[it.codigo] ?? 0}
                          onChange={(v) => setQuantidades((q) => ({ ...q, [it.codigo]: v }))}
                          min={0}
                          max={99}
                          label={`Quantidade de ${rotuloItem(it)}`}
                        />
                      </li>
                    ))}
                  </ul>
                  <Field label="Serviço principal">
                    <Input value={escopoAtual[0] ?? "—"} readOnly aria-label="Serviço principal" />
                  </Field>
                  <Caption>O serviço principal permanece; para mudá-lo, recuse e peça que o contratante envie nova solicitação.</Caption>
                </div>
              )}
            </Card>

            <Card className="space-y-3">
              <FixedNotice>
                A contraproposta é sempre apresentada ao contratante como proposta a aceitar, nunca como alteração automática do pedido. Máximo de {K.rodadasContraproposta} rodadas por solicitação.
              </FixedNotice>
              <Button className="w-full" onClick={enviar} loading={enviando} disabled={!!erroFaixa}>
                Enviar contraproposta
              </Button>
              <Caption>Janelas declaradas: {JANELAS.map((j) => j.nome).join(", ")}.</Caption>
            </Card>
          </>
        )}
    </div>
  );
}
