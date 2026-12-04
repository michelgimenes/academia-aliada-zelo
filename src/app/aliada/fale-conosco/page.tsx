"use client";

// C-23 — Fale Conosco (profissional). Lista fechada de 7 assuntos, texto curto,
// anexo opcional de até 3 imagens com aviso destacado acima do campo, protocolo
// gerado após gravação, limite de 5 mensagens gerais por dia (Segurança é ilimitada),
// envio exige conexão ativa — botão desabilitado sem rede. Rascunho só em memória.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, Caption, Button, Field, Select, Textarea, FixedNotice, NetworkBanner, toast , Skeleton } from "@/components/kit";
import { ASSUNTOS_FALE_CONOSCO, K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { nowISO, protocolo } from "@/lib/utils";

const AVISO_ANEXO = "Envie apenas capturas de erro da aplicação. Comprovantes bancários não são analisados e são descartados no atendimento.";

export default function FaleConoscoPage() {
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const profissional = useProfissionalAtual();

  const [assunto, setAssunto] = React.useState("");
  const [texto, setTexto] = React.useState("");
  const [anexos, setAnexos] = React.useState(0);
  const [online, setOnline] = React.useState(true);
  const [protocoloGerado, setProtocoloGerado] = React.useState<string | null>(null);

  React.useEffect(() => {
    const ligar = () => setOnline(true);
    const desligar = () => setOnline(false);
    setOnline(navigator.onLine);
    window.addEventListener("online", ligar);
    window.addEventListener("offline", desligar);
    return () => {
      window.removeEventListener("online", ligar);
      window.removeEventListener("offline", desligar);
    };
  }, []);

  if (!profissional)
    return (
      <AppShell app="aliada">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const hoje = new Date().toDateString();
  const geraisHoje = db.faleConosco.filter(
    (m) =>
      m.userId === profissional.id &&
      m.assunto !== "Segurança" &&
      new Date(m.criadoEm).toDateString() === hoje
  ).length;
  const limiteAtingido = geraisHoje >= K.mensagensGeraisDia;
  const eSeguranca = assunto === "Segurança";
  const podeEnviar = online && !!assunto && texto.trim().length >= 10 && (!limiteAtingido || eSeguranca);

  const enviar = () => {
    if (!online) {
      toast.erro("Sem conexão com a internet. Conecte-se para enviar.");
      return;
    }
    if (!assunto) {
      toast.erro("Escolha o assunto.");
      return;
    }
    if (texto.trim().length < 10) {
      toast.erro("Escreva sua mensagem (ao menos 10 caracteres).");
      return;
    }
    if (limiteAtingido && !eSeguranca) {
      toast.erro(`Você alcançou ${K.mensagensGeraisDia} mensagens gerais hoje. O assunto Segurança continua ilimitado e priorizado.`);
      return;
    }
    const prot = protocolo();
    add("faleConosco", {
      userId: profissional.id,
      assunto,
      texto: texto.trim(),
      anexos,
      protocolo: prot,
      estado: "enviada" as const,
      criadoEm: nowISO(),
    });
    setProtocoloGerado(prot);
    setAssunto("");
    setTexto("");
    setAnexos(0);
    toast.sucesso(
      assunto === "Segurança"
        ? "Mensagem registrada com prioridade. Resposta em até 24 horas."
        : "Mensagem registrada. Resposta em até " + K.respostaGeralDias + " dias úteis."
    );
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Fale Conosco</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Canal de atendimento do software. Resposta humana em até {K.respostaGeralDias} dias úteis.</Caption>
        </div>

        <NetworkBanner offline={!online} />

        {limiteAtingido && !protocoloGerado && (
          <FixedNotice tone="warning">
            Você alcançou {K.mensagensGeraisDia} mensagens gerais hoje — a trava é por conta, nunca por aparelho. O
            assunto Segurança é ilimitado e priorizado; selecione-o se for o caso.
          </FixedNotice>
        )}

        {protocoloGerado ? (
          <FixedNotice>
            Mensagem registrada com o protocolo {protocoloGerado}. O estado Enviada aparece somente após a gravação
            confirmada —{" "}
            <Link href="/aliada/mensagens" className="font-semibold text-primary-texto underline">veja em Minhas Mensagens</Link>.
            <button className="ml-2 font-semibold text-primary-texto underline" onClick={() => setProtocoloGerado(null)}>Nova mensagem</button>
          </FixedNotice>
        ) : (
          <Card className="space-y-3">
            <Field label="Assunto" required help="Sete assuntos fechados. Direitos sobre dados têm canal próprio em Meus dados e direitos.">
              <Select
                value={assunto}
                onChange={(e) => setAssunto(e.target.value)}
                placeholder="Selecione"
                options={ASSUNTOS_FALE_CONOSCO.map((a) => ({ value: a, label: a }))}
              />
            </Field>
            <Field label="Mensagem" required help="Não envie senhas, códigos, chaves ou documentos de identificação por aqui. O rascunho vive apenas na memória desta tela.">
              <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={2000} />
            </Field>
            <FixedNotice tone="warning">{AVISO_ANEXO}</FixedNotice>
            <Field
              label="Anexo opcional — imagens ou capturas de tela"
              htmlFor="anexo-fc"
              help={`Até ${K.anexosFaleConosco} imagens. A plataforma não hospeda arquivos do atendimento nesta demonstração; registramos apenas a quantidade.`}
            >
              <input
                id="anexo-fc"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setAnexos(Math.min(K.anexosFaleConosco, e.target.files?.length ?? 0))}
                className="block w-full rounded-lg border border-input bg-elevated p-2.5 text-sm"
              />
            </Field>
            {anexos > 0 && <Caption>{anexos} {anexos === 1 ? "imagem anexada" : "imagens anexadas"} (demonstração).</Caption>}
            <Button onClick={enviar} disabled={!podeEnviar}>Enviar mensagem</Button>
            <Caption>
              O envio exige conexão ativa: sem rede, o botão fica desabilitado e o que você digitou permanece só na
              memória da tela — não há fila de operações.
            </Caption>
          </Card>
        )}

        <Caption>
          Denúncia de conduta abusiva tem tela e prazo próprios (24 horas úteis) e não deve ser enviada por este canal.
          Pedidos de dados têm canal próprio em Meus dados e direitos, com resposta em até {K.respostaDireitosDias} dias.
        </Caption>
      </div>
    </AppShell>
  );
}
