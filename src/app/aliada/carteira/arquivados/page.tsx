"use client";

// A-26 — Histórico e arquivados: desarquivar; no LIVRE o histórico visível cobre 90 dias.
import * as React from "react";
import { AppShell } from "@/components/shell";
import {
  Badge,
  Button,
  Caption,
  Card,
  EmptyState,
  FixedNotice,
  QuotaNotice,
  ScreenTitle,
  toast,
  ListRow,
} from "@/components/kit";
import { TXT, K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataBR, diffDias } from "@/lib/utils";
import { ROTULO_ORIGEM } from "../../_kit4b/compartilhado";

export default function ArquivadosPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();

  if (!pro) return null;
  const livre = pro.plano.id === "livre";
  const agora = new Date().toISOString();

  const arquivados = db.carteira
    .filter((c) => c.profissionalId === pro.id && c.arquivado)
    .filter((c) => {
      if (!livre) return true;
      // Histórico visível no plano gratuito: últimos 90 dias (§44.11)
      if (!c.arquivadoEm) return true;
      return diffDias(agora, c.arquivadoEm) <= K.historicoLivreDias;
    })
    .sort((a, b) => (b.arquivadoEm ?? "").localeCompare(a.arquivadoEm ?? ""));

  const ativos = db.carteira.filter((c) => c.profissionalId === pro.id && !c.arquivado);
  const cotaCheia = livre && ativos.length >= K.carteiraLivre;

  function desarquivar(id: string) {
    if (cotaCheia) {
      toast.info("Sua lista ativa está cheia. Arquive um cliente sem acordo ativo antes de desarquivar outro.");
      return;
    }
    useApp.getState().update("carteira", id, { arquivado: false, arquivadoEm: undefined });
    toast.sucesso("Cliente desarquivado.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Histórico e arquivados</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Clientes ocultos da lista ativa. Nenhum registro é apagado.</Caption>

      {livre && (
        <FixedNotice>
          No plano gratuito, o histórico visível cobre os últimos {K.historicoLivreDias} dias. A guarda interna continua íntegra; nenhum dado é apagado como forma de pressão.
        </FixedNotice>
      )}
      {cotaCheia && <QuotaNotice>{TXT.carteiraCheia}</QuotaNotice>}

      {arquivados.length === 0 ? (
        <EmptyState
          titulo="Nenhum cliente arquivado"
          texto="Clientes arquivados aparecem aqui. Arquivar não apaga: acordos, registros de autonomia e observações permanecem guardados."
        />
      ) : (
        <div className="space-y-2">
          {arquivados.map((c) => (
            <ListRow key={c.id} href={`/aliada/carteira/${c.id}`} className="items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-base font-semibold">{c.nomeCompleto}</p>
                  <Badge variant={c.origem === "proprio" ? "inativo" : c.origem === "captado_link" ? "pro" : "ativo"}>
                    {ROTULO_ORIGEM[c.origem]}
                  </Badge>
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Arquivado em {dataBR(c.arquivadoEm)} · bairro {c.bairro || "—"}
                </p>
              </div>
              <div className="shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    desarquivar(c.id);
                  }}
                >
                  Desarquivar
                </Button>
              </div>
            </ListRow>
          ))}
        </div>
      )}

      <Card>
        <Caption>
          Arquivamento lógico: cliente próprio sem acordo nem divergência aberta libera vaga no plano gratuito. Cliente com acordo na plataforma apenas deixa de aparecer na lista rápida; o histórico legal permanece íntegro.
        </Caption>
      </Card>
    </div>
  );
}
