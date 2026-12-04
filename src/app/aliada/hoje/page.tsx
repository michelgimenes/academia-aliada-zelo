"use client";

// A-01 — Hoje: card "Mural de Avisos" (primeiro bloco após a saudação, permanente — C113/N7),
// card "Serviço de Hoje" em ordem cronológica (acordos confirmados/em execução de hoje
// + compromissos próprios de hoje), card "Próximos Compromissos" com seletor 7/15/30 dias
// e atalho "Agenda e Compromissos". Zero progresso de tarefas, zero tempo, zero métrica de ocupação.

import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  ScreenTitle,
  Button, Card, CardTitle, Caption, EmptyState, FixedNotice, ListRow, SectionTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual, nomeUsuario } from "@/lib/store";
import { TXT } from "@/lib/constants";
import { inicioJanela, nomeJanela } from "@/components/aliada-blocos";
import { CalendarDays, Calculator, ChevronRight, ListChecks, Megaphone } from "lucide-react";

type LinhaHoje = {
  id: string;
  tipo: "acordo" | "compromisso";
  origem: "Cliente ZELO" | "Cliente próprio — fora do ZELO";
  hora: string;
  janela: string;
  apelido: string;
  href: string;
};

type LinhaFutura = {
  id: string;
  tipo: "acordo" | "compromisso";
  data: string;
  hora: string;
  janela: string;
  cliente: string;
  local: string;
  origem: "Cliente ZELO" | "Cliente próprio — fora do ZELO";
  href: string;
};

export default function HojePage() {
  // O corpo da tela roda só após a hidratação (dentro do AppShell) — evita 404
  // em carregamento direto enquanto o store persistente ainda não existe.
  return (
    <AppShell app="aliada">
      <HojeInner />
    </AppShell>
  );
}

