"use client";

// Z-01 — Buscar (composer) — assistente em passos, 3–4 perguntas por tela.
// Sem etapa de imagens (TXT.imagens) e sem campo de visita (TXT.visita).
// Travas técnicas aplicadas já na composição, com explicação (matriz cruzada §30).
import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  ScreenTitle,
  Button, Card, CardTitle, SectionTitle, Field, Input, Select, Segmented, ChipGroup,
  Stepper, ToggleDeclaracao, DualMoneyRange, DatePicker, WindowPicker, WizardProgress,
  FixedNotice, Modal, EmptyState, Caption, toast,
  Skeleton,
} from "@/components/kit";
import { CATALOGO, PISOS, cat } from "@/lib/catalog";
import { TXT, JANELAS } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { nowISO, maskCEP } from "@/lib/utils";
import type { Imovel, Janela } from "@/lib/types";
import {
  type PedidoBusca, type ItemSub, salvarPedido, lerPedido, hojeISO,
  bairroDoImovel, cidadeUFDoImovel,
} from "../_components/pedido";
import { imovelVazio, type ImovelFormDados, validarImovel } from "../_components/imovel-form";

const BLOCOS_B = CATALOGO.filter((i) => i.bloco === "B" && i.ativo);
const BLOCOS_C = CATALOGO.filter((i) => i.bloco === "C" && i.ativo);
const BLOCOS_E = CATALOGO.filter((i) => i.bloco === "E" && i.ativo);

function subPadrao(codigo: string, pisoImovel?: string): Record<string, string | number> | undefined {
  const c = cat(codigo);
  if (!c?.subPergunta) return undefined;
  const out: Record<string, string | number> = {};
  for (const sp of c.subPergunta) {
    if (sp.tipo === "quantidade") out[sp.chave] = 1;
    else if (sp.chave === "piso") out[sp.chave] = pisoImovel && PISOS.includes(pisoImovel) ? pisoImovel : "Porcelanato";
    else out[sp.chave] = sp.opcoes?.[0] ?? "";
  }
  return out;
}

