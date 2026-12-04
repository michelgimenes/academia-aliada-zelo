"use client";

// A-19/A-20/A-21 + AD-1..AD-5 + AD-11 — Agenda com três abas na ordem definida pelo
// AD-11: Compromissos (primeira aba e padrão — o que o usuário quer ver primeiro),
// Grade e Mês.
//  • Compromissos: lista com rótulo de origem, CTA permanente "Registrar sessão
//    privada" (AD-2) e rótulo "Hoje" junto à data (AD-3).
//  • Grade: grade semanal (carrossel de cards 230px < 1280px; 7 colunas em ≥1280px).
//    Blocos mostram resumo factual (sem controles inline) e a edição acontece no
//    formulário não-drag pré-preenchido (AD-5). Zero transbordo de conteúdo.
//  • Mês: grade mensal para bloquear/liberar dias do mês (AD-1), gravando em
//    agenda.diasBloqueados com registro anterior → novo (§21.1).
// Zero contagem de horas, dias consecutivos, meta de ocupação ou taxa de aceite.

import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  ScreenTitle,
  Button, Caption, Card, CardTitle, ConfirmDanger, EmptyState, Field, FixedNotice, Input,
  ListRow, Modal, Segmented, StatusPill, Stepper, ToggleDeclaracao, toast,
} from "@/components/kit";
import { useApp, useProfissionalAtual, nomeUsuario } from "@/lib/store";
import { DIAS, JANELAS, TXT } from "@/lib/constants";
import { dataBR, ehHoje, hojeISO, nowISO } from "@/lib/utils";
import type { AgendaState, GradeJanela, RegistroAgenda } from "@/lib/types";
import { nomeJanela } from "@/components/aliada-blocos";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";

type Aba = "compromissos" | "grade" | "mes";

