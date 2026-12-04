"use client";

// A-33/A-34 — Orçamento: parâmetros de custo editáveis + resultado com parcelas
// separadas por origem ("sugerida pela calculadora" vs "definida por você"),
// diferença % mín/máx e reclassificação de regime antes de gravar.
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter, notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  ConfirmDanger,
  DualMoneyRange,
  Field,
  FixedNotice,
  Input,
  RigidBlockAlert,
  ScreenTitle,
  StatusPill,
  WarningCard,
  toast,
} from "@/components/kit";
import { K, TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { BadgeRegime, bairroBaseDe, calcularLocal, ROTULO_REGIME } from "../../_kit4b/compartilhado";
import { brl, dataHoraBR, nowISO, numBR } from "@/lib/utils";
import { cat } from "@/lib/catalog";
import type { TrilhaPrecificacao } from "@/lib/types";

export default function OrcamentoDetalhePage() {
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
  const update = useApp((s) => s.update);

  const orcamento = pro ? db.orcamentos.find((o) => o.id === id && o.profissionalId === pro.id) : undefined;

  const [custos, setCustos] = React.useState({ valorHora: 0, insumos: 0, custoEquipamento: 0, margem: 0, deslocamento: 0 });
  const [finalMin, setFinalMin] = React.useState<number | undefined>(undefined);
  const [finalMax, setFinalMax] = React.useState<number | undefined>(undefined);
  const [confirmarArquivo, setConfirmarArquivo] = React.useState(false);
  const carregado = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (orcamento && carregado.current !== orcamento.id) {
      setCustos(orcamento.custos);
      setFinalMin(orcamento.faixaFinalMin || undefined);
      setFinalMax(orcamento.faixaFinalMax || undefined);
      carregado.current = orcamento.id;
    }
  }, [orcamento]);

  if (!pro) return null;
  if (!orcamento) notFound();
  const orcamentoN = orcamento;

  const rascunho = { ...orcamento, custos, faixaFinalMin: finalMin, faixaFinalMax: finalMax };
  const resultado = calcularLocal(rascunho);
  const cliente = orcamentoN.clienteCarteiraId ? db.carteira.find((c) => c.id === orcamentoN.clienteCarteiraId) : undefined;
  const porte = nomePorteDeRetrato(orcamentoN.retrato.areaM2);

  function nomePorteDeRetrato(area: number) {
    const faixas = [
      { max: 50, nome: "Até 50 m²" },
      { max: 100, nome: "51 a 100 m²" },
      { max: 150, nome: "101 a 150 m²" },
      { max: 200, nome: "151 a 200 m²" },
      { max: Infinity, nome: "Acima de 200 m²" },
    ];
    return faixas.find((f) => area <= f.max)?.nome ?? "—";
  }

  function salvar() {
    if (!finalMin || !finalMax) { toast.erro("Defina a faixa final mínima e máxima."); return; }
    if (finalMax < finalMin) { toast.erro("O máximo não pode ser menor que o mínimo."); return; }
    // Trilha de alteração (AD-36 — PRD §22.5/§22.7): uma entrada autossuficiente por
    // salvamento que altere regime ou faixa final, guardando anterior e novo.
    const mudou = orcamentoN.regime !== resultado.regime || orcamentoN.faixaFinalMin !== finalMin || orcamentoN.faixaFinalMax !== finalMax;
    const trilha: TrilhaPrecificacao[] = mudou
      ? [
          ...(orcamentoN.trilha ?? []),
          {
            quando: nowISO(),
            regimeAnterior: orcamentoN.regime,
            regimeNovo: resultado.regime,
            faixaFinalAnteriorMin: orcamentoN.faixaFinalMin,
            faixaFinalAnteriorMax: orcamentoN.faixaFinalMax,
            faixaFinalMin: finalMin,
            faixaFinalMax: finalMax,
            faixaSugeridaMin: resultado.faixaSugeridaMin,
            faixaSugeridaMax: resultado.faixaSugeridaMax,
            diferencaMin: resultado.diferencaMin,
            diferencaMax: resultado.diferencaMax,
            motivo:
              orcamentoN.regime !== resultado.regime
                ? `Regime reavaliado: ${ROTULO_REGIME[orcamentoN.regime]} → ${ROTULO_REGIME[resultado.regime]}`
                : "Faixa final atualizada pela profissional",
          },
        ]
      : orcamentoN.trilha ?? [];
    update("orcamentos", orcamentoN.id, {
      custos,
      faixaFinalMin: finalMin,
      faixaFinalMax: finalMax,
      faixaSugeridaMin: resultado.faixaSugeridaMin,
      faixaSugeridaMax: resultado.faixaSugeridaMax,
      diferencaMin: resultado.diferencaMin,
      diferencaMax: resultado.diferencaMax,
      regime: resultado.regime,
      trilha,
      horasPiso: orcamentoN.modo === "simplificado" ? orcamentoN.horasPiso : resultado.horasPiso,
      horasTeto: orcamentoN.modo === "simplificado" ? orcamentoN.horasTeto : resultado.horasTeto,
      atualizadoEm: new Date().toISOString(),
    });
    toast.sucesso(
      resultado.regimeReclassificado
        ? "Orçamento gravado com regime reclassificado para manual puro: a parcela de limpeza zerou, então não há sugestão da ferramenta."
        : "Orçamento atualizado. Regime e diferenças regravados."
    );
  }

  const bb = bairroBaseDe(pro);

  // C83 — Arquivamento do modelo (o estado "arquivado" já existia no tipo, no filtro
  // da lista e no texto do QuotaNotice — "Arquive um modelo…" — mas nenhuma tela o
  // produzia). Arquivar libera vaga no contador do LIVRE; o modelo continua na lista
  // para consulta, com pill "Arquivado", e pode ser reativado.
  function arquivar() {
    update("orcamentos", orcamentoN.id, { estado: "arquivado", atualizadoEm: new Date().toISOString() });
    setConfirmarArquivo(false);
    toast.info("Modelo arquivado. Ele sai do contador de modelos ativos e continua na lista para consulta.");
  }

  function reativar() {
    update("orcamentos", orcamentoN.id, { estado: "rascunho", atualizadoEm: new Date().toISOString() });
    toast.sucesso("Modelo reativado. Ele volta a contar como modelo ativo.");
  }

  // AD-39 — revalidação não bloqueante das travas rígidas sobre o escopo GRAVADO:
  // declarações do perfil podem ter mudado depois de o modelo ser salvo (D2/D4
  // revogadas, piso removido). A tela não edita escopo, então a trava avisa —
  // não impede a edição de custo/faixa — e é a clonagem (§22.8) que revalida de novo.
  const travasEscopo: string[] = [];
  if (orcamentoN.servicoA === "A3" && !pro.capacidades.D4)
    travasEscopo.push("O escopo gravado contém pós-obra/pós-mudança e a declaração de remoção de resíduo de obra não está ativa no seu perfil.");
  const exigeD2Gravado = [...orcamentoN.extrasB, ...orcamentoN.extrasC].some(
    (i) => cat(i.codigo)?.exigeD2 && i.subRespostas?.altura === "Acima de 2 metros"
  );
  if (exigeD2Gravado && !pro.capacidades.D2)
    travasEscopo.push("O escopo gravado contém itens acima de 2 metros e a declaração de trabalho em altura não está ativa no seu perfil.");
  const pisoForaGravado = orcamentoN.extrasC.find((c) => {
    const piso = String(c.subRespostas?.piso ?? "");
    return piso && !pro.tiposPiso.includes(piso);
  });
  if (pisoForaGravado)
    travasEscopo.push(`O escopo gravado contém serviço de piso em tipo que você não declara (${pisoForaGravado.subRespostas?.piso}).`);

  return (
    <div className="space-y-4">
      <ScreenTitle>Orçamento</ScreenTitle>
<Caption className="mt-1.5 mb-6">Composição, faixa final e trilha de alterações deste modelo.</Caption>
      <div className="flex flex-wrap items-center gap-2">
        <BadgeRegime regime={resultado.regime} />
        <StatusPill estado={orcamentoN.estado} />
        {orcamentoN.clonadoDe && <Caption>Cópia sanitizada do orçamento {orcamentoN.clonadoDe}</Caption>}
      </div>

      {travasEscopo.length > 0 && (
        <section aria-label="Travas rígidas do escopo gravado" className="space-y-2">
          {travasEscopo.map((t) => (
            <RigidBlockAlert key={t} motivo={t} />
          ))}
          <Caption>As travas não impedem a edição deste modelo: bloqueiam a execução de um pedido real com este escopo. Ajuste os itens no modo detalhado ou revalide ao clonar.</Caption>
        </section>
      )}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold">
              Cliente: {cliente ? cliente.nomeCompleto : "Sem cliente vinculado"}
            </p>
            <Caption>
              Referenciado por identificador. Nenhum endereço entra no orçamento.
              {bb ? ` Sua área publicada: ${pro.cidade}/${pro.uf}${bb ? `, bairro-base ${bb}` : ""}.` : ""}
            </Caption>
          </div>
          <Caption>Modo {orcamentoN.modo === "simplificado" ? "simplificado" : "detalhado"} · atualizado em {dataHoraBR(orcamentoN.atualizadoEm)}</Caption>
        </div>
      </Card>

      {resultado.regimeReclassificado && (
        <WarningCard>
          A parcela de limpeza está zerada (horas ou valor-hora em 0). Ao gravar, o regime será reclassificado para
          manual puro antes do salvamento, e as diferenças passam a ser não aplicáveis.
        </WarningCard>
      )}

      {/* A-33 — Parâmetros de custo */}
      <Card>
        <CardTitle>Parâmetros de custo</CardTitle>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Valor-hora desejado" help="Você define. Nenhum valor de mercado por bairro e nenhum coeficiente regional.">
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
        {custos.margem < 0 && (
          <FixedNotice tone="warning">
            Margem negativa: a faixa sugerida fica abaixo do custo declarado. Confirme se é intencional. Nada é
            corrigido automaticamente — a decisão é sua.
          </FixedNotice>
        )}
        {orcamentoN.modo === "simplificado" ? (
          <Caption className="mt-3">
            Horas informadas diretamente por você neste modo: {numBR(orcamentoN.horasPiso, 1)} (piso) a {numBR(orcamentoN.horasTeto, 1)} (teto).
          </Caption>
        ) : (
          <Caption className="mt-3">
            Horas estimadas pela tabela publicada: {numBR(resultado.horasPiso, 1)} a {numBR(resultado.horasTeto, 1)} horas, para {porte.toLowerCase()}. Sugestão editável, nunca imposição de ritmo.
          </Caption>
        )}
      </Card>

      {/* A-34 — Resultado */}
      <Card highlight="primary">
        <CardTitle>Resultado por parcela</CardTitle>
        <div className="mt-3 space-y-2">
          {resultado.parcelas.length === 0 && (
            <FixedNotice>Escolha serviços no modo detalhado para compor parcelas.</FixedNotice>
          )}
          {resultado.parcelas.map((p, i) => (
            <div key={`${p.rotulo}-${i}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface p-3 text-sm">
              <div>
                <p className="font-semibold">{p.rotulo}</p>
                <p className="text-xs text-muted-foreground">
                  {p.origem === "calculadora" ? "Sugerida pela calculadora" : "Definida por você"}
                </p>
              </div>
              <p className="font-semibold">{brl(p.valorMin)} – {brl(p.valorMax)}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          <DualMoneyRange
            min={finalMin}
            max={finalMax}
            onMin={(v) => setFinalMin(v)}
            onMax={(v) => setFinalMax(v)}
            labelMin="Sua faixa final — mínimo"
            labelMax="Sua faixa final — máximo"
          />
          {resultado.regime === "manual_puro" ? (
            <FixedNotice>{TXT.manualPuro}</FixedNotice>
          ) : (
            <div className="rounded-lg border border-border bg-surface p-3 text-sm">
              <p className="font-semibold">
                Faixa sugerida pela calculadora: {resultado.faixaSugeridaMin !== undefined ? `${brl(resultado.faixaSugeridaMin)} – ${brl(resultado.faixaSugeridaMax)}` : "—"}
              </p>
              {resultado.regime === "misto" && (
                <p className="mt-1 text-muted-foreground">
                  Regime misto: a diferença é apurada exclusivamente sobre a parcela de limpeza. As linhas definidas
                  por você ficam fora do numerador e do denominador.
                </p>
              )}
              <p className="mt-1">
                {resultado.diferencaMin !== "nao_aplicavel" && resultado.diferencaMax !== "nao_aplicavel"
                  ? `Diferença registrada: ${numBR(resultado.diferencaMin, 1)}% no mínimo e ${numBR(resultado.diferencaMax, 1)}% no máximo.`
                  : "Diferença: não aplicável."}
              </p>
            </div>
          )}
          {/* C112 (N5-iii) — aviso obrigatório de conversão da faixa em valor combinado */}
          <FixedNotice tone="warning">{TXT.avisoConversaoFaixa}</FixedNotice>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={salvar}>Salvar orçamento</Button>
          <Link href={`/aliada/orcamentos/${orcamentoN.id}/clonar`}>
            <Button variant="secondary">Clonar para outro cliente</Button>
          </Link>
          {orcamentoN.estado === "arquivado" ? (
            <Button variant="secondary" onClick={reativar}>Reativar modelo</Button>
          ) : (
            <Button variant="outline" onClick={() => setConfirmarArquivo(true)}>Arquivar modelo</Button>
          )}
          <Button variant="outline" onClick={() => router.push("/aliada/orcamentos")}>Voltar à lista</Button>
        </div>
      </Card>

      <Card>
        <CardTitle>Escopo deste modelo</CardTitle>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          {orcamentoN.servicoA && (
            <span className="rounded-full border border-border bg-surface px-3 py-1 font-semibold">
              {cat(orcamentoN.servicoA)?.nome}
            </span>
          )}
          {[...orcamentoN.extrasB, ...orcamentoN.extrasC].map((i) => (
            <span key={i.codigo} className="rounded-full border border-border bg-surface px-3 py-1">
              {cat(i.codigo)?.nome} × {i.quantidade}
            </span>
          ))}
          {orcamentoN.servicosE.map((i) => (
            <span key={i.codigo} className="rounded-full border border-border bg-surface px-3 py-1">
              {cat(i.codigo)?.nome} — {brl(i.min)} a {brl(i.max)}
            </span>
          ))}
        </div>
        {orcamentoN.observacoes && <p className="mt-3 text-sm text-muted-foreground">Observações: {orcamentoN.observacoes}</p>}
        <Caption className="mt-2">Regime gravado no último salvamento: {ROTULO_REGIME[orcamentoN.regime]}.</Caption>
        {orcamentoN.trilha && orcamentoN.trilha.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold">Trilha de alterações da precificação</p>
            <p className="text-xs text-muted-foreground">Guardada com o orçamento e exportável no Painel de Autonomia.</p>
            <ul className="mt-2 space-y-2">
              {[...orcamentoN.trilha].reverse().map((t, i) => (
                <li key={`${t.quando}-${i}`} className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <p className="font-semibold">{dataHoraBR(t.quando)} — {t.motivo}</p>
                  <p className="text-muted-foreground">
                    Faixa final: {brl(t.faixaFinalAnteriorMin)} – {brl(t.faixaFinalAnteriorMax)} → {brl(t.faixaFinalMin)} – {brl(t.faixaFinalMax)}
                    {t.faixaSugeridaMin !== undefined && t.faixaSugeridaMax !== undefined
                      ? ` · sugerida pela calculadora: ${brl(t.faixaSugeridaMin)} – ${brl(t.faixaSugeridaMax)}`
                      : ""}
                    {" · "}
                    {t.diferencaMin === "nao_aplicavel" || t.diferencaMax === "nao_aplicavel"
                      ? "diferença não aplicável"
                      : `diferença ${numBR(t.diferencaMin, 1)}% / ${numBR(t.diferencaMax, 1)}%`}
                    {" · "}regime {ROTULO_REGIME[t.regimeAnterior]}
                    {t.regimeAnterior !== t.regimeNovo ? ` → ${ROTULO_REGIME[t.regimeNovo]}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      <ConfirmDanger
        open={confirmarArquivo}
        onClose={() => setConfirmarArquivo(false)}
        onConfirm={arquivar}
        titulo="Arquivar modelo"
        texto={`Arquivar este modelo? Ele sai do contador de modelos ativos (o plano gratuito tem ${K.orcamentosLivre} vagas) e continua na lista para consulta. Acordos, trilha e histórico permanecem guardados.`}
        botaoConfirmar="Arquivar"
      />
    </div>
  );
}