export default function BuscarComposer() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const contratante = useContratanteAtual();

  const pedidoSalvo = React.useMemo(() => lerPedido(), []);

  const [passo, setPasso] = React.useState(1);
  const [servicoA, setServicoA] = React.useState<string | undefined>(pedidoSalvo?.servicoA);
  const [itens, setItens] = React.useState<Record<string, ItemSub>>(() => {
    const inicial: Record<string, ItemSub> = {};
    for (const i of [...(pedidoSalvo?.extrasB ?? []), ...(pedidoSalvo?.extrasC ?? []), ...(pedidoSalvo?.servicosE ?? [])]) {
      inicial[i.codigo] = { codigo: i.codigo, quantidade: i.quantidade, subRespostas: i.subRespostas ? { ...i.subRespostas } : undefined };
    }
    return inicial;
  });
  const [imovelId, setImovelId] = React.useState<string | undefined>(pedidoSalvo?.imovelId);
  const [data, setData] = React.useState(pedidoSalvo?.data ?? "");
  const [janela, setJanela] = React.useState<Janela>(pedidoSalvo?.janela ?? "manha");
  const [duracao, setDuracao] = React.useState(pedidoSalvo?.duracaoPretendida ?? 4);
  const [faixaMin, setFaixaMin] = React.useState<number | undefined>(pedidoSalvo?.faixaMin);
  const [faixaMax, setFaixaMax] = React.useState<number | undefined>(pedidoSalvo?.faixaMax);
  const [aceitaDeslocamento, setAceitaDeslocamento] = React.useState(pedidoSalvo?.aceitaDeslocamento ?? true);
  const [insumosPref, setInsumosPref] = React.useState<"contratante" | "profissional" | "tanto_faz">(pedidoSalvo?.insumosPref ?? contratante?.insumosPref ?? "tanto_faz");
  const [convAnimais, setConvAnimais] = React.useState(pedidoSalvo?.convivencia.animaisLivre ?? false);
  const [convCriancas, setConvCriancas] = React.useState(pedidoSalvo?.convivencia.criancasIdosos ?? (contratante?.convivenciaCriancaIdoso ?? false));
  const [convCondominio, setConvCondominio] = React.useState(pedidoSalvo?.convivencia.condominioRegra ?? false);
  const [convVaga, setConvVaga] = React.useState(pedidoSalvo?.convivencia.vaga ?? true);
  const [bairro, setBairro] = React.useState(pedidoSalvo?.bairro ?? "");
  const [convCidade, setConvCidade] = React.useState(pedidoSalvo?.cidade ?? contratante?.cidade ?? "");
  const [convUf, setConvUf] = React.useState(pedidoSalvo?.uf ?? contratante?.uf ?? "");
  const [erroServico, setErroServico] = React.useState("");
  const [erroImovel, setErroImovel] = React.useState("");
  const [erroData, setErroData] = React.useState("");

  // modal de imóvel rápido
  const [modalImovel, setModalImovel] = React.useState(false);
  const [novoImovel, setNovoImovel] = React.useState<ImovelFormDados>(imovelVazio());

  const imoveis = db.imoveis.filter((i) => i.contratanteId === contratante?.id && i.ativo);
  const imovelSel = db.imoveis.find((i) => i.id === imovelId);

  // preenche retrato/convivência ao escolher imóvel
  React.useEffect(() => {
    if (!imovelSel) return;
    const b = bairroDoImovel(imovelSel);
    if (b) setBairro(b);
    const cu = cidadeUFDoImovel(imovelSel);
    if (cu.cidade) setConvCidade(cu.cidade);
    if (cu.uf) setConvUf(cu.uf);
    setConvCondominio(imovelSel.condominioRegraAcesso);
    setConvVaga(imovelSel.vagaEstacionamento);
    setItens((prev) => {
      const next = { ...prev };
      for (const c of BLOCOS_C) {
        if (next[c.codigo] && PISOS.includes(imovelSel.pisoPredominante)) {
          next[c.codigo] = { ...next[c.codigo], subRespostas: { ...next[c.codigo].subRespostas, piso: imovelSel.pisoPredominante } };
        }
      }
      return next;
    });
    // reage apenas à troca do imóvel; bairro/cidade derivam dele
  }, [imovelId]);

  const toggleItem = (codigo: string, pisoImovel?: string) => {
    setItens((prev) => {
      const next = { ...prev };
      if (next[codigo]) delete next[codigo];
      else next[codigo] = { codigo, quantidade: 1, subRespostas: subPadrao(codigo, pisoImovel) };
      return next;
    });
  };

  const setSub = (codigo: string, chave: string, valor: string | number) => {
    setItens((prev) => {
      const item = prev[codigo];
      if (!item) return prev;
      return { ...prev, [codigo]: { ...item, subRespostas: { ...item.subRespostas, [chave]: valor } } };
    });
  };

  const temLimpeza = !!servicoA;
  const temServico = !!servicoA || Object.keys(itens).some((c) => c.startsWith("E"));

  const avancar = () => {
    if (passo === 1 && !temServico) {
      setErroServico("Escolha um tipo de limpeza ou ao menos um serviço secundário.");
      return;
    }
    setErroServico("");
    if (passo === 2 && !imovelId) {
      setErroImovel("Selecione o imóvel deste pedido.");
      return;
    }
    setErroImovel("");
    if (passo === 3) {
      if (!data) {
        setErroData("Informe a data pretendida.");
        return;
      }
      if (data < hojeISO()) {
        setErroData("Escolha uma data a partir de hoje.");
        return;
      }
      if (duracao < 1) {
        setErroData("A duração pretendida deve ser de ao menos 1 hora.");
        return;
      }
    }
    setErroData("");
    setPasso((p) => Math.min(4, p + 1));
  };

  const buscar = () => {
    const pedido: PedidoBusca = {
      servicoA,
      extrasB: Object.values(itens).filter((i) => i.codigo.startsWith("B")),
      extrasC: Object.values(itens).filter((i) => i.codigo.startsWith("C")),
      servicosE: Object.values(itens).filter((i) => i.codigo.startsWith("E")),
      imovelId,
      imovelAreaM2: imovelSel?.areaM2,
      data,
      janela,
      duracaoPretendida: duracao,
      faixaMin: faixaMin ?? 0,
      faixaMax: faixaMax ?? 0,
      aceitaDeslocamento,
      insumosPref,
      convivencia: { animaisLivre: convAnimais, criancasIdosos: convCriancas, condominioRegra: convCondominio, vaga: convVaga },
      bairro: bairro || contratante?.cidade || "",
      cidade: convCidade || contratante?.cidade || "",
      uf: convUf || contratante?.uf || "",
    };
    salvarPedido(pedido);
    router.push("/zelo/buscar/resultados");
  };

  const salvarImovelRapido = () => {
    const erros = validarImovel(novoImovel);
    if (Object.keys(erros).length > 0) {
      toast.erro(Object.values(erros)[0]);
      return;
    }
    const id = add("imoveis", {
      contratanteId: contratante?.id ?? "",
      ...novoImovel,
      criadoEm: nowISO(),
    });
    setImovelId(id);
    setModalImovel(false);
    setNovoImovel(imovelVazio());
    toast.sucesso("Imóvel cadastrado e selecionado para este pedido.");
  };

  const itemChipSub = (codigo: string) => {
    const c = cat(codigo);
    if (!c?.subPergunta) return null;
    const item = itens[codigo];
    return (
      <div className="mt-2 space-y-3 rounded-lg border border-border bg-surface p-3">
        {c.subPergunta.map((sp) => (
          <div key={sp.chave}>
            {sp.tipo === "quantidade" ? (
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">{sp.rotulo}</p>
                <Stepper value={Number(item?.subRespostas?.[sp.chave] ?? 1)} onChange={(v) => setSub(codigo, sp.chave, Math.max(1, v))} min={1} label={sp.rotulo} />
              </div>
            ) : (
              <Field label={sp.rotulo}>
                <Select
                  value={String(item?.subRespostas?.[sp.chave] ?? "")}
                  onChange={(e) => setSub(codigo, sp.chave, e.target.value)}
                  options={(sp.opcoes ?? []).map((o) => ({ value: o, label: o }))}
                />
              </Field>
            )}
          </div>
        ))}
        {c.exigeD2 && String(item?.subRespostas?.altura) === "Acima de 2 metros" && (
          <FixedNotice tone="warning">
            Acima de 2 metros exige capacidade declarada para trabalho em altura. Apenas profissionais com essa declaração aparecem nos resultados — este requisito de segurança não é ajustável.
          </FixedNotice>
        )}
        {codigo === "E8" && <FixedNotice>{TXT.E8}</FixedNotice>}
        {(codigo === "E7" || codigo === "E9") && (
          <FixedNotice>
            Serviço regulado: aparecem apenas profissionais com declaração de habilitação e licença conferida pela plataforma.
          </FixedNotice>
        )}
      </div>
    );
  };

  const blocoExtras = (titulo: string, lista: typeof CATALOGO, pisoImovel?: string) => (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{titulo}</p>
      <ChipGroup
        options={lista.map((i) => ({ value: i.codigo, label: i.nome }))}
        value={Object.keys(itens).filter((c) => lista.some((l) => l.codigo === c))}
        onChange={(vals) => {
          const antes = Object.keys(itens).filter((c) => lista.some((l) => l.codigo === c));
          const alvo = vals.find((v) => !antes.includes(v)) ?? antes.find((a) => !vals.includes(a));
          if (alvo) toggleItem(alvo, pisoImovel);
        }}
      />
      {lista
        .filter((i) => itens[i.codigo])
        .map((i) => (
          <div key={i.codigo}>{itemChipSub(i.codigo)}</div>
        ))}
    </div>
  );

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Encontre a profissional ideal</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Responda em passos. Você revisa tudo antes de enviar qualquer pedido.</Caption>
        </div>

        <WizardProgress passo={passo} total={4} />

        {passo === 1 && (
          <Card className="space-y-5">
            <SectionTitle>Serviço</SectionTitle>
            {/* C78 — Field com filho nativo único para o rótulo associar (WCAG 1.3.1) */}
            <Field label="Tipo de limpeza" help="Escolha exclusiva. Deixe em branco se o pedido é só de serviços secundários.">
              <Select
                value={servicoA ?? ""}
                onChange={(e) => setServicoA(e.target.value || undefined)}
                placeholder="Somente serviços secundários"
                options={CATALOGO.filter((i) => i.bloco === "A" && i.ativo).map((i) => ({ value: i.codigo, label: i.nome }))}
              />
            </Field>
            <Caption>{servicoA ? (cat(servicoA)?.descricao ?? "") : ""}</Caption>
            {servicoA === "A3" && (
              <FixedNotice>
                Pós-obra ou pós-mudança exige capacidade de remoção de resíduo de obra declarada pela profissional. Quem não declarou não aparece nos resultados.
              </FixedNotice>
            )}
            {erroServico && <p className="text-sm text-destructive-texto" role="alert">{erroServico}</p>}

            {temLimpeza && (
              <>
                <CardTitle>Ambientes e superfícies</CardTitle>
                {blocoExtras("Ambientes (bloco B)", BLOCOS_B, imovelSel?.pisoPredominante)}
                {blocoExtras("Pisos (bloco C)", BLOCOS_C, imovelSel?.pisoPredominante)}
              </>
            )}

            <CardTitle>Serviços secundários</CardTitle>
            {blocoExtras("Escolha quantos quiser (bloco E)", BLOCOS_E)}
          </Card>
        )}

        {passo === 2 && (
          <Card className="space-y-4">
            <SectionTitle>Imóvel</SectionTitle>
            {imoveis.length === 0 ? (
              <EmptyState
                titulo="Nenhum imóvel cadastrado"
                texto="Cadastre o imóvel agora mesmo, sem sair do fluxo, ou pela tela de imóveis."
                acao={{ onClick: () => setModalImovel(true), label: "Cadastrar novo no próprio fluxo" }}
              />
            ) : (
              <div className="space-y-2" role="radiogroup" aria-label="Escolher imóvel">
                {imoveis.map((i) => (
                  <button
                    key={i.id}
                    role="radio"
                    aria-checked={imovelId === i.id}
                    onClick={() => setImovelId(i.id)}
                    className={
                      "w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring " +
                      (imovelId === i.id ? "border-primary bg-primary-soft/40" : "border-border bg-elevated hover:bg-surface")
                    }
                  >
                    <p className="font-heading font-semibold">{i.apelido}</p>
                    {/* K30 PropertySummary — retrato físico sem endereço exato */}
                    <p className="mt-1 text-sm text-muted-foreground">
                      {i.tipoConstrucao === "madeira" ? "Construção de madeira" : i.tipoConstrucao === "mista" ? "Construção mista" : "Alvenaria"} · {i.areaM2} m² · {i.quartos} quartos · {i.banheiros} banheiros · andar {i.andar} · {i.elevador ? "com elevador" : "sem elevador"} · escadas {i.escadas === "ingremes" ? "íngremes" : "normais"}
                    </p>
                  </button>
                ))}
              </div>
            )}
            {erroImovel && <p className="text-sm text-destructive-texto" role="alert">{erroImovel}</p>}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" onClick={() => setModalImovel(true)}>Cadastrar novo no próprio fluxo</Button>
              <Button variant="tertiary" onClick={() => router.push("/zelo/imoveis/novo")}>Formulário completo de imóvel</Button>
            </div>
            <Caption>O retrato do imóvel enviado às profissionais não inclui endereço exato. A entrada no imóvel é combinada depois, direto com a profissional.</Caption>
          </Card>
        )}

        {passo === 3 && (
          <Card className="space-y-4">
            <SectionTitle>Data, janela e duração</SectionTitle>
            <Field label="Data pretendida" required error={erroData}>
                <Input type="date" value={data} onChange={(e) => setData(e.target.value)} min={hojeISO()} />
              </Field>
            <Field label="Janela pretendida">
              <WindowPicker value={janela} onChange={(v) => setJanela(v as Janela)} />
            </Field>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">Duração pretendida (horas)</p>
              <Stepper value={duracao} onChange={setDuracao} min={1} max={12} label="Duração pretendida" />
            </div>
            <Caption>A compatibilidade com a grade semanal declarada por cada profissional é verificada nos resultados. A janela semanal declarada por elas nunca é alargada.</Caption>
            <FixedNotice>{TXT.visita}</FixedNotice>
          </Card>
        )}

        {passo === 4 && (
          <Card className="space-y-4">
            <SectionTitle>Faixa pretendida e convivência</SectionTitle>
            <Field label="Faixa de orçamento pretendida" help="Estimativa de referência para a conversa. A plataforma não define preço.">
              <DualMoneyRange min={faixaMin} max={faixaMax} onMin={setFaixaMin} onMax={setFaixaMax} labelMin="Mínimo (R$)" labelMax="Máximo (R$)" />
            </Field>
            <ToggleDeclaracao checked={aceitaDeslocamento} onChange={setAceitaDeslocamento} titulo="Aceito pagar deslocamento" texto="Profissionais que cobram deslocamento aparecem com aviso quando você marca que não pretende pagar." />
            <Field label="Insumos — quem fornece">
              <Select
                value={insumosPref}
                onChange={(e) => setInsumosPref(e.target.value as typeof insumosPref)}
                options={[
                  { value: "contratante", label: "Eu forneço os produtos" },
                  { value: "profissional", label: "A profissional leva" },
                  { value: "tanto_faz", label: "Combinar com a profissional" },
                ]}
              />
            </Field>
            <div className="space-y-2">
              <p className="text-sm font-semibold">Convivência no dia do serviço</p>
              <ToggleDeclaracao checked={convAnimais} onChange={setConvAnimais} titulo="Animais circulando livremente" texto="Quem só atende com animais em outro cômodo não aparece com esta marcação." />
              <ToggleDeclaracao checked={convCriancas} onChange={setConvCriancas} titulo="Crianças ou idosos presentes" />
              <ToggleDeclaracao checked={convCondominio} onChange={setConvCondominio} titulo="Condomínio com regra de acesso" />
              <ToggleDeclaracao checked={convVaga} onChange={setConvVaga} titulo="Vaga de estacionamento disponível" />
            </div>
            <Field label="Bairro de referência" help="Usado para distância dentro do raio declarado pela profissional.">
              <Input value={bairro} onChange={(e) => setBairro(e.target.value)} />
            </Field>
            <Caption>
              Cidade de referência: {convCidade || "—"}{convUf ? ` — ${convUf}` : ""} (do imóvel selecionado).
            </Caption>
            <FixedNotice>{TXT.imagens}</FixedNotice>
            <FixedNotice>{TXT.visita}</FixedNotice>
          </Card>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button variant="secondary" onClick={() => setPasso((p) => Math.max(1, p - 1))} disabled={passo === 1}>
            Voltar
          </Button>
          {passo < 4 ? (
            <Button onClick={avancar}>Continuar</Button>
          ) : (
            <Button onClick={buscar}>Buscar profissionais</Button>
          )}
        </div>

        {/* C81 — PRD §12: página “Entenda nossos Selos” linkada a partir do rodapé da busca */}
        <p className="pt-2 text-center text-xs text-muted-foreground">
          <Link href="/publica/selos" className="underline hover:text-foreground">Entenda nossos Selos</Link>
        </p>
      </div>

      <Modal
        open={modalImovel}
        onClose={() => setModalImovel(false)}
        titulo="Cadastrar imóvel no próprio fluxo"
        size="lg"
        actions={
          <>
            <Button onClick={salvarImovelRapido}>Salvar e usar neste pedido</Button>
            <Button variant="tertiary" onClick={() => { setModalImovel(false); router.push("/zelo/imoveis/novo"); }}>
              Abrir formulário completo
            </Button>
          </>
        }
      >
        <RapidoCampos dados={novoImovel} setDados={setNovoImovel} />
      </Modal>
    </AppShell>
  );
}

