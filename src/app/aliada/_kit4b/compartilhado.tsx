"use client";

// Componentes e helpers locais do pacote 4-b (carteira, orçamentos, perfil, conta).
// Nada aqui é infra compartilhada: vive dentro de src/app/aliada/_kit4b (pasta privada, sem rota).

import * as React from "react";
import {
  Avatar,
  Badge,
  Caption,
  Card,
  DocumentSeal,
  FactualLabel,
  LevelContainer,
  RatingSummary,
  ClientCounter,
  ReferenceCounter,
} from "@/components/kit";
import { brl } from "@/lib/utils";
import { horasLimpeza } from "@/lib/calc";
import { cat, FAIXAS_PORTE } from "@/lib/catalog";
import type { Orcamento, Profissional, Regime } from "@/lib/types";

/* ---------- Download via Blob ---------- */
export function baixarArquivo(nome: string, conteudo: string, tipo = "application/json") {
  const blob = new Blob([conteudo], { type: `${tipo};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ---------- Rótulos canônicos ---------- */
export const ROTULO_REGIME: Record<Regime, string> = {
  calculado: "Calculado",
  misto: "Misto",
  manual_puro: "Manual puro",
};

export const ROTULO_ORIGEM: Record<string, string> = {
  proprio: "Cliente próprio",
  captado_link: "Captado pelo seu link",
  zelo: "Cliente ZELO",
};

export function nomePorte(codigo: string): string {
  if (codigo === "unico") return "Valor único";
  return FAIXAS_PORTE.find((p) => p.codigo === codigo)?.nome ?? codigo;
}

export function categoriaPrincipal(pro: Profissional): string {
  const primeiroA = Object.entries(pro.servicos).find(([c, v]) => c.startsWith("A") && v === "faz");
  if (primeiroA) return cat(primeiroA[0])?.nome ?? "Profissional autônoma";
  const primeiroE = Object.entries(pro.servicos).find(([, v]) => v === "faz");
  if (primeiroE) return cat(primeiroE[0])?.nome ?? "Profissional autônoma";
  return "Profissional autônoma";
}

/* bairro-base: o motor de busca lê prof.bairroBase (opcional). O tipo do schema não
   lista o campo; o acesso é feito por extensão local para manter types.ts intacto. */
export type ProfissionalComBairro = Profissional & { bairroBase?: string };

export function bairroBaseDe(pro: Profissional): string {
  return (pro as ProfissionalComBairro).bairroBase ?? "";
}

/* Bairro a partir de endereço completo de imóvel (penúltimo segmento antes de "Cidade - UF"). */
export function extrairBairro(enderecoCompleto: string): string {
  const seg = enderecoCompleto.split(",").map((s) => s.trim()).filter(Boolean);
  return seg.length >= 2 ? seg[seg.length - 2] : "—";
}

/* ---------- Prévia pública — idêntica ao que o visitante verá ---------- */
export function PreviaPublica({ pro }: { pro: Profissional }) {
  const bb = bairroBaseDe(pro);
  return (
    <Card highlight="primary">
      <div className="flex items-start gap-4">
        <Avatar nome={pro.nomeExibicao} foto={pro.fotoRosto} size={64} />
        <div className="min-w-0">
          <p className="font-heading text-lg font-semibold leading-tight">{pro.nomeExibicao}</p>
          <p className="text-sm text-muted-foreground">{categoriaPrincipal(pro)}</p>
          <p className="text-sm text-muted-foreground">
            {pro.cidade} · {pro.uf}
            {bb ? ` · bairro-base ${bb}` : ""}
          </p>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {pro.conferencia === "conferida" ? <DocumentSeal /> : <FactualLabel estado={pro.conferencia} />}
      </div>
      <div className="mt-3">
        <LevelContainer nivel={pro.nivel}>
          <div className="space-y-2">
            <RatingSummary media={pro.notaMedia} contagem={pro.avaliacoesCount} />
            <ClientCounter n={pro.clientesAtendidos} />
            <ReferenceCounter n={pro.referenciasCount} />
          </div>
        </LevelContainer>
      </div>
      {pro.descricao && <p className="mt-3 text-sm text-foreground">{pro.descricao}</p>}
      <div className="mt-3 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Faixas publicadas</p>
        {pro.faixas.length === 0 ? (
          <Caption>Nenhuma faixa publicada por enquanto.</Caption>
        ) : (
          pro.faixas.map((f, i) => (
            <p key={`${f.servico}-${f.porte}-${i}`} className="flex items-center justify-between text-sm">
              <span>
                {cat(f.servico)?.nome ?? f.servico} · {nomePorte(f.porte)}
              </span>
              <span className="font-semibold">
                {brl(f.min)} – {brl(f.max)}
              </span>
            </p>
          ))
        )}
      </div>
    </Card>
  );
}

/* ---------- Cálculo local do orçamento (parcelas por origem) ---------- */
export interface ParcelaLocal {
  rotulo: string;
  origem: "calculadora" | "profissional";
  valorMin: number;
  valorMax: number;
}

export interface ResultadoLocal {
  regime: Regime;
  regimeReclassificado?: boolean;
  parcelas: ParcelaLocal[];
  horasPiso: number;
  horasTeto: number;
  faixaSugeridaMin?: number;
  faixaSugeridaMax?: number;
  diferencaMin: number | "nao_aplicavel";
  diferencaMax: number | "nao_aplicavel";
}

const DEFAULT_CUSTOS = { valorHora: 0, insumos: 0, custoEquipamento: 0, margem: 0, deslocamento: 0 };

function round2(v: number) {
  return Math.round(v * 100) / 100;
}

/*
  Espelha a composição do PRD §22 usando as horas já gravadas no orçamento
  quando o modo é simplificado (horas informadas diretamente por ela, §22.3)
  e a tabela publicada quando o modo é detalhado (horasLimpeza de calc.ts).
*/
export function calcularLocal(o: Partial<Orcamento>): ResultadoLocal {
  const custos = o.custos ?? DEFAULT_CUSTOS;
  const temLimpeza = !!o.servicoA;
  const temE = (o.servicosE?.length ?? 0) > 0;
  const somaE = (o.servicosE ?? []).reduce(
    (acc, e) => ({ min: acc.min + (e.min || 0), max: acc.max + (e.max || 0) }),
    { min: 0, max: 0 }
  );
  const desloc = custos.deslocamento || 0;

  let regime: Regime = temLimpeza && temE ? "misto" : temLimpeza ? "calculado" : "manual_puro";
  const parcelas: ParcelaLocal[] = [];
  let faixaSugeridaMin: number | undefined;
  let faixaSugeridaMax: number | undefined;
  let diferencaMin: number | "nao_aplicavel" = "nao_aplicavel";
  let diferencaMax: number | "nao_aplicavel" = "nao_aplicavel";
  let limpezaMin = 0;
  let limpezaMax = 0;
  let horasPiso = 0;
  let horasTeto = 0;

  if (temLimpeza) {
    const h = horasDe(o);
    horasPiso = h.piso;
    horasTeto = h.teto;
    limpezaMin = round2((h.piso * custos.valorHora + custos.insumos + custos.custoEquipamento) * (1 + (custos.margem || 0) / 100));
    limpezaMax = round2((h.teto * custos.valorHora + custos.insumos + custos.custoEquipamento) * (1 + (custos.margem || 0) / 100));
    parcelas.push({
      rotulo: "Parcela de limpeza (calculada)",
      origem: "calculadora",
      valorMin: limpezaMin,
      valorMax: limpezaMax,
    });
  }

  if (temE) {
    parcelas.push({
      rotulo: "Serviços adicionais (definidos por você)",
      origem: "profissional",
      valorMin: round2(somaE.min),
      valorMax: round2(somaE.max),
    });
  }

  // Reclassificação ANTES de gravar: parcela de limpeza zerada vira manual puro (PRD §22.5)
  const reclassificado = temLimpeza && regime !== "manual_puro" && limpezaMin <= 0 && limpezaMax <= 0;
  if (reclassificado) {
    regime = "manual_puro";
  }

  if (temLimpeza || temE) {
    faixaSugeridaMin = round2(limpezaMin + desloc + somaE.min);
    faixaSugeridaMax = round2(limpezaMax + desloc + somaE.max);
  }

  if (desloc > 0 && (temLimpeza || temE)) {
    parcelas.push({ rotulo: "Deslocamento", origem: "profissional", valorMin: desloc, valorMax: desloc });
  }

  const finalMin = o.faixaFinalMin || 0;
  const finalMax = o.faixaFinalMax || 0;

  if (regime === "misto") {
    // Diferença exclusivamente sobre a parcela de limpeza (PRD §22.5)
    if (limpezaMin > 0) diferencaMin = round2(((finalMin - somaE.min - desloc - limpezaMin) / limpezaMin) * 100);
    if (limpezaMax > 0) diferencaMax = round2(((finalMax - somaE.max - desloc - limpezaMax) / limpezaMax) * 100);
  } else if (regime === "calculado" && faixaSugeridaMin && faixaSugeridaMax && finalMin > 0 && finalMax > 0) {
    diferencaMin = round2(((finalMin - faixaSugeridaMin) / faixaSugeridaMin) * 100);
    diferencaMax = round2(((finalMax - faixaSugeridaMax) / faixaSugeridaMax) * 100);
  }

  return {
    regime,
    regimeReclassificado: reclassificado,
    parcelas,
    horasPiso,
    horasTeto,
    faixaSugeridaMin,
    faixaSugeridaMax,
    diferencaMin,
    diferencaMax,
  };
}

function horasDe(o: Partial<Orcamento>): { piso: number; teto: number } {
  if (o.modo === "detalhado" && o.servicoA) {
    return horasLimpeza(o.servicoA, o.extrasB ?? [], o.extrasC ?? [], o.retrato ?? ({ areaM2: 0 } as Orcamento["retrato"]));
  }
  return { piso: o.horasPiso || 0, teto: o.horasTeto || 0 };
}

/* ---------- Estrelas 1–5 (K61, avaliação profissional → contratante) ---------- */
export function Estrelas({
  valor,
  onChange,
  rotulo,
}: {
  valor: number;
  onChange: (v: number) => void;
  rotulo: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-elevated p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-semibold">{rotulo}</p>
      <div role="group" aria-label={`${rotulo}: ${valor} de 5`} className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            aria-pressed={valor === n}
            aria-label={`${n} estrela${n > 1 ? "s" : ""}`}
            className={`h-11 w-11 rounded-lg text-xl transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
              n <= valor ? "bg-amber text-ink" : "bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- ConsentBlock K43 — caixa desmarcada por padrão ---------- */
export function ConsentBlock({
  checked,
  onChange,
  texto,
  versao,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  texto: string;
  versao: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-elevated p-4">
      <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary)]"
        />
        <span className="text-sm text-foreground">{texto}</span>
      </label>
      <p className="mt-2 text-xs text-muted-foreground">Versão do documento: {versao}</p>
    </div>
  );
}

/* ---------- PublicReplyBox K62 — uma resposta, sem edição posterior ---------- */
export function PublicReplyBox({
  resposta,
  onEnviar,
}: {
  resposta?: string;
  onEnviar: (texto: string) => void;
}) {
  const [texto, setTexto] = React.useState("");
  if (resposta) {
    return (
      <div className="rounded-lg border border-border bg-surface p-3">
        <Caption className="mb-1">Sua resposta pública</Caption>
        <p className="text-sm text-foreground">{resposta}</p>
        <p className="mt-1 text-xs text-muted-foreground">Uma resposta por avaliação, sem edição posterior.</p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <Caption className="mb-2">Direito de resposta — uma única resposta, sem edição posterior</Caption>
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={300}
        className="min-h-[80px] w-full rounded-lg border border-input bg-elevated px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-ring"
        aria-label="Resposta pública"
      />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{texto.length}/300</span>
        <button
          onClick={() => {
            if (!texto.trim()) return;
            onEnviar(texto.trim());
            setTexto("");
          }}
          disabled={!texto.trim()}
          className="min-h-[44px] rounded-lg bg-primary-forte px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Publicar resposta
        </button>
      </div>
    </div>
  );
}

/* ---------- Contador de caracteres ---------- */
export function ContadorCaracteres({ valor, max }: { valor: string; max: number }) {
  const excedeu = valor.length > max;
  return (
    <span className={`text-xs ${excedeu ? "font-semibold text-destructive-texto" : "text-muted-foreground"}`}>
      {valor.length}/{max} caracteres
    </span>
  );
}

/* ---------- Badge de regime no cartão de orçamento ---------- */
export function BadgeRegime({ regime }: { regime: Regime }) {
  return <Badge variant={regime === "manual_puro" ? "inativo" : "pro"}>{ROTULO_REGIME[regime]}</Badge>;
}
