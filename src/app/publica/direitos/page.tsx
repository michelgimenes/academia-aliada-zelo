"use client";

// P-10 — Canal de direitos sem conta. Para titulares que não são usuários e foram
// citados em conteúdo publicado. Comprovação de vínculo exigida, fila humana com
// protocolo e prazo de 15 dias, limite de 5 solicitações por dia por contato e
// vedação absoluta de disparo do sistema a telefone de terceiro.
import * as React from "react";
import { PublicShell } from "@/components/shell";
import { ScreenTitle, LegalFooter, Card, CardTitle, Caption, Field, Input, Textarea, Button, FixedNotice, toast } from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp } from "@/lib/store";
import { nowISO, protocolo, validarEmail } from "@/lib/utils";

const VEDACAO_DISPARO =
  "O sistema não envia mensagem, código, link ou confirmação a telefone de terceiro não usuário. A comprovação tramita dentro do próprio canal, por iniciativa do solicitante.";

export default function DireitosPublicosPage() {
  const add = useApp((s) => s.add);
  const [email, setEmail] = React.useState("");
  const [vinculo, setVinculo] = React.useState("");
  const [pedido, setPedido] = React.useState("");
  const [erros, setErros] = React.useState<{ email?: string; vinculo?: string; pedido?: string }>({});
  const [protocoloGerado, setProtocoloGerado] = React.useState<string | null>(null);

  const hoje = new Date().toDateString();
  const db = useApp((s) => s.db);
  const enviadosHoje = db.faleConosco.filter(
    (m) => m.userId === "sem-conta" && m.assunto === "Dados e privacidade" && new Date(m.criadoEm).toDateString() === hoje
  ).length;
  const limiteAtingido = enviadosHoje >= K.mensagensGeraisDia;

  const enviar = () => {
    const n: typeof erros = {};
    if (!validarEmail(email)) n.email = "Informe um e-mail válido para retorno do atendimento.";
    if (vinculo.trim().length < 20) n.vinculo = "Descreva o vínculo com o conteúdo publicado em ao menos 20 caracteres.";
    if (pedido.trim().length < 10) n.pedido = "Descreva o pedido em ao menos 10 caracteres.";
    setErros(n);
    if (Object.keys(n).length > 0) return;
    if (limiteAtingido) {
      toast.erro(`Limite de ${K.mensagensGeraisDia} solicitações por dia por contato informado. Casos de segurança têm prioridade na fila humana.`);
      return;
    }
    const prot = protocolo();
    add("faleConosco", {
      userId: "sem-conta",
      assunto: "Dados e privacidade",
      texto: `Pedido sem conta — contato ${email.trim()}. Comprovação de vínculo: ${vinculo.trim()} Pedido: ${pedido.trim()}`,
      anexos: 0,
      protocolo: prot,
      estado: "enviada" as const,
      criadoEm: nowISO(),
    });
    setProtocoloGerado(prot);
    setEmail("");
    setVinculo("");
    setPedido("");
    toast.sucesso("Pedido em fila humana. Protocolo gerado; resposta em até 15 dias.");
  };

  return (
    <PublicShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <ScreenTitle>Canal de direitos, sem conta</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Para titulares que não são usuários das aplicações e tenham sido citados em conteúdo publicado — por
            exemplo, pessoa mencionada em texto de avaliação ou de recomendação.
          </Caption>
        </div>

        <Card className="space-y-2">
          <CardTitle>Como funciona</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Comprovação de vínculo é exigida: pedido sem comprovação entra em fila de análise humana, nunca em atendimento automático.</li>
            <li>Fila humana com protocolo único e resposta em até {K.respostaDireitosDias} dias.</li>
            <li>Limite de {K.mensagensGeraisDia} solicitações por dia por contato informado, com priorização de casos que envolvam conduta abusiva.</li>
            <li>O titular recebe a relação das categorias de dados que existem sobre ele, a finalidade e o prazo de eliminação de cada uma.</li>
          </ul>
          <FixedNotice tone="warning">{VEDACAO_DISPARO}</FixedNotice>
        </Card>

        {protocoloGerado ? (
          <Card className="space-y-3">
            <CardTitle>Pedido registrado</CardTitle>
            <p className="text-sm">
              Protocolo <span className="font-heading font-bold">{protocoloGerado}</span>. Seu pedido entrou na fila
              humana e a resposta sai em até {K.respostaDireitosDias} dias, para o e-mail informado.
            </p>
            <Button variant="secondary" onClick={() => setProtocoloGerado(null)}>Registrar outro pedido</Button>
          </Card>
        ) : (
          <Card className="space-y-3">
            <CardTitle>Registrar pedido</CardTitle>
            <Field label="E-mail para retorno" required error={erros.email}>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com.br" />
            </Field>
            <Field
              label="Comprovação de vínculo com o conteúdo"
              required
              error={erros.vinculo}
              help="Descreva onde o seu nome ou dado aparece — em qual perfil, avaliação ou recomendação — e por que o conteúdo se refere a você."
            >
              <Textarea value={vinculo} onChange={(e) => setVinculo(e.target.value)} maxLength={2000} />
            </Field>
            <Field label="O que você está pedindo" required error={erros.pedido} help="Acesso, correção, informação sobre compartilhamento, revogação de autorização de identidade ou outro direito.">
              <Textarea value={pedido} onChange={(e) => setPedido(e.target.value)} maxLength={2000} />
            </Field>
            <Button onClick={enviar} disabled={limiteAtingido}>Enviar pedido</Button>
            {limiteAtingido && (
              <FixedNotice tone="warning">
                Este contato já registrou {K.mensagensGeraisDia} solicitações hoje. A fila humana continua disponível
                amanhã; casos que envolvam conduta abusiva têm prioridade.
              </FixedNotice>
            )}
          </Card>
        )}

        <Card className="space-y-2">
          <CardTitle>Por que este canal existe</CardTitle>
          <p className="text-sm text-foreground/90">
            A plataforma não coleta contato de referências pessoais, não registra acompanhantes e não armazena
            credenciais de acesso — por isso não existem titulares dessas categorias no sistema. O canal sem conta
            atende exclusivamente pessoas citadas em conteúdo publicado por usuários.
          </p>
        </Card>

        <Caption>Usuários com conta têm canal próprio: dentro da aplicação, em Meus dados e direitos, com o mesmo prazo de 15 dias.</Caption>
      </div>
      <LegalFooter />
    </PublicShell>
  );
}
