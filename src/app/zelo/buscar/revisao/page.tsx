"use client";

// Z-12/Z-13 — Revisão e envio. Validação cumulativa de submissão (validarSubmissao)
// ANTES do envio; bloqueio de autocontratação (Z-13) sem banir aparelho;
// compartilhamento familiar preservado com confirmação adicional.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Card, CardTitle, Caption, Button, EmptyState, WarningCard, RigidBlockAlert, FixedNotice,
  ToggleDeclaracao, Modal, toast, Segmented,
  ScreenTitle,
} from "@/components/kit";
import { TXT } from "@/lib/constants";
import { cat } from "@/lib/catalog";
import { useApp, useContratanteAtual, useProfissionalAtual } from "@/lib/store";
import { dataBR, nowISO, brl } from "@/lib/utils";
import { validarSubmissao, avisosDivergencia, primeiroMomentoElegivel, type EntradaBusca } from "@/lib/search";
import type { Profissional } from "@/lib/types";
import {
  lerPedido, lerSelecao, limparSelecao, entradaDoPedido, inicioJanelaHora, nomeJanela,
  lerFiltroConferidas, type ItemSub,
} from "@/app/zelo/_components/pedido";

const INICIO: Record<string, string> = { cozinha: "Cozinha", banheiros: "Banheiros", quartos: "Quartos" };

