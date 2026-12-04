"use client";

// C-20 — Alteração de Cidade e UF (profissional). Confirmação exclusivamente por
// link ou código ao e-mail confirmado, validade de 15 minutos. Sem SMS, sem nova
// conferência documental, sem consulta cadastral. O raio só muda após a confirmação.
// Registro imutável com valor anterior e novo, guardado por 5 anos.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Field, Input, Select, FixedNotice, toast , Skeleton } from "@/components/kit";
import { K } from "@/lib/constants";
import { UFS } from "../_components/ufs-local";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataHoraBR, nowISO } from "@/lib/utils";

export default function CidadeUfPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const add = useApp((s) => s.add);
  const profissional = useProfissionalAtual();

  const [etapa, setEtapa] = React.useState<"solicitar" | "aguardando" | "confirmado">("solicitar");
  const [cidade, setCidade] = React.useState("");
  const [uf, setUf] = React.useState("");
  const [erros, setErros] = React.useState<{ cidade?: string; uf?: string; codigo?: string }>({});
  const [codigo, setCodigo] = React.useState<string | null>(null);
  const [digito, setDigito] = React.useState("");
  const [parRegistrado, setParRegistrado] = React.useState<{ anterior: string; novo: string; quando: string } | null>(null);

  if (!profissional)
    return (
      <AppShell app="aliada">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const atual = `${profissional.cidade}/${profissional.uf}`;

  const solicitar = () => {
    const n: typeof erros = {};
    if (!cidade.trim()) n.cidade = "Informe a nova cidade.";
    if (!uf) n.uf = "Selecione a nova UF.";
    if (cidade.trim().toLowerCase() === profissional.cidade.toLowerCase() && uf === profissional.uf) {
      n.cidade = "A cidade e a UF informadas são as mesmas da conta.";
    }
    setErros(n);
    if (Object.keys(n).length > 0) return;
    const c = String(Math.floor(100000 + Math.random() * 900000));
    setCodigo(c);
    setDigito("");
    setEtapa("aguardando");
    toast.info("Solicitação registrada. Link e código partem para o e-mail confirmado da conta (demonstração).");
  };

  const confirmar = () => {
    if (codigo && digito !== codigo) {
      setErros({ codigo: "Código diferente do enviado. Confira ou solicite novo." });
      return;
    }
    const novo = `${cidade.trim()}/${uf}`;
    const quando = nowISO();
    update("profissionais", profissional.id, { cidade: cidade.trim(), uf });
    update("users", profissional.id, { cidade: cidade.trim(), uf });
    // Registro imutável anterior/novo — trilha com guarda de 5 anos.
    add("trilha", {
      autor: profissional.nomeExibicao,
      dataHora: quando,
      origemRede: "navegador da própria conta — confirmação por e-mail",
      alvo: "Cidade e UF da conta (centro do raio)",
      estadoAnterior: atual,
      estadoNovo: novo,
      motivo: "Alteração confirmada por link/código ao e-mail confirmado; sem SMS e sem nova conferência",
    });
    setParRegistrado({ anterior: atual, novo, quando });
    setEtapa("confirmado");
    toast.sucesso("Cidade e UF atualizadas. O centro do raio de atendimento muda junto, a partir de agora.");
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Cidade e UF</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            A alteração precisa ser confirmada por link ou código enviado ao e-mail confirmado da conta.
          </Caption>
        </div>

        <Card className="space-y-2">
          <CardTitle>Valor atual</CardTitle>
          <p className="text-sm font-semibold">{atual}</p>
          <p className="text-sm text-muted-foreground">
            O centro do raio de atendimento acompanha este valor e só muda após a confirmação.
          </p>
        </Card>

        {etapa === "solicitar" && (
          <Card className="space-y-3">
            <CardTitle>Nova cidade e UF</CardTitle>
            <Field label="Cidade" required error={erros.cidade}>
              <Input value={cidade} onChange={(e) => setCidade(e.target.value)} />
            </Field>
            <Field label="UF" required error={erros.uf}>
              <Select value={uf} onChange={(e) => setUf(e.target.value)} placeholder="Selecione" options={UFS.map((x) => ({ value: x, label: x }))} />
            </Field>
            <Button onClick={solicitar}>Solicitar alteração</Button>
            <FixedNotice>
              Confirmação exclusivamente por e-mail: link ou código válido por {K.linkValidadeMin} minutos. Nunca por
              SMS, sem nova conferência documental e sem consulta cadastral, em nenhum plano.
            </FixedNotice>
          </Card>
        )}

        {etapa === "aguardando" && codigo && (
          <Card className="space-y-3">
            <CardTitle>Confirmação por e-mail</CardTitle>
            <FixedNotice tone="warning">
              Demonstração — código enviado ao e-mail confirmado: <span className="font-heading text-base font-bold">{codigo}</span>.
              O link equivalente vale por {K.linkValidadeMin} minutos.
            </FixedNotice>
            <Field label="Código recebido (6 dígitos)" required error={erros.codigo}>
              <Input value={digito} onChange={(e) => { setDigito(e.target.value.replace(/\D/g, "").slice(0, 6)); setErros({}); }} inputMode="numeric" />
            </Field>
            <Button onClick={confirmar}>Confirmar alteração</Button>
            <Button variant="tertiary" onClick={() => { const c = String(Math.floor(100000 + Math.random() * 900000)); setCodigo(c); setDigito(""); toast.info("Novo código gerado. O anterior deixou de valer."); }}>
              Reenviar código
            </Button>
            <Button variant="tertiary" onClick={() => { setEtapa("solicitar"); setCodigo(null); setDigito(""); }}>
              Cancelar solicitação
            </Button>
          </Card>
        )}

        {etapa === "confirmado" && parRegistrado && (
          <Card className="space-y-3">
            <CardTitle>Alteração concluída</CardTitle>
            <div className="rounded-lg border border-border bg-surface p-3 text-sm">
              <p className="font-semibold">Registro imutável da alteração — guarda de 5 anos</p>
              <p className="mt-2">Valor anterior: <span className="font-semibold">{parRegistrado.anterior}</span></p>
              <p>Valor novo: <span className="font-semibold">{parRegistrado.novo}</span></p>
              <p className="text-muted-foreground">Confirmado em {dataHoraBR(parRegistrado.quando)} · via e-mail confirmado da conta</p>
            </div>
            <Caption>O par anterior/novo não pode ser editado nem apagado por aqui. A trilha de ações preserva o registro.</Caption>
            <Button variant="secondary" onClick={() => { setEtapa("solicitar"); setCodigo(null); setCidade(""); setUf(""); }}>
              Solicitar outra alteração
            </Button>
          </Card>
        )}

        <Caption>
          Imóveis continuam com o próprio endereço; a alteração aqui não muda pedidos em aberto nem acordos existentes.
          O e-mail é o único canal desta alteração — não existe envio de código por SMS em nenhum plano.
        </Caption>
      </div>
    </AppShell>
  );
}
