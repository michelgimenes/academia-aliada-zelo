"use client";

// Z-02 — Imóveis: lista com contador "X de 10 ativos". Ausências estruturais §66.1:
// nenhum campo de instrução de acesso, senha, código, chave, trinca ou foto do imóvel.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Button, Card, CardTitle, Caption, EmptyState, ListRow, QuotaNotice , Skeleton } from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";

export default function ImoveisPage() {
  const db = useApp((s) => s.db);
  const contratante = useContratanteAtual();

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const meus = db.imoveis.filter((i) => i.contratanteId === contratante.id);
  const ativos = meus.filter((i) => i.ativo);
  const inativos = meus.filter((i) => !i.ativo);
  const cheio = ativos.length >= K.imoveisPorContratante;

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Seus imóveis</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            {ativos.length} de {K.imoveisPorContratante} ativos. O retrato enviado às profissionais nunca inclui endereço exato nem imagens.
          </Caption>
        </div>

        {cheio && (
          <QuotaNotice>
            Você atingiu o limite de {K.imoveisPorContratante} imóveis ativos. Desative um imóvel para cadastrar outro.
          </QuotaNotice>
        )}

        {meus.length === 0 ? (
          <EmptyState
            titulo="Nenhum imóvel cadastrado"
            texto="O imóvel descreve porte, superfícies e condições de acesso para a busca. Nada de senhas, códigos ou fotos — a plataforma não coleta esses dados."
            acao={{ href: "/zelo/imoveis/novo", label: "Cadastrar imóvel" }}
          />
        ) : (
          <div className="space-y-3">
            {ativos.map((i) => (
              <ListRow key={i.id} href={`/zelo/imoveis/${i.id}`}>
                <span className="min-w-0">
                  <span className="block font-heading font-semibold">{i.apelido}</span>
                  <span className="block text-sm text-muted-foreground">
                    {i.tipoConstrucao === "madeira" ? "Construção de madeira" : i.tipoConstrucao === "mista" ? "Construção mista" : "Alvenaria"} · {i.areaM2} m² · {i.quartos} quartos · {i.banheiros} banheiros · andar {i.andar} · {i.elevador ? "com elevador" : "sem elevador"} · escadas {i.escadas === "ingremes" ? "íngremes" : "normais"}
                  </span>
                </span>
                <span aria-hidden>›</span>
              </ListRow>
            ))}
          </div>
        )}

        <Link href="/zelo/imoveis/novo" className={cheio ? "pointer-events-none opacity-50" : ""} aria-disabled={cheio}>
          <Button variant="secondary" className="w-full" disabled={cheio}>
            Cadastrar novo imóvel
          </Button>
        </Link>

        {inativos.length > 0 && (
          <Card className="space-y-2">
            <CardTitle>Desativados</CardTitle>
            <Caption>Imóveis desativados não aparecem na busca e não recebem pedidos. Os dados permanecem para consulta.</Caption>
            <div className="space-y-1">
              {inativos.map((i) => (
                <ListRow key={i.id} href={`/zelo/imoveis/${i.id}`} className="opacity-75">
                  <span className="font-semibold">{i.apelido}</span>
                  <span className="text-sm text-muted-foreground">Inativo</span>
                </ListRow>
              ))}
            </div>
          </Card>
        )}

        <Caption>A entrada no imóvel — senhas, códigos, chaves — é combinada diretamente com a profissional pelo canal que preferirem. A plataforma não coleta nem guarda esses dados.</Caption>
      </div>
    </AppShell>
  );
}
