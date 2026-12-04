"use client";

// AD-23 — Pesos de ordenação (Gestor/SuperAdmin): versão publicada + quatro pesos
// editáveis. Soma diferente de 100% BLOQUEIA a publicação. Parecer + aviso de 30 dias
// por e-mail e mural + publicação no instante exato da vigência + trilha imutável.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual, useLocalState, bloqueioPublicacaoAtivo, TEXTO_BLOQUEIO_PUBLICACAO } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Badge, Button, Card, Field, FixedNotice, Input, ScreenTitle, SectionTitle, Textarea, DatePicker, toast, Caption } from "@/components/kit";
import { useApp, useCollection, useApiMutations } from "@/lib/store";
import { PESOS, PESOS_VERSAO } from "@/lib/catalog";
import { K } from "@/lib/constants";
import { dataBR, dataHoraBR, hojeISO } from "@/lib/utils";

interface PesosRascunho {
  nivel: number;
  avaliacao: number;
  perfilCompleto: number;
  distancia: number;
}

interface PublicacaoPesos {
  id: string;
  versao: string;
  pesos: PesosRascunho;
  vigencia: string;
}

function PesosAdmin() {
  const incidentes = useCollection("incidentes");
  const { add, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const [rascunho, setRascunho] = useLocalState<PesosRascunho>("admin_pesos_rascunho", {
    nivel: PESOS.nivel,
    avaliacao: PESOS.avaliacao,
    perfilCompleto: PESOS.perfilCompleto,
    distancia: PESOS.distancia,
  });
  const [parecer, setParecer] = useLocalState<string>("admin_parecer_pesos", "");
  const [publicados, setPublicados] = useLocalState<PublicacaoPesos[]>("admin_pesos_publicados", []);
  const [avisoEmailMural, setAvisoEmailMural] = React.useState(false);
  const [vigencia, setVigencia] = React.useState("");
  const [erroVigencia, setErroVigencia] = React.useState<string | undefined>(undefined);
  const publicandoRef = React.useRef(false); // C105 — duplo envio na publicação de pesos

  const soma = rascunho.nivel + rascunho.avaliacao + rascunho.perfilCompleto + rascunho.distancia;
  const somaOk = soma === 100;
  const parecerOk = parecer.trim().length >= 15;
  const podePublicar = somaOk && parecerOk && avisoEmailMural && !!vigencia;

  const proximaVersao = () => {
    const atual = db.pesosVersao; // ex.: PESOS-2026-1
    const partes = atual.split("-");
    const seq = Number(partes[2] ?? "0") + 1;
    return `${partes[0]}-${partes[1]}-${seq}`;
  };

  const publicar = async () => {
    if (bloqueioPublicacaoAtivo(incidentes)) {
      toast.erro("Publicação bloqueada por incidente aberto com bloqueio vigente.");
      return;
    }
    if (!somaOk) {
      toast.erro(`Soma dos pesos é ${soma}% — publicação bloqueada até a soma ser exatamente 100%.`);
      return;
    }
    if (!parecerOk) {
      toast.erro("Registre o parecer antes de publicar.");
      return;
    }
    if (!vigencia) {
      setErroVigencia("Informe a data de vigência. A publicação ocorre no instante exato da vigência.");
      return;
    }
    if (publicandoRef.current) return; // C105 — cliques múltiplos no mesmo tick: uma publicação e uma entrada de trilha
    publicandoRef.current = true;
    setTimeout(() => { publicandoRef.current = false; }, 0);
    const novaVersao = proximaVersao();
    // Atualiza a versão no store via API (simulado aqui como persistência local + trilha)
    // Em produção real, isso seria uma mutação na API de configuração
    setPublicados([{ id: novaVersao, versao: novaVersao, pesos: rascunho, vigencia }, ...publicados]);
    gravarTrilha(
      add,
      autor,
      `Pesos de ordenação ${novaVersao}`,
      db.pesosVersao,
      novaVersao,
      `Pesos publicados: nível ${rascunho.nivel}%, avaliação ${rascunho.avaliacao}%, perfil completo ${rascunho.perfilCompleto}%, distância ${rascunho.distancia}%. Parecer registrado. Aviso de ${K.avisoPesoDias} dias enviado por e-mail e mural. Vigência ${dataBR(new Date(`${vigencia}T12:00:00`).toISOString())} — publicação no instante exato da vigência.`
    );
    toast.sucesso(`Versão ${novaVersao} agendada com aviso de 30 dias e vigência em ${dataBR(new Date(`${vigencia}T12:00:00`).toISOString())}.`);
    setVigencia("");
    setAvisoEmailMural(false);
    setErroVigencia(undefined);
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Pesos de ordenação</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Versão publicada {db.pesosVersao} · constante {PESOS_VERSAO}. Os quatro pesos publicados e a regra de soma
          fecham exatamente 100%.
        </Caption>
      </div>

      <FixedNotice tone="warning">
        Indicador-zero: soma dos pesos publicados diferente de 100% bloqueia a publicação. Divergência entre a ordem
        publicada e a executada é defeito bloqueante. Alteração exige aviso prévio de {K.avisoPesoDias} dias por
        e-mail e mural, com publicação no instante exato da vigência.
      </FixedNotice>

      <Card highlight="primary">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-heading text-lg font-semibold">Rascunho dos quatro pesos</p>
            <Badge variant={somaOk ? "ativo" : "erro"}>
              Soma atual: {soma}% {somaOk ? "— válida" : "— publicação bloqueada"}
            </Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <Field label="Nível (%)">
              <Input
                inputMode="numeric"
                value={String(rascunho.nivel)}
                onChange={(e) => setRascunho({ ...rascunho, nivel: Math.max(0, Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0)) })}
                aria-label="Peso do nível"
              />
            </Field>
            <Field label="Avaliação (%)">
              <Input
                inputMode="numeric"
                value={String(rascunho.avaliacao)}
                onChange={(e) => setRascunho({ ...rascunho, avaliacao: Math.max(0, Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0)) })}
                aria-label="Peso da avaliação"
              />
            </Field>
            <Field label="Perfil completo (%)">
              <Input
                inputMode="numeric"
                value={String(rascunho.perfilCompleto)}
                onChange={(e) => setRascunho({ ...rascunho, perfilCompleto: Math.max(0, Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0)) })}
                aria-label="Peso do perfil completo"
              />
            </Field>
            <Field label="Distância (%)">
              <Input
                inputMode="numeric"
                value={String(rascunho.distancia)}
                onChange={(e) => setRascunho({ ...rascunho, distancia: Math.max(0, Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0)) })}
                aria-label="Peso da distância"
              />
            </Field>
          </div>
          {!somaOk && (
            <p className="text-sm text-destructive-texto" role="alert">
              A soma dos pesos precisa ser exatamente 100%. Soma atual: {soma}%. A publicação permanece bloqueada enquanto
              a soma divergir.
            </p>
          )}
          <Field label="Parecer" help="Registro do parecer que fundamenta a alteração de pesos.">
            <Textarea value={parecer} onChange={(e) => setParecer(e.target.value)} maxLength={600} className="min-h-[110px]" aria-label="Parecer" />
          </Field>
          <div className="rounded-lg border border-warning/40 bg-amber-soft p-3">
            <label className="flex min-h-[44px] items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={avisoEmailMural}
                onChange={(e) => setAvisoEmailMural(e.target.checked)}
                className="mt-1 h-5 w-5"
              />
              <span>
                <span className="font-semibold">Enviar aviso de {K.avisoPesoDias} dias por e-mail e mural.</span>{" "}
                Obrigatório antes de qualquer publicação de nova versão de pesos.
              </span>
            </label>
          </div>
          <Field label="Data de vigência" required error={erroVigencia} help="A nova versão entra em vigor no instante exato da vigência publicada.">
                <Input type="date" value={vigencia} onChange={(e) => setVigencia(e.target.value)} min={hojeISO()} />
              </Field>
          <Button onClick={publicar} disabled={!podePublicar || bloqueioPublicacaoAtivo(incidentes) || isLoading("incidentes")}>
            Publicar nova versão de pesos
          </Button>
          {bloqueioPublicacaoAtivo(incidentes) && (
            <p className="rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm" role="note">
              {TEXTO_BLOQUEIO_PUBLICACAO}
            </p>
          )}
          {!podePublicar && (
            <p className="text-xs text-muted-foreground">
              Publicação bloqueada até: soma = 100% · parecer registrado · aviso de 30 dias por e-mail e mural marcado ·
              data de vigência definida.
            </p>
          )}
        </div>
      </Card>

      <section aria-label="Publicações de pesos">
        <SectionTitle className="mb-2">Publicações registradas (demo)</SectionTitle>
        <AdminTable
          ariaLabel="Publicações de pesos de ordenação"
          ordenacaoInicial={{ key: "versao", dir: "desc" }}
          colunas={[
            { key: "versao", label: "Versão" },
            { key: "nivel", label: "Nível", valor: (r) => r.pesos.nivel, render: (r) => `${r.pesos.nivel}%` },
            { key: "avaliacao", label: "Avaliação", valor: (r) => r.pesos.avaliacao, render: (r) => `${r.pesos.avaliacao}%` },
            { key: "perfilCompleto", label: "Perfil", valor: (r) => r.pesos.perfilCompleto, render: (r) => `${r.pesos.perfilCompleto}%` },
            { key: "distancia", label: "Distância", valor: (r) => r.pesos.distancia, render: (r) => `${r.pesos.distancia}%` },
            { key: "vigencia", label: "Vigência", valor: (r) => r.vigencia, render: (r) => dataBR(new Date(`${r.vigencia}T12:00:00`).toISOString()) },
          ]}
          linhas={publicados}
          textoVazio="Nenhuma nova versão publicada nesta instalação — a versão vigente vem do seed."
        />
      </section>

      <section aria-label="Histórico de pesos">
        <SectionTitle className="mb-2">Histórico na trilha</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de alterações de pesos"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          colunas={[
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "autor", label: "Autor" },
            { key: "estadoAnterior", label: "Antes" },
            { key: "estadoNovo", label: "Depois" },
            { key: "motivo", label: "Motivo" },
          ]}
          linhas={db.trilha.filter((t) => t.alvo.startsWith("Pesos de ordenação"))}
        />
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminPesos() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <PesosAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}