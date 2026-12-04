"use client";

// Z-25 — Favoritos: até 50 profissionais por conta, lista privada. Perfil oculto ou
// sem assinatura aparece como "Indisponível no momento", sem revelar motivo.
// Recontratação em dois toques; a profissional nunca é notificada ao ser favoritada
// e favoritar não altera nota, contador nem ordenação (§48).
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  ScreenTitle,
  Button, Card, Caption, EmptyState, Avatar, QuotaNotice, StatusPill, toast,
  Skeleton,
} from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { slugProfissional, dataBR } from "@/lib/utils";
import { perfilIndisponivel } from "../_components/pedido";

export default function FavoritosPage() {
  const db = useApp((s) => s.db);
  const removeFav = useApp((s) => s.remove);
  const contratante = useContratanteAtual();
  const [confirmarRecontratar, setConfirmarRecontratar] = React.useState<string | null>(null);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const favoritos = db.favoritos
    .filter((f) => f.contratanteId === contratante.id)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  const cheia = favoritos.length >= K.favoritosMax;

  const ultimoAcordo = (profissionalId: string) =>
    db.acordos
      .filter((a) => a.contratanteId === contratante.id && a.profissionalId === profissionalId && (a.estado === "concluido" || a.estado === "avaliado"))
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))[0];

  const remover = (id: string) => {
    removeFav("favoritos", id);
    toast.info("Removida dos favoritos. Nada é comunicado a ela — a lista é privada.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Favoritos</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            {favoritos.length} de {K.favoritosMax} — lista privada, visível apenas para você.
          </Caption>
        </div>

        {cheia && <QuotaNotice>Você atingiu o limite de {K.favoritosMax} favoritos. Remova uma para salvar outra.</QuotaNotice>}

        {favoritos.length === 0 ? (
          <EmptyState
            titulo="Nenhum favorito ainda"
            texto="Toque na estrela dos resultados da busca para guardar profissionais que você gostaria de contratar de novo."
            acao={{ href: "/zelo/buscar", label: "Buscar profissionais" }}
          />
        ) : (
          <div className="space-y-3">
            {favoritos.map((f) => {
              const pro = db.profissionais.find((p) => p.id === f.profissionalId);
              if (!pro) return null;
              const indisponivel = perfilIndisponivel(pro);
              const slug = slugProfissional(pro.id, pro.nomeExibicao, pro.slugPersonalizado);
              const ultimo = ultimoAcordo(pro.id);
              const confirmando = confirmarRecontratar === pro.id;
              return (
                <Card key={f.id} className="space-y-2">
                  <div className="flex items-start gap-3">
                    <Avatar nome={pro.nomeExibicao} foto={pro.fotoRosto} size={56} />
                    <div className="min-w-0 flex-1">
                      <p className="font-heading font-semibold">{pro.nomeExibicao}</p>
                      <p className="text-sm text-muted-foreground">{pro.cidade} — {pro.uf}</p>
                      {indisponivel ? (
                        <div className="mt-1"><StatusPill estado="inativo" /></div>
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">Favoritada em {dataBR(f.criadoEm)}</p>
                      )}
                      {indisponivel && <p className="mt-1 text-sm font-semibold">Indisponível no momento</p>}
                    </div>
                  </div>
                  {ultimo && !indisponivel && (
                    <p className="text-sm text-muted-foreground">Último acordo concluído: {dataBR(ultimo.data)} · R$ {ultimo.valorTotalMin}–{ultimo.valorTotalMax}</p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/zelo/p/${slug}`}><Button variant="secondary">Ver perfil</Button></Link>
                    {!indisponivel && !confirmando && (
                      <Button onClick={() => setConfirmarRecontratar(pro.id)}>Recontratar</Button>
                    )}
                    {!indisponivel && confirmando && (
                      <>
                        <Link href={`/zelo/favoritos/recontratar/${pro.id}`}>
                          <Button>Confirmar recontratação</Button>
                        </Link>
                        <Button variant="tertiary" onClick={() => setConfirmarRecontratar(null)}>Cancelar</Button>
                      </>
                    )}
                    <Button variant="tertiary" onClick={() => remover(f.id)}>Remover</Button>
                  </div>
                  {!indisponivel && confirmando && (
                    <Caption>Segundo toque de confirmação: a recontratação revalida as travas técnicas e a janela antes de criar o pedido.</Caption>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        <Caption>A profissional não é notificada quando é favoritada. Favoritar não altera nota, contador de clientes nem posição na busca.</Caption>
      </div>
    </AppShell>
  );
}
