"use client";

// Z-27 — Minhas Recomendações (fase 2, K64). Etiquetas de lista fechada, texto até
// 200 caracteres e caixa de autorização nominal DESMARCADA por padrão (K43).
// Sem autorização, a recomendação aparece apenas como contagem e etiquetas agregadas.
// Revogação em um toque, com efeito em até 60 segundos.
import * as React from "react";
import { AppShell } from "@/components/shell";
import {
  ScreenTitle,
  Card, CardTitle, Caption, Button, EmptyState, Field, Select, FixedNotice, Badge, toast,
  Skeleton,
} from "@/components/kit";
import { useApp, useContratanteAtual, nomeUsuario } from "@/lib/store";
import { dataBR, nowISO } from "@/lib/utils";
import { RecommendationComposer, ETIQUETAS_RECOMENDACAO } from "../_components/kit-extra";

export default function RecomendacoesPage() {
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  const [profissionalId, setProfissionalId] = React.useState("");
  const [etiquetas, setEtiquetas] = React.useState<string[]>([]);
  const [texto, setTexto] = React.useState("");
  const [autorizacao, setAutorizacao] = React.useState(false);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  // Profissionais com quem houve acordo concluído ou avaliação registrada
  const contratadas = Array.from(
    new Set(db.acordos.filter((a) => a.contratanteId === contratante.id).map((a) => a.profissionalId))
  ).map((id) => db.profissionais.find((p) => p.id === id));

  const minhas = db.recomendacoes.filter((r) => r.autorId === contratante.id).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

  const registrar = () => {
    if (!profissionalId) {
      toast.erro("Escolha a profissional que vai receber a recomendação.");
      return;
    }
    if (etiquetas.length === 0 && !texto.trim()) {
      toast.erro("Marque ao menos uma etiqueta ou escreva um texto.");
      return;
    }
    add("recomendacoes", {
      profissionalId,
      autorId: contratante.id,
      etiquetas,
      texto: texto.trim(),
      autorizacaoNominal: autorizacao,
      revogada: false,
      publicada: false,
      criadoEm: nowISO(),
    });
    setProfissionalId("");
    setEtiquetas([]);
    setTexto("");
    setAutorizacao(false);
    toast.sucesso("Recomendação registrada. A publicação passa pela avaliação cega e pela moderação.");
  };

  const revogar = (id: string) => {
    update("recomendacoes", id, { revogada: true });
    toast.info("Recomendação revogada. A retirada da exibição acontece em até 60 segundos.");
  };

  const contagemPorEtiqueta = (profId: string) => {
    const todas = db.recomendacoes.filter((r) => r.profissionalId === profId && !r.revogada);
    return {
      total: todas.length,
      etiquetas: ETIQUETAS_RECOMENDACAO.filter((e) => todas.some((r) => r.etiquetas.includes(e))),
    };
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <ScreenTitle className="mb-6">Minhas Recomendações</ScreenTitle>
        <p className="text-sm text-muted-foreground">Escreva recomendações para as profissionais que você contratou. Etiquetas de lista fechada e texto curto — sem dados de terceiros.</p>

        <Card className="space-y-4">
          <CardTitle>Registrar recomendação</CardTitle>
          <Field label="Profissional contratada" required>
            <Select
              value={profissionalId}
              onChange={(e) => setProfissionalId(e.target.value)}
              placeholder="Escolha a profissional"
              options={contratadas.filter((p): p is NonNullable<typeof p> => !!p).map((p) => ({ value: p.id, label: p.nomeExibicao }))}
            />
          </Field>
          {profissionalId && (
            <div className="rounded-lg border border-border bg-surface p-3 text-sm">
              <p className="font-semibold">{nomeUsuario(profissionalId)} recebe {contagemPorEtiqueta(profissionalId).total} {contagemPorEtiqueta(profissionalId).total === 1 ? "recomendação" : "recomendações"}.</p>
              {contagemPorEtiqueta(profissionalId).etiquetas.length > 0 && (
                <p className="mt-1 text-muted-foreground">Etiquetas agregadas: {contagemPorEtiqueta(profissionalId).etiquetas.join(", ")}.</p>
              )}
            </div>
          )}
          <RecommendationComposer
            etiquetas={etiquetas}
            texto={texto}
            autorizacao={autorizacao}
            onEtiquetas={setEtiquetas}
            onTexto={setTexto}
            onAutorizacao={setAutorizacao}
            onEnviar={registrar}
          />
        </Card>

        <FixedNotice>
          Sem autorização nominal, a recomendação aparece no perfil apenas como contagem e etiquetas agregadas, sem identificação de quem recomendou. A publicação é condicionada à avaliação cega e à moderação.
        </FixedNotice>

        <Card className="space-y-3">
          <CardTitle>Suas recomendações</CardTitle>
          {minhas.length === 0 ? (
            <EmptyState titulo="Nenhuma recomendação registrada" texto="Recomendações que você registrar aparecem aqui, com revogação em um toque." />
          ) : (
            <div className="space-y-2">
              {minhas.map((r) => (
                <div key={r.id} className="rounded-lg border border-border bg-surface p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{nomeUsuario(r.profissionalId)}</p>
                      <p className="text-xs text-muted-foreground">Registrada em {dataBR(r.criadoEm)} · {r.revogada ? "revogada" : r.autorizacaoNominal ? "com autorização nominal" : "sem autorização — só contagem e etiquetas"}</p>
                    </div>
                    {!r.revogada && (
                      <Button size="sm" variant="tertiary" onClick={() => revogar(r.id)}>Revogar</Button>
                    )}
                  </div>
                  {r.etiquetas.length > 0 && <p className="mt-2 text-sm">{r.etiquetas.join(" · ")}</p>}
                  {r.texto && <p className="mt-1 text-sm text-muted-foreground">{r.texto}</p>}
                  {!r.publicada && !r.revogada && <Caption>Publicação pendente de avaliação cega e moderação.</Caption>}
                </div>
              ))}
            </div>
          )}
          <Caption>A profissional não vê quem recomendou sem autorização nominal, e a recomendação não entra na ordenação da busca.</Caption>
        </Card>
      </div>
    </AppShell>
  );
}
