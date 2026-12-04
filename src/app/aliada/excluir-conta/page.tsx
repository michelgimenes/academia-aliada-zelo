"use client";

// C-19 — Excluir conta (profissional). Fluxo em três etapas: (1) lista nominal do
// que permanece, por que e por quanto tempo; (2) confirmação digitando EXCLUIR;
// (3) e-mail de confirmação com link válido por 24 horas (simulado em texto).
// O perfil sai da busca imediatamente e o link público passa ao estado neutro.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Field, Input, FixedNotice, WarningCard, toast , Skeleton } from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { nowISO, protocolo } from "@/lib/utils";

export default function ExcluirContaPage() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const add = useApp((s) => s.add);
  const remove = useApp((s) => s.remove);
  const logout = useApp((s) => s.logout);
  const profissional = useProfissionalAtual();

  const [etapa, setEtapa] = React.useState<1 | 2 | 3>(1);
  const [textoConfirmacao, setTextoConfirmacao] = React.useState("");

  if (!profissional)
    return (
      <AppShell app="aliada">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const acordosFuturos = db.acordos.filter(
    (a) => a.profissionalId === profissional.id && ["confirmado", "em_execucao"].includes(a.estado)
  );
  const podeProsseguir = acordosFuturos.length === 0;

  const executarExclusao = () => {
    const prot = protocolo();
    add("faleConosco", {
      userId: profissional.id,
      assunto: "Dados e privacidade",
      texto: `Solicitação de exclusão de conta de profissional registrada em ${nowISO()} (protocolo ${prot}). Contrapartes de acordos em curso, quando existentes, são avisadas. Link público passa ao estado neutro.`,
      anexos: 0,
      protocolo: prot,
      estado: "enviada" as const,
      criadoEm: nowISO(),
    });
    // Marcas pragmáticas de exclusão na demonstração: e-mail desconfirmado e perfil
    // fora da busca imediatamente; a sessão é encerrada na sequência.
    update("users", profissional.id, { emailConfirmado: false });
    update("profissionais", profissional.id, { oculto: true });
    // C110 — a tela declara o desfecho e os dados são eliminados do produto agora:
    // carteira de clientes próprios, orçamentos salvos, agenda com clientes próprios
    // (compromissos) e listas de tarefas privadas. Acordos, trilha e aceites permanecem
    // pelos prazos legais listados na etapa 1 (5 anos).
    db.orcamentos.filter((o) => o.profissionalId === profissional.id).forEach((o) => remove("orcamentos", o.id));
    db.carteira.filter((c) => c.profissionalId === profissional.id).forEach((c) => remove("carteira", c.id));
    const meusCompromissos = db.compromissos.filter((c) => c.profissionalId === profissional.id);
    meusCompromissos.forEach((c) => {
      db.checklistPrivado.filter((l) => l.compromissoId === c.id).forEach((l) => remove("checklistPrivado", l.id));
      remove("compromissos", c.id);
    });
    logout();
    toast.info("Exclusão registrada. E-mail de confirmação enviado com link válido por 24 horas.");
    router.push("/aliada/conta-suspensa");
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Excluir conta</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Autoatendimento, sem intermediação humana. Processo definitivo.</Caption>
        </div>

        {acordosFuturos.length > 0 && (
          <WarningCard>
            Você tem {acordosFuturos.length} acordo(s) confirmado(s) para datas futuras. Ao excluir a conta, eles são
            cancelados e as contrapartes recebem a comunicação do cancelamento com o desfecho declarado no sistema.
          </WarningCard>
        )}

        {etapa === 1 && (
          <>
            <Card className="space-y-2">
              <CardTitle>O que é eliminado</CardTitle>
              <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
                <li>Perfil, foto de rosto, serviços declarados, faixas publicadas e agenda saem da busca imediatamente.</li>
                <li>Link público passa ao estado neutro, sem menção ao motivo e sem conteúdo do perfil.</li>
                <li>Carteira de clientes próprios, orçamentos salvos e listas de tarefas privadas são eliminados.</li>
                <li>Cobranças de assinatura já emitidas, se houver, permanecem devidas conforme o contrato da assinatura.</li>
              </ul>
            </Card>

            <Card className="space-y-2">
              <CardTitle>O que permanece, por que e por quanto tempo — lista nominal</CardTitle>
              <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
                <li>Acordos assinados e todas as versões — prova contratual — por 5 anos a partir da conclusão.</li>
                <li>Resultado da conferência documental, quando existente — obrigação legal — por 5 anos, com acesso auditado.</li>
                <li>Aceites de Termos e Privacidade e suas versões — prova — por 5 anos a partir do fim da relação.</li>
                <li>Trilha de ações que envolveram a conta — auditoria imutável — por 5 anos.</li>
                <li>Registro interno de contato após ocultação protetiva, quando existente — apuração de denúncia — por 5 anos, com acesso restrito.</li>
                <li>Mensagens preservadas por denúncia formal registrada antes do prazo de eliminação — tempo necessário à apuração, até 5 anos.</li>
                <li>Registros de acesso ao sistema — obrigação legal — por 6 meses.</li>
              </ul>
              <Caption>Eliminação de conta não apaga registros sob prazo legal.</Caption>
            </Card>

            <Card className="space-y-2">
              <CardTitle>Contrapartes</CardTitle>
              <p className="text-sm text-muted-foreground">
                Contratantes com acordos encerrados com você continuam com o histórico do atendimento, nos prazos de
                guarda indicados acima. Contrapartes de acordos futuros confirmados recebem a comunicação do
                cancelamento no momento da exclusão.
              </p>
            </Card>

            {podeProsseguir ? (
              <Button variant="danger" onClick={() => { setEtapa(2); setTextoConfirmacao(""); }}>
                Continuar para a confirmação
              </Button>
            ) : (
              <FixedNotice tone="warning">
                Encerre os acordos confirmados para datas futuras antes de excluir a conta — as partes contrapontas
                precisam do desfecho declarado no sistema.
              </FixedNotice>
            )}
          </>
        )}

        {etapa === 2 && (
          <Card className="space-y-3">
            <CardTitle>Confirmação em duas partes</CardTitle>
            <p className="text-sm text-muted-foreground">
              Esta ação é definitiva. Para prosseguir, digite a palavra <span className="font-heading font-bold">EXCLUIR</span> no
              campo abaixo.
            </p>
            <Field label="Digite EXCLUIR para confirmar" required>
              <Input value={textoConfirmacao} onChange={(e) => setTextoConfirmacao(e.target.value)} placeholder="EXCLUIR" />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button variant="tertiary" onClick={() => setEtapa(1)}>Voltar</Button>
              <Button
                variant="danger"
                disabled={textoConfirmacao.trim() !== "EXCLUIR"}
                onClick={() => setEtapa(3)}
              >
                Confirmar e receber e-mail
              </Button>
            </div>
            <Caption>A comparação é exata. O botão só fica disponível com a palavra digitada corretamente.</Caption>
          </Card>
        )}

        {etapa === 3 && (
          <>
            <Card className="space-y-3">
              <CardTitle>Etapa final — e-mail de confirmação</CardTitle>
              <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                <p className="font-semibold">Assunto: confirmação de exclusão da sua conta ALIADA</p>
                <p className="mt-2 text-muted-foreground">
                  Recebemos sua solicitação de exclusão. Para concluir, use o link neste e-mail dentro de 24 horas.
                  Enquanto o link não é usado, o perfil já está fora da busca e o link público exibe apenas o estado
                  neutro. Registros com prazo legal permanecem guardados conforme a lista nominal da tela anterior.
                </p>
              </div>
              <Caption>Demonstração: o e-mail é simulado. Nenhum envio real acontece nesta sessão.</Caption>
            </Card>
            <Button variant="danger" onClick={executarExclusao}>Concluir exclusão agora (demonstração)</Button>
            <Button variant="tertiary" onClick={() => setEtapa(2)}>Voltar</Button>
          </>
        )}

        <Caption>Contestação de encerramento unilateral tem prazo de resposta final de {K.respostaContestacaoDias} dias úteis, sem efeito suspensivo.</Caption>
      </div>
    </AppShell>
  );
}
