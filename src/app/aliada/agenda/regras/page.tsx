"use client";

// A-21 — Regras da agenda: antecedência mínima (piso 2 h — rejeita 1 h com explicação do conflito),
// limite próprio de serviços/dia (sem teto imposto), dias bloqueados (adicionar datas),
// aviso de que alteração não afeta acordos confirmados, registro anterior/novo.

import * as React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, DatePicker, Field, FixedNotice, Input, ListRow, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { K } from "@/lib/constants";
import { dataBR, dataHoraBR, nowISO } from "@/lib/utils";
import type { RegistroAgenda } from "@/lib/types";
import { X } from "lucide-react";

export default function RegrasAgendaPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Regras da agenda</ScreenTitle>
<Caption className="mt-1.5 mb-6">Disponibilidade semanal, janelas de atendimento e antecedência mínima para pedidos.</Caption>
      <RegrasAgendaInner />
    </AppShell>
  );
}

function RegrasAgendaInner() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();

  if (!me) notFound();

  const agenda = me.agenda;
  const [antecedencia, setAntecedencia] = React.useState(String(agenda.antecedenciaMinima));
  const [limiteDia, setLimiteDia] = React.useState(String(agenda.limiteServicosDia));
  const [novaDataBloqueada, setNovaDataBloqueada] = React.useState("");
  const [erroAntecedencia, setErroAntecedencia] = React.useState<string | null>(null);
  // §21.1: registro persistido no perfil (anterior → novo, com data/hora; guarda de 5 anos)
  const registro = agenda.registro ?? [];

  const numeroAnt = Number(antecedencia);
  const antecedenciaInvalida = Number.isNaN(numeroAnt) || numeroAnt < K.antecedenciaMinimaHoras;

  const gravarComRegistro = (patch: Partial<typeof agenda>, entrada: RegistroAgenda) => {
    update("profissionais", me.id, {
      agenda: { ...agenda, ...patch, registro: [entrada, ...registro] },
    });
  };

  const salvarRegras = () => {
    if (antecedenciaInvalida) {
      setErroAntecedencia(
        `A antecedência mínima de ${antecedencia} hora(s) não pode ser salva. O piso é ${K.antecedenciaMinimaHoras} horas porque, com menos que isso, o prazo de resposta de 24 horas (com pausa noturna entre 21h e 8h) não poderia correr antes do início da janela contratada.`
      );
      return;
    }
    setErroAntecedencia(null);
    const limiteNovo = Math.max(1, Number(limiteDia) || 1);
    const mudouAnt = numeroAnt !== agenda.antecedenciaMinima;
    const mudouLimite = limiteNovo !== agenda.limiteServicosDia;
    if (!mudouAnt && !mudouLimite) {
      toast.info("Nada a atualizar: os valores já estão assim.");
      return;
    }
    // Uma única gravação: patch acumulado + até duas entradas de registro (§21.1)
    const entradas: RegistroAgenda[] = [];
    if (mudouAnt)
      entradas.push({
        campo: "Antecedência mínima",
        anterior: `${agenda.antecedenciaMinima} horas`,
        novo: `${numeroAnt} horas`,
        quando: nowISO(),
      });
    if (mudouLimite)
      entradas.push({
        campo: "Limite de serviços por dia",
        anterior: `${agenda.limiteServicosDia} serviço(s)`,
        novo: `${limiteNovo} serviço(s)`,
        quando: nowISO(),
      });
    update("profissionais", me.id, {
      agenda: {
        ...agenda,
        antecedenciaMinima: numeroAnt,
        limiteServicosDia: limiteNovo,
        registro: [...entradas, ...registro],
      },
    });
    toast.sucesso("Regras atualizadas. Acordos já confirmados não são afetados.");
  };

  const adicionarDiaBloqueado = () => {
    if (!novaDataBloqueada) return;
    if (agenda.diasBloqueados.includes(novaDataBloqueada)) {
      toast.erro("Esta data já está bloqueada.");
      return;
    }
    gravarComRegistro({ diasBloqueados: [...agenda.diasBloqueados, novaDataBloqueada] }, {
      campo: "Dia bloqueado",
      anterior: "não bloqueado",
      novo: `bloqueado em ${dataBR(novaDataBloqueada)}`,
      quando: nowISO(),
    });
    setNovaDataBloqueada("");
    toast.sucesso("Data bloqueada para novos agendamentos.");
  };

  const removerDiaBloqueado = (dataISO: string) => {
    gravarComRegistro({ diasBloqueados: agenda.diasBloqueados.filter((d) => d !== dataISO) }, {
      campo: "Dia bloqueado",
      anterior: `bloqueado em ${dataBR(dataISO)}`,
      novo: "não bloqueado",
      quando: nowISO(),
    });
    toast.sucesso("Data liberada para novos agendamentos.");
  };

  return (
    <div className="space-y-4">
        <FixedNotice tone="warning">
          A alteração destas regras tem efeito imediato para novas solicitações e não afeta acordos já confirmados. Cada alteração grava o valor anterior e o valor novo.
        </FixedNotice>

        <Card className="space-y-3">
          <CardTitle>Antecedência mínima</CardTitle>
          <Field
            label="Horas de antecedência mínima para agendar"
            help={`Piso universal de ${K.antecedenciaMinimaHoras} horas, definido pela plataforma. Você pode declarar mais.`}
            error={erroAntecedencia ?? undefined}
          >
            <Input
              inputMode="numeric"
              type="number"
              value={antecedencia}
              onChange={(e) => setAntecedencia(e.target.value)}
              aria-label="Antecedência mínima em horas"
            />
          </Field>
          <Caption>Exemplo do conflito: com antecedência de 1 hora, um pedido enviado às 8h para janela às 9h não deixaria o prazo de resposta correr — por isso o piso é de 2 horas e valores inferiores são rejeitados.</Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Limite de serviços por dia</CardTitle>
          <Field label="Serviços por dia" help="Limite próprio, definido por você. Não há teto imposto pela plataforma.">
            <Input
              inputMode="numeric"
              type="number"
              min={1}
              value={limiteDia}
              onChange={(e) => setLimiteDia(e.target.value)}
              aria-label="Limite de serviços por dia"
            />
          </Field>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Dias bloqueados</CardTitle>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Field label="Adicionar data bloqueada">
                <Input type="date" value={novaDataBloqueada} onChange={(e) => setNovaDataBloqueada(e.target.value)} />
              </Field>
            </div>
            <Button onClick={adicionarDiaBloqueado} disabled={!novaDataBloqueada}>Bloquear</Button>
          </div>
          {agenda.diasBloqueados.length === 0 ? (
            <Caption>Nenhuma data bloqueada.</Caption>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {agenda.diasBloqueados.map((d) => (
                <li key={d} className="flex min-h-[48px] items-center justify-between gap-2 px-3 py-2">
                  <span className="text-sm">{dataBR(d)}</span>
                  <Button size="icon" variant="ghost" onClick={() => removerDiaBloqueado(d)} aria-label={`Remover bloqueio de ${dataBR(d)}`}>
                    <X className="h-4 w-4" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Button className="w-full" onClick={salvarRegras}>Salvar regras</Button>

        <Card className="space-y-2">
          <CardTitle>Registro de alterações (anterior → novo)</CardTitle>
          {registro.length === 0 ? (
            <Caption>Nenhuma alteração registrada. Cada alteração destas regras, das janelas da grade e dos dias bloqueados fica registrada aqui com data, hora, valor anterior e valor novo.</Caption>
          ) : (
            <ul className="space-y-2">
              {registro.map((r, i) => (
                <li key={`${r.campo}-${r.quando}-${i}`} className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <p className="font-semibold">{r.campo}</p>
                  <p className="text-muted-foreground">Anterior: {r.anterior}</p>
                  <p className="text-muted-foreground">Novo: {r.novo}</p>
                  <p className="text-xs text-muted-foreground">{dataHoraBR(r.quando)}</p>
                </li>
              ))}
            </ul>
          )}
          <Caption>O registro é guardado junto à sua agenda e acompanha o histórico da conta.</Caption>
        </Card>

        <ListRow href="/aliada/agenda">
          <span className="text-sm font-semibold">Voltar à agenda</span>
        </ListRow>
    </div>
  );
}
