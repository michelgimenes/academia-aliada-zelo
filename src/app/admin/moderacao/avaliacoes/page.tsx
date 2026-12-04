"use client";

// AD-07 — Moderação de avaliações e recomendações (Suporte/SuperAdmin).
// Remoção apenas nos limites dos motivos tipificados (K63 via K67), com trilha imutável.
// Crítica legítima nunca é removível a pedido.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { MotiveRequiredSelect, type MotivoOpcao } from "@/app/admin/_admin/motive-required-select";
import { Badge, Button, Card, EmptyState, FixedNotice, ScreenTitle, SectionTitle, toast, Caption } from "@/components/kit";
import { useApp, useCollection, useApiMutations, nomeUsuario } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";
import type { Avaliacao, Recomendacao } from "@/lib/types";

const MOTIVOS_MODERACAO: MotivoOpcao[] = [
  { value: "ofensa", label: "Ofensa", ajuda: "Conteúdo com ataque pessoal, xingamento ou humilhação." },
  { value: "discriminacao", label: "Discriminação", ajuda: "Conteúdo que discrimina por origem, gênero, raça, religião ou condição." },
  { value: "dado_terceiro", label: "Dado de terceiro", ajuda: "Conteúdo que expõe dados pessoais de pessoa não participante do acordo." },
  { value: "ameaca", label: "Ameaça", ajuda: "Conteúdo com ameaça física, patrimonial ou moral." },
  { value: "falsidade_judicial", label: "Falsidade por decisão judicial", ajuda: "Remoção determinada por decisão judicial comprovada em processo." },
];

