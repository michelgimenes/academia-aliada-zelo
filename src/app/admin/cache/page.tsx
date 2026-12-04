"use client";

// AD-12 — Monitoramento de invalidação de cache (Admin/SuperAdmin): intervalo entre o
// evento (ocultação, retorno ao gratuito ou encerramento) e a confirmação de descarte no
// servidor de borda. Alerta acima de cinco segundos e abertura de incidente automática.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Badge, Button, Card, Field, FixedNotice, Input, ScreenTitle, SectionTitle, WarningCard, toast, Caption } from "@/components/kit";
import { useApp, useIncidentesMutations, useApiMutations } from "@/lib/store";
import { K } from "@/lib/constants";
import { dataHoraBR, nowISO } from "@/lib/utils";

interface Medicao {
  id: string;
  quando: string;
  evento: string;
  segundos: number;
}

function CacheAdmin() {
  const db = useApp((s) => s.db);
  const { add, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);

  const [medicoes, setMedicoes] = React.useState<Medicao[]>([]);
  const [segundos, setSegundos] = React.useState("3");
  const [evento, setEvento] = React.useState("Ocultação de perfil");
  const [erro, setErro] = React.useState<string | undefined>(undefined);

  const registrar = async () => {
    const valor = Number(segundos);
    if (!Number.isFinite(valor) || valor < 0) {
      setErro("Informe um intervalo válido em segundos.");
      return;
    }
    const medicao: Medicao = { id: `med_${Date.now().toString(36)}`, quando: nowISO(), evento, segundos: Math.round(valor * 10) / 10 };
    setMedicoes((prev) => [medicao, ...prev]);
    setErro(undefined);
    if (valor > K.cacheExposicaoSeg) {
      await add("incidentes", {
        tipo: "Invalidação de cache acima do limite",
        indicadorZero: "Exposição residual > 5 s",
        responsavel: admin?.nome ?? "Responsável a nomear",
        estado: "aberto",
        bloqueiaPublicacao: true,
        descricao: `Medição de demonstração: evento "${evento}" com descarte confirmado em ${medicao.segundos} s. Geração sem cache forçada na resposta seguinte.`,
      });
      gravarTrilha(
        add,
        autor,
        "Invalidação de cache",
        "descarte dentro do limite",
        `descarte confirmado em ${medicao.segundos} s`,
        `Alerta acima de ${K.cacheExposicaoSeg} segundos: incidente aberto automaticamente com responsável nomeado e bloqueio de publicação.`
      );
      toast.erro(`Descarte em ${medicao.segundos} s acima do limite de ${K.cacheExposicaoSeg} s — incidente aberto.`);
    } else {
      gravarTrilha(
        add,
        autor,
        "Invalidação de cache",
        "—",
        `descarte confirmado em ${medicao.segundos} s`,
        "Medição registrada dentro do limite de cinco segundos."
      );
      toast.sucesso(`Descarte confirmado em ${medicao.segundos} s — dentro do limite.`);
    }
  };

  const abertosCache = db.incidentes.filter((i) => i.estado === "aberto" && i.indicadorZero.includes("5 s"));

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Cache e invalidação</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Tempo entre o evento de ocultação, retorno ao gratuito ou encerramento e a confirmação de descarte no servidor de borda.
        </Caption>
      </div>

      <FixedNotice>
        Limite publicado: {K.cacheExposicaoSeg} segundos entre o evento e a confirmação de descarte. Acima disso, alerta
        interno e abertura de incidente com responsável nomeado; a resposta seguinte é gerada sem cache. Perfil oculto,
        rebaixado ou encerrado não pode permanecer exposto acima de cinco segundos.
      </FixedNotice>

      <Card>
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
          <Field label="Evento disparador">
            <Input value={evento} onChange={(e) => setEvento(e.target.value)} aria-label="Evento disparador" />
          </Field>
          <Field label="Intervalo evento→descarte (s)" required error={erro}>
            <Input inputMode="decimal" value={segundos} onChange={(e) => setSegundos(e.target.value.replace(",", "."))} aria-label="Intervalo em segundos" />
          </Field>
          <Button onClick={registrar} disabled={isLoading("incidentes")}>Registrar medição</Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Entrada de demonstração: simule o tempo reportado pelo servidor de borda. Valores acima de {K.cacheExposicaoSeg} s
          abrem incidente automaticamente em db.incidentes.
        </p>
      </Card>

      {abertosCache.length > 0 && (
        <WarningCard>
          {abertosCache.length} incidente(s) de cache em aberto. Publicação de nova versão bloqueada até a correção.
        </WarningCard>
      )}

      <section aria-label="Medições da sessão">
        <SectionTitle className="mb-2">Medições desta sessão</SectionTitle>
        <AdminTable
          ariaLabel="Medições de invalidação de cache"
          ordenacaoInicial={{ key: "quando", dir: "desc" }}
          colunas={[
            { key: "quando", label: "Quando", valor: (r) => r.quando, render: (r) => dataHoraBR(r.quando) },
            { key: "evento", label: "Evento" },
            { key: "segundos", label: "Intervalo (s)", valor: (r) => r.segundos, render: (r) => (r.segundos > K.cacheExposicaoSeg ? <span className="font-semibold text-destructive-texto">{r.segundos.toFixed(1)}</span> : r.segundos.toFixed(1)) },
            { key: "resultado", label: "Resultado", valor: (r) => (r.segundos > K.cacheExposicaoSeg ? "1" : "0"), render: (r) => (r.segundos > K.cacheExposicaoSeg ? <Badge variant="erro">Alerta + incidente</Badge> : <Badge variant="ativo">Dentro do limite</Badge>) },
          ]}
          linhas={medicoes}
          textoVazio="Nenhuma medição registrada nesta sessão."
        />
      </section>

      <section aria-label="Incidentes de cache">
        <SectionTitle className="mb-2">Incidentes de cache</SectionTitle>
        <AdminTable
          ariaLabel="Incidentes de invalidação de cache"
          ordenacaoInicial={{ key: "criadoEm", dir: "desc" }}
          colunas={[
            { key: "tipo", label: "Tipo" },
            { key: "indicadorZero", label: "Indicador-zero" },
            { key: "responsavel", label: "Responsável nomeado" },
            { key: "estado", label: "Estado" },
            { key: "criadoEm", label: "Aberto em", valor: (r) => r.criadoEm, render: (r) => dataHoraBR(r.criadoEm) },
          ]}
          linhas={db.incidentes.filter((i) => i.indicadorZero.includes("5 s"))}
          textoVazio="Nenhum incidente de cache registrado."
        />
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminCache() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <CacheAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}