export default function RevisaoPage() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const contratante = useContratanteAtual();
  const profAtual = useProfissionalAtual();

  const pedido = React.useMemo(() => lerPedido(), []);
  const selecao = React.useMemo(() => lerSelecao(), []);
  const [aceitePrioridades, setAceitePrioridades] = React.useState(false);
  const [prioridades, setPrioridades] = React.useState<Record<string, "prioritario" | "secundario">>({});
  const [mesmoEndereco, setMesmoEndereco] = React.useState(false);
  const [confFamiliar, setConfFamiliar] = React.useState(false);
  const [enviando, setEnviando] = React.useState(false);
  const [errosEnvio, setErrosEnvio] = React.useState<Record<string, string>>({});

  const entrada: EntradaBusca | null = React.useMemo(() => {
    if (!pedido || !contratante) return null;
    const imovel = db.imoveis.find((i) => i.id === pedido.imovelId);
    return entradaDoPedido(pedido, contratante, imovel, lerFiltroConferidas());
  }, [pedido, contratante, db.imoveis]);

  const selecionadas = selecao.ids.map((id) => db.profissionais.find((p) => p.id === id)).filter(Boolean) as Profissional[];

  if (!pedido) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Revisão e envio</ScreenTitle>
        <EmptyState titulo="Nenhum pedido em revisão" texto="Comece uma busca e selecione profissionais para revisar o envio." acao={{ href: "/zelo/buscar", label: "Começar uma busca" }} />
      </AppShell>
    );
  }

  if (selecao.ids.length === 0) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Revisão e envio</ScreenTitle>
        <EmptyState titulo="Nenhuma profissional selecionada" texto="Selecione até 3 profissionais para este horário." acao={{ href: "/zelo/buscar/resultados", label: "Ver resultados" }} />
      </AppShell>
    );
  }

  // ---------- verificações por profissional ----------
  const verificacoes = selecionadas.map((pro) => {
    const avisos = entrada ? avisosDivergencia(pro, entrada) : [];
    const autocontratacao = db.sessao?.userId === pro.id || (profAtual && profAtual.id === pro.id) || (!!contratante && contratante.cpf === pro.cpf);
    const validacao = validarSubmissao(pro, pedido.data, inicioJanelaHora(pedido.janela), new Date());
    return { pro, avisos, autocontratacao, validacao };
  });

  const bloqueios = verificacoes.filter((v) => v.autocontratacao || !v.validacao.ok);
  const podeEnviar = bloqueios.length === 0 && aceitePrioridades && !!contratante && !enviando;

  const enviar = () => {
    if (!aceitePrioridades) {
      toast.erro("Confirme a regra de prioridades antes de enviar.");
      return;
    }
    if (mesmoEndereco && !confFamiliar) {
      setConfFamiliar(true);
      return;
    }
    if (!contratante) return;
    // validação cumulativa: bloqueia ANTES do envio
    const erros: Record<string, string> = {};
    for (const v of verificacoes) {
      if (v.autocontratacao) {
        erros[v.pro.id] = "Você não pode solicitar serviço para si mesma.";
        continue;
      }
      if (!v.validacao.ok && v.validacao.motivo) erros[v.pro.id] = v.validacao.motivo;
    }
    if (Object.keys(erros).length > 0) {
      setErrosEnvio(erros);
      toast.erro("Corrija os pontos destacados antes de enviar.");
      return;
    }
    setEnviando(true);
    const momento = new Date();
    const imovel = db.imoveis.find((i) => i.id === pedido.imovelId);
    for (const v of verificacoes) {
      const pro = v.pro;
      const notif = primeiroMomentoElegivel(pro, pedido.data, momento);
      const extrasB = pedido.extrasB as ItemSub[];
      const extrasC = pedido.extrasC as ItemSub[];
      const servicosE = pedido.servicosE as ItemSub[];
      const idSol = add("solicitacoes", {
        contratanteId: contratante.id,
        imovelId: pedido.imovelId ?? "",
        profissionalId: pro.id,
        // C82 — o canal de entrada acompanha o pedido: "link" quando o fluxo nasceu
        // no link de divulgação da profissional; "busca" no fluxo de busca comum.
        origem: pedido.origem === "link" ? ("link" as const) : ("busca" as const),
        estado: "enviada" as const,
        servicoA: pedido.servicoA,
        extrasB,
        extrasC,
        servicosE,
        prioridades,
        aceitePrioridades,
        data: pedido.data,
        janela: pedido.janela,
        duracaoPretendida: pedido.duracaoPretendida,
        datasAlternativas: [],
        faixaPretendidaMin: pedido.faixaMin ?? 0,
        faixaPretendidaMax: pedido.faixaMax ?? 0,
        aceitaDeslocamento: pedido.aceitaDeslocamento,
        retrato: imovel
          ? {
              tipoConstrucao: imovel.tipoConstrucao,
              areaM2: imovel.areaM2,
              quartos: imovel.quartos,
              banheiros: imovel.banheiros,
              andar: imovel.andar,
              elevador: imovel.elevador,
              escadas: imovel.escadas,
              produtosRestricao: [],
            }
          : { tipoConstrucao: "alvenaria", areaM2: 0, quartos: 0, banheiros: 0, andar: 0, elevador: true, escadas: "normais", produtosRestricao: [] },
        convivencia: pedido.convivencia,
        rodadasContraproposta: 0,
        primeiroAvisoElegivel: notif ? notif.toISOString() : undefined,
        inicioPrazo: notif ? notif.toISOString() : undefined,
        criadoEm: nowISO(),
      });
      add("conversas", {
        solicitacaoId: idSol,
        parteA: pro.id,
        parteB: contratante.id,
        somenteLeitura: false,
        mensagens: [],
        criadoEm: nowISO(),
      });
    }
    limparSelecao();
    setEnviando(false);
    toast.sucesso("Solicitações enviadas. O prazo de resposta começa no primeiro momento elegível de notificação.");
    router.push("/zelo/solicitacoes");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Revisão e envio</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            {dataBR(pedido.data)} · janela da {nomeJanela(pedido.janela).toLowerCase()} · duração pretendida {pedido.duracaoPretendida} h
          </Caption>
        </div>

        <FixedNotice>{TXT.estagio1}</FixedNotice>
        {/* PRD §22.12 — solicitação: aviso obrigatório de não-processamento de valores */}
        <FixedNotice>{TXT.semAmbientePagamento}</FixedNotice>

        {verificacoes.map(({ pro, avisos, autocontratacao, validacao }) => (
          <Card key={pro.id} className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <CardTitle>{pro.nomeExibicao}</CardTitle>
            </div>
            <Caption>
              {pedido.servicoA ? cat(pedido.servicoA)?.nome : "Serviços secundários"} · faixa pretendida {brl(pedido.faixaMin ?? 0)} a {brl(pedido.faixaMax ?? 0)} · imóvel {db.imoveis.find((i) => i.id === pedido.imovelId)?.apelido ?? "—"}
            </Caption>

            <p className="text-sm text-foreground/90">
              Extras: {[...pedido.extrasB, ...pedido.extrasC].map((i) => `${cat(i.codigo)?.nome ?? i.codigo}${i.quantidade > 1 ? ` (${i.quantidade})` : ""}`).join(", ") || "nenhum"}
            </p>
            {pedido.servicosE.length > 0 && (
              <p className="text-sm text-foreground/90">
                Secundários: {pedido.servicosE.map((i) => `${cat(i.codigo)?.nome ?? i.codigo} (${i.quantidade})`).join(", ")}
              </p>
            )}

            {avisos.length > 0 && (
              <div className="space-y-2">
                {avisos.map((a) => (
                  <WarningCard key={a.codigo}>{a.texto}</WarningCard>
                ))}
              </div>
            )}

            {autocontratacao && (
              <RigidBlockAlert motivo="Você não pode solicitar serviço para si mesma. O aparelho continua liberado e nada é registrado contra a conta — a trava vale apenas para este pedido." />
            )}
            {!autocontratacao && !validacao.ok && validacao.motivo && (
              // C49 — o motivo da validação (b) já traz "Horários válidos a partir das Xh.";
              // o sufixo antigo repetia a mesma frase duas vezes.
              <RigidBlockAlert motivo={`Envio bloqueado: ${validacao.motivo}`} />
            )}
            {!autocontratacao && validacao.ok && errosEnvio[pro.id] && <RigidBlockAlert motivo={errosEnvio[pro.id]} />}
          </Card>
        ))}

        {entrada?.retrato && pedido.servicoA && (
          <Card className="space-y-3">
            <CardTitle>Prioridades</CardTitle>
            <p className="text-sm text-muted-foreground">{TXT.prioridades}</p>
            {Object.keys(INICIO).map((c) => (
              <div key={c} className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">{INICIO[c]}</p>
                <Segmented
                  value={prioridades[c] ?? "secundario"}
                  onChange={(v) => setPrioridades((prev) => ({ ...prev, [c]: v }))}
                  options={[
                    { value: "prioritario", label: "Prioritário" },
                    { value: "secundario", label: "Secundário" },
                  ]}
                />
              </div>
            ))}
            <label className="flex min-h-[44px] items-start gap-3 rounded-lg border border-border bg-surface p-3 text-sm">
              <input
                type="checkbox"
                checked={aceitePrioridades}
                onChange={(e) => setAceitePrioridades(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]"
              />
              <span>
                Declaro que li a regra de prioridades: "{TXT.prioridades}"
              </span>
            </label>
          </Card>
        )}

        {bloqueios.some((b) => b.autocontratacao) && (
          <Card className="space-y-2">
            <CardTitle>Compartilhamento familiar</CardTitle>
            <p className="text-sm text-muted-foreground">
              Pedidos para profissionais da mesma família ou do mesmo endereço continuam possíveis. Se este serviço é para o endereço onde a profissional mora, confirme abaixo antes de seguir.
            </p>
            <ToggleDeclaracao checked={mesmoEndereco} onChange={setMesmoEndereco} titulo="O serviço é para o mesmo endereço declarado pela profissional" />
          </Card>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button variant="secondary" onClick={() => router.push("/zelo/buscar/selecao")}>Voltar à seleção</Button>
          <Button onClick={enviar} loading={enviando} disabled={!podeEnviar}>
            {bloqueios.length > 0 ? "Envio bloqueado" : `Enviar ${verificacoes.length > 1 ? `${verificacoes.length} solicitações` : "solicitação"}`}
          </Button>
        </div>
        {!aceitePrioridades && bloqueios.length === 0 && (
          <Caption>Confirme a regra de prioridades para liberar o botão de envio.</Caption>
        )}
        <Caption>Prazo de resposta: 24 horas a partir do primeiro momento elegível de notificação, ou até 2 horas antes do início da janela, o que ocorrer primeiro. Cômputo pausado entre 21h e 8h.</Caption>
      </div>

      <Modal
        open={confFamiliar}
        onClose={() => setConfFamiliar(false)}
        titulo="Confirmação adicional — mesmo endereço"
        actions={
          <>
            <Button onClick={() => { setConfFamiliar(false); enviar(); }}>Confirmar e enviar</Button>
            <Button variant="secondary" onClick={() => setConfFamiliar(false)}>Revisar</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Você declarou que o serviço é para o mesmo endereço onde a profissional selecionada mora. O compartilhamento familiar é preservado; esta confirmação adicional registra apenas a ciência do envio para o mesmo endereço. Nada é banido.
        </p>
      </Modal>
    </AppShell>
  );
}
