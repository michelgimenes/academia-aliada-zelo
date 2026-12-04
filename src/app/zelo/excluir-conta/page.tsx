"use client";

// C-19 — Excluir conta. Fluxo com confirmação crítica, declaração do que é mantido
// por prazo legal (acordo 5 anos, registro de vínculo para apuração de denúncia) e
// encerramento da sessão na confirmação.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, FixedNotice, ConfirmDanger, toast , Skeleton } from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { nowISO, protocolo } from "@/lib/utils";

export default function ExcluirContaPage() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const update = useApp((s) => s.update);
  const remove = useApp((s) => s.remove);
  const logout = useApp((s) => s.logout);
  const contratante = useContratanteAtual();
  const [confirmar, setConfirmar] = React.useState(false);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const acordosAtivos = db.acordos.filter(
    (a) => a.contratanteId === contratante.id && ["confirmado", "em_execucao"].includes(a.estado)
  );
  const pedidosAbertos = db.solicitacoes.filter(
    (s) => s.contratanteId === contratante.id && ["enviada", "em_conversa", "respondida", "aceita", "confirmada"].includes(s.estado)
  );

  const excluir = () => {
    const prot = protocolo();
    add("faleConosco", {
      userId: contratante.id,
      assunto: "Dados e privacidade",
      texto: `Solicitação de exclusão de conta registrada em ${nowISO()} (protocolo ${prot}). Encerramento da sessão efetuado.`,
      anexos: 0,
      protocolo: prot,
      estado: "enviada" as const,
      criadoEm: nowISO(),
    });
    // C109 — a tela declara o desfecho dos dados e o §401/§811 fixa o resultado canônico:
    // perfil sai do produto (anonimização — o registro interno de acordos/denúncia é
    // preservado por prazo legal), imóveis e preferências saem, contribuição pública
    // do contador de clientes atendidos é removida (§401).
    update("users", contratante.id, {
      nomeCompleto: "Conta excluída",
      nomeExibicao: "Conta excluída",
      email: "",
      emailConfirmado: false,
      telefone: "",
      telefoneConfirmado: false,
      cpf: "",
      cidade: "",
      uf: "",
    });
    // contratantes guarda o mesmo id de users
    update("contratantes", contratante.id, {
      nomeCompleto: "Conta excluída",
      nomeExibicao: "Conta excluída",
      email: "",
      emailConfirmado: false,
      telefone: "",
      telefoneConfirmado: false,
      cpf: "",
      cidade: "",
      uf: "",
    });
    // §66.1 — exclusão lógica dos imóveis: o registro permanece para acordos sob guarda legal,
    // sem endereço nem observações (saem do produto), e nunca volta à busca.
    db.imoveis.filter((i) => i.contratanteId === contratante.id).forEach((i) =>
      update("imoveis", i.id, { ativo: false, enderecoCompleto: "", observacoes: "" })
    );
    db.favoritos.filter((f) => f.contratanteId === contratante.id).forEach((f) => remove("favoritos", f.id));
    db.listaEspera.filter((l) => l.contratanteId === contratante.id).forEach((l) => remove("listaEspera", l.id));
    // §401 — a exclusão remove a contribuição pública no contador de clientes atendidos:
    // um decremento por profissional com acordo concluído com este contratante.
    const prosComAcordoConcluido = [
      ...new Set(
        db.acordos
          .filter((a) => a.contratanteId === contratante.id && a.estado === "concluido")
          .map((a) => a.profissionalId)
      ),
    ];
    prosComAcordoConcluido.forEach((proId) => {
      const p = useApp.getState().db.profissionais.find((x) => x.id === proId);
      if (p) update("profissionais", proId, { clientesAtendidos: Math.max(0, p.clientesAtendidos - 1) });
    });
    logout();
    toast.info("Solicitação de exclusão registrada e sessão encerrada. Os prazos de guarda legal seguem válidos.");
    router.push("/zelo/entrar");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Excluir conta</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Processo definitivo para a sua conta de contratante no ZELO.</Caption>
        </div>

        {acordosAtivos.length > 0 || pedidosAbertos.length > 0 ? (
          <FixedNotice tone="warning">
            Você tem {acordosAtivos.length > 0 ? `${acordosAtivos.length} acordo(s) em curso` : ""}{acordosAtivos.length > 0 && pedidosAbertos.length > 0 ? " e " : ""}{pedidosAbertos.length > 0 ? `${pedidosAbertos.length} pedido(s) em aberto` : ""}. Encerre ou aguarde o desfecho antes de excluir a conta — as partes contrapontas precisam do desfecho declarado no sistema.
          </FixedNotice>
        ) : (
          <FixedNotice>Nenhum acordo em curso nem pedido em aberto. A exclusão pode ser registrada quando você quiser.</FixedNotice>
        )}

        <Card className="space-y-2">
          <CardTitle>O que acontece com seus dados</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Perfil, imóveis, favoritos e preferências são eliminados do produto.</li>
            <li>Acordos assinados permanecem acessíveis por 5 anos após a conclusão, inclusive após a exclusão, para guarda legal.</li>
            <li>O registro interno do vínculo é preservado pelo prazo legal para eventual apuração de denúncia.</li>
            <li>Conversas seguem o prazo comum de eliminação de {K.retencaoMensagensDias} dias.</li>
            <li>A exclusão não cancela dívidas de assinatura já emitidas, se houver.</li>
          </ul>
          <Caption>Nenhum dado seu é vendido ou compartilhado com profissionais para fins comerciais. A exclusão é registrada com protocolo para seu controle.</Caption>
        </Card>

        <Button variant="danger" onClick={() => setConfirmar(true)}>Solicitar exclusão da conta</Button>

        <ConfirmDanger
          open={confirmar}
          onClose={() => setConfirmar(false)}
          onConfirm={excluir}
          titulo="Excluir conta"
          texto="Sua conta de contratante será marcada para exclusão e a sessão será encerrada agora. Este processo é definitivo e não pode ser desfeito por você."
          botaoConfirmar="Excluir minha conta"
        />
      </div>
    </AppShell>
  );
}
