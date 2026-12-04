"use client";

// C-26 — Meus dados e direitos (profissional): os 6 direitos, formulário com assunto
// fixo "Dados e privacidade", protocolo e prazo de 15 dias, e relatório de quem
// acessou os dados da titular (consultas auditadas de registro protegido).
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Field, Select, Textarea, FixedNotice, toast , Skeleton } from "@/components/kit";
import { DIREITOS, K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataHoraBR, nowISO, protocolo } from "@/lib/utils";

export default function DireitosPage() {
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const profissional = useProfissionalAtual();
  const [direito, setDireito] = React.useState("");
  const [texto, setTexto] = React.useState("");
  const [protocoloGerado, setProtocoloGerado] = React.useState<string | null>(null);

  if (!profissional)
    return (
      <AppShell app="aliada">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const consultas = db.consultaRegistroProtegido;

  const enviar = () => {
    if (!direito) {
      toast.erro("Escolha qual direito você quer exercer.");
      return;
    }
    if (texto.trim().length < 10) {
      toast.erro("Descreva o pedido em ao menos 10 caracteres.");
      return;
    }
    const prot = protocolo();
    add("faleConosco", {
      userId: profissional.id,
      assunto: "Dados e privacidade",
      texto: `Pedido de exercício de direito (${direito}): ${texto.trim()}`,
      anexos: 0,
      protocolo: prot,
      estado: "enviada" as const,
      criadoEm: nowISO(),
    });
    setProtocoloGerado(prot);
    setDireito("");
    setTexto("");
    toast.sucesso("Pedido registrado. Resposta em até " + K.respostaDireitosDias + " dias.");
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Meus dados e direitos</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Atendimento humano, com resposta em até {K.respostaDireitosDias} dias.</Caption>
        </div>

        <Card className="space-y-2">
          <CardTitle>Seis direitos</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            {DIREITOS.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <Caption>
            Inclui revogação da autorização de identidade em recomendações, com efeito imediato na vitrine pública.
          </Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Registrar pedido</CardTitle>
          <Field label="Qual direito você quer exercer" required>
            <Select value={direito} onChange={(e) => setDireito(e.target.value)} placeholder="Selecione" options={DIREITOS.map((d) => ({ value: d, label: d }))} />
          </Field>
          <Field label="Detalhes do pedido" required help="Se houver dúvida, o atendimento pedirá informações pelo mesmo protocolo.">
            <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={2000} />
          </Field>
          <Button onClick={enviar}>Enviar pedido</Button>
          {protocoloGerado && (
            <FixedNotice>
              Pedido registrado com o protocolo {protocoloGerado}. Resposta em até {K.respostaDireitosDias} dias —
              acompanhe em Minhas Mensagens.
            </FixedNotice>
          )}
        </Card>

        <Card className="space-y-2">
          <CardTitle>Relatório de quem acessou meus dados</CardTitle>
          <p className="text-sm text-muted-foreground">
            Consultas a registros protegidos exigem vínculo a denúncia aberta, justificativa registrada e trilha
            auditada com autor, data, hora e finalidade. Consulta sem vínculo é bloqueada.
          </p>
          {consultas.length === 0 ? (
            <p className="text-sm">Nenhum acesso a dados protegidos da sua conta registrado até agora.</p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {consultas.map((c, i) => (
                <div key={i} className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <p className="font-semibold">{c.autor}</p>
                  <p className="text-muted-foreground">{dataHoraBR(String(c.dataHora))} · finalidade: {c.finalidade}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Caption>
          O canal de direitos também é acessível sem conta, pelo rodapé institucional — útil para pessoas citadas em
          conteúdo publicado por usuários.{" "}
          <Link href="/publica/direitos" className="font-semibold text-primary-texto underline">Ver o canal sem conta</Link>
        </Caption>
      </div>
    </AppShell>
  );
}
