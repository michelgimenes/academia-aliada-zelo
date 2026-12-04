"use client";

// A-22 — Sessão privada externa (cliente próprio):
// formulário obrigatório com cliente da carteira, data, janela, duração, escopo com quantidades,
// valor/faixa (DualMoneyRange), meio informativo e observações.
// Cria CompromissoProprio + ChecklistPrivado básico. Zero convite, zero conta no ZELO, zero acordo.

import * as React from "react";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, DatePicker, DualMoneyRange, Field, FixedNotice, Input,
  Select, Stepper, Textarea, toast, WindowPicker,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { TXT } from "@/lib/constants";
import { CATALOGO, cat } from "@/lib/catalog";
import { brl, hojeISO, nowISO, uid } from "@/lib/utils";
import type { ChecklistPrivado, CompromissoProprio } from "@/lib/types";
import { rotuloItem } from "@/components/aliada-blocos";
import { X } from "lucide-react";

const MEIOS = [
  { value: "Pix", label: "Pix" },
  { value: "Dinheiro", label: "Dinheiro" },
  { value: "Transferência", label: "Transferência bancária" },
  { value: "Maquininha", label: "Cartão na maquininha" },
];

export default function SessaoPrivadaPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Sessão privada externa</ScreenTitle>
<Caption className="mt-1.5 mb-6">Sessões com clientes próprios, fora do ZELO, registradas só para você.</Caption>
      <SessaoPrivadaInner />
    </AppShell>
  );
}

