"use client";

// A-11 — Nova versão do acordo: motivo (escopo/data/valor/condição) + K56 diff ao vivo +
// criação da nova versão (zera aceites; novo aceite bilateral necessário, com simulação do contratante).

import * as React from "react";
import { useRouter, useParams, notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, DualMoneyRange, Field, FixedNotice,
  ScreenTitle, Segmented, Skeleton, Stepper, Textarea, toast, WindowPicker, Input,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { brl, dataBR, nowISO } from "@/lib/utils";
import { escopoLinhas, nomeJanela, rotuloItem } from "@/components/aliada-blocos";

type Motivo = "escopo" | "data" | "valor" | "condicao";

const MOTIVO_LABEL: Record<Motivo, string> = {
  escopo: "Alteração de escopo",
  data: "Alteração de data ou janela",
  valor: "Alteração de valor",
  condicao: "Alteração de condição combinada",
};

export default function NovaVersaoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Nova versão do acordo</ScreenTitle>
<Caption className="mt-1.5 mb-6">Reformule data, janela ou valores e gere uma nova versão do acordo.</Caption>
      <NovaVersaoInner />
    </AppShell>
  );
}

function NovaVersaoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();
  const router = useRouter();

  const acordo = db.acordos.find((a) => a.id === id && a.profissionalId === me?.id);
  if (!me || !acordo) notFound();

  const [motivo, setMotivo] = React.useState<Motivo>("escopo");
  const [novaData, setNovaData] = React.useState(acordo.data);
  const [novaJanela, setNovaJanela] = React.useState<string>(acordo.janela);
  const [duracao, setDuracao] = React.useState(acordo.duracaoEstimada);
  const [min, setMin] = React.useState<number | undefined>(acordo.valorTotalMin);
  const [max, setMax] = React.useState<number | undefined>(acordo.valorTotalMax);
  const [condicao, setCondicao] = React.useState("");
  const [quantidades, setQuantidades] = React.useState<Record<string, number>>(() => {
    const inicial: Record<string, number> = {};
    for (const it of acordo.escopo.slice(1)) inicial[it.codigo] = it.quantidade;
    return inicial;
  });
  const [salvando, setSalvando] = React.useState(false);

  const itensAjustaveis = acordo.escopo.slice(1);
  const erroFaixa = motivo === "valor" && min !== undefined && max !== undefined && min > max ? "O mínimo não pode ser maior que o máximo." : undefined;

  const novoEscopo = acordo.escopo.map((it, i) =>
    i === 0 ? it : { ...it, quantidade: quantidades[it.codigo] ?? it.quantidade }
  ).filter((it, i) => i === 0 || (quantidades[it.codigo] ?? it.quantidade) > 0);

  const mudaData = motivo === "data" && (novaData !== acordo.data || novaJanela !== acordo.janela);
  const mudaValor = motivo === "valor" && (min !== acordo.valorTotalMin || max !== acordo.valorTotalMax);
  const mudaEscopo = motivo === "escopo" && JSON.stringify(novoEscopo) !== JSON.stringify(acordo.escopo);
  const mudaCondicao = motivo === "condicao" && condicao.trim().length > 0;

  const podeSalvar = motivo === "escopo" ? mudaEscopo : motivo === "data" ? mudaData : motivo === "valor" ? mudaValor : mudaCondicao;

  const resumoMudanca = () => {
    if (motivo === "escopo") return `Escopo: ${escopoLinhas(novoEscopo).join("; ")}`;
    if (motivo === "data") return `Data: ${dataBR(novaData)} · janela da ${nomeJanela(novaJanela).toLowerCase()} · duração estimada ${duracao} h`;
    if (motivo === "valor") return `Faixa total: ${brl(min ?? 0)} a ${brl(max ?? 0)}`;
    return `Condição: ${condicao.trim()}`;
  };

  const criarVersao = () => {
    if (!podeSalvar || erroFaixa) return;
    setSalvando(true);
    const agora = nowISO();
    const novaVersao = acordo.versao + 1;
    const patch: Record<string, unknown> = {
      versao: novaVersao,
      historicoVersoes: [
        ...acordo.historicoVersoes,
        { versao: acordo.versao, motivo: MOTIVO_LABEL[motivo], momento: agora, escopo: acordo.escopo },
      ],
      aceiteProfissional: undefined,
      aceiteContratante: undefined,
      estado: "confirmado",
    };
    if (motivo === "escopo") { patch.escopo = novoEscopo; }
    if (motivo === "data") { patch.data = novaData; patch.janela = novaJanela; patch.duracaoEstimada = duracao; }
    if (motivo === "valor") { patch.valorTotalMin = min; patch.valorTotalMax = max; }
    if (motivo === "condicao") { patch.clausula2Descricao = `${acordo.clausula2Descricao} Condição combinada nesta versão: ${condicao.trim()}`; }
    update("acordos", acordo.id, patch);
    toast.sucesso(`Versão v${novaVersao} criada. Novo aceite bilateral é necessário.`);
    router.push(`/aliada/acordo/${acordo.id}`);
  };

  const simularAceiteContratante = () => {
    update("acordos", acordo.id, {
      aceiteContratante: {
        parte: "contratante",
        dataHora: nowISO(),
        origemRede: "192.168.0.22",
        aparelho: "Aparelho do contratante (demonstração)",
        versao: `v${acordo.versao}`,
        resumo: "sha256:demo0001",
        codigo: "000000",
      },
    });
    toast.sucesso("Aceite do contratante registrado nesta versão (demo).");
  };

  return (
    <div className="space-y-4">
        <Card className="space-y-2">
          <Caption>Qualquer alteração de escopo, data, valor ou condição gera nova versão e exige novo aceite bilateral. Marcar itens na lista privada de tarefas nunca dispara este fluxo.</Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Motivo da alteração</CardTitle>
          <Segmented
            value={motivo}
            onChange={setMotivo}
            options={[
              { value: "escopo", label: "Escopo" },
              { value: "data", label: "Data" },
              { value: "valor", label: "Valor" },
              { value: "condicao", label: "Condição" },
            ]}
          />

          {motivo === "escopo" && (
            <div className="space-y-3">
              <Caption>Ajuste as quantidades. Definir 0 remove o item. O serviço principal permanece.</Caption>
              <ul className="space-y-3">
                {itensAjustaveis.map((it) => (
                  <li key={it.codigo} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-elevated p-3">
                    <span className="text-sm">{rotuloItem(it)}</span>
                    <Stepper value={quantidades[it.codigo] ?? it.quantidade} onChange={(v) => setQuantidades((q) => ({ ...q, [it.codigo]: v }))} min={0} max={99} label={`Quantidade de ${rotuloItem(it)}`} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {motivo === "data" && (
            <div className="space-y-3">
              <Field label="Nova data">
                <Input type="date" value={novaData} onChange={(e) => setNovaData(e.target.value)} />
              </Field>
              <Field label="Nova janela">
                <WindowPicker value={novaJanela} onChange={setNovaJanela} />
              </Field>
              <Field label="Duração estimada (horas)">
                <Stepper value={duracao} onChange={setDuracao} min={1} max={12} label="Duração estimada" />
              </Field>
            </div>
          )}

          {motivo === "valor" && (
            <div className="space-y-3">
              <DualMoneyRange min={min} max={max} onMin={setMin} onMax={setMax} labelMin="Mínimo (R$)" labelMax="Máximo (R$)" />
              {erroFaixa && <p className="text-sm text-destructive-texto" role="alert">{erroFaixa}</p>}
            </div>
          )}

          {motivo === "condicao" && (
            <Field label="Nova condição combinada" help="Registrada como descrição operacional da cláusula 2 nesta versão.">
              <Textarea value={condicao} onChange={(e) => setCondicao(e.target.value)} />
            </Field>
          )}
        </Card>

        <Card className="space-y-3">
          <CardTitle>Comparação de versões</CardTitle>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="rounded-md border border-border bg-surface p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Versão atual (v{acordo.versao})</p>
              <p className="mt-1 text-sm">Data: {dataBR(acordo.data)} · janela da {nomeJanela(acordo.janela).toLowerCase()}</p>
              <p className="text-sm">Faixa total: {brl(acordo.valorTotalMin)} a {brl(acordo.valorTotalMax)}</p>
              <ul className="mt-1 text-sm text-muted-foreground">
                {escopoLinhas(acordo.escopo).map((l) => <li key={l}>• {l}</li>)}
              </ul>
            </div>
            <div className="rounded-md border border-primary/40 bg-elevated p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-texto">Proposta para v{acordo.versao + 1}</p>
              <p className="mt-1 text-sm">
                Data: {motivo === "data" ? dataBR(novaData) : dataBR(acordo.data)} · janela da {motivo === "data" ? nomeJanela(novaJanela).toLowerCase() : nomeJanela(acordo.janela).toLowerCase()}
              </p>
              <p className="text-sm">Faixa total: {motivo === "valor" ? `${brl(min ?? 0)} a ${brl(max ?? 0)}` : `${brl(acordo.valorTotalMin)} a ${brl(acordo.valorTotalMax)}`}</p>
              <ul className="mt-1 text-sm">
                {escopoLinhas(motivo === "escopo" ? novoEscopo : acordo.escopo).map((l) => <li key={l}>• {l}</li>)}
              </ul>
              {motivo === "condicao" && condicao.trim().length > 0 && <p className="mt-1 text-sm">Condição: {condicao.trim()}</p>}
            </div>
          </div>
          <Caption>Alteração atual: {resumoMudanca()}</Caption>
        </Card>

        <Card className="space-y-3">
          <FixedNotice>
            Ao criar a nova versão, os aceites anteriores perdem a validade e um novo aceite bilateral se torna necessário. As versões anteriores permanecem acessíveis às duas partes.
          </FixedNotice>
          <Button className="w-full" onClick={criarVersao} loading={salvando} disabled={!podeSalvar || !!erroFaixa}>
            Criar versão {acordo.versao + 1}
          </Button>
          <Button variant="secondary" className="w-full" onClick={simularAceiteContratante} disabled={!podeSalvar}>
            Simular aceite do contratante (demo)
          </Button>
        </Card>
    </div>
  );
}