function ModAvaliacoes() {
  const avaliacoes = useCollection("avaliacoes");
  const recomendacoes = useCollection("recomendacoes");
  const { update, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const [alvoAvaliacao, setAlvoAvaliacao] = React.useState<Avaliacao | null>(null);
  const [alvoRecomendacao, setAlvoRecomendacao] = React.useState<Recomendacao | null>(null);

  const removerAvaliacao = async (av: Avaliacao, motivo: string, just: string) => {
    const rotulo = MOTIVOS_MODERACAO.find((m) => m.value === motivo)?.label ?? motivo;
    const motivoCompleto = just ? `${rotulo} — ${just}` : rotulo;
    await update("avaliacoes", av.id, { moderada: true, motivoModeracao: motivoCompleto });
    gravarTrilha(
      update,
      autor,
      `Avaliação ${av.id} (${nomeUsuario(av.autorId)} → ${nomeUsuario(av.alvoId)})`,
      "publicada",
      "removida",
      motivoCompleto
    );
    toast.erro("Avaliação removida com motivo tipificado. Registro na trilha imutável.");
  };

  const removerRecomendacao = async (rc: Recomendacao, motivo: string, just: string) => {
    const rotulo = MOTIVOS_MODERACAO.find((m) => m.value === motivo)?.label ?? motivo;
    const motivoCompleto = just ? `${rotulo} — ${just}` : rotulo;
    await update("recomendacoes", rc.id, { revogada: true, publicada: false });
    gravarTrilha(
      update,
      autor,
      `Recomendação ${rc.id} (${nomeUsuario(rc.autorId)} → ${nomeUsuario(rc.profissionalId)})`,
      "publicada",
      "revogada",
      motivoCompleto
    );
    toast.erro("Recomendação revogada com motivo tipificado. Registro na trilha imutável.");
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Moderação de avaliações e recomendações</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Remoção apenas nos limites da Parte 6, com motivo tipificado, autor, data e hora.
        </Caption>
      </div>

      <FixedNotice tone="warning">
        Crítica legítima não é removível a pedido. A remoção ocorre apenas nos cinco motivos tipificados abaixo; pedidos
        de remoção sem enquadramento são indeferidos com resposta ao solicitante.
      </FixedNotice>

      <section aria-label="Avaliações">
        <SectionTitle className="mb-3">Avaliações</SectionTitle>
        <div className="grid gap-4">
          {avaliacoes.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma avaliação registrada.</p>}
          {avaliacoes.map((av) => (
            <Card key={av.id}>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">
                    {nomeUsuario(av.autorId)} → {nomeUsuario(av.alvoId)} · acordo {av.acordoId}
                  </p>
                  {av.moderada ? (
                    <Badge variant="erro">Removida</Badge>
                  ) : (
                    <Badge variant="ativo">Publicada</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Pontualidade {av.pontualidade} · Qualidade {av.qualidade} · Comunicação {av.comunicacao}
                  {av.publicadaEm ? ` · Publicada em ${dataHoraBR(av.publicadaEm)}` : " · Aguardando janela de publicação"}
                </p>
                <p className="text-sm">&ldquo;{av.comentario}&rdquo;</p>
                {av.moderada && (
                  <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
                    Removida com motivo tipificado: {av.motivoModeracao}
                  </p>
                )}
                {!av.moderada && (
                  <Button variant="danger" onClick={() => setAlvoAvaliacao(av)} disabled={isLoading("avaliacoes", av.id)}>
                    Remover com motivo tipificado
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-label="Recomendações">
        <SectionTitle className="mb-3">Recomendações</SectionTitle>
        {recomendacoes.length === 0 ? (
          <EmptyState
            titulo="Nenhuma recomendação registrada"
            texto="Recomendações entre usuárias aparecem aqui quando existirem, com o mesmo rito de motivos tipificados."
          />
        ) : (
          <div className="grid gap-4">
            {recomendacoes.map((rc) => (
              <Card key={rc.id}>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold">
                      {nomeUsuario(rc.autorId)} → {nomeUsuario(rc.profissionalId)}
                    </p>
                    {rc.revogada ? <Badge variant="erro">Revogada</Badge> : rc.publicada ? <Badge variant="ativo">Publicada</Badge> : <Badge variant="pendente">Não publicada</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">Etiquetas: {rc.etiquetas.join(", ") || "—"}</p>
                  <p className="text-sm">&ldquo;{rc.texto}&rdquo;</p>
                  {!rc.revogada && (
                    <Button variant="danger" onClick={() => setAlvoRecomendacao(rc)} disabled={isLoading("recomendacoes", rc.id)}>
                      Revogar com motivo tipificado
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Histórico de moderação">
        <SectionTitle className="mb-2">Histórico de moderação na trilha</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de moderação de avaliações e recomendações"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          rolar
          colunas={[
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "alvo", label: "Alvo" },
            { key: "estadoNovo", label: "Resultado" },
            { key: "motivo", label: "Motivo" },
          ]}
          linhas={db.trilha.filter((t) => t.alvo.startsWith("Avaliação") || t.alvo.startsWith("Recomendação"))}
        />
      </section>

      <MotiveRequiredSelect
        open={alvoAvaliacao !== null}
        onClose={() => setAlvoAvaliacao(null)}
        titulo="Remover avaliação com motivo tipificado"
        descricao="K63 — os cinco motivos de remoção. Justificativa livre fica registrada na trilha."
        motivos={MOTIVOS_MODERACAO}
        rotuloConfirmar="Remover avaliação"
        onConfirmar={(motivo, just) => {
          if (alvoAvaliacao) removerAvaliacao(alvoAvaliacao, motivo, just);
        }}
      />
      <MotiveRequiredSelect
        open={alvoRecomendacao !== null}
        onClose={() => setAlvoRecomendacao(null)}
        titulo="Revogar recomendação com motivo tipificado"
        descricao="K63 — os cinco motivos de remoção. Justificativa livre fica registrada na trilha."
        motivos={MOTIVOS_MODERACAO}
        rotuloConfirmar="Revogar recomendação"
        onConfirmar={(motivo, just) => {
          if (alvoRecomendacao) removerRecomendacao(alvoRecomendacao, motivo, just);
        }}
      />

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminModAvaliacoes() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <ModAvaliacoes />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}