// Campos enxutos para o cadastro rápido dentro do fluxo (Z-01)
function RapidoCampos({ dados, setDados }: { dados: ImovelFormDados; setDados: (d: ImovelFormDados) => void }) {
  const upd = (patch: Partial<ImovelFormDados>) => setDados({ ...dados, ...patch });
  return (
    <div className="space-y-3">
      <Field label="Apelido do imóvel" required>
        <Input value={dados.apelido} onChange={(e) => upd({ apelido: e.target.value })} placeholder="Ex.: Apartamento centro" />
      </Field>
      <Field label="CEP">
        <Input value={dados.cep} onChange={(e) => upd({ cep: maskCEP(e.target.value) })} inputMode="numeric" />
      </Field>
      <Field label="Endereço completo" required>
        <Input value={dados.enderecoCompleto} onChange={(e) => upd({ enderecoCompleto: e.target.value })} placeholder="Rua, número, complemento, bairro, cidade - UF" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Área (m²)">
          <Input type="number" min={1} value={String(dados.areaM2)} onChange={(e) => upd({ areaM2: Math.max(1, Number(e.target.value)) })} />
        </Field>
        <Field label="Quartos">
          <Input type="number" min={0} value={String(dados.quartos)} onChange={(e) => upd({ quartos: Math.max(0, Number(e.target.value)) })} />
        </Field>
        <Field label="Banheiros">
          <Input type="number" min={1} value={String(dados.banheiros)} onChange={(e) => upd({ banheiros: Math.max(1, Number(e.target.value)) })} />
        </Field>
        <Field label="Andar (0 para casa)">
          <Input type="number" min={0} value={String(dados.andar)} onChange={(e) => upd({ andar: Math.max(0, Number(e.target.value)) })} />
        </Field>
      </div>
      <Field label="Tipo de construção">
        <Segmented
          value={dados.tipoConstrucao}
          onChange={(v) => upd({ tipoConstrucao: v as Imovel["tipoConstrucao"] })}
          options={[
            { value: "alvenaria", label: "Alvenaria" },
            { value: "madeira", label: "Madeira" },
            { value: "mista", label: "Mista" },
          ]}
        />
      </Field>
      <Field label="Piso predominante">
        <Select value={dados.pisoPredominante} onChange={(e) => upd({ pisoPredominante: e.target.value })} options={PISOS.map((p) => ({ value: p, label: p }))} />
      </Field>
      <ToggleDeclaracao checked={dados.elevador} onChange={(v) => upd({ elevador: v })} titulo="Tem elevador" />
      <ToggleDeclaracao checked={dados.condominioRegraAcesso} onChange={(v) => upd({ condominioRegraAcesso: v })} titulo="Condomínio com regra de acesso" />
      <ToggleDeclaracao checked={dados.vagaEstacionamento} onChange={(v) => upd({ vagaEstacionamento: v })} titulo="Vaga de estacionamento disponível" />
      <Caption>Cadastro enxuto — você completa os demais campos na ficha do imóvel quando quiser.</Caption>
    </div>
  );
}
