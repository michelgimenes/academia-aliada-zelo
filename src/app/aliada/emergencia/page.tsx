"use client";

// C-29 — Emergência (ALIADA). Tela estática e despersonalizada, com a mensagem
// canônica. No topo, botões de ligação direta aos serviços oficiais (tel:), que
// apenas abrem o discador do aparelho — a plataforma não monitora sessões, não
// aciona autoridades e não promete socorro.
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, FixedNotice } from "@/components/kit";
import { TXT } from "@/lib/constants";
import { Phone } from "lucide-react";

const SERVICOS = [
  { nome: "Polícia Militar", numero: "190", tel: "tel:190" },
  { nome: "SAMU", numero: "192", tel: "tel:192" },
  { nome: "Bombeiros", numero: "193", tel: "tel:193" },
  { nome: "Disque Denúncia", numero: "181", tel: "tel:181" },
];

export default function EmergenciaPage() {
  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Emergência</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Esta tela é informativa e despersonalizada.</Caption>
        </div>

        <Card className="space-y-3" highlight="amber">
          <CardTitle>Ligar agora para os serviços oficiais</CardTitle>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SERVICOS.map((s) => (
              <a
                key={s.numero}
                href={s.tel}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-primary-forte px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_4px_8px_rgba(107,76,154,0.20)] hover:brightness-90 focus-visible:outline-2 focus-visible:outline-ring"
                aria-label={`Ligar para ${s.nome}, ${s.numero}`}
              >
                <Phone className="h-4 w-4" aria-hidden />
                {s.nome} {s.numero}
              </a>
            ))}
          </div>
          <Caption>
            O botão abre o discador do seu aparelho com o número do serviço oficial — a ligação é sua, direta e gratuita.
            Em situação de risco imediato, ligue.
          </Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Situação de risco em andamento</CardTitle>
          <FixedNotice tone="warning">{TXT.emergencia}</FixedNotice>
        </Card>

        <Card className="space-y-2">
          <CardTitle>O que a plataforma faz e não faz</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Não existe alerta de emergência automático nem promessa de socorro; os botões acima só abrem o discador.</li>
            <li>Não há mediação de conflito em curso nem contato com forças de segurança em seu nome.</li>
            <li>Denúncia posterior ao fato tem resposta humana em até 24 horas úteis, na tela própria.</li>
            <li>O suporte opera exclusivamente como canal técnico e funcional do software.</li>
          </ul>
        </Card>

        <Caption>
          Números de emergência em texto puro: Polícia Militar 190 · SAMU 192 · Bombeiros 193 · Disque Denúncia 181.
          Guarde os contatos que preferir no aparelho.
        </Caption>
      </div>
    </AppShell>
  );
}
