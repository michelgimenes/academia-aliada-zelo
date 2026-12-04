"use client";

// Z-15 — Detalhe do pedido: escopo completo, avisos, prazo factual, contraproposta.
// Aceitar contraproposta converte a solicitação em acordo (Acordo + Pagamento + Conversa).
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Card, CardTitle, Caption, Button, StatusPill, WarningCard, FixedNotice, EmptyState,
  RigidBlockAlert, toast,
  ScreenTitle,
} from "@/components/kit";
import { cat } from "@/lib/catalog";
import { TXT, K } from "@/lib/constants";
import { useApp, useContratanteAtual, useSolicitacoesMutations, useAcordosMutations, usePagamentosMutations, useConversasMutations, nomeUsuario } from "@/lib/store";
import { dataBR, dataHoraBR, nowISO, brl } from "@/lib/utils";
import {
  solComContraproposta, disponivelAte, nomeJanela, type Contraproposta,
} from "@/app/zelo/_components/pedido";

export default function SolicitacaoDetalhe() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const { add: addSolicitacao, update: updateSolicitacao, isLoading: isLoadingSolicitacao } = useSolicitacoesMutations();
  const { add: addAcordo } = useAcordosMutations();
  const { add: addPagamento } = usePagamentosMutations();
  const { add: addConversa } = useConversasMutations();
  const contratante = useContratanteAtual();

  const sol = db.solicitacoes.find((s) => s.id === params?.id);
  const [, setTick] = React.useState(0);
  const naoMeu = !!sol && !!contratante && sol.contratanteId !== contratante.id;

  if (!sol || naoMeu) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Detalhe do pedido</ScreenTitle>
        <EmptyState titulo="Pedido não encontrado" texto="Este pedido não existe, foi encerrado ou pertence a outra conta." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const solCp = solComContraproposta(sol);
  const cp = solCp.contraproposta;
  const pro = db.profissionais.find((p) => p.id === sol.profissionalId);
  const imovel = db.imoveis.find((i) => i.id === sol.imovelId);
  const conversa = db.conversas.find((c) => c.solicitacaoId === sol.id);
  const acordo = db.acordos.find((a) => a.solicitacaoId === sol.id);
  const disponivel = disponivelAte(sol.primeiroAvisoElegivel, sol.criadoEm, sol.data, sol.janela);

  const aceitarContraproposta = async () => {
    if (!cp || !contratante || !pro) return;
    const escopo = [
      ...(sol.servicoA ? [{ codigo: sol.servicoA, quantidade: 1 }] : []),
      ...sol.extrasB,
      ...sol.extrasC,
      ...sol.servicosE,
    ];
    const acordoId = await addAcordo({
      solicitacaoId: sol.id,
      contratanteId: contratante.id,
      profissionalId: pro.id,
      imovelId: sol.imovelId,
      versao: 1,
      estado: "confirmado" as const,
      clausula2Descricao:
        cp.faixaMin === cp.faixaMax
          ? `${sol.servicoA ? cat(sol.servicoA)?.nome : "Serviços secundários"} com extras combinados, prioridades conforme o pedido e duração estimada de ${sol.duracaoPretendida} horas. Valor combinado: ${brl(cp.faixaMin)}.`
          : `${sol.servicoA ? cat(sol.servicoA)?.nome : "Serviços secundários"} com extras combinados, prioridades conforme o pedido e duração estimada de ${sol.duracaoPretendida} horas. Faixa acordada: ${brl(cp.faixaMin)} a ${brl(cp.faixaMax)}.`,
      clausula6Texto: pro.politicaCancelamento,
      data: cp.data,
      janela: cp.janela,
      duracaoEstimada: sol.duracaoPretendida,
      valorTotalMin: cp.faixaMin,
      valorTotalMax: cp.faixaMax,
      meioPagamento: pro.pagamento.meios.includes("pix") ? "Pix" : pro.pagamento.meios.includes("dinheiro") ? "Dinheiro" : "Transferência",
      escopo,
      prioridades: sol.prioridades,
      aceiteProfissional: {
        parte: "profissional" as const,
        dataHora: cp.momento,
        origemRede: "Rede local (demonstração)",
        aparelho: "Navegador da profissional",
        versao: "v1",
        resumo: "sha256:cp" + cp.rodada + sol.id.slice(0, 6),
        codigo: String(Math.floor(100000 + Math.random() * 900000)),
      },
      declaracaoConclusao: { por: [] },
      criadoEm: nowISO(),
      historicoVersoes: [],
    });
    await addPagamento({
      acordoId,
      estado: "aguardando" as const,
      valorMin: cp.faixaMin,
      valorMax: cp.faixaMax,
      chavePix: pro.pagamento.meios.includes("pix") ? pro.pagamento.chave : "",
      meioPagamento: pro.pagamento.meios.includes("pix") ? "Pix" : pro.pagamento.meios.includes("dinheiro") ? "Dinheiro" : "Transferência",
      criadoEm: nowISO(),
    });
    if (!conversa) {
      await addConversa({ solicitacaoId: sol.id, parteA: pro.id, parteB: contratante.id, somenteLeitura: false, mensagens: [], criadoEm: nowISO() });
    }
    await updateSolicitacao(sol.id, { estado: "convertida", encerradoEm: nowISO() });
    toast.sucesso(sol.estado === "aceita" ? "Proposta aceita. O acordo digital está pronto para o seu aceite." : "Contraproposta aceita. O acordo digital está pronto para o seu aceite.");
    router.push(`/zelo/acordo/${acordoId}`);
  };

  const recusarContraproposta = async () => {
    await updateSolicitacao(sol.id, { estado: "em_conversa", rodadasContraproposta: Math.min(K.rodadasContraproposta, sol.rodadasContraproposta + 1) });
    setTick((t) => t + 1);
    toast.info("Contraproposta recusada. A conversa continua aberta dentro das rodadas combinadas.");
  };

  const registrarCpDemo = async () => {
    if (!pro) return;
    const demo: Contraproposta = {
      rodada: 1,
      data: sol.datasAlternativas[0] ?? sol.data,
      janela: sol.janela,
      faixaMin: Math.round(sol.faixaPretendidaMin * 1.1),
      faixaMax: Math.round(sol.faixaPretendidaMax * 1.1),
      mensagem: "Consigo atender nesta faixa e nesta janela, conforme minha grade.",
      momento: nowISO(),
    };
    await updateSolicitacao(sol.id, { contraproposta: demo, estado: "respondida", rodadasContraproposta: 1 } as unknown as Record<string, unknown>);
    setTick((t) => t + 1);
    toast.info("Contraproposta de demonstração registrada para exercitar o fluxo.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-start justify-between gap-2 mb-6">
          <div>
            <ScreenTitle>Pedido — {pro?.nomeExibicao ?? "—"}</ScreenTitle>
            <Caption className="mt-1.5">Enviado em {dataHoraBR(sol.criadoEm)}</Caption>
          </div>
          <StatusPill estado={sol.estado} />
        </div>

        <Card className="space-y-2">
          <CardTitle>Escopo completo</CardTitle>
          <p className="text-sm">
            <span className="font-semibold">Serviço: </span>
            {sol.servicoA ? cat(sol.servicoA)?.nome ?? "" : "somente serviços secundários"}
          </p>
          {sol.extrasB.length > 0 && (
            <p className="text-sm">
              <span className="font-semibold">Ambientes e superfícies: </span>
              {sol.extrasB.map((i) => `${cat(i.codigo)?.nome ?? i.codigo}${i.quantidade > 1 ? ` (${i.quantidade})` : ""}`).join(", ")}
            </p>
          )}
          {sol.extrasC.length > 0 && (
            <p className="text-sm">
              <span className="font-semibold">Pisos: </span>
              {sol.extrasC.map((i) => `${cat(i.codigo)?.nome ?? i.codigo}${i.quantidade > 1 ? ` (${i.quantidade})` : ""}`).join(", ")}
            </p>
          )}
          {sol.servicosE.length > 0 && (
            <p className="text-sm">
              <span className="font-semibold">Serviços secundários: </span>
              {sol.servicosE.map((i) => `${cat(i.codigo)?.nome ?? i.codigo} (${i.quantidade})`).join(", ")}
            </p>
          )}
          {Object.keys(sol.prioridades).length > 0 && (
            <p className="text-sm">
              <span className="font-semibold">Prioridades: </span>
              {Object.entries(sol.prioridades).map(([k, v]) => `${k}: ${v === "prioritario" ? "prioritário" : "secundário"}`).join(", ")}
            </p>
          )}
          <Caption>
            {dataBR(sol.data)} · janela da {nomeJanela(sol.janela).toLowerCase()} · duração pretendida {sol.duracaoPretendida} h · faixa pretendida {brl(sol.faixaPretendidaMin)} – {brl(sol.faixaPretendidaMax)}
          </Caption>
          <Caption>
            Convivência: {sol.convivencia.animaisLivre ? "animais circulando livremente" : "sem animais livres"}{sol.convivencia.criancasIdosos ? " · crianças ou idosos presentes" : ""}{sol.convivencia.condominioRegra ? " · condomínio com regra de acesso" : ""}{sol.convivencia.vaga ? " · vaga disponível" : ""}
          </Caption>
          <Caption>Imóvel: {imovel?.apelido ?? "—"} (retrato enviado sem endereço exato)</Caption>
          <FixedNotice>{TXT.acessoAcordo}</FixedNotice>
          <FixedNotice>{TXT.imagens}</FixedNotice>
        </Card>

        {(sol.estado === "enviada" || sol.estado === "em_conversa") && (
          <Card className="space-y-2">
            <CardTitle>Prazo</CardTitle>
            <p className="text-sm">Disponível até {dataHoraBR(disponivel)}.</p>
            <p className="text-sm text-muted-foreground">
              O prazo corre a partir do primeiro momento elegível de notificação ({sol.primeiroAvisoElegivel ? dataHoraBR(sol.primeiroAvisoElegivel) : "—"}), com pausa entre 21h e 8h. Expiração não é recusa: nenhuma penalidade para ninguém.
            </p>
          </Card>
        )}

        {cp && (sol.estado === "respondida" || sol.estado === "em_conversa" || sol.estado === "aceita") && (
          <Card className="space-y-2" highlight="primary">
            <CardTitle>{sol.estado === "aceita" ? "Proposta da profissional recebida" : "Contraproposta recebida"}</CardTitle>
            <p className="text-sm">
              {dataBR(cp.data)} · janela da {nomeJanela(cp.janela).toLowerCase()}
            </p>
            {cp.faixaMin === cp.faixaMax ? (
              /* C112 (N5) — valor único em destaque na confirmação do aceite */
              <div>
                <p className="text-sm text-muted-foreground">Valor combinado</p>
                <p className="font-heading text-2xl font-bold">{brl(cp.faixaMin)}</p>
              </div>
            ) : (
              <div>
                <p className="text-sm text-muted-foreground">Faixa da proposta</p>
                <p className="font-heading text-2xl font-bold">{brl(cp.faixaMin)} – {brl(cp.faixaMax)}</p>
              </div>
            )}
            {cp.mensagem && <p className="text-sm text-foreground/90">{cp.mensagem}</p>}
            <Caption>A contraproposta é uma proposta a aceitar — nunca alteração automática do seu pedido.</Caption>
            <div className="flex flex-wrap gap-2">
              <Button onClick={aceitarContraproposta} disabled={isLoadingSolicitacao(sol.id)}>{sol.estado === "aceita" ? "Aceitar proposta" : "Aceitar"}</Button>
              <Button variant="secondary" onClick={recusarContraproposta} disabled={isLoadingSolicitacao(sol.id)}>{sol.estado === "aceita" ? "Recusar proposta" : "Recusar"}</Button>
              <Link href={`/zelo/solicitacoes/${sol.id}/desistir`}>
                <Button variant="tertiary">Desistir</Button>
              </Link>
            </div>
          </Card>
        )}

        {(sol.estado === "enviada" || sol.estado === "em_conversa") && !cp && sol.rodadasContraproposta < K.rodadasContraproposta && (
          <Card className="space-y-2">
            <CardTitle>Contrapropostas</CardTitle>
            <p className="text-sm text-muted-foreground">
              A profissional pode contrapropor novo horário, nova faixa ou novo escopo (até {K.rodadasContraproposta} rodadas). Nenhuma contraproposta recebida até agora.
            </p>
            <Button variant="outline" onClick={registrarCpDemo}>Registrar contraproposta de demonstração</Button>
          </Card>
        )}

        {conversa && (
          <Card className="space-y-2">
            <CardTitle>Conversa</CardTitle>
            <p className="text-sm text-muted-foreground">
              Última mensagem: {conversa.mensagens.length > 0 ? dataHoraBR(conversa.mensagens[conversa.mensagens.length - 1].criadoEm) : "—"}
            </p>
            <Link href={`/zelo/conversa/${conversa.id}`}>
              <Button variant="secondary">Abrir conversa</Button>
            </Link>
          </Card>
        )}

        {acordo && (
          <Card className="space-y-2">
            <CardTitle>Acordo digital</CardTitle>
            <StatusPill estado={acordo.estado} />
            <Link href={`/zelo/acordo/${acordo.id}`}>
              <Button variant="secondary">Abrir acordo</Button>
            </Link>
          </Card>
        )}

        {sol.estado === "convertida" && (
          <RigidBlockAlert motivo="Este pedido foi convertido em acordo. As demais solicitações abertas para o mesmo horário são liberadas com aviso neutro, sem identificar qual foi escolhida." />
        )}

        {(sol.estado === "enviada" || sol.estado === "em_conversa") && (
          <Link href={`/zelo/solicitacoes/${sol.id}/desistir`}>
            <Button variant="tertiary">Desistir deste pedido</Button>
          </Link>
        )}

        <Caption>Profissional: {nomeUsuario(sol.profissionalId)}. Este pedido foi por {sol.origem === "busca" ? "busca no ZELO" : sol.origem === "link" ? "link de divulgação" : sol.origem === "favoritos" ? "favoritos" : "pedido em aberto"}.</Caption>
      </div>
    </AppShell>
  );
}