"use client";

// C-23 — Fale Conosco. Assunto de lista fechada, texto e até 3 anexos declarados
// como contagem (a plataforma não hospeda arquivos do atendimento).
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Field, Select, Textarea, FixedNotice, StatusPill, toast , Skeleton } from "@/components/kit";
import { ASSUNTOS_FALE_CONOSCO, K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataHoraBR, nowISO, protocolo } from "@/lib/utils";

export default function FaleConoscoPage() {
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const contratante = useContratanteAtual();
  const [assunto, setAssunto] = React.useState("");
  const [texto, setTexto] = React.useState("");
  const [protocoloGerado, setProtocoloGerado] = React.useState<string | null>(null);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const minhas = db.faleConosco.filter((m) => m.userId === contratante.id).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

  const enviar = () => {
    if (!assunto) {
      toast.erro("Escolha o assunto.");
      return;
    }
    if (texto.trim().length < 10) {
      toast.erro("Escreva sua mensagem (ao menos 10 caracteres).");
      return;
    }
    const prot = protocolo();
    add("faleConosco", {
      userId: contratante.id,
      assunto,
      texto: texto.trim(),
      anexos: 0,
      protocolo: prot,
      estado: "enviada" as const,
      criadoEm: nowISO(),
    });
    setProtocoloGerado(prot);
    setAssunto("");
    setTexto("");
    toast.sucesso("Mensagem registrada. Resposta em até " + K.respostaGeralDias + " dias úteis.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Fale Conosco</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Canal de atendimento do software. Resposta humana em até {K.respostaGeralDias} dias úteis.</Caption>
        </div>

        {protocoloGerado ? (
          <FixedNotice>
            Mensagem registrada com o protocolo {protocoloGerado}. Guarde o número para acompanhamento.
            <button className="ml-2 font-semibold text-primary-texto underline" onClick={() => setProtocoloGerado(null)}>Nova mensagem</button>
          </FixedNotice>
        ) : (
          <Card className="space-y-3">
            <Field label="Assunto" required>
              <Select value={assunto} onChange={(e) => setAssunto(e.target.value)} placeholder="Selecione" options={ASSUNTOS_FALE_CONOSCO.map((a) => ({ value: a, label: a }))} />
            </Field>
            <Field label="Mensagem" required help="Não envie senhas, códigos, chaves ou documentos de identificação por aqui.">
              <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={2000} />
            </Field>
            <Button onClick={enviar}>Enviar mensagem</Button>
          </Card>
        )}

        {minhas.length > 0 && (
          <Card className="space-y-3">
            <CardTitle>Suas mensagens</CardTitle>
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {minhas.map((m) => (
                <div key={m.id} className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{m.assunto}</p>
                    <StatusPill estado={m.estado === "enviada" ? "enviada" : m.estado === "em_analise" ? "em_analise" : "concluido"} />
                  </div>
                  <p className="mt-1 text-muted-foreground">{m.texto}</p>
                  <Caption>Protocolo {m.protocolo} · {dataHoraBR(m.criadoEm)}{m.resposta ? ` · resposta: ${m.resposta}` : ""}</Caption>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Caption>Denúncia de conduta abusiva tem tela e prazo próprios (24 horas úteis) e não deve ser enviada por este canal.</Caption>
      </div>
    </AppShell>
  );
}