function HojeInner() {
  const db = useApp((s) => s.db);
  const me = useProfissionalAtual();
  const [vistoClienteProprio, setVistoClienteProprio] = React.useState(true);

  React.useEffect(() => {
    setVistoClienteProprio(localStorage.getItem("aliada_primeira_abertura_cliente_proprio") === "sim");
  }, []);

  if (!me) notFound();

  const hoje = new Date().toISOString().slice(0, 10);

  const linhas: LinhaHoje[] = React.useMemo(() => {
    const acordos = db.acordos
      .filter((a) => a.profissionalId === me.id && (a.estado === "confirmado" || a.estado === "em_execucao") && a.data === hoje)
      .map((a) => {
        const imovel = db.imoveis.find((i) => i.id === a.imovelId);
        return {
          id: a.id,
          tipo: "acordo" as const,
          origem: "Cliente ZELO" as const,
          hora: inicioJanela(me, a.data, a.janela),
          janela: nomeJanela(a.janela),
          apelido: imovel?.apelido ?? "Imóvel do acordo",
          href: `/aliada/atendimento/${a.id}`,
        };
      });
    const proprios = db.compromissos
      .filter((c) => c.profissionalId === me.id && (c.estado === "agendado" || c.estado === "em_execucao") && c.data === hoje)
      .map((c) => {
        const cliente = db.carteira.find((x) => x.id === c.clienteId);
        return {
          id: c.id,
          tipo: "compromisso" as const,
          origem: "Cliente próprio — fora do ZELO" as const,
          hora: c.inicioPreferida || inicioJanela(me, c.data, c.janela),
          janela: nomeJanela(c.janela),
          apelido: cliente ? `${cliente.nomeCompleto} · ${cliente.bairro}` : "Cliente próprio",
          href: `/aliada/agenda/compromisso/${c.id}`,
        };
      });
    return [...acordos, ...proprios].sort((a, b) => a.hora.localeCompare(b.hora));
  }, [db, me, hoje]);

  const temProprioHoje = linhas.some((l) => l.tipo === "compromisso");

  const muralNaoLido = db.mural.filter(
    (m) => (m.publicoAlvo === "todas" || m.publicoAlvo === "profissionais") && !m.lidoPor.includes(me.id) && m.validade >= hoje
  );

  // C113 (N7) — Próximos Compromissos: acordos ativos e compromissos próprios com data
  // futura, no período escolhido (7/15/30 dias, padrão 7), em ordem cronológica.
  const [periodoDias, setPeriodoDias] = React.useState<7 | 15 | 30>(7);
  const proximos: LinhaFutura[] = React.useMemo(() => {
    const limite = new Date(hoje + "T12:00:00");
    limite.setDate(limite.getDate() + periodoDias);
    const limiteISO = limite.toISOString().slice(0, 10);
    const acordos = db.acordos
      .filter((a) => a.profissionalId === me.id && (a.estado === "confirmado" || a.estado === "em_execucao") && a.data > hoje && a.data <= limiteISO)
      .map((a) => {
        const imovel = db.imoveis.find((i) => i.id === a.imovelId);
        const cliente = db.contratantes.find((c) => c.id === a.contratanteId);
        return {
          id: a.id,
          tipo: "acordo" as const,
          data: a.data,
          hora: inicioJanela(me, a.data, a.janela),
          janela: nomeJanela(a.janela),
          cliente: cliente?.nomeExibicao ?? "Cliente ZELO",
          local: imovel?.apelido ?? "Imóvel do acordo",
          origem: "Cliente ZELO" as const,
          href: `/aliada/atendimento/${a.id}`,
        };
      });
    const proprios = db.compromissos
      .filter((c) => c.profissionalId === me.id && (c.estado === "agendado" || c.estado === "em_execucao") && c.data > hoje && c.data <= limiteISO)
      .map((c) => {
        const cliente = db.carteira.find((x) => x.id === c.clienteId);
        return {
          id: c.id,
          tipo: "compromisso" as const,
          data: c.data,
          hora: c.inicioPreferida || inicioJanela(me, c.data, c.janela),
          janela: nomeJanela(c.janela),
          cliente: cliente ? cliente.nomeCompleto : "Cliente próprio",
          local: cliente?.bairro ? `bairro ${cliente.bairro}` : "fora do ZELO",
          origem: "Cliente próprio — fora do ZELO" as const,
          href: `/aliada/agenda/compromisso/${c.id}`,
        };
      });
    return [...acordos, ...proprios].sort((a, b) => `${a.data} ${a.hora}`.localeCompare(`${b.data} ${b.hora}`));
  }, [db, me, hoje, periodoDias]);

  const dataCurta = (iso: string) =>
    new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });

  const marcarVisto = () => {
    localStorage.setItem("aliada_primeira_abertura_cliente_proprio", "sim");
    setVistoClienteProprio(true);
  };

  return (
    <div className="space-y-6">
        <div>
          {/* AD-3: rótulo "Hoje" junto à data, por extenso */}
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-primary-texto">Hoje · </span>
            {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
          </p>
          <ScreenTitle>Olá, {nomeUsuario(me.id)}</ScreenTitle>
        </div>

        {/* C113 (N7) — Mural de Avisos: primeiro bloco após a saudação, permanente.
            A faixa condicional anterior foi incorporada a este card (sem duplicação). */}
        <Card className="space-y-2">
          <CardTitle>
            <span className="inline-flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" aria-hidden /> Mural de Avisos
            </span>
          </CardTitle>
          {muralNaoLido.length > 0 ? (
            <p className="text-sm font-semibold text-warning-texto">
              Há {muralNaoLido.length === 1 ? "1 aviso não lido" : `${muralNaoLido.length} avisos não lidos`}.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Sem avisos não lidos.</p>
          )}
          <div>
            <Link href="/aliada/mural">
              <Button variant={muralNaoLido.length > 0 ? "primary" : "secondary"}>Abrir o Mural</Button>
            </Link>
          </div>
        </Card>

        <Card highlight="primary" className="space-y-3">
          <CardTitle>Serviço de Hoje</CardTitle>
          {linhas.length === 0 ? (
            <EmptyState
              titulo="Nenhuma sessão para hoje"
              texto="Acordos confirmados e compromissos com clientes próprios para a data de hoje aparecem aqui, em ordem cronológica."
              acao={{ href: "/aliada/agenda", label: "Abrir a agenda" }}
            />
          ) : (
            <ul className="space-y-2">
              {linhas.map((l) => (
                <li key={l.id}>
                  <ListRow href={l.href} className="flex-col items-start gap-1">
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className={l.tipo === "acordo" ? "text-xs font-semibold uppercase tracking-wide text-primary-texto" : "text-xs font-semibold uppercase tracking-wide text-muted-foreground"}>
                        {l.origem}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                    </span>
                    <span className="flex w-full items-baseline gap-2">
                      <span className="font-heading text-lg font-bold">{l.hora}</span>
                      <span className="text-sm text-muted-foreground">janela da {l.janela.toLowerCase()}</span>
                    </span>
                    <span className="text-sm">{l.apelido}</span>
                  </ListRow>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* C113 (N7) — Próximos Compromissos: imediatamente abaixo de Serviço de Hoje,
            com seletor 7/15/30 dias (padrão 7) e ordem cronológica */}
        <Card className="space-y-3">
          <CardTitle>Próximos Compromissos</CardTitle>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Período dos próximos compromissos">
            {([7, 15, 30] as const).map((d) => (
              <Button
                key={d}
                size="sm"
                variant={periodoDias === d ? "primary" : "outline"}
                onClick={() => setPeriodoDias(d)}
                aria-pressed={periodoDias === d}
              >
                {d} dias
              </Button>
            ))}
          </div>
          {proximos.length === 0 ? (
            <EmptyState
              titulo={`Nenhum compromisso nos próximos ${periodoDias} dias`}
              texto="Acordos confirmados e compromissos com clientes próprios, com data futura dentro do período escolhido, aparecem aqui em ordem cronológica."
              acao={{ href: "/aliada/agenda", label: "Abrir a agenda" }}
            />
          ) : (
            <ul className="space-y-2">
              {proximos.map((l) => (
                <li key={l.id}>
                  <ListRow href={l.href} className="flex-col items-start gap-1">
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className={l.tipo === "acordo" ? "text-xs font-semibold uppercase tracking-wide text-primary-texto" : "text-xs font-semibold uppercase tracking-wide text-muted-foreground"}>
                        {dataCurta(l.data)} · {l.origem}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                    </span>
                    <span className="flex w-full items-baseline gap-2">
                      <span className="font-heading text-lg font-bold">{l.hora}</span>
                      <span className="text-sm text-muted-foreground">janela da {l.janela.toLowerCase()}</span>
                    </span>
                    <span className="text-sm">{l.cliente} · {l.local}</span>
                  </ListRow>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {temProprioHoje && !vistoClienteProprio && (
          <FixedNotice tone="warning">
            <p>{TXT.clienteProprio}</p>
            <div className="mt-2">
              <Button size="sm" variant="secondary" onClick={marcarVisto}>Entendi</Button>
            </div>
          </FixedNotice>
        )}

        <section aria-label="Atalhos" className="space-y-3">
          <SectionTitle className="sr-only">Atalhos</SectionTitle>
          <ListRow href="/aliada/solicitacoes">
            <span className="flex items-center gap-3"><ListChecks className="h-5 w-5 text-primary" aria-hidden /> Solicitações</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          <ListRow href="/aliada/agenda">
            <span className="flex items-center gap-3"><CalendarDays className="h-5 w-5 text-primary" aria-hidden /> Agenda e Compromissos</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          <ListRow href="/aliada/orcamentos">
            <span className="flex items-center gap-3"><Calculator className="h-5 w-5 text-primary" aria-hidden /> Orçamentos</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
        </section>

        <Caption>
          Este resumo mostra o serviço de hoje e os próximos compromissos. Não há contagem de tarefas, tempo ou ocupação.
        </Caption>
    </div>
  );
}
