"use client";

// C-27 — Preferências de notificação (profissional) + lista de notificações
// recebidas. Eventos obrigatórios da matriz §58 aparecem travados como "Sempre
// ativo", com explicação; nos demais, você escolhe canal. Ausência de notificação
// nunca reduz visibilidade nem é registrada como comportamento.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Badge, ToggleDeclaracao, FixedNotice, toast , Skeleton } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";

const ESCOLHIVEIS: { id: string; nome: string; nota: string }[] = [
  { id: "contraproposta", nome: "Contraproposta recebida", nota: "Notificação e e-mail, entre 8h e 20h." },
  { id: "solicitacao_liberada", nome: "Solicitação liberada por confirmação de outra profissional", nota: "Somente notificação, entre 8h e 22h." },
  { id: "lembrete_sessao", nome: "Lembrete de sessão, 24h e 4h antes", nota: "Somente notificação, entre 8h e 22h." },
  { id: "lembrete_proprio", nome: "Lembrete de compromisso com cliente próprio, 24h e 4h antes", nota: "Somente notificação, entre 8h e 22h." },
  { id: "pagamento_declarado", nome: "Pagamento declarado por uma das partes", nota: "Somente notificação, entre 8h e 22h." },
  { id: "avaliacao_recebida", nome: "Avaliação recebida", nota: "E-mail, entre 8h e 20h." },
  { id: "lista_espera", nome: "Profissional compatível disponível na lista de espera", nota: "E-mail, entre 8h e 20h." },
];

const TRAVADOS: { nome: string; canais: string; explicacao: string }[] = [
  { nome: "Nova solicitação, de busca ou de link", canais: "Notificação e e-mail", explicacao: "O evento não pode ser desativado: é ele que abre o prazo de resposta. Você escolhe os canais abaixo." },
  { nome: "Acordo confirmado", canais: "Notificação e e-mail", explicacao: "Evento obrigatório das duas partes — a confirmação inicia as obrigações combinadas." },
  { nome: "Acordo cancelado por qualquer das partes", canais: "Notificação e e-mail", explicacao: "Evento obrigatório: a outra parte precisa saber que a sessão deixou de valer." },
  { nome: "Divergência declaratória mantida por 48 horas", canais: "Notificação e e-mail", explicacao: "Aviso obrigatório após 48 horas de divergência de pagamento sem resolução." },
  { nome: "Cobrança, atraso e cortesia da assinatura", canais: "E-mail e notificação", explicacao: "Avisos do contrato da assinatura, incluindo primeira cobrança confirmada." },
  { nome: "Aviso prévio de 30 dias sobre pesos ou critérios de nível", canais: "E-mail e mural", explicacao: "A antecedência de 30 dias é obrigação contratual e não pode depender de você abrir o mural." },
  { nome: "Perda do critério de mérito do Nível 3, com 15 dias de antecedência", canais: "E-mail", explicacao: "Aviso com antecedência obrigatória de 15 dias." },
  { nome: "Segurança ou denúncia", canais: "Notificação e contato humano", explicacao: "Qualquer horário, sem silêncio noturno, com prioridade máxima." },
];

type Prefs = Record<string, { push: boolean; email: boolean }>;

export default function NotificacoesPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const profissional = useProfissionalAtual();

  if (!profissional)
    return (
      <AppShell app="aliada">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const prefs: Prefs = profissional.notificacoesPrefs ?? {};
  const minhas = db.notificacoes
    .filter((n) => n.userId === profissional.id)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  const naoLidas = minhas.filter((n) => !n.lida).length;

  const setPref = (evento: string, canal: "push" | "email", v: boolean) => {
    const atual = prefs[evento] ?? { push: true, email: true };
    const novo: Prefs = { ...prefs, [evento]: { ...atual, [canal]: v } };
    update("profissionais", profissional.id, { notificacoesPrefs: novo });
    update("users", profissional.id, { notificacoesPrefs: novo });
  };

  const marcarTodas = () => {
    for (const n of minhas) if (!n.lida) update("notificacoes", n.id, { lida: true });
    toast.info("Notificações marcadas como lidas.");
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Preferências de notificação</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            {naoLidas > 0 ? `${naoLidas} notificação${naoLidas > 1 ? "ões" : ""} não lida${naoLidas > 1 ? "s" : ""}.` : "Tudo lido por aqui."}
          </Caption>
        </div>

        <Card className="space-y-3">
          <CardTitle>Eventos com canal escolhível</CardTitle>
          {ESCOLHIVEIS.map((ev) => {
            const p = prefs[ev.id] ?? { push: true, email: true };
            return (
              <div key={ev.id} className="rounded-lg border border-border bg-surface p-3">
                <p className="text-sm font-semibold">{ev.nome}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{ev.nota}</p>
                <div className="mt-2 space-y-2">
                  <ToggleDeclaracao checked={p.push} onChange={(v) => setPref(ev.id, "push", v)} titulo="Notificação no aparelho (push)" />
                  <ToggleDeclaracao checked={p.email} onChange={(v) => setPref(ev.id, "email", v)} titulo="E-mail" />
                </div>
              </div>
            );
          })}
          <Caption>
            Silêncio padrão entre 21h e 8h para tudo que não seja segurança. Nenhum fluxo essencial depende de
            notificação recebida: tudo é acessível pela caixa de entrada dentro da aplicação.
          </Caption>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Nova solicitação — evento obrigatório</CardTitle>
            <Badge variant="pendente">Sempre ativo</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            O evento não pode ser desativado; você escolhe o canal.
          </p>
          <div className="space-y-2">
            <ToggleDeclaracao
              checked={(prefs["nova_solicitacao"] ?? { push: true, email: true }).push}
              onChange={(v) => setPref("nova_solicitacao", "push", v)}
              titulo="Notificação no aparelho (push)"
            />
            <ToggleDeclaracao
              checked={(prefs["nova_solicitacao"] ?? { push: true, email: true }).email}
              onChange={(v) => setPref("nova_solicitacao", "email", v)}
              titulo="E-mail"
            />
          </div>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Eventos sempre ativos</CardTitle>
          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {TRAVADOS.map((ev) => (
              <div key={ev.nome} className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold">{ev.nome}</p>
                  <Badge variant="pendente">Sempre ativo</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Canais: {ev.canais}.</p>
                <p className="mt-1 text-sm text-foreground/90">{ev.explicacao}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Para receber notificações no aparelho</CardTitle>
          <p className="text-sm text-muted-foreground">
            Alguns aparelhos exigem que o aplicativo esteja instalado na tela inicial para entregar notificações. Se
            for o seu caso, instale o aplicativo — e lembre que o e-mail é um canal alternativo equivalente, sempre
            disponível mesmo sem instalação.
          </p>
          <FixedNotice>
            A ausência de notificação não reduz a visibilidade do seu perfil e não é registrada como comportamento.
          </FixedNotice>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Recebidas</CardTitle>
            {naoLidas > 0 && (
              <Button size="sm" variant="secondary" onClick={marcarTodas}>Marcar todas como lidas</Button>
            )}
          </div>
          {minhas.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma notificação até agora.</p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {minhas.map((n) => (
                <div
                  key={n.id}
                  className={n.lida ? "rounded-lg border border-border bg-surface p-3 opacity-80" : "rounded-lg border border-primary/40 bg-primary-soft/40 p-3"}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{n.titulo}</p>
                    <span className="text-xs text-muted-foreground">{dataHoraBR(n.criadoEm)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{n.texto}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
