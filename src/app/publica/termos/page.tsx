"use client";

// P-09 — Termos de Uso. Dois documentos distintos (ALIADA e ZELO) em segmentos,
// com cláusulas essenciais coerentes com o PRD: ausência de custódia de valores,
// ausência de vínculo de trabalho, natureza autodeclaratória das informações e
// atalhos para as entradas correspondentes.
import * as React from "react";
import Link from "next/link";
import { PublicShell } from "@/components/shell";
import { ScreenTitle, LegalFooter, Card, CardTitle, Caption, Badge, Button, Segmented } from "@/components/kit";

type Termo = { titulo: string; versao: string; clausulas: { titulo: string; texto: string }[] };

const TERMOS: Record<"aliada" | "zelo", Termo> = {
  aliada: {
    titulo: "Termos de Uso — ALIADA (profissional)",
    versao: "v2.1 — vigente desde 01/11/2026",
    clausulas: [
      {
        titulo: "1. O que a ALIADA é",
        texto: "Software de agenda, orçamentos, carteira de clientes e divulgação para profissionais de limpeza e serviços correlatos. A licença de uso autoriza o uso da ferramenta; nada mais é contratado.",
      },
      {
        titulo: "2. Ausência de vínculo de trabalho",
        texto: "O uso da ferramenta não cria vínculo de trabalho, representação ou sociedade com a plataforma. Você decide agenda, área de atendimento, faixas publicadas e com quem trabalhar; quem publica janelas é você. A plataforma não paga pela execução do serviço.",
      },
      {
        titulo: "3. Autodeclarações e rótulo factual",
        texto: "Serviços declarados, limites rígidos, experiência, CNPJ voluntário e respostas do catálogo são autodeclarações suas. A publicação exibe rótulo factual que informa o estado de conferência; o plano gratuito não é descrito de forma distinta em confiança.",
      },
      {
        titulo: "4. Sem custódia de valores",
        texto: "A plataforma não retém, não cobra e não movimenta dinheiro de serviço. O pagamento acontece direto entre as partes, pelo meio que combinarem. Não existe comprovante, código de pagamento ou cadastro bancário na ferramenta.",
      },
      {
        titulo: "5. Clientes próprios",
        texto: "A carteira de clientes próprios é privada: endereço, telefone e observações não trafegam em superfície compartilhada, não geram avaliação e não alimentam contadores públicos.",
      },
      {
        titulo: "6. Link público de divulgação",
        texto: "O link gera pedidos com faixa estimada a partir das faixas que você publicou. Ele é para seus clientes pedirem orçamento para a casa deles; você não pode solicitar serviço para si mesma por este link.",
      },
      {
        titulo: "7. Conta, exclusão e encerramento",
        texto: "Exclusão de conta é autoatendimento, com lista nominal do que permanece sob prazo legal. O encerramento unilateral do contrato de licença ocorre apenas por quebra expressa dos termos, com contestação por e-mail e resposta final em até 10 dias úteis, sem efeito suspensivo.",
      },
      {
        titulo: "8. Lei aplicável",
        texto: "Lei brasileira. Litígios seguem o foro de residência da usuária.",
      },
    ],
  },
  zelo: {
    titulo: "Termos de Uso — ZELO (contratante)",
    versao: "v2.1 — vigente desde 01/11/2026",
    clausulas: [
      {
        titulo: "1. O que o ZELO é",
        texto: "Software de busca de profissionais, envio de pedidos com retrato do imóvel e acompanhamento declaratório do atendimento. A licença autoriza o uso da ferramenta; nada mais é contratado.",
      },
      {
        titulo: "2. Ausência de vínculo de trabalho",
        texto: "O uso da ferramenta não cria vínculo de trabalho entre você e a profissional, nem entre você e a plataforma. Contratação, combinados e condução do atendimento são celebrados diretamente entre as partes.",
      },
      {
        titulo: "3. Autodeclarações",
        texto: "As informações do perfil das profissionais são autodeclarações, publicadas com rótulo factual de conferência. A busca respeita limites rígidos declarados por elas, que não são ajustáveis por você.",
      },
      {
        titulo: "4. Sem custódia de valores",
        texto: "A plataforma não retém, não cobra e não movimenta dinheiro de serviço e não recomenda transferências financeiras prévias ao comparecimento da profissional. A confirmação do pagamento é declaratória entre as partes.",
      },
      {
        titulo: "5. Dados do imóvel",
        texto: "O retrato físico compartilhado não contém endereço exato; não existe etapa de imagens e a plataforma não armazena fotos do imóvel. A entrada no imóvel é combinada direto com a profissional — a plataforma não guarda senhas, códigos, chaves nem qualquer credencial.",
      },
      {
        titulo: "6. Recusa e cancelamento",
        texto: "Recusa de solicitação, cancelamento de sessão e não comparecimento seguem a política escrita no acordo. Não existe punição de conta por recusa, por cancelamento ou por nota baixa isolada.",
      },
      {
        titulo: "7. Conta e encerramento",
        texto: "Exclusão de conta é autoatendimento, com lista nominal do que permanece sob prazo legal. Encerramento unilateral do contrato de licença ocorre apenas por quebra expressa dos termos, com contestação por e-mail e resposta final em até 10 dias úteis, sem efeito suspensivo.",
      },
      {
        titulo: "8. Lei aplicável",
        texto: "Lei brasileira. Litígios seguem o foro de residência da usuária.",
      },
    ],
  },
};

export default function TermosPage() {
  const [qual, setQual] = React.useState<"aliada" | "zelo">("aliada");
  const t = TERMOS[qual];

  return (
    <PublicShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <ScreenTitle>Termos de Uso</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Dois documentos distintos, um por aplicação. As cláusulas abaixo resumem os pontos essenciais de cada
            contrato de licença de uso.
          </Caption>
        </div>

        <Segmented
          value={qual}
          onChange={setQual}
          options={[
            { value: "aliada", label: "ALIADA" },
            { value: "zelo", label: "ZELO" },
          ]}
        />

        <Card className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>{t.titulo}</CardTitle>
            <Badge variant="verificacao">{t.versao}</Badge>
          </div>
        </Card>

        <div className="space-y-3">
          {t.clausulas.map((c) => (
            <Card key={c.titulo} className="space-y-1">
              <p className="text-sm font-semibold">{c.titulo}</p>
              <p className="text-sm text-foreground/90">{c.texto}</p>
            </Card>
          ))}
        </div>

        <Card className="space-y-3">
          <CardTitle>Pronto para começar?</CardTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            <Link href="/aliada/cadastro">
              <Button className="w-full">Sou profissional — criar conta na ALIADA</Button>
            </Link>
            <Link href="/zelo/entrar">
              <Button variant="secondary" className="w-full">Quero contratar — entrar no ZELO</Button>
            </Link>
          </div>
          <Caption>Cada aplicação tem conta e sessão próprias. Nada é trocado automaticamente entre elas.</Caption>
        </Card>
      </div>
      <LegalFooter />
    </PublicShell>
  );
}
