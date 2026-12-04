"use client";

// C-28 — Denúncia de conduta abusiva. Fluxo prioritário com resposta humana em até
// 24 horas úteis e bloqueio cautelar bilateral de novos acordos entre as partes.
// Nenhum canal de emergência: a tela de Emergência está separada.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Field, Select, Textarea, FixedNotice, toast , Skeleton } from "@/components/kit";
import { useApp, useContratanteAtual, nomeUsuario } from "@/lib/store";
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
  const contratante = useContratanteAtual();
  const [tipo, setTipo] = React.useState("");
  const [denunciado, setDenunciado] = React.useState("");
  const [relato, setRelato] = React.useState("");
  const [enviada, setEnviada] = React.useState<string | null>(null);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const minhas = (db.denuncias as Denuncia[]).filter((d) => d.denuncianteId === contratante.id);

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
    add("denuncias", {
      denuncianteId: contratante.id,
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
    toast.sucesso("Denúncia registrada. Resposta humana em até 24 horas úteis.");
  };

  const candidatos = Array.from(new Set(db.solicitacoes.filter((s) => s.contratanteId === contratante.id).map((s) => s.profissionalId)));

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Denúncia de conduta abusiva</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Atua após o fato ou em prevenção planejada. Não é canal de socorro durante ocorrência em andamento.</Caption>
        </div>

        <FixedNotice tone="warning">Em caso de emergência, acione diretamente a Polícia Militar (190) ou o SAMU (192). A plataforma não presta serviço de emergência nem intervém em situações de risco.</FixedNotice>

        {enviada ? (
          <Card className="space-y-2">
            <CardTitle>Denúncia registrada</CardTitle>
            <p className="text-sm">Protocolo {enviada}. O registro aciona resposta humana em até 24 horas úteis e bloqueio cautelar bilateral de novos acordos entre as partes — medida de segurança, sem juízo de mérito.</p>
            <Button variant="secondary" onClick={() => setEnviada(null)}>Registrar outra denúncia</Button>
          </Card>
        ) : (
          <Card className="space-y-3">
            <Field label="Tipo de conduta" required>
              <Select value={tipo} onChange={(e) => setTipo(e.target.value)} placeholder="Selecione" options={TIPOS} />
            </Field>
            <Field label="Pessoa denunciada" required help="Aparecem apenas pessoas com quem você teve pedidos ou acordos no ZELO.">
              <Select value={denunciado} onChange={(e) => setDenunciado(e.target.value)} placeholder="Selecione" options={candidatos.map((id) => ({ value: id, label: nomeUsuario(id) }))} />
            </Field>
            <Field label="Relato" required help="Descreva o ocorrido com fatos, datas e o que presenciou. O relato é confidencial e preserva evidências para apuração.">
              <Textarea value={relato} onChange={(e) => setRelato(e.target.value)} maxLength={2000} />
            </Field>
            <Button variant="danger" onClick={enviar}>Registrar denúncia</Button>
          </Card>
        )}

        {minhas.length > 0 && (
          <Card className="space-y-2">
            <CardTitle>Suas denúncias</CardTitle>
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {minhas.map((d) => (
                <div key={d.id} className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <p className="font-semibold">{TIPOS.find((t) => t.value === d.tipo)?.label ?? d.tipo} · {d.estado === "registrada" ? "registrada" : d.estado === "em_apuracao" ? "em apuração" : "respondida"}</p>
                  <p className="text-muted-foreground">{d.relato}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Caption>
          A denúncia não substitui a aplicação da política civil do acordo. Dados do relato são preservados pelo tempo necessário à apuração, com acesso restrito e trilha auditada. Em situação de risco imediato, os serviços oficiais de emergência — Polícia Militar 190, SAMU 192, Bombeiros 193 e Disque Denúncia 181 — são o canal certo, direto no seu aparelho.
        </Caption>
      </div>
    </AppShell>
  );
}
