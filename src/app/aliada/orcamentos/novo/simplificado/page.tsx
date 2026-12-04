"use client";

// A-31 — Modo simplificado: tipo de limpeza (A) ou serviços E, porte, principais
// extras B/C com quantidades, custos operacionais e horas informadas DIRETAMENTE
// por ela (§22.3). Resultado em faixa editável; teto do LIVRE bloqueia só o salvamento.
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
  SectionTitle,
  Segmented,
  Select,
  Stepper,
  toast,
} from "@/components/kit";
import { CATALOGO, FAIXAS_PORTE, PISOS, cat } from "@/lib/catalog";
import { K, TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { calcularLocal } from "../../../_kit4b/compartilhado";
import { brl, numBR } from "@/lib/utils";
import type { ItemQuantidade, RetratoImovel } from "@/lib/types";

const EXTRAS_PRINCIPAIS = ["B1", "B2", "B4", "B5", "B6", "B8", "B9", "B10", "C1", "C2"];
const SERVICOS_E = CATALOGO.filter((i) => i.bloco === "E");

const PORTE_MEIO: Record<string, number> = { p1: 25, p2: 75, p3: 125, p4: 175, p5: 250 };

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

export default function SimplificadoPage() {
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

  const [servicoA, setServicoA] = React.useState<string>("");
  const [servicosE, setServicosE] = React.useState<string[]>([]);
  const [porte, setPorte] = React.useState<string>("p2");
  const [extras, setExtras] = React.useState<Record<string, { quantidade: number; subRespostas: Record<string, string | number> }>>({});
  const [custos, setCustos] = React.useState({ valorHora: 30, insumos: 20, custoEquipamento: 0, margem: 10, deslocamento: 0 });
  const [horasPiso, setHorasPiso] = React.useState<number>(4);
  const [horasTeto, setHorasTeto] = React.useState<number>(5);
  const [linhaE, setLinhaE] = React.useState<Record<string, { min: number | undefined; max: number | undefined }>>({});
  const [finalMin, setFinalMin] = React.useState<number | undefined>(undefined);
  const [finalMax, setFinalMax] = React.useState<number | undefined>(undefined);
  const [erros, setErros] = React.useState<Record<string, string>>({});
  const salvandoRef = React.useRef(false); // C104 — duplo envio: exatamente um registro por ação

  // Derivações puras de estado — antes de qualquer retorno condicional.
  const extrasBC: ItemQuantidade[] = Object.entries(extras)
    .filter(([, v]) => v.quantidade > 0)
    .map(([codigo, v]) => ({ codigo, quantidade: v.quantidade, subRespostas: v.subRespostas }));
  const extrasB = extrasBC.filter((e) => e.codigo.startsWith("B"));
  const extrasC = extrasBC.filter((e) => e.codigo.startsWith("C"));
  const linhasE = servicosE.map((codigo) => {
    const l = linhaE[codigo] ?? { min: undefined, max: undefined };
    return { codigo, sub: {} as Record<string, string | number>, min: l.min || 0, max: l.max || 0 };
  });

  const rascunho = {
    modo: "simplificado" as const,
    servicoA: servicoA || undefined,
    extrasB,
    extrasC,
    servicosE: linhasE,
    custos,
    horasPiso,
    horasTeto,
    faixaFinalMin: finalMin,
    faixaFinalMax: finalMax,
    retrato: { tipoConstrucao: "alvenaria", areaM2: PORTE_MEIO[porte] ?? 0, quartos: 0, banheiros: 0, andar: 0, elevador: true, escadas: "normais", produtosRestricao: [] } as RetratoImovel,
  };
  const resultado = calcularLocal(rascunho);
  const temLimpeza = !!servicoA;
  const temE = servicosE.length > 0;

  // AD-39 — travas rígidas revalidadas na origem (mesmas regras do modo detalhado e
  // da clonagem §22.8): A3 exige D4; B8/B12 acima de 2 m exige D2; piso não declarado
  // bloqueia C1/C2/C3. Impedem gravar o modelo com escopo violador.
  const bloqueios: string[] = [];
  if (servicoA === "A3" && pro?.capacidades.D4 === false)
    bloqueios.push("Pós-obra e pós-mudança exigem a capacidade declarada de remoção de resíduo de obra. Declare a capacidade em Serviços e capacidades ou escolha outro tipo de limpeza.");
  const exigeD2 = extrasBC.some((i) => cat(i.codigo)?.exigeD2 && i.subRespostas?.altura === "Acima de 2 metros");
  if (exigeD2 && pro?.capacidades.D2 === false)
    bloqueios.push("Itens acima de 2 metros exigem a declaração de trabalho em altura. Remova o item, ajuste a altura para até 2 metros ou declare a capacidade no seu perfil.");
  const pisoBloqueado = extrasBC.find((c) => {
    const piso = String(c.subRespostas?.piso ?? "");
    return piso && !pro?.tiposPiso.includes(piso);
  });
  if (pisoBloqueado && pro)
    bloqueios.push(`Você declarou que não trabalha com o piso ${pisoBloqueado.subRespostas?.piso}. Ajuste o tipo de piso do item ${pisoBloqueado.codigo} ou declare o piso no seu perfil.`);

  React.useEffect(() => {
    // Sugestão entra na faixa editável enquanto ela não digitar nada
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

  function alternarE(codigo: string) {
    setServicosE((prev) => (prev.includes(codigo) ? prev.filter((c) => c !== codigo) : [...prev, codigo]));
  }

  function salvar() {
    if (bloqueios.length > 0) return; // travas rígidas (AD-39) — impedem gravar escopo violador
    const e: Record<string, string> = {};
    if (!temLimpeza && !temE) e.servico = "Escolha um tipo de limpeza ou pelo menos um serviço adicional.";
    if (temLimpeza && horasPiso <= 0) e.horasPiso = "Informe as horas do piso da faixa.";
    if (temLimpeza && horasTeto < horasPiso) e.horasTeto = "O teto não pode ser menor que o piso.";
    if (temE) {
      for (const l of linhasE) {
        if (!l.min || !l.max || l.max < l.min) e[`E_${l.codigo}`] = "Informe faixa mínima e máxima, com máximo ≥ mínimo.";
      }
    }
    if (!finalMin || !finalMax) e.faixa = "Defina a faixa final mínima e máxima.";
    if (finalMin !== undefined && finalMax !== undefined && finalMax < finalMin) e.faixa = "O máximo não pode ser menor que o mínimo.";
    setErros(e);
    if (Object.keys(e).length > 0) return;
    if (salvandoRef.current) return; // C104 — cliques múltiplos no mesmo tick: um registro só
    salvandoRef.current = true;
    setTimeout(() => { salvandoRef.current = false; }, 0);

    const id = add("orcamentos", {
      profissionalId: proN.id,
      modo: "simplificado",
      regime: resultado.regime,
      estado: "rascunho",
      servicoA: servicoA || undefined,
      extrasB,
      extrasC,
      servicosE: linhasE,
      retrato: rascunho.retrato,
      custos,
      horasPiso,
      horasTeto,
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
    toast.sucesso("Orçamento salvo como rascunho.");
    router.push(`/aliada/orcamentos/${id}`);
  }

  const diferencaTexto =
    resultado.regime === "manual_puro"
      ? null
      : resultado.diferencaMin !== "nao_aplicavel" && resultado.diferencaMax !== "nao_aplicavel"
        ? `Diferença: ${numBR(resultado.diferencaMin, 1)}% no mínimo e ${numBR(resultado.diferencaMax, 1)}% no máximo`
        : null;

  return (
    <div className="space-y-4">
      <ScreenTitle>Modo simplificado</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Horas informadas diretamente por você. Nada aqui é imposto: todo resultado é faixa editável.</Caption>

      {bloqueios.length > 0 && (
        <section aria-label="Travas rígidas ativas" className="space-y-2">
          {bloqueios.map((b) => (
            <RigidBlockAlert key={b} motivo={b} />
          ))}
        </section>
      )}

      <Card>
        <CardTitle>Serviços</CardTitle>
        <div className="mt-3 space-y-3">
          <Field label="Tipo de limpeza" error={erros.servico}>
            <Segmented
              value={servicoA}
              onChange={(v) => setServicoA(v === servicoA ? "" : v)}
              options={[
                { value: "A1", label: cat("A1")!.nome },
                { value: "A2", label: cat("A2")!.nome },
                { value: "A3", label: cat("A3")!.nome },
              ]}
            />
          </Field>
          <Field label="Serviços adicionais" help="Cada serviço E escolhido vira uma linha manual com faixa definida por você.">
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
          {servicosE.map((codigo) => (
            <div key={codigo} className="rounded-lg border border-border bg-surface p-3">
              <p className="text-sm font-semibold">
                {cat(codigo)?.nome} — faixa definida por você
              </p>
              <div className="mt-2">
                <DualMoneyRange
                  min={linhaE[codigo]?.min}
                  max={linhaE[codigo]?.max}
                  onMin={(v) => setLinhaE((prev) => ({ ...prev, [codigo]: { min: v, max: prev[codigo]?.max } }))}
                  onMax={(v) => setLinhaE((prev) => ({ ...prev, [codigo]: { min: prev[codigo]?.min, max: v } }))}
                  labelMin="Mínimo desta linha"
                  labelMax="Máximo desta linha"
                />
                {erros[`E_${codigo}`] && <p className="mt-1 text-sm text-destructive-texto" role="alert">{erros[`E_${codigo}`]}</p>}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {temLimpeza && (
        <Card>
          <CardTitle>Porte aproximado do imóvel</CardTitle>
          <div className="mt-3">
            <Segmented
              value={porte}
              onChange={setPorte}
              options={FAIXAS_PORTE.map((p) => ({ value: p.codigo, label: p.nome }))}
            />
          </div>
        </Card>
      )}

      {temLimpeza && (
        <Card>
          <CardTitle>Principais extras</CardTitle>
          <Caption className="mt-1">Use as setas para informar quantidades. Zerado significa que não entra neste orçamento.</Caption>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {EXTRAS_PRINCIPAIS.map((codigo) => {
              const item = cat(codigo)!;
              const qtd = extras[codigo]?.quantidade ?? 0;
              const subs = (item.subPergunta ?? []).filter((sp) => sp.tipo !== "quantidade");
              return (
                <div key={codigo} className="rounded-lg border border-border bg-elevated p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{item.nome}</p>
                      <p className="text-xs text-muted-foreground">{item.descricao}</p>
                    </div>
                    <Stepper label={item.nome} value={qtd} onChange={(v) => setExtra(codigo, { quantidade: v })} max={30} />
                  </div>
                  {qtd > 0 && subs.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {subs.map((sp) => (
                        <Select
                          key={sp.chave}
                          options={(sp.opcoes ?? []).map((o) => ({ value: o, label: o }))}
                          value={String(extras[codigo]?.subRespostas[sp.chave] ?? "")}
                          onChange={(e) => setExtra(codigo, { sub: { ...extras[codigo]?.subRespostas, [sp.chave]: e.target.value } })}
                          aria-label={sp.rotulo}
                        />
                      ))}
                      {codigo === "C1" || codigo === "C2" ? (
                        <Caption>Tipo de piso também pode ficar em branco para combinar depois.</Caption>
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Card>
        <CardTitle>Custos operacionais</CardTitle>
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

      {temLimpeza && (
        <Card>
          <CardTitle>Horas informadas por você</CardTitle>
          <Caption className="mt-1">No modo simplificado, a estimativa de horas não vem da tabela: você digita o piso e o teto.</Caption>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Horas do piso da faixa" error={erros.horasPiso}>
              <Input type="number" min={0} step={0.5} value={horasPiso} onChange={(e) => setHorasPiso(Number(e.target.value) || 0)} />
            </Field>
            <Field label="Horas do teto da faixa" error={erros.horasTeto}>
              <Input type="number" min={0} step={0.5} value={horasTeto} onChange={(e) => setHorasTeto(Number(e.target.value) || 0)} />
            </Field>
          </div>
        </Card>
      )}

      <Card highlight="primary">
        <CardTitle>Resultado — faixa editável</CardTitle>
        {resultado.regime === "manual_puro" && (
          <FixedNotice>{TXT.manualPuro}</FixedNotice>
        )}
        {resultado.regime === "misto" && (
          <FixedNotice>
            Regime misto: a diferença de autonomia é apurada exclusivamente sobre a parcela de limpeza. As linhas de
            serviços adicionais ficam fora do numerador e do denominador.
          </FixedNotice>
        )}
        <div className="mt-3 space-y-3">
          <div className="rounded-lg border border-border bg-surface p-3 text-sm">
            <p className="font-semibold">Faixa sugerida pela calculadora</p>
            <p>
              {resultado.faixaSugeridaMin !== undefined && resultado.faixaSugeridaMax !== undefined
                ? `${brl(resultado.faixaSugeridaMin)} – ${brl(resultado.faixaSugeridaMax)}`
                : "—"}
            </p>
            {diferencaTexto && <p className="mt-1 text-muted-foreground">{diferencaTexto}</p>}
          </div>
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
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                if (resultado.faixaSugeridaMin && resultado.faixaSugeridaMax) {
                  setFinalMin(Math.round(resultado.faixaSugeridaMin));
                  setFinalMax(Math.round(resultado.faixaSugeridaMax));
                }
              }}
            >
              Usar faixa sugerida
            </Button>
          </div>
        </div>
      </Card>

      {tetoAtingido && (
        <QuotaNotice>
          Você chegou a {K.orcamentosLivre} modelos ativos no plano gratuito. O cálculo continua liberado; salvar este
          novo modelo exige arquivar um modelo ou assinar o plano pago.
        </QuotaNotice>
      )}

      <div className="flex flex-wrap gap-2">
        <Button onClick={salvar} disabled={tetoAtingido || bloqueios.length > 0}>Salvar orçamento</Button>
        <Button variant="secondary" onClick={() => router.back()}>Cancelar</Button>
      </div>
    </div>
  );
}
