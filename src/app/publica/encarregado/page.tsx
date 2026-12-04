"use client";

// Página pública do Encarregado de dados nomeado: identificação, canal dedicado,
// horário e prazo de resposta, e o que pode ser tratado por aqui.
import { PublicShell } from "@/components/shell";
import { ScreenTitle, LegalFooter, Card, CardTitle, Caption, FixedNotice, Badge } from "@/components/kit";

const CANAL = "encarregado@aliada.demo";

export default function EncarregadoPage() {
  return (
    <PublicShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <ScreenTitle>Encarregado de dados</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Canal dedicado do encarregado nomeado pelas fornecedoras de software, acessível a qualquer pessoa — com ou
            sem conta.
          </Caption>
        </div>

        <Card className="space-y-2">
          <CardTitle>Identificação</CardTitle>
          <p className="text-sm text-foreground/90">
            Encarregado(a) de dados nomeado para as aplicações ALIADA e ZELO, responsável por receber comunicações dos
            titulares e das autoridades e prestar esclarecimentos sobre o tratamento de dados pessoais nestas
            ferramentas.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="verificacao">Canal dedicado</Badge>
            <Caption>Indicado no Aviso de Privacidade em vigor.</Caption>
          </div>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Contato</CardTitle>
          <p className="text-sm text-foreground/90">
            Escreva para <span className="font-heading text-base font-bold">{CANAL}</span> informando o assunto, o
            e-mail ou a referência do conteúdo envolvido e o que você precisa de esclarecimento.
          </p>
          <FixedNotice>
            Este canal responde dúvidas e comunicação sobre tratamento de dados. Para exercer direitos sobre os seus
            dados, o caminho mais rápido é o canal de direitos, com fila humana e prazo de 15 dias.
          </FixedNotice>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Horário e prazo de resposta</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Leitura e triagem das mensagens: dias úteis, em horário comercial.</li>
            <li>Prazo de resposta ao primeiro contato: até 3 dias úteis.</li>
            <li>Pedidos de direitos sobre dados recebidos por este canal seguem para a fila humana do canal de direitos, com prazo de 15 dias.</li>
            <li>Comunicações de autoridades e notificações de incidente têm tratamento prioritário, a qualquer horário.</li>
          </ul>
        </Card>

        <Card className="space-y-2">
          <CardTitle>O que este canal não faz</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Não atende demandas de assinatura, cobrança ou uso da ferramenta — essas seguem pelo Fale Conosco das aplicações.</li>
            <li>Não decide desacordos entre as partes e não compõe ressarcimento.</li>
            <li>Não envia mensagem, código ou confirmação a telefone de terceiro não usuário.</li>
          </ul>
        </Card>
      </div>
      <LegalFooter />
    </PublicShell>
  );
}