// ISO local de um dia do mês exibido (sem hora)
function isoDe(ano: number, mes: number, dia: number): string {
  return `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export default function AgendaPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
      <AgendaInner />
    </AppShell>
  );
}

function AgendaInner() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();
  // AD-11: a primeira aba é Compromissos (padrão) — compromissos antes da grade
  const [aba, setAba] = React.useState<Aba>("compromissos");
  const [removendo, setRemovendo] = React.useState<string | null>(null);

  if (!me) notFound();

  const agenda = me.agenda;

  // Grava a agenda acrescentando o registro §21.1 (anterior → novo, com data/hora)
  const gravarAgenda = (nova: Omit<AgendaState, "registro">, registro?: RegistroAgenda) => {
    update("profissionais", me.id, {
      agenda: { ...nova, registro: registro ? [registro, ...(agenda.registro ?? [])] : agenda.registro },
    });
  };

  // ---------- formulário não-drag (adicionar e editar — AD-5) ----------
  const [modalAberto, setModalAberto] = React.useState(false);
  const [editandoIndex, setEditandoIndex] = React.useState<number | null>(null);
  const [novoDia, setNovoDia] = React.useState("1");
  const [novaJanela, setNovaJanela] = React.useState("manha");
  const [novoInicio, setNovoInicio] = React.useState("08:00");
  const [novaDuracao, setNovaDuracao] = React.useState(4);
  const [novoMeioPeriodo, setNovoMeioPeriodo] = React.useState(false);

  const abrirAdicao = () => {
    setEditandoIndex(null);
    setNovoDia("1");
    setNovaJanela("manha");
    setNovoInicio("08:00");
    setNovaDuracao(4);
    setNovoMeioPeriodo(false);
    setModalAberto(true);
  };

  const abrirEdicao = (index: number) => {
    const g = agenda.grade[index];
    if (!g) return;
    setEditandoIndex(index);
    setNovoDia(String(g.dia));
    setNovaJanela(g.janela);
    setNovoInicio(g.inicioPreferida);
    setNovaDuracao(g.duracaoEstimada);
    setNovoMeioPeriodo(g.meioPeriodo);
    setModalAberto(true);
  };

  const janelaDuplicada = (dia: number, janela: string, ignorarIndex: number | null) =>
    agenda.grade.some((g, i) => g.dia === dia && g.janela === janela && i !== ignorarIndex);

  const salvarJanela = () => {
    const dia = Number(novoDia);
    if (janelaDuplicada(dia, novaJanela, editandoIndex)) {
      toast.erro("Este dia já tem um bloco nesta janela. Edite o bloco existente ou escolha outra janela.");
      return;
    }
    const bloco: GradeJanela = {
      dia,
      janela: novaJanela as GradeJanela["janela"],
      inicioPreferida: novoInicio,
      duracaoEstimada: novaDuracao,
      meioPeriodo: novoMeioPeriodo,
    };
    if (editandoIndex === null) {
      gravarAgenda({ ...agenda, grade: [...agenda.grade, bloco] }, {
        campo: "Janela da grade",
        anterior: "não declarada",
        novo: `${DIAS[dia]} · ${nomeJanela(bloco.janela)} · início ${bloco.inicioPreferida} · ${bloco.duracaoEstimada} h`,
        quando: nowISO(),
      });
      toast.sucesso("Janela adicionada à grade.");
    } else {
      const anterior = agenda.grade[editandoIndex];
      gravarAgenda({ ...agenda, grade: agenda.grade.map((g, i) => (i === editandoIndex ? bloco : g)) }, {
        campo: `Janela da grade — ${DIAS[anterior.dia]} · ${nomeJanela(anterior.janela)}`,
        anterior: `início ${anterior.inicioPreferida} · ${anterior.duracaoEstimada} h · ${anterior.meioPeriodo ? "aceita" : "não aceita"} meio período`,
        novo: `início ${bloco.inicioPreferida} · ${bloco.duracaoEstimada} h · ${bloco.meioPeriodo ? "aceita" : "não aceita"} meio período`,
        quando: nowISO(),
      });
      toast.sucesso("Janela atualizada. Acordos já confirmados não são afetados.");
    }
    setModalAberto(false);
  };

  const removerBloco = () => {
    if (removendo === null) return;
    const anterior = agenda.grade[Number(removendo)];
    if (anterior) {
      gravarAgenda({ ...agenda, grade: agenda.grade.filter((_, i) => i !== Number(removendo)) }, {
        campo: `Janela da grade — ${DIAS[anterior.dia]} · ${nomeJanela(anterior.janela)}`,
        anterior: `início ${anterior.inicioPreferida} · ${anterior.duracaoEstimada} h`,
        novo: "removida",
        quando: nowISO(),
      });
    }
    setRemovendo(null);
    toast.sucesso("Janela removida da grade.");
  };

  // ---------- lista de compromissos ----------
  const hoje = hojeISO();
  const compromissos = [
    ...db.acordos
      .filter((a) => a.profissionalId === me.id && ["confirmado", "em_execucao"].includes(a.estado))
      .map((a) => {
        const imovel = db.imoveis.find((i) => i.id === a.imovelId);
        return {
          id: a.id,
          origem: "Cliente ZELO" as const,
          data: a.data,
          janela: a.janela,
          descricao: `${imovel?.apelido ?? "Imóvel do acordo"} · ${nomeUsuario(a.contratanteId)}`,
          estado: a.estado,
          href: `/aliada/atendimento/${a.id}`,
        };
      }),
    ...db.compromissos
      .filter((c) => c.profissionalId === me.id && ["agendado", "em_execucao"].includes(c.estado))
      .map((c) => {
        const cliente = db.carteira.find((x) => x.id === c.clienteId);
        return {
          id: c.id,
          origem: "Cliente próprio — fora do ZELO" as const,
          data: c.data,
          janela: c.janela,
          descricao: cliente ? `${cliente.nomeCompleto} · ${cliente.bairro}` : "Cliente próprio",
          estado: c.estado,
          href: `/aliada/agenda/compromisso/${c.id}`,
        };
      }),
  ].sort((a, b) => a.data.localeCompare(b.data) || a.janela.localeCompare(b.janela));

  // Compromissos por data (para a Grade mensal — AD-1)
  const porData = new Map<string, { zelo: number; proprio: number }>();
  for (const c of compromissos) {
    const atual = porData.get(c.data) ?? { zelo: 0, proprio: 0 };
    if (c.origem === "Cliente ZELO") atual.zelo += 1;
    else atual.proprio += 1;
    porData.set(c.data, atual);
  }

  const gradePorDia = (dia: number) => agenda.grade.filter((g) => g.dia === dia);

  return (
    <div className="space-y-4">
        <ScreenTitle>Agenda</ScreenTitle>
<Caption className="mt-1.5 mb-6">Seus compromissos, acordos e sessões privadas em lista, grade ou mês.</Caption>
        <FixedNotice tone="warning">{TXT.agenda}</FixedNotice>

        {/* AD-11: ordem das abas — Compromissos primeiro, depois Grade e Mês */}
        <Segmented
          value={aba}
          onChange={setAba}
          options={[
            { value: "compromissos", label: "Compromissos" },
            { value: "grade", label: "Grade" },
            { value: "mes", label: "Mês" },
          ]}
        />

        {aba === "grade" && (
          <section aria-label="Grade semanal" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Grade semanal</CardTitle>
              <Button size="sm" variant="secondary" onClick={abrirAdicao}>
                <Plus className="h-4 w-4" aria-hidden /> Adicionar janela
              </Button>
            </div>

            {/* <1280px: carrossel por dia (cards de 230px, iguais ao mobile);
                ≥1280px: 7 colunas visíveis (AD-5). AD-32/C51 — região rolável
                focalizável e nomeada, para rolagem operável por teclado (WCAG 2.1.1). */}
            <div
              className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 xl:grid xl:grid-cols-7 xl:overflow-visible"
              tabIndex={0}
              role="region"
              aria-label="Grade semanal por dia — role horizontalmente para ver todos os dias"
            >
              {DIAS.map((nomeDia, dia) => (
                <div
                  key={nomeDia}
                  className="min-w-[230px] shrink-0 snap-start rounded-xl border border-border bg-elevated p-3 xl:min-w-0"
                >
                  <p className="mb-2 text-sm font-semibold">{nomeDia}</p>
                  <div className="space-y-2">
                    {gradePorDia(dia).length === 0 && (
                      <p className="text-sm text-muted-foreground">Nenhuma janela declarada.</p>
                    )}
                    {agenda.grade
                      .map((g, i) => ({ g, i }))
                      .filter(({ g }) => g.dia === dia)
                      .map(({ g, i }) => (
                        <div key={`${g.dia}-${g.janela}-${i}`} className="space-y-2 rounded-lg border border-border bg-surface p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold">{nomeJanela(g.janela)}</span>
                            <Button size="icon" variant="ghost" aria-label={`Remover bloco de ${nomeJanela(g.janela)} de ${nomeDia}`} onClick={() => setRemovendo(String(i))}>
                              <X className="h-4 w-4" aria-hidden />
                            </Button>
                          </div>
                          {/* Resumo factual — texto com quebra livre, sem controles de largura fixa (AD-5) */}
                          <p className="text-sm">Início {g.inicioPreferida} · Duração {g.duracaoEstimada} h</p>
                          <p className="text-xs text-muted-foreground">Meio período: {g.meioPeriodo ? "aceita" : "não aceita"}</p>
                          <Button size="sm" variant="secondary" className="w-full" onClick={() => abrirEdicao(i)}>
                            Editar janela
                          </Button>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>

            <Caption>
              A janela é faixa de disponibilidade, nunca compromisso. O compromisso só existe após acordo confirmado ou após registro de sessão com cliente próprio. A alteração tem efeito imediato e não afeta acordos já confirmados.
            </Caption>
            <Link href="/aliada/agenda/regras" className="text-sm font-semibold text-primary-texto underline">Regras da agenda (antecedência, limite por dia, dias bloqueados)</Link>
            <Link href="/aliada/agenda/sessao-privada" className="block text-sm font-semibold text-primary-texto underline">Registrar sessão com cliente próprio</Link>
          </section>
        )}

        {aba === "compromissos" && (
          <section aria-label="Compromissos" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Compromissos</CardTitle>
              {/* AD-2: acesso permanente, em qualquer plano e qualquer estado da lista */}
              <Link href="/aliada/agenda/sessao-privada" className="shrink-0 whitespace-nowrap">
                <Button size="sm" variant="secondary">Registrar sessão privada</Button>
              </Link>
            </div>
            {compromissos.length === 0 ? (
              <EmptyState
                titulo="Nenhum compromisso agendado"
                texto="Acordos confirmados e sessões com clientes próprios aparecem aqui, com o rótulo de origem. Use o botão acima para registrar uma sessão com cliente próprio."
              />
            ) : (
              <ul className="space-y-2">
                {compromissos.map((c) => (
                  <li key={`${c.origem}-${c.id}`}>
                    <ListRow href={c.href} className="flex-col items-start gap-1">
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className={c.origem === "Cliente ZELO" ? "text-xs font-semibold uppercase tracking-wide text-primary-texto" : "text-xs font-semibold uppercase tracking-wide text-muted-foreground"}>
                          {c.origem}
                        </span>
                        <StatusPill estado={c.estado} />
                      </span>
                      {/* AD-3: "Hoje" junto à data, sem substituir a data absoluta */}
                      <span className="text-sm font-semibold">
                        {ehHoje(c.data) && <span className="text-primary-texto">Hoje · </span>}
                        {dataBR(c.data)} · janela da {nomeJanela(c.janela).toLowerCase()}
                      </span>
                      <span className="text-sm text-muted-foreground">{c.descricao}</span>
                      <span className="flex w-full items-center justify-between">
                        <Caption>{c.data >= hoje ? "próxima sessão" : "sessão em andamento ou recente"}</Caption>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
                      </span>
                    </ListRow>
                  </li>
                ))}
              </ul>
            )}
            <Caption>Compromissos de qualquer origem convivem na mesma grade. Não há contagem de horas, dias consecutivos, meta de ocupação ou taxa de aceite.</Caption>
          </section>
        )}

        {aba === "mes" && (
          <GradeMensal
            agenda={agenda}
            porData={porData}
            onBloquear={bloquearDia}
            onLiberar={liberarDia}
          />
        )}

        <Modal
          open={modalAberto}
          onClose={() => setModalAberto(false)}
          titulo={editandoIndex === null ? "Adicionar janela à grade" : "Editar janela da grade"}
          actions={
            <>
              <Button variant="secondary" onClick={() => setModalAberto(false)}>Cancelar</Button>
              <Button onClick={salvarJanela}>{editandoIndex === null ? "Adicionar" : "Salvar"}</Button>
            </>
          }
        >
          <div className="space-y-3">
            <Field label="Dia da semana">
              <Segmented
                value={novoDia}
                onChange={setNovoDia}
                wrap
                options={DIAS.map((d, i) => ({ value: String(i), label: d }))}
              />
            </Field>
            <Field label="Janela">
              <Segmented
                value={novaJanela}
                onChange={setNovaJanela}
                wrap
                options={JANELAS.map((j) => ({ value: j.id, label: j.nome }))}
              />
            </Field>
            <Field label="Início preferido">
              <Input type="time" value={novoInicio} onChange={(e) => setNovoInicio(e.target.value)} />
            </Field>
            <Field label="Duração estimada (horas)">
              <Stepper value={novaDuracao} onChange={setNovaDuracao} min={1} max={12} label="Duração estimada" />
            </Field>
            <ToggleDeclaracao titulo="Aceita meio período" texto="Permite dividir a janela em meio período, se combinado." checked={novoMeioPeriodo} onChange={setNovoMeioPeriodo} />
          </div>
        </Modal>

        <ConfirmDanger
          open={removendo !== null}
          onClose={() => setRemovendo(null)}
          onConfirm={removerBloco}
          titulo="Remover janela da grade"
          texto="A janela deixa de ficar disponível para novos agendamentos. Acordos já confirmados não são afetados."
          botaoConfirmar="Remover"
        />
    </div>
  );

  // ---------- ações da Grade mensal (AD-1) — definidas após o retorno via hoisting ----------
  function bloquearDia(dataISO: string) {
    if (agenda.diasBloqueados.includes(dataISO)) return;
    gravarAgenda({ ...agenda, diasBloqueados: [...agenda.diasBloqueados, dataISO] }, {
      campo: "Dia bloqueado (grade mensal)",
      anterior: "liberado",
      novo: `bloqueado em ${dataBR(dataISO)}`,
      quando: nowISO(),
    });
    toast.sucesso(`Dia ${dataBR(dataISO)} bloqueado para novos agendamentos. Acordos já confirmados não são afetados.`);
  }

  function liberarDia(dataISO: string) {
    if (!agenda.diasBloqueados.includes(dataISO)) return;
    gravarAgenda({ ...agenda, diasBloqueados: agenda.diasBloqueados.filter((d) => d !== dataISO) }, {
      campo: "Dia bloqueado (grade mensal)",
      anterior: `bloqueado em ${dataBR(dataISO)}`,
      novo: "liberado",
      quando: nowISO(),
    });
    toast.sucesso(`Dia ${dataBR(dataISO)} liberado para novos agendamentos.`);
  }
}

/* ===================== Grade mensal (AD-1) ===================== */
function GradeMensal({
  agenda,
  porData,
  onBloquear,
  onLiberar,
}: {
  agenda: AgendaState;
  porData: Map<string, { zelo: number; proprio: number }>;
  onBloquear: (iso: string) => void;
  onLiberar: (iso: string) => void;
}) {
  const db = useApp((s) => s.db);
  const me = useProfissionalAtual();
  const hoje = hojeISO();
  const [ref, setRef] = React.useState(() => {
    const d = new Date();
    return { ano: d.getFullYear(), mes: d.getMonth() };
  });
  const [diaSelecionado, setDiaSelecionado] = React.useState<string | null>(null);

  const primeiroDiaSemana = new Date(ref.ano, ref.mes, 1).getDay(); // 0=Dom
  const diasNoMes = new Date(ref.ano, ref.mes + 1, 0).getDate();
  const mesRotulo = new Date(ref.ano, ref.mes, 1)
    .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    .replace(/^./, (c) => c.toUpperCase());

  const mesAtualAgora = (() => {
    const d = new Date();
    return d.getFullYear() === ref.ano && d.getMonth() === ref.mes;
  })();

  const compromissosDoDia = (iso: string): { id: string; origem: "Cliente ZELO" | "Cliente próprio — fora do ZELO"; href: string; resumo: string }[] => [
    ...db.acordos
      .filter((a) => a.profissionalId === me?.id && a.data === iso && ["confirmado", "em_execucao"].includes(a.estado))
      .map((a) => ({ id: a.id, origem: "Cliente ZELO" as const, href: `/aliada/atendimento/${a.id}`, resumo: nomeUsuario(a.contratanteId) })),
    ...db.compromissos
      .filter((c) => c.profissionalId === me?.id && c.data === iso && ["agendado", "em_execucao"].includes(c.estado))
      .map((c) => {
        const cliente = db.carteira.find((x) => x.id === c.clienteId);
        return { id: c.id, origem: "Cliente próprio — fora do ZELO" as const, href: `/aliada/agenda/compromisso/${c.id}`, resumo: cliente?.nomeCompleto ?? "Cliente próprio" };
      }),
  ];

  return (
    <section aria-label="Grade mensal" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <CardTitle>{mesRotulo}</CardTitle>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" aria-label="Mês anterior" onClick={() => setRef((r) => (r.mes === 0 ? { ano: r.ano - 1, mes: 11 } : { ...r, mes: r.mes - 1 }))}>
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </Button>
          {!mesAtualAgora && (
            <Button size="sm" variant="tertiary" onClick={() => { const d = new Date(); setRef({ ano: d.getFullYear(), mes: d.getMonth() }); }}>
              Mês atual
            </Button>
          )}
          <Button size="icon" variant="ghost" aria-label="Próximo mês" onClick={() => setRef((r) => (r.mes === 11 ? { ano: r.ano + 1, mes: 0 } : { ...r, mes: r.mes + 1 }))}>
            <ChevronRight className="h-5 w-5" aria-hidden />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {DIAS.map((d) => (
          <div key={d} aria-hidden className="min-h-[28px] rounded-md bg-surface px-1 py-1 text-center text-xs font-semibold text-muted-foreground">{d}</div>
        ))}
        {Array.from({ length: primeiroDiaSemana }).map((_, i) => (
          <div key={`vazio-${i}`} aria-hidden className="min-h-[44px] rounded-lg bg-transparent" />
        ))}
        {Array.from({ length: diasNoMes }).map((_, i) => {
          const dia = i + 1;
          const iso = isoDe(ref.ano, ref.mes, dia);
          const bloqueado = agenda.diasBloqueados.includes(iso);
          const eHoje = iso === hoje;
          const comps = porData.get(iso);
          const rotulo = `${dia} de ${mesRotulo.toLowerCase()} — ${bloqueado ? "bloqueado" : "liberado"}${eHoje ? ", hoje" : ""}${comps ? `, ${comps.zelo + comps.proprio} compromisso(s)` : ""}`;
          return (
            <button
              key={iso}
              onClick={() => setDiaSelecionado(iso)}
              aria-label={rotulo}
              aria-pressed={bloqueado}
              className={`flex min-h-[44px] flex-col items-center justify-start gap-0.5 rounded-lg border p-1 text-center transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                bloqueado ? "border-destructive/40 bg-destructive/10" : "border-border bg-elevated hover:bg-surface"
              } ${eHoje ? "ring-2 ring-primary" : ""}`}
            >
              <span className={`text-xs font-semibold ${bloqueado ? "text-muted-foreground" : ""}`}>{dia}</span>
              {eHoje && <span className="text-[10px] font-semibold leading-none text-primary-texto">Hoje</span>}
              {!eHoje && bloqueado && <span className="text-[10px] font-semibold leading-none text-destructive-texto">Bloqueado</span>}
              {(comps?.zelo || comps?.proprio) && (
                <span className="flex items-center gap-0.5" aria-hidden>
                  {comps.zelo > 0 && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                  {comps.proprio > 0 && <span className="h-1.5 w-1.5 rounded-full bg-amber" />}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <Caption>
        Toque em um dia para bloquear ou liberar a data. Dias bloqueados não recebem novas solicitações; acordos já confirmados não são afetados. Ponto violeta: compromisso Cliente ZELO. Ponto âmbar: compromisso com cliente próprio.
      </Caption>
      <Link href="/aliada/agenda/regras" className="text-sm font-semibold text-primary-texto underline">Regras da agenda (antecedência, limite por dia, dias bloqueados)</Link>

      <Modal
        open={diaSelecionado !== null}
        onClose={() => setDiaSelecionado(null)}
        titulo={diaSelecionado ? `Dia ${dataBR(diaSelecionado)}` : ""}
        actions={
          diaSelecionado && (
            <>
              <Button variant="secondary" onClick={() => setDiaSelecionado(null)}>Fechar</Button>
              {agenda.diasBloqueados.includes(diaSelecionado) ? (
                <Button variant="danger" onClick={() => { onLiberar(diaSelecionado); setDiaSelecionado(null); }}>Liberar este dia</Button>
              ) : (
                <Button onClick={() => { onBloquear(diaSelecionado); setDiaSelecionado(null); }}>Bloquear este dia</Button>
              )}
            </>
          )
        }
      >
        {diaSelecionado && (() => {
          const diaSemana = new Date(`${diaSelecionado}T12:00:00`).getDay();
          const bloqueado = agenda.diasBloqueados.includes(diaSelecionado);
          const janelas = agenda.grade.filter((g) => g.dia === diaSemana);
          const comps = compromissosDoDia(diaSelecionado);
          const nomeDiaSemana = new Date(`${diaSelecionado}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long" })
            .replace(/^./, (c) => c.toUpperCase()); // só a primeira letra (pt-BR: "Sexta-feira")
          return (
            <div className="space-y-3 text-sm">
              <p className="font-semibold">{nomeDiaSemana} — {bloqueado ? "dia bloqueado" : "dia liberado"}</p>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Janelas declaradas neste dia da semana</p>
                {janelas.length === 0 ? (
                  <p className="text-muted-foreground">Nenhuma janela declarada.</p>
                ) : (
                  <ul>{janelas.map((g, i) => <li key={i}>{nomeJanela(g.janela)} · início {g.inicioPreferida} · {g.duracaoEstimada} h</li>)}</ul>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Compromissos do dia</p>
                {comps.length === 0 ? (
                  <p className="text-muted-foreground">Nenhum compromisso nesta data.</p>
                ) : (
                  <ul className="space-y-1">
                    {comps.map((c) => (
                      <li key={`${c.origem}-${c.id}`}>
                        <Link href={c.href} className="font-semibold text-primary-texto underline">
                          {c.origem} — {c.resumo}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p className="text-muted-foreground">
                {bloqueado
                  ? "Este dia está bloqueado: não recebe novas solicitações nem orçamentos com data pretendida neste dia."
                  : "Bloquear o dia impede novas solicitações nesta data. Acordos e sessões já confirmados continuam na agenda."}
              </p>
            </div>
          );
        })()}
      </Modal>
    </section>
  );
}
