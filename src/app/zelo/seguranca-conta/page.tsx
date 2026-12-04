"use client";

// C-18 — Segurança da conta: sessão atual, dispositivos confiáveis, senha e
// bloqueio por falhas de acesso (por conta, não por aparelho).
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, FixedNotice, StatusPill, toast , Skeleton } from "@/components/kit";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataHoraBR, nowISO } from "@/lib/utils";

export default function SegurancaContaPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const dispositivos = db.dispositivos.filter((d) => d.userId === contratante.id);
  const sessao = db.sessao;
  const dispAtual = dispositivos.find((d) => d.id === sessao?.dispositivoId);

  const alternarConfianca = (id: string, confiavel: boolean) => {
    update("dispositivos", id, { confiavel });
    toast.info(confiavel ? "Dispositivo marcado como confiável." : "Dispositivo removido dos confiáveis. Novas sessões exigirão confirmação.");
  };

  const encerrarOutras = () => {
    toast.info("Sessões em outros aparelhos são encerradas ao trocar a senha. A senha se altera pelo canal de recuperação, por e-mail confirmado.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Segurança da conta</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Sessão, dispositivos e proteções de acesso.</Caption>
        </div>

        <Card className="space-y-2">
          <CardTitle>Sessão atual</CardTitle>
          <p className="text-sm">Iniciada em {dataHoraBR(sessao?.iniciadaEm ?? nowISO())}</p>
          <p className="text-sm text-muted-foreground">{dispAtual?.nome ?? "Navegador atual"} · {sessao?.confiavel ? "dispositivo confiável" : "dispositivo ainda não confiável"}</p>
          <Caption>A sessão dura 30 dias. A conta tem bloqueio temporário de 30 minutos após 10 falhas de acesso — a proteção é por conta, nunca por aparelho.</Caption>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Dispositivos</CardTitle>
          {dispositivos.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum dispositivo registrado.</p>
          ) : (
            <div className="space-y-2">
              {dispositivos.map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface p-3">
                  <div>
                    <p className="text-sm font-semibold">{d.nome}</p>
                    <p className="text-xs text-muted-foreground">Último acesso {dataHoraBR(d.ultimoAcesso)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill estado={d.confiavel ? "ativa" : "inativo"} />
                    <Button size="sm" variant="tertiary" onClick={() => alternarConfianca(d.id, !d.confiavel)}>
                      {d.confiavel ? "Remover confiança" : "Marcar confiável"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-2">
          <CardTitle>Senha e sessões</CardTitle>
          <FixedNotice>
            A troca de senha acontece pelo canal de recuperação, com e-mail confirmado. Trocar a senha encerra as sessões em outros aparelhos; a sessão atual permanece.
          </FixedNotice>
          <Button variant="secondary" onClick={encerrarOutras}>Como encerrar outras sessões</Button>
        </Card>

        <Caption>Nenhuma credencial de acesso a imóveis — senhas de portaria, chaves, códigos — pertence a esta tela. A plataforma não coleta esses dados em nenhuma superfície.</Caption>
      </div>
    </AppShell>
  );
}