function SessaoPrivadaInner() {
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const me = useProfissionalAtual();
  const router = useRouter();

  if (!me) notFound();

  const clientes = db.carteira.filter((c) => c.profissionalId === me.id && !c.arquivado);

  const [clienteId, setClienteId] = React.useState("");
  const [data, setData] = React.useState(hojeISO());
  const [janela, setJanela] = React.useState("manha");
  const [inicio, setInicio] = React.useState("08:00");
  const [duracao, setDuracao] = React.useState(4);
  const [codigoItem, setCodigoItem] = React.useState("");
  const [qtdItem, setQtdItem] = React.useState(1);
  const [escopo, setEscopo] = React.useState<{ codigo: string; quantidade: number }[]>([]);
  const [min, setMin] = React.useState<number | undefined>();
  const [max, setMax] = React.useState<number | undefined>();
  const [meio, setMeio] = React.useState("Pix");
  const [obs, setObs] = React.useState("");
  const [salvando, setSalvando] = React.useState(false);

  const erroCliente = !clienteId ? "Selecione o cliente da sua carteira." : undefined;
  const erroFaixa = min !== undefined && max !== undefined && min > max ? "O mínimo não pode ser maior que o máximo." : undefined;
  const erroEscopo = escopo.length === 0 ? "Adicione ao menos um item ao escopo combinado." : undefined;

  const adicionarItem = () => {
    if (!codigoItem) return;
    setEscopo((atual) => {
      const existente = atual.find((it) => it.codigo === codigoItem);
      if (existente) return atual.map((it) => (it.codigo === codigoItem ? { ...it, quantidade: it.quantidade + qtdItem } : it));
      return [...atual, { codigo: codigoItem, quantidade: qtdItem }];
    });
    setCodigoItem("");
    setQtdItem(1);
  };

  const salvar = () => {
    if (erroCliente || erroFaixa || erroEscopo) {
      if (!erroFaixa && !erroEscopo) toast.erro(erroCliente ?? "");
      return;
    }
    setSalvando(true);
    const cliente = clientes.find((c) => c.id === clienteId);
    const agora = nowISO();
    const compromisso: Omit<CompromissoProprio, "id"> = {
      profissionalId: me.id,
      clienteId,
      data,
      janela: janela as CompromissoProprio["janela"],
      inicioPreferida: inicio,
      duracaoEstimada: duracao,
      escopo,
      valorMin: min ?? 0,
      valorMax: max ?? 0,
      meioPagamento: meio,
      observacoes: obs.trim(),
      estado: "agendado",
      criadoEm: agora,
    };
    const compromissoId = add("compromissos", compromisso);

    const itensChecklist: ChecklistPrivado["itens"] = [];
    if (cliente?.observacoes) itensChecklist.push({ id: uid("it"), descricao: cliente.observacoes, secao: "alertas", marcado: false });
    for (const it of escopo)
      itensChecklist.push({ id: uid("it"), descricao: rotuloItem(it) + (it.quantidade > 1 ? ` × ${it.quantidade}` : ""), secao: "prioritarios", marcado: false });

    add("checklistPrivado", { compromissoId, itens: itensChecklist });

    toast.sucesso("Sessão privada registrada. Nenhum convite é enviado e nenhuma conta é criada no ZELO.");
    router.push(`/aliada/agenda/compromisso/${compromissoId}`);
  };

  return (
    <div className="space-y-4">
        <FixedNotice tone="warning">{TXT.cadastroClienteProprio}</FixedNotice>

        <Card className="space-y-3">
          <CardTitle>Dados da sessão</CardTitle>
          <Field label="Cliente (da sua carteira)" required error={erroCliente}>
            <Select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              placeholder="Selecione o cliente"
              options={clientes.map((c) => ({ value: c.id, label: `${c.nomeCompleto} · ${c.bairro}` }))}
            />
          </Field>
          <Field label="Endereço da sessão" help="Referenciado da ficha do cliente — nunca duplicado aqui.">
            <Input readOnly value={clienteId ? clientes.find((c) => c.id === clienteId)?.endereco ?? "" : ""} aria-label="Endereço referenciado da ficha" />
          </Field>
          <Field label="Data" required>
                <Input type="date" value={data} onChange={(e) => setData(e.target.value)} min={hojeISO()} />
              </Field>
          <Field label="Janela" required>
            <WindowPicker value={janela} onChange={setJanela} />
          </Field>
          <Field label="Início preferido">
            <Input type="time" value={inicio} onChange={(e) => setInicio(e.target.value)} />
          </Field>
          <Field label="Duração estimada (horas)">
            <Stepper value={duracao} onChange={setDuracao} min={1} max={12} label="Duração estimada" />
          </Field>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Escopo combinado</CardTitle>
          <div className="space-y-3">
            <Field label="Serviço ou item do catálogo" required>
              <Select
                value={codigoItem}
                onChange={(e) => setCodigoItem(e.target.value)}
                placeholder="Selecione o item"
                options={CATALOGO.filter((i) => i.tipo !== "capacidade").map((i) => ({ value: i.codigo, label: i.nome }))}
              />
            </Field>
            <div className="flex items-end gap-3">
              <Field label="Quantidade">
                <Stepper value={qtdItem} onChange={setQtdItem} min={1} max={99} label="Quantidade do item" />
              </Field>
              <Button onClick={adicionarItem} disabled={!codigoItem}>Adicionar</Button>
            </div>
          </div>
          {escopo.length > 0 && (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {escopo.map((it) => (
                <li key={it.codigo} className="flex min-h-[48px] items-center justify-between gap-2 px-3 py-2 text-sm">
                  <span>{cat(it.codigo)?.nome ?? it.codigo} × {it.quantidade}</span>
                  <Button size="icon" variant="ghost" onClick={() => setEscopo((atual) => atual.filter((x) => x.codigo !== it.codigo))} aria-label={`Remover ${cat(it.codigo)?.nome ?? ""}`}>
                    <X className="h-4 w-4" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {erroEscopo && <p className="text-sm text-destructive-texto" role="alert">{erroEscopo}</p>}
        </Card>

        <Card className="space-y-3">
          <CardTitle>Valor combinado</CardTitle>
          <Caption>Você define o preço. Registre a faixa combinada com o cliente.</Caption>
          <DualMoneyRange min={min} max={max} onMin={setMin} onMax={setMax} labelMin="Mínimo (R$)" labelMax="Máximo (R$)" />
          {erroFaixa && <p className="text-sm text-destructive-texto" role="alert">{erroFaixa}</p>}
          {min !== undefined && max !== undefined && min <= max && (
            <Caption>Combinado: {brl(min)} a {brl(max)}. O preço definido por você é registrado e mantido por 5 anos.</Caption>
          )}
          <Field label="Meio de pagamento (informativo)">
            <Select value={meio} onChange={(e) => setMeio(e.target.value)} options={MEIOS} />
          </Field>
          <Field label="Observações operacionais">
            <Textarea value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: portão azul, cão no quintal, pagar em dinheiro." />
          </Field>
        </Card>

        <Card className="space-y-2">
          <CardTitle>O que este registro não faz</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Não cria conta no ZELO para o cliente e não dispara convite.</li>
            <li>• Não gera acordo digital bilateral.</li>
            <li>• Não entra no contador público e não alimenta reputação.</li>
            <li>• Não consome a cota de solicitações do plano gratuito.</li>
          </ul>
          <Caption>Ao salvar, é criada a lista privada de tarefas do compromisso (formato 2), com itens básicos derivados do escopo.</Caption>
        </Card>

        <Button className="w-full" onClick={salvar} loading={salvando}>Registrar sessão privada</Button>
    </div>
  );
}
