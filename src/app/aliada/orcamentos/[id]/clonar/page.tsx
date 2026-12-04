"use client";

// A-36 — Clonagem sanitizada: copia APENAS escopo, custos e observações operacionais.
// Nunca copia cliente, nome, contato, bairro, retrato, preferências nem faixa final.
// Recalcula faixa, revalida travas e reavalia o regime (PRD §22.8).
import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  FixedNotice,
  RigidBlockAlert,
  ScreenTitle,
  toast,
} from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { clonarSanitizado } from "@/lib/calc";
import { calcularLocal } from "../../../_kit4b/compartilhado";
import { cat } from "@/lib/catalog";
import type { ItemQuantidade, Orcamento } from "@/lib/types";

export default function ClonarOrcamentoPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();
  const add = useApp((s) => s.add);

  const [destino, setDestino] = React.useState<string>("");
  const [entendeu, setEntendeu] = React.useState(false);

  if (!pro) return null;
  const orcamento = db.orcamentos.find((o) => o.id === id && o.profissionalId === pro.id);
  if (!orcamento) {
    return (
      <div className="space-y-4">
        <ScreenTitle className="mb-6">Clonar orçamento</ScreenTitle>
        <FixedNotice>Este orçamento não está mais disponível. Volte à lista e escolha outro modelo.</FixedNotice>
        <Button variant="secondary" onClick={() => router.push("/aliada/orcamentos")}>Voltar à lista</Button>
      </div>
    );
  }
  const orcamentoN = orcamento;
  const proN = pro;

  const clientes = db.carteira.filter((c) => c.profissionalId === proN.id && !c.arquivado);
  const livre = proN.plano.id === "livre";
  const ativos = db.orcamentos.filter((o) => o.profissionalId === proN.id && o.estado !== "arquivado");
  const tetoAtingido = livre && ativos.length >= K.orcamentosLivre;

  // Pré-visualização da recomposição: faixa recalculada sobre retrato zerado e regime reavaliado
  const base = clonarSanitizado(orcamentoN, destino === "sem_cliente" ? undefined : destino || undefined);
  const resultado = calcularLocal({ ...base, custos: orcamentoN.custos, faixaFinalMin: 0, faixaFinalMax: 0 });

  // Revalidação de travas técnicas sobre o escopo transportado
  const travas: string[] = [];
  const exigeD2 = ([...(base.extrasB ?? []), ...(base.extrasC ?? [])] as ItemQuantidade[]).some(
    (i) => cat(i.codigo)?.exigeD2 && i.subRespostas?.altura === "Acima de 2 metros"
  );
  if (exigeD2 && !proN.capacidades.D2) travas.push("O escopo transportado contém itens acima de 2 metros e a declaração de trabalho em altura não está ativa no seu perfil.");
  if (base.servicoA === "A3" && !proN.capacidades.D4) travas.push("O escopo transportado contém pós-obra/pós-mudança e a declaração de remoção de resíduo de obra não está ativa no seu perfil.");
  const pisoFora = (base.extrasC ?? []).find((c) => {
    const piso = String(c.subRespostas?.piso ?? "");
    return piso && !proN.tiposPiso.includes(piso);
  });
  if (pisoFora) travas.push(`O escopo transportado contém serviço de piso em tipo que você não declara (${pisoFora.subRespostas?.piso}).`);

  function clonar() {
    if (!entendeu) { toast.erro("Confirme abaixo que entendeu o que não é copiado."); return; }
    const destinoId = destino === "sem_cliente" ? undefined : destino || undefined;
    const copia = clonarSanitizado(orcamentoN, destinoId) as Partial<Orcamento>;
    // Horas do modo simplificado são parâmetros de custo operacional (PRD §22.3) e seguem com a cópia.
    const horasCopia = orcamentoN.modo === "simplificado"
      ? { horasPiso: orcamentoN.horasPiso, horasTeto: orcamentoN.horasTeto }
      : {};
    const recalc = calcularLocal({ ...copia, ...horasCopia, faixaFinalMin: 0, faixaFinalMax: 0 });
    const idNovo = add("orcamentos", {
      ...copia,
      ...horasCopia,
      // C53: a cópia pertence à mesma profissional (clonarSanitizado já carrega o
      // profissionalId da origem; reafirmação defensiva antes de gravar)
      profissionalId: proN.id,
      regime: recalc.regime,
      estado: "rascunho",
      faixaSugeridaMin: recalc.faixaSugeridaMin,
      faixaSugeridaMax: recalc.faixaSugeridaMax,
      diferencaMin: recalc.diferencaMin,
      diferencaMax: recalc.diferencaMax,
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
    });
    toast.sucesso(
      recalc.regimeReclassificado
        ? "Cópia sanitizada criada. Regime reavaliado para manual puro porque a parcela de limpeza recomposta zerou."
        : "Cópia sanitizada criada. Faixa recalculada, travas revalidadas e regime reavaliado."
    );
    router.push(`/aliada/orcamentos/${idNovo}`);
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Clonar orçamento</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Copiar para um novo cliente. O regime transportado é só ponto de partida; o definitivo é reavaliado após a recomposição dos serviços.</Caption>

      <Card>
        <CardTitle>O que é copiado — e o que nunca é copiado</CardTitle>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-surface p-3">
            <p className="text-sm font-semibold">É copiado</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
              <li>Escopo de serviços, com quantidades e subrespostas</li>
              <li>Parâmetros de custo (valor-hora, insumos, equipamento, margem, deslocamento)</li>
              <li>Observações operacionais</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-surface p-3">
            <p className="text-sm font-semibold">Nunca é copiado</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
              <li>Cliente de origem, nome, contato e bairro</li>
              <li>Retrato do imóvel e preferências específicas</li>
              <li>Restrições de insumos do cliente anterior</li>
              <li>Faixa final definida por você</li>
            </ul>
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle>Cliente destino</CardTitle>
        <div className="mt-3 space-y-2" role="radiogroup" aria-label="Cliente destino">
          {[
            { valor: "sem_cliente", rotulo: "Sem cliente vinculado" },
            ...clientes.map((c) => ({ valor: c.id, rotulo: c.nomeCompleto })),
          ].map((op) => (
            <label key={op.valor} className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-border bg-elevated px-3">
              <input
                type="radio"
                name="destino"
                value={op.valor}
                checked={destino === op.valor}
                onChange={() => setDestino(op.valor)}
                className="h-5 w-5 accent-[var(--primary)]"
              />
              <span className="text-sm font-semibold">{op.rotulo}</span>
            </label>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle>Revalidação</CardTitle>
        <Caption className="mt-1">
          Faixa sugerida recalculada pela recomposição do escopo e travas técnicas revalidadas antes da edição manual.
        </Caption>
        {travas.length === 0 ? (
          <Caption className="mt-2">Travas verificadas: nenhuma violação detectada no escopo transportado.</Caption>
        ) : (
          <div className="mt-2 space-y-2">
            {travas.map((t) => (
              <RigidBlockAlert key={t} motivo={t} />
            ))}
            <Caption>As travas não bloqueiam a criação da cópia: bloqueiam a execução de um pedido real com esse escopo. Ajuste os itens na cópia.</Caption>
          </div>
        )}
        <Caption className="mt-2">
          Regime reavaliado pela recomposição: {resultado.regime === "calculado" ? "Calculado" : resultado.regime === "misto" ? "Misto" : "Manual puro"}
          {resultado.regimeReclassificado ? " — a parcela de limpeza zerou com o retrato vazio, então a cópia nasce como manual puro." : "."}
        </Caption>
      </Card>

      <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-border bg-elevated p-4">
        <input
          type="checkbox"
          checked={entendeu}
          onChange={(e) => setEntendeu(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary)]"
        />
        <span className="text-sm text-foreground">
          Entendi que cliente, nome, contato, bairro, retrato do imóvel, preferências, restrições do cliente anterior e
          faixa final não são copiados.
        </span>
      </label>

      {tetoAtingido && (
        <FixedNotice>
          Você chegou a {K.orcamentosLivre} modelos ativos no plano gratuito. Arquive um modelo ou assine o plano pago
          para criar a cópia.
        </FixedNotice>
      )}

      <div className="flex flex-wrap gap-2">
        <Button onClick={clonar} disabled={!entendeu || tetoAtingido}>Criar cópia sanitizada</Button>
        <Button variant="secondary" onClick={() => router.back()}>Cancelar</Button>
      </div>
    </div>
  );
}
