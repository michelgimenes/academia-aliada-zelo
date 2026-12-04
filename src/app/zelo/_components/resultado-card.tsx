"use client";

// Z-05 — Cartão de resultado da busca (usado em Resultados e no Relaxamento)
import Link from "next/link";
import { Button, Card, FactualLabel, DocumentSeal, LevelContainer, RatingSummary, ClientCounter, ReferenceCounter, WarningCard, Avatar, toast } from "@/components/kit";
import { cat, catEfetiva, FAIXAS_PORTE } from "@/lib/catalog";
import { slugProfissional, brl } from "@/lib/utils";
import type { ResultadoBusca } from "@/lib/search";
import type { PedidoBusca } from "./pedido";
import { Star } from "lucide-react";

export function ResultadoCard({
  resultado,
  pedido,
  selecionado,
  podeSelecionar,
  onSelecionar,
  favoritado,
  onFavoritar,
}: {
  resultado: ResultadoBusca;
  pedido: PedidoBusca;
  selecionado: boolean;
  podeSelecionar: boolean;
  onSelecionar: () => void;
  favoritado: boolean;
  onFavoritar: () => void;
}) {
  const p = resultado.profissional;
  const slug = slugProfissional(p.id, p.nomeExibicao, p.slugPersonalizado);
  const nomesServicos = Object.keys(p.servicos)
    .filter((c) => p.servicos[c] === "faz")
    .slice(0, 4)
    .map((c) => cat(c)?.nome ?? c);
  const totalFaz = Object.values(p.servicos).filter((v) => v === "faz").length;

  const servicoFaixa = pedido.servicoA ?? pedido.servicosE[0]?.codigo;
  const areaImovel = pedido.imovelAreaM2 ?? 0;
  const porte = FAIXAS_PORTE.find((f) => areaImovel >= f.min && areaImovel <= f.max);
  const faixa = p.faixas.find(
    (f) => f.servico === servicoFaixa && (pedido.servicoA ? f.porte === porte?.codigo : f.porte === "unico")
  );

  // N1-ii — serviços que a profissional declara e o contratante não marcou (mesmos blocos
  // do pedido, classificação não-rígida): linha informativa "Também faz", sem alterar
  // filtragem nem ordenação — a opção do prestador não fica invisível na busca.
  const blocosDoPedido = new Set<string>();
  if (pedido.servicoA) {
    const b = cat(pedido.servicoA)?.bloco;
    if (b) blocosDoPedido.add(b);
  }
  for (const i of [...pedido.extrasB, ...pedido.extrasC, ...pedido.servicosE]) {
    const b = cat(i.codigo)?.bloco;
    if (b) blocosDoPedido.add(b);
  }
  const marcados = new Set<string>([
    ...(pedido.servicoA ? [pedido.servicoA] : []),
    ...pedido.extrasB.map((i) => i.codigo),
    ...pedido.extrasC.map((i) => i.codigo),
    ...pedido.servicosE.map((i) => i.codigo),
  ]);
  const tambemFaz = Object.keys(p.servicos)
    .filter((c) => p.servicos[c] === "faz")
    .filter((c) => !marcados.has(c))
    .filter((c) => blocosDoPedido.has(catEfetiva(c)?.bloco ?? ""))
    .filter((c) => catEfetiva(c)?.classificacao !== "rigido")
    .slice(0, 3)
    .map((c) => catEfetiva(c)?.nome ?? c);

  const selecionar = () => {
    if (!podeSelecionar && !selecionado) {
      toast.erro("Limite de 3 profissionais para este horário. Remova uma seleção antes de incluir outra.");
      return;
    }
    onSelecionar();
  };

  return (
    <Card className="p-0">
      <div className="flex items-start gap-3 p-4">
        <Avatar nome={p.nomeExibicao} foto={p.fotoRosto} size={56} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-heading text-base font-semibold leading-tight">{p.nomeExibicao}</p>
              <p className="text-sm text-muted-foreground">
                {p.cidade} — {p.uf}
              </p>
            </div>
            <button
              onClick={onFavoritar}
              aria-label={favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              aria-pressed={favoritado}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Star className={favoritado ? "h-5 w-5 fill-warning text-warning-texto" : "h-5 w-5"} aria-hidden />
            </button>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {nomesServicos.join(" · ")}
            {totalFaz > nomesServicos.length ? ` · +${totalFaz - nomesServicos.length} serviços` : ""}
          </p>
          <div className="mt-2">{p.conferencia === "conferida" ? <DocumentSeal /> : <FactualLabel estado={p.conferencia} />}</div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <LevelContainer nivel={p.nivel} className="mb-3">
          <RatingSummary media={p.notaMedia} contagem={p.avaliacoesCount} />
          <div className="mt-1 space-y-0.5">
            <ClientCounter n={p.clientesAtendidos} />
            <ReferenceCounter n={p.referenciasCount} />
          </div>
        </LevelContainer>

        <p className="text-sm">
          <span className="font-semibold">Faixa publicada para este pedido: </span>
          {faixa ? `${brl(faixa.min)} a ${brl(faixa.max)}` : "sem faixa publicada para esta combinação de serviço e porte"}
        </p>

        {tambemFaz.length > 0 && (
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Também faz: </span>
            {tambemFaz.join(" · ")}
          </p>
        )}

        {resultado.avisos.length > 0 && (
          <div className="mt-3 space-y-2">
            {resultado.avisos.map((a) => (
              <WarningCard key={a.codigo}>{a.texto}</WarningCard>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/zelo/p/${slug}`}>
            <Button variant="secondary">Ver perfil</Button>
          </Link>
          {selecionado ? (
            <Button variant="tertiary" onClick={selecionar} aria-pressed>
              Selecionada — remover
            </Button>
          ) : (
            <Button onClick={selecionar} disabled={!podeSelecionar}>
              Selecionar
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

