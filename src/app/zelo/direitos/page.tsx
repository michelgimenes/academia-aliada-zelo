"use client";

// C-26 — Meus dados e direitos. Lista de direitos, confirmação do que é guardado
// e canal acessível sem conta pelo rodapé público.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, FixedNotice, toast , Skeleton } from "@/components/kit";
import { DIREITOS, K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { protocolo } from "@/lib/utils";

export default function DireitosPage() {
  const contratante = useContratanteAtual();
  const add = useApp((s) => s.add);
  const [pedido, setPedido] = React.useState<string | null>(null);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const solicitar = () => {
    const prot = protocolo();
    add("faleConosco", {
      userId: contratante.id,
      assunto: "Dados e privacidade",
      texto: `Solicitação de exercício de direitos sobre dados da conta (protocolo ${prot}).`,
      anexos: 0,
      protocolo: prot,
      estado: "enviada" as const,
      criadoEm: new Date().toISOString(),
    });
    setPedido(prot);
    toast.sucesso("Solicitação registrada. Resposta em até " + K.respostaDireitosDias + " dias.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Meus dados e direitos</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">O que a plataforma guarda sobre a sua conta e como exercer seus direitos.</Caption>
        </div>

        <Card className="space-y-2">
          <CardTitle>Seus direitos</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            {DIREITOS.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <FixedNotice>
            {pedido ? (
              <>Solicitação registrada com o protocolo {pedido}. Resposta em até {K.respostaDireitosDias} dias.</>
            ) : (
              <>Toque no botão abaixo para registrar a solicitação do seu escolha. O atendimento é humano e a resposta sai em até {K.respostaDireitosDias} dias.</>
            )}
          </FixedNotice>
          <Button onClick={solicitar}>Registrar solicitação de dados</Button>
        </Card>

        <Card className="space-y-2">
          <CardTitle>O que a plataforma guarda sobre você</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Cadastro com formato de CPF validado: nome, e-mail confirmado, telefone, cidade e UF, data de nascimento (maioridade).</li>
            <li>Imóveis que você cadastra, com retrato físico compartilhado sem endereço exato.</li>
            <li>Pedidos, acordos e estados do ciclo — o acordo fica guardado por 5 anos após a conclusão.</li>
            <li>Conversas com profissionais, eliminadas {K.retencaoMensagensDias} dias após a conclusão ou o cancelamento, salvo denúncia formal registrada.</li>
            <li>Não guardamos: senhas ou códigos de acesso ao imóvel, fotos do imóvel, dados de acompanhantes, dados de saúde e histórico de recusas além de 90 dias.</li>
          </ul>
        </Card>

        <Caption>O canal de direitos também é acessível sem conta, pelo rodapé institucional, incluindo por quem usou o perfil público.</Caption>
      </div>
    </AppShell>
  );
}
