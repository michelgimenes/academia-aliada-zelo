"use client";

// A-32 — Modo detalhado: campos adaptativos em 3–4 perguntas por tela.
// Só E suprime todos os campos exclusivos de limpeza (box, coifa, ilha, churrasqueira,
// guarda-roupas, tipo de piso, forro, vidros e D1–D4). A+E exibe apenas as sub-perguntas
// dos E escolhidos. Nenhum hook condicional: derivações antes de qualquer retorno.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  DualMoneyRange,
  Field,
  FixedNotice,
  Input,
  QuotaNotice,
  RigidBlockAlert,
  ScreenTitle,
  Segmented,
  Select,
  Stepper,
  ToggleDeclaracao,
  WizardProgress,
  toast,
} from "@/components/kit";
import { CATALOGO, cat } from "@/lib/catalog";
import { K, TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { calcularLocal } from "../../../_kit4b/compartilhado";
import { brl, numBR } from "@/lib/utils";
import type { ItemQuantidade, RetratoImovel } from "@/lib/types";

const SERVICOS_A = CATALOGO.filter((i) => i.bloco === "A");
const SERVICOS_E = CATALOGO.filter((i) => i.bloco === "E");
const EXTRAS_B = CATALOGO.filter((i) => i.bloco === "B");
const EXTRAS_C = CATALOGO.filter((i) => i.bloco === "C");

type PassoId = "servicos" | "retrato" | "extras" | "custos";

/* Aviso neutro de margem negativa (AD-37): não bloqueia, não corrige — só informa. */
function AvisoMargemNegativa({ margem }: { margem: number }) {
  if (margem >= 0) return null;
  return (
    <FixedNotice tone="warning">
      Margem negativa: a faixa sugerida fica abaixo do custo declarado. Confirme se é intencional. Nada é corrigido
      automaticamente — a decisão é sua.
    </FixedNotice>
  );
}

export default function DetalhadoPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();
  const add = useApp((s) => s.add);

  const [passo, setPasso] = React.useState<PassoId>("servicos");
  const [servicoA, setServicoA] = React.useState<string>("");
  const [servicosE, setServicosE] = React.useState<string[]>([]);
  const [extras, setExtras] = React.useState<Record<string, { quantidade: number; subRespostas: Record<string, string | number> }>>({});
  const [subsE, setSubsE] = React.useState<Record<string, Record<string, string | number>>>({});
  const [linhaE, setLinhaE] = React.useState<Record<string, { min: number | undefined; max: number | undefined }>>({});
  const [retrato, setRetrato] = React.useState<RetratoImovel>({
    tipoConstrucao: "alvenaria",
    areaM2: 80,
    quartos: 2,
    banheiros: 1,
    andar: 0,
    elevador: true,
    escadas: "normais",
    produtosRestricao: [],
  });
  const [custos, setCustos] = React.useState({ valorHora: 30, insumos: 20, custoEquipamento: 0, margem: 10, deslocamento: 0 });
  const [finalMin, setFinalMin] = React.useState<number | undefined>(undefined);
  const [finalMax, setFinalMax] = React.useState<number | undefined>(undefined);
  const [erros, setErros] = React.useState<Record<string, string>>({});
  const salvandoRef = React.useRef(false); // C104 — duplo envio: exatamente um registro por ação

  // ---------- Derivações puras de estado (antes de qualquer retorno) ----------
  const temA = !!servicoA;
  const temE = servicosE.length > 0;
  const areaRelevanteE = servicosE.some((c) => c === "E5" || c === "E7" || c === "E9");

  const extrasBC: ItemQuantidade[] = Object.entries(extras)
    .filter(([, v]) => v.quantidade > 0)
    .map(([codigo, v]) => ({ codigo, quantidade: v.quantidade, subRespostas: v.subRespostas }));
  const extrasB = extrasBC.filter((e) => e.codigo.startsWith("B"));
  const extrasC = extrasBC.filter((e) => e.codigo.startsWith("C"));
  const linhasE = servicosE.map((codigo) => {
    const l = linhaE[codigo] ?? { min: undefined, max: undefined };
    return { codigo, sub: { ...(subsE[codigo] ?? {}) }, min: l.min || 0, max: l.max || 0 };
  });

  const rascunho = {
    modo: "detalhado" as const,
    servicoA: servicoA || undefined,
    extrasB,
    extrasC,
    servicosE: linhasE,
    custos,
    retrato,
    faixaFinalMin: finalMin,
    faixaFinalMax: finalMax,
  };
  const resultado = calcularLocal(rascunho);

  // ---------- Travas rígidas revalidadas na origem ----------
  const bloqueios: string[] = [];
  if (servicoA === "A3" && pro?.capacidades.D4 === false)
    bloqueios.push("Pós-obra e pós-mudança exigem a capacidade declarada de remoção de resíduo de obra. Declare a capacidade em Serviços e capacidades ou escolha outro tipo de limpeza.");
  const exigeD2 =
    extrasBC.some((i) => cat(i.codigo)?.exigeD2 && i.subRespostas?.altura === "Acima de 2 metros") ||
    servicosE.includes("E6") === true && String(subsE["E6"]?.altura ?? "") === "Acima de 2 metros";
  if (exigeD2 && pro?.capacidades.D2 === false)
    bloqueios.push("Itens acima de 2 metros exigem a declaração de trabalho em altura. Remova o item, ajuste a altura para até 2 metros ou declare a capacidade no seu perfil.");
  const pisoBloqueado = extrasC.find((c) => {
    const piso = String(c.subRespostas?.piso ?? "");
    return piso && !pro?.tiposPiso.includes(piso);
  });
  if (pisoBloqueado && pro)
    bloqueios.push(`Você declarou que não trabalha com o piso ${pisoBloqueado.subRespostas?.piso}. Ajuste o tipo de piso do item ${pisoBloqueado.codigo} ou declare o piso no seu perfil.`);

  const passos: PassoId[] = ["servicos"];
  if (temA || areaRelevanteE) passos.push("retrato");
  if (temA) passos.push("extras");
  passos.push("custos");
  const idxPasso = passos.indexOf(passo);
  const passoAtual = idxPasso >= 0 ? idxPasso + 1 : 1;

  React.useEffect(() => {
    if (finalMin === undefined && finalMax === undefined && resultado.faixaSugeridaMin && resultado.faixaSugeridaMax) {
      setFinalMin(Math.round(resultado.faixaSugeridaMin));
      setFinalMax(Math.round(resultado.faixaSugeridaMax));
    }
  }, [resultado.faixaSugeridaMin, resultado.faixaSugeridaMax, finalMin, finalMax]);

  if (!pro) return null;
  const proN = pro;
  const livre = proN.plano.id === "livre";
  const ativos = db.orcamentos.filter((o) => o.profissionalId === proN.id && o.estado !== "arquivado");
  const tetoAtingido = livre && ativos.length >= K.orcamentosLivre;

  function setExtra(codigo: string, patch: { quantidade?: number; sub?: Record<string, string | number> }) {
    setExtras((prev) => {
      const atual = prev[codigo] ?? { quantidade: 0, subRespostas: {} };
      return { ...prev, [codigo]: { quantidade: patch.quantidade ?? atual.quantidade, subRespostas: patch.sub ?? atual.subRespostas } };
    });
  }

  function setSubE(codigo: string, chave: string, valor: string | number) {
    setSubsE((prev) => ({ ...prev, [codigo]: { ...(prev[codigo] ?? {}), [chave]: valor } }));
  }

  function alternarE(codigo: string) {
    setServicosE((prev) => (prev.includes(codigo) ? prev.filter((c) => c !== codigo) : [...prev, codigo]));
  }

  function avancar() {
    const e: Record<string, string> = {};
    if (passo === "servicos") {
      if (!temA && !temE) e.servico = "Escolha um tipo de limpeza ou pelo menos um serviço adicional.";
    }
    if (passo === "retrato" && temA) {
      if (retrato.areaM2 <= 0) e.area = "Informe a área aproximada do imóvel.";
    }
    if (passo === "custos") {
      if (temE) {
        for (const l of linhasE) {
          if (!l.min || !l.max || l.max < l.min) e[`E_${l.codigo}`] = "Informe faixa mínima e máxima da linha, com máximo ≥ mínimo.";
        }
      }
      if (!finalMin || !finalMax) e.faixa = "Defina a faixa final mínima e máxima.";
      if (finalMin !== undefined && finalMax !== undefined && finalMax < finalMin) e.faixa = "O máximo não pode ser menor que o mínimo.";
    }
    setErros(e);
    if (Object.keys(e).length > 0 || bloqueios.length > 0) return;
    const i = passos.indexOf(passo);
    if (i < passos.length - 1) setPasso(passos[i + 1]);
  }

  function voltar() {
    const i = passos.indexOf(passo);
    if (i > 0) setPasso(passos[i - 1]);
  }

  function salvar() {
    const e: Record<string, string> = {};
    if (!temA && !temE) e.servico = "Escolha um tipo de limpeza ou pelo menos um serviço adicional.";
    if (temE) {
      for (const l of linhasE) {
        if (!l.min || !l.max || l.max < l.min) e[`E_${l.codigo}`] = "Informe faixa mínima e máxima da linha, com máximo ≥ mínimo.";
      }
    }
    if (!finalMin || !finalMax) e.faixa = "Defina a faixa final mínima e máxima.";
    if (finalMin !== undefined && finalMax !== undefined && finalMax < finalMin) e.faixa = "O máximo não pode ser menor que o mínimo.";
    setErros(e);
    if (Object.keys(e).length > 0 || bloqueios.length > 0 || tetoAtingido) return;
    if (salvandoRef.current) return; // C104 — cliques múltiplos no mesmo tick: um registro só
    salvandoRef.current = true;
    setTimeout(() => { salvandoRef.current = false; }, 0);

    const id = add("orcamentos", {
      profissionalId: proN.id,
      modo: "detalhado",
      regime: resultado.regime,
      estado: "rascunho",
      servicoA: servicoA || undefined,
      extrasB,
      extrasC,
      servicosE: linhasE,
      retrato,
      custos,
      horasPiso: resultado.horasPiso,
      horasTeto: resultado.horasTeto,
      faixaSugeridaMin: resultado.faixaSugeridaMin,
      faixaSugeridaMax: resultado.faixaSugeridaMax,
      faixaFinalMin: finalMin || 0,
      faixaFinalMax: finalMax || 0,
      diferencaMin: resultado.diferencaMin,
      diferencaMax: resultado.diferencaMax,
      observacoes: "",
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
    });
    toast.sucesso("Orçamento detalhado salvo como rascunho.");
    router.push(`/aliada/orcamentos/${id}`);
  }

  const rotuloPasso: Record<PassoId, string> = {
    servicos: "Serviços",
    retrato: temA ? "Perfil físico do imóvel" : "Área quando pertinente",
    extras: "Extras e capacidades exigidas",
    custos: "Custos operacionais e resultado",
  };

  return (
    <div className="space-y-4">
      <ScreenTitle>Modo detalhado</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Campos adaptativos: só aparecem os blocos pertinentes aos serviços escolhidos.</Caption>

      <WizardProgress passo={passoAtual} total={passos.length} />

      {bloqueios.length > 0 && <RigidBlockAlert motivo={bloqueios[0]} />}

      {passo === "servicos" && (
        <Card>
          <CardTitle>Passo atual: {rotuloPasso.servicos}</CardTitle>
          <div className="mt-3 space-y-3">
            <Field label="Tipo de limpeza (escolha exclusiva)" error={erros.servico}>
              <div className="space-y-2">
                {SERVICOS_A.map((s) => (
                  <button
                    key={s.codigo}
                    onClick={() => setServicoA(servicoA === s.codigo ? "" : s.codigo)}
                    aria-pressed={servicoA === s.codigo}
                    className={`min-h-[44px] w-full rounded-lg border px-4 py-2 text-left text-sm font-semibold transition-colors ${
                      servicoA === s.codigo
                        ? "border-primary bg-primary-forte text-primary-foreground"
                        : "border-border bg-elevated text-foreground hover:bg-surface"
                    }`}
                  >
                    {s.nome}
                    <span className="block text-xs font-normal opacity-80">{s.descricao}</span>
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Serviços adicionais (múltipla escolha)" help="Serviços secundários que independem de limpeza.">
              <div className="flex flex-wrap gap-2">
                {SERVICOS_E.map((s) => (
                  <button
                    key={s.codigo}
                    onClick={() => alternarE(s.codigo)}
                    aria-pressed={servicosE.includes(s.codigo)}
                    className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors ${
                      servicosE.includes(s.codigo)
                        ? "border-primary bg-primary-forte text-primary-foreground"
                        : "border-border bg-elevated text-foreground hover:bg-surface"
                    }`}
                  >
                    {s.nome}
                  </button>
                ))}
              </div>
            </Field>
            {servicosE.map((codigo) => {
              const item = cat(codigo);
              const subs = item?.subPergunta ?? [];
              if (!item || subs.length === 0) return null;
              return (
                <div key={codigo} className="rounded-lg border border-border bg-surface p-3">
                  <p className="text-sm font-semibold">{item.nome} — sub-perguntas deste serviço</p>
                  <div className="mt-2 space-y-2">
                    {subs.map((sp) =>
                      sp.tipo === "quantidade" ? (
                        <div key={sp.chave} className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm">{sp.rotulo}</p>
                          <Stepper
                            label={sp.rotulo}
                            value={Number(subsE[codigo]?.[sp.chave] ?? 0)}
                            onChange={(v) => setSubE(codigo, sp.chave, v)}
                            max={99}
                          />
                        </div>
                      ) : (
                        <Select
                          key={sp.chave}
                          options={(sp.opcoes ?? []).map((o) => ({ value: o, label: o }))}
                          value={String(subsE[codigo]?.[sp.chave] ?? "")}
                          onChange={(e) => setSubE(codigo, sp.chave, e.target.value)}
                          aria-label={sp.rotulo}
                        />
                      )
                    )}
                  </div>
                  {codigo === "E8" && (
                    <FixedNotice>{TXT.E8}</FixedNotice>
                  )}
                </div>
              );
            })}
            {!temA && temE && (
              <FixedNotice>
                Modo só com serviços adicionais: os campos exclusivos de limpeza ficam suprimidos (box, coifa, ilha,
                churrasqueira, guarda-roupas, tipo de piso, forro, vidros e capacidades técnicas). O regime deste
                orçamento será manual puro — a faixa é definida integralmente por você, linha por linha, no passo de
                custos.
              </FixedNotice>
            )}
          </div>
        </Card>
      )}

      {passo === "retrato" && temA && (
        <Card>
          <CardTitle>Passo atual: {rotuloPasso.retrato}</CardTitle>
          <Caption className="mt-1">Retrato físico sem endereço: apenas características do imóvel.</Caption>
          <div className="mt-3 space-y-3">
            <Field label="Tipo de construção">
              <Segmented
                value={retrato.tipoConstrucao}
                onChange={(v) => setRetrato({ ...retrato, tipoConstrucao: v })}
                options={[
                  { value: "alvenaria", label: "Alvenaria" },
                  { value: "madeira", label: "Madeira" },
                  { value: "mista", label: "Mista" },
                ]}
              />
            </Field>
            <Field label="Área aproximada (m²)" error={erros.area}>
              <Input type="number" min={0} value={retrato.areaM2} onChange={(e) => setRetrato({ ...retrato, areaM2: Number(e.target.value) || 0 })} />
            </Field>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated p-3">
              <p className="text-sm font-semibold">Quartos</p>
              <Stepper label="Quartos" value={retrato.quartos} onChange={(v) => setRetrato({ ...retrato, quartos: v })} max={20} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated p-3">
              <p className="text-sm font-semibold">Banheiros</p>
              <Stepper label="Banheiros" value={retrato.banheiros} onChange={(v) => setRetrato({ ...retrato, banheiros: v })} max={20} />
            </div>
            <Field label="Andar (0 para casa)">
              <Input type="number" min={0} value={retrato.andar} onChange={(e) => setRetrato({ ...retrato, andar: Number(e.target.value) || 0 })} />
            </Field>
            <ToggleDeclaracao
              titulo="Elevador no prédio"
              texto="Relevante quando o imóvel fica em andar acima do térreo."
              checked={retrato.elevador}
              onChange={(v) => setRetrato({ ...retrato, elevador: v })}
            />
            <Field label="Escadas">
              <Segmented
                value={retrato.escadas}
                onChange={(v) => setRetrato({ ...retrato, escadas: v })}
                options={[
                  { value: "normais", label: "Normais" },
                  { value: "ingremes", label: "Íngremes" },
                ]}
              />
            </Field>
          </div>
        </Card>
      )}

      {passo === "retrato" && !temA && areaRelevanteE && (
        <Card>
          <CardTitle>Passo atual: {rotuloPasso.retrato}</CardTitle>
          <Caption className="mt-1">Área aproximada quando pertinente ao serviço escolhido (jardinagem e serviços regulados).</Caption>
          <div className="mt-3">
            <Select
              options={[
                { value: "20", label: "Até 30 m²" },
                { value: "45", label: "31 a 60 m²" },
                { value: "90", label: "Acima de 60 m²" },
              ]}
              value={String(retrato.areaM2)}
              onChange={(e) => setRetrato({ ...retrato, areaM2: Number(e.target.value) || 0 })}
            />
          </div>
        </Card>
      )}

      {passo === "extras" && temA && (
        <Card>
          <CardTitle>Passo atual: {rotuloPasso.extras}</CardTitle>
          <Caption className="mt-1">Extras de ambientes e pisos com quantidades. As subperguntas aparecem quando o item entra.</Caption>
          <div className="mt-3 space-y-2">
            {[...EXTRAS_B, ...EXTRAS_C].map((item) => {
              const qtd = extras[item.codigo]?.quantidade ?? 0;
              const subs = (item.subPergunta ?? []).filter((sp) => sp.tipo !== "quantidade");
              return (
                <div key={item.codigo} className="rounded-lg border border-border bg-elevated p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{item.nome}</p>
                      {item.exigeD2 && <p className="text-xs text-muted-foreground">Acima de 2 metros exige capacidade declarada para trabalho em altura.</p>}
                    </div>
                    <Stepper label={item.nome} value={qtd} onChange={(v) => setExtra(item.codigo, { quantidade: v })} max={30} />
                  </div>
                  {qtd > 0 && subs.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {subs.map((sp) => (
                        <Select
                          key={sp.chave}
                          options={(sp.opcoes ?? []).map((o) => ({ value: o, label: o }))}
                          value={String(extras[item.codigo]?.subRespostas[sp.chave] ?? "")}
                          onChange={(e) => setExtra(item.codigo, { sub: { ...extras[item.codigo]?.subRespostas, [sp.chave]: e.target.value } })}
                          aria-label={sp.rotulo}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {extrasC.length > 0 && <FixedNotice tone="warning">{TXT.pisoEquipamento}</FixedNotice>}
        </Card>
      )}

      {passo === "custos" && (
        <div className="space-y-4">
          {temE && (
            <Card>
              <CardTitle>Linhas manuais de serviços adicionais</CardTitle>
              <Caption className="mt-1">
                Cada serviço E escolhido vira uma linha com faixa digitada por você. A quantidade informada pelo
                contratante e o tempo que você registrar são as únicas informações de apoio — a plataforma não sugere
                valor unitário.
              </Caption>
              <div className="mt-3 space-y-3">
                {servicosE.map((codigo) => (
                  <div key={codigo} className="rounded-lg border border-border bg-surface p-3">
                    <p className="text-sm font-semibold">{cat(codigo)?.nome}</p>
                    <div className="mt-2">
                      <DualMoneyRange
                        min={linhaE[codigo]?.min}
                        max={linhaE[codigo]?.max}
                        onMin={(v) => setLinhaE((prev) => ({ ...prev, [codigo]: { min: v, max: prev[codigo]?.max } }))}
                        onMax={(v) => setLinhaE((prev) => ({ ...prev, [codigo]: { min: prev[codigo]?.min, max: v } }))}
                        labelMin="Mínimo desta linha"
                        labelMax="Máximo desta linha"
                      />
                    </div>
                    {erros[`E_${codigo}`] && <p className="mt-1 text-sm text-destructive-texto" role="alert">{erros[`E_${codigo}`]}</p>}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {temA ? (
            <Card>
              <CardTitle>Custos operacionais da parcela de limpeza</CardTitle>
              <AvisoMargemNegativa margem={custos.margem} />
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Valor-hora desejado" help="Você define. Nenhum valor de mercado é sugerido.">
                  <Input type="number" min={0} step={0.5} value={custos.valorHora} onChange={(e) => setCustos({ ...custos, valorHora: Number(e.target.value) || 0 })} />
                </Field>
                <Field label="Insumos por sessão">
                  <Input type="number" min={0} step={0.5} value={custos.insumos} onChange={(e) => setCustos({ ...custos, insumos: Number(e.target.value) || 0 })} />
                </Field>
                <Field label="Custo de equipamento próprio">
                  <Input type="number" min={0} step={0.5} value={custos.custoEquipamento} onChange={(e) => setCustos({ ...custos, custoEquipamento: Number(e.target.value) || 0 })} />
                </Field>
                <Field label="Margem pessoal (%)">
                  <Input type="number" min={0} step={1} value={custos.margem} onChange={(e) => setCustos({ ...custos, margem: Number(e.target.value) || 0 })} />
                </Field>
                <Field label="Deslocamento (somado à parte)">
                  <Input type="number" min={0} step={0.5} value={custos.deslocamento} onChange={(e) => setCustos({ ...custos, deslocamento: Number(e.target.value) || 0 })} />
                </Field>
              </div>
            </Card>
          ) : (
            <Card>
              <CardTitle>Custos operacionais registrados</CardTitle>
              <AvisoMargemNegativa margem={custos.margem} />
              <Caption className="mt-1">
                No modo só com serviços adicionais, estes parâmetros ficam registrados como seus custos operacionais;
                a faixa de cada linha é definida integralmente por você.
              </Caption>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Valor-hora desejado" help="Você define. Nenhum valor de mercado é sugerido.">
                  <Input type="number" min={0} step={0.5} value={custos.valorHora} onChange={(e) => setCustos({ ...custos, valorHora: Number(e.target.value) || 0 })} />
                </Field>
                <Field label="Insumos por sessão">
                  <Input type="number" min={0} step={0.5} value={custos.insumos} onChange={(e) => setCustos({ ...custos, insumos: Number(e.target.value) || 0 })} />
                </Field>
                <Field label="Margem pessoal (%)">
                  <Input type="number" min={0} step={1} value={custos.margem} onChange={(e) => setCustos({ ...custos, margem: Number(e.target.value) || 0 })} />
                </Field>
                <Field label="Deslocamento (somado à parte)">
                  <Input type="number" min={0} step={0.5} value={custos.deslocamento} onChange={(e) => setCustos({ ...custos, deslocamento: Number(e.target.value) || 0 })} />
                </Field>
              </div>
            </Card>
          )}

          <Card highlight="primary">
            <CardTitle>Resultado — faixa editável</CardTitle>
            {!temA && temE && <FixedNotice>{TXT.manualPuro}</FixedNotice>}
            <div className="mt-3 space-y-3">
              {temA && (
                <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <p className="font-semibold">Faixa sugerida pela calculadora</p>
                  <p>
                    {resultado.faixaSugeridaMin !== undefined && resultado.faixaSugeridaMax !== undefined
                      ? `${brl(resultado.faixaSugeridaMin)} – ${brl(resultado.faixaSugeridaMax)}`
                      : "—"}
                  </p>
                  <Caption className="mt-1">
                    Horas estimadas pela tabela publicada: {numBR(resultado.horasPiso, 1)} a {numBR(resultado.horasTeto, 1)} horas (sugestão editável, nunca imposição de ritmo).
                  </Caption>
                </div>
              )}
              <DualMoneyRange
                min={finalMin}
                max={finalMax}
                onMin={(v) => setFinalMin(v)}
                onMax={(v) => setFinalMax(v)}
                labelMin="Sua faixa final — mínimo"
                labelMax="Sua faixa final — máximo"
              />
              {erros.faixa && <p className="text-sm text-destructive-texto" role="alert">{erros.faixa}</p>}
              {/* C112 (N5-iii) — aviso obrigatório de conversão da faixa em valor combinado */}
              <FixedNotice tone="warning">{TXT.avisoConversaoFaixa}</FixedNotice>
            </div>
          </Card>
        </div>
      )}

      {tetoAtingido && (
        <QuotaNotice>
          Você chegou a {K.orcamentosLivre} modelos ativos no plano gratuito. O cálculo continua liberado; salvar este
          novo modelo exige arquivar um modelo ou assinar o plano pago.
        </QuotaNotice>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {passoAtual > 1 && <Button variant="outline" onClick={voltar}>Voltar</Button>}
        {passoAtual < passos.length ? (
          <Button onClick={avancar} disabled={bloqueios.length > 0}>Avançar</Button>
        ) : (
          <Button onClick={salvar} disabled={bloqueios.length > 0 || tetoAtingido}>Salvar orçamento</Button>
        )}
      </div>
    </div>
  );
}
