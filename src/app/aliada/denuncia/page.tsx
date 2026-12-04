"use client";

// C-28 — Denúncia de conduta abusiva (profissional). Fluxo prioritário: resposta
// humana em até 24 horas úteis, bloqueio cautelar bilateral de novos acordos entre
// as partes e preservação de provas. Não é canal de socorro durante ocorrência
// em andamento — a tela de emergência é separada e estática.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Field, Select, Textarea, FixedNotice, ToggleDeclaracao, toast , Skeleton } from "@/components/kit";
import { useApp, useProfissionalAtual, nomeUsuario } from "@/lib/store";
import { nowISO, protocolo } from "@/lib/utils";
import type { Denuncia } from "@/lib/types";

const TIPOS = [
  { value: "assedio", label: "Assédio" },
  { value: "ameaca", label: "Ameaça" },
  { value: "carcere", label: "Cárcere — retenção contra vontade" },
  { value: "conduta_abusiva", label: "Conduta abusiva" },
];

export default function DenunciaPage() {
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const profissional = useProfissionalAtual();
  const [tipo, setTipo] = React.useState("");
  const [denunciado, setDenunciado] = React.useState("");
  const [relato, setRelato] = React.useState("");
  const [ciencia, setCiencia] = React.useState(false);
  const [enviada, setEnviada] = React.useState<string | null>(null);

  if (!profissional)
    return (
      <AppShell app="aliada">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const candidatos = Array.from(
    new Set([
      ...db.solicitacoes.filter((s) => s.profissionalId === profissional.id).map((s) => s.contratanteId),
      ...db.acordos.filter((a) => a.profissionalId === profissional.id).map((a) => a.contratanteId),
    ])
  );

  const minhas = (db.denuncias as Denuncia[]).filter((d) => d.denuncianteId === profissional.id);

  const enviar = () => {
    if (!tipo) {
      toast.erro("Selecione o tipo de conduta.");
      return;
    }
    if (!denunciado) {
      toast.erro("Selecione a pessoa denunciada.");
      return;
    }
    if (relato.trim().length < 20) {
      toast.erro("Descreva o ocorrido em ao menos 20 caracteres.");
      return;
    }
    if (!ciencia) {
      toast.erro("Confirme a ciência do bloqueio cautelar bilateral e da preservação de provas.");
      return;
    }
    add("denuncias", {
      denuncianteId: profissional.id,
      denunciadoId: denunciado,
      tipo: tipo as Denuncia["tipo"],
      relato: relato.trim(),
      estado: "registrada" as const,
      bloqueioCautelar: true,
      criadoEm: nowISO(),
    });
    setEnviada(protocolo());
    setTipo("");
    setDenunciado("");
    setRelato("");
    setCiencia(false);
    toast.sucesso("Denúncia registrada. Resposta humana em até 24 horas úteis.");
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Denúncia de conduta abusiva</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Atua após o fato ou em prevenção planejada. Não é canal de socorro durante ocorrência em andamento.
          </Caption>
        </div>

        <FixedNotice tone="warning">
          Em caso de emergência, acione diretamente a Polícia Militar (190) ou o SAMU (192). A plataforma não presta
          serviço de emergência nem intervém em situações de risco.
        </FixedNotice>

        {enviada ? (
          <Card className="space-y-2">
            <CardTitle>Denúncia registrada</CardTitle>
            <p className="text-sm">
              Protocolo {enviada}. O registro aciona resposta humana em até 24 horas úteis e bloqueio cautelar
              bilateral de novos acordos entre as partes — medida de segurança, sem juízo de mérito.
            </p>
            <Button variant="secondary" onClick={() => setEnviada(null)}>Registrar outra denúncia</Button>
          </Card>
        ) : (
          <Card className="space-y-3">
            <Field label="Tipo de conduta" required>
              <Select value={tipo} onChange={(e) => setTipo(e.target.value)} placeholder="Selecione" options={TIPOS} />
            </Field>
            <Field label="Pessoa denunciada" required help="Aparecem apenas pessoas com quem você teve solicitações ou acordos.">
              <Select value={denunciado} onChange={(e) => setDenunciado(e.target.value)} placeholder="Selecione" options={candidatos.map((id) => ({ value: id, label: nomeUsuario(id) }))} />
            </Field>
            <Field label="Relato" required help="Descreva o ocorrido com fatos, datas e o que presenciou. O relato é confidencial e preserva evidências para apuração.">
              <Textarea value={relato} onChange={(e) => setRelato(e.target.value)} maxLength={2000} />
            </Field>
            <ToggleDeclaracao
              checked={ciencia}
              onChange={setCiencia}
              titulo="Estou ciente do que o registro aciona"
              texto="Bloqueio cautelar bilateral de novos acordos entre as partes, como medida de segurança sem juízo de mérito, e preservação das provas pelo tempo necessário à apuração, com acesso restrito e trilha auditada."
            />
            <Button variant="danger" onClick={enviar}>Registrar denúncia</Button>
          </Card>
        )}

        <Card className="space-y-2">
          <CardTitle>Canais públicos de denúncia</CardTitle>
          <p className="text-sm text-foreground/90">
            Para situações que escapam da plataforma, os canais públicos continuam disponíveis: Polícia Militar 190,
            SAMU 192 ou a delegacia da sua região. A plataforma não substitui nenhum desses canais e não entra em
            contato com autoridades em nome das usuárias.
          </p>
        </Card>

        {minhas.length > 0 && (
          <Card className="space-y-2">
            <CardTitle>Suas denúncias</CardTitle>
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {minhas.map((d) => (
                <div key={d.id} className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <p className="font-semibold">
                    {TIPOS.find((t) => t.value === d.tipo)?.label ?? d.tipo} ·{" "}
                    {d.estado === "registrada" ? "registrada" : d.estado === "em_apuracao" ? "em apuração" : "respondida"}
                  </p>
                  <p className="text-muted-foreground">{d.relato}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Caption>
          A denúncia aplica-se também a conteúdo de avaliação ou de recomendação que veicule ameaça ou dado pessoal de
          terceiro. Não existe mediação de conflito em curso nem contato com autoridades em seu nome.
        </Caption>
        <Link href="/aliada/emergencia" className="text-sm font-semibold text-primary-texto underline">
          Preciso de orientação de emergência
        </Link>
      </div>
    </AppShell>
  );
}
