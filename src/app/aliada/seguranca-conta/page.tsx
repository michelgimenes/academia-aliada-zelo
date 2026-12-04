"use client";

// C-18 — Segurança da conta (profissional): aparelhos ativos com confiança,
// encerramento remoto de todas as sessões (efeito em até 60 segundos, com confirmação
// por e-mail) e nota informativa sobre segundo fator para papéis administrativos.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, FixedNotice, StatusPill, ConfirmDanger, toast , Skeleton } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataHoraBR, nowISO, protocolo } from "@/lib/utils";

export default function SegurancaContaPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const logout = useApp((s) => s.logout);
  const add = useApp((s) => s.add);
  const profissional = useProfissionalAtual();

  const [encerrarAberto, setEncerrarAberto] = React.useState(false);

  if (!profissional)
    return (
      <AppShell app="aliada">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const dispositivos = db.dispositivos.filter((d) => d.userId === profissional.id);
  const sessao = db.sessao;
  const dispAtual = dispositivos.find((d) => d.id === sessao?.dispositivoId);

  const alternarConfianca = (id: string, confiavel: boolean) => {
    update("dispositivos", id, { confiavel });
    toast.info(
      confiavel
        ? "Aparelho marcado como confiável. A sessão deste aparelho dura 30 dias."
        : "Aparelho removido dos confiáveis. Novas entradas nele vão exigir confirmação por e-mail."
    );
  };

  const encerrarTodas = () => {
    const prot = protocolo();
    add("faleConosco", {
      userId: profissional.id,
      assunto: "Segurança",
      texto: `Encerramento remoto de sessões solicitado pela própria conta (${prot}). E-mail de confirmação enviado ao endereço confirmado; efeito em todos os aparelhos em até 60 segundos.`,
      anexos: 0,
      protocolo: prot,
      estado: "enviada" as const,
      criadoEm: nowISO(),
    });
    logout();
    toast.info("Todas as sessões estão sendo encerradas. Confirmação enviada ao seu e-mail — efeito em até 60 segundos.");
    window.location.href = "/aliada/entrar";
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Segurança da conta</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Sessão, aparelhos confiáveis e encerramento remoto.</Caption>
        </div>

        <Card className="space-y-2">
          <CardTitle>Sessão atual</CardTitle>
          <p className="text-sm">Iniciada em {dataHoraBR(sessao?.iniciadaEm ?? nowISO())}</p>
          <p className="text-sm text-muted-foreground">
            {dispAtual?.nome ?? "Navegador atual"} · {sessao?.confiavel ? "aparelho confiável" : "aparelho ainda não confiável"}
          </p>
          <Caption>
            A sessão dura 30 dias em aparelho marcado como confiável pela própria conta. Aparelho novo gera alerta por
            e-mail e só libera o acesso após confirmação. Bloqueio por falhas é por conta, nunca por aparelho: 10
            falhas seguidas bloqueiam por 30 minutos.
          </Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Aparelhos ativos</CardTitle>
          {dispositivos.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum aparelho registrado para esta conta.</p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {dispositivos.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface p-3">
                  <div>
                    <p className="text-sm font-semibold">{d.nome}</p>
                    <p className="text-xs text-muted-foreground">Último acesso em {dataHoraBR(d.ultimoAcesso)}</p>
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
          <CardTitle>Encerrar todas as sessões</CardTitle>
          <FixedNotice>
            Ao confirmar, todos os aparelhos são desconectados em até 60 segundos, incluindo o atual, e um e-mail de
            confirmação parte para o endereço confirmado da conta.
          </FixedNotice>
          <Button variant="danger" onClick={() => setEncerrarAberto(true)}>Encerrar todas as sessões</Button>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Segundo fator</CardTitle>
          <p className="text-sm text-muted-foreground">
            Contas de profissionais usam proteção por senha e confirmação de aparelho. O segundo fator é obrigatório
            para papéis administrativos de topo do produto — é uma regra da administração interna, não um recurso
            desta conta.
          </p>
        </Card>

        <Caption>
          Nenhuma credencial de acesso a imóveis — senha de portaria, chave, código ou trinca — pertence a esta tela.
          A plataforma não coleta esses dados em nenhuma superfície.
        </Caption>

        <ConfirmDanger
          open={encerrarAberto}
          onClose={() => setEncerrarAberto(false)}
          onConfirm={encerrarTodas}
          titulo="Encerrar todas as sessões"
          texto="Todos os aparelhos serão desconectados em até 60 segundos, incluindo este. Um e-mail de confirmação parte para o endereço confirmado da conta."
          botaoConfirmar="Encerrar agora"
        />
      </div>
    </AppShell>
  );
}
