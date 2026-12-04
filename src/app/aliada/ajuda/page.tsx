"use client";

// C-22 — Central de ajuda (profissional): busca local de artigos, categorias e
// atalhos para o Fale Conosco e para a tela de emergência.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, FixedNotice, EmptyState, Button } from "@/components/kit";
import { K, TXT } from "@/lib/constants";

type Artigo = { categoria: string; q: string; a: string };

const ARTIGOS: Artigo[] = [
  { categoria: "Conta e acesso", q: "Por que meu aparelho novo precisa de confirmação?", a: "Todo acesso de aparelho novo gera alerta por e-mail e exige confirmação antes de liberar o acesso. A sessão de 30 dias vale em aparelho que você mesma marcou como confiável, em Segurança da conta." },
  { categoria: "Conta e acesso", q: "Como funciona o bloqueio por falhas de acesso?", a: "Dez falhas seguidas de senha bloqueiam a conta por 30 minutos. O bloqueio é por conta, nunca por aparelho — vale em qualquer dispositivo de onde a tentativa venha." },
  { categoria: "Conta e acesso", q: "Esqueci minha senha. Como recupero?", a: "O link de recuperação vai exclusivamente para o e-mail confirmado da conta e vale por 15 minutos. Nunca enviamos código de recuperação por SMS." },
  { categoria: "Conta e acesso", q: "Como mudo a cidade da minha conta?", a: "Em Cidade e UF, dentro de Mais. A alteração é confirmada por link ou código ao e-mail confirmado, vale 15 minutos e gera registro imutável com o valor anterior e o novo, guardado por 5 anos." },
  { categoria: "Agenda e solicitações", q: "Como defino minha agenda?", a: "Você define janelas, antecedência mínima e limite de serviços por dia. Pode mudar quando quiser, e não há punição por ficar indisponível." },
  { categoria: "Agenda e solicitações", q: "Qual é o prazo para responder uma solicitação?", a: `O prazo corre por ${K.prazoRespostaHoras} horas desde o primeiro momento elegível de notificação, ou até 2 horas antes do início da janela, o que ocorrer primeiro, com pausa entre 21h e 8h. Recusar não gera punição nem contagem pública.` },
  { categoria: "Agenda e solicitações", q: "O que é a lista privada de tarefas?", a: "Dois formatos: a lista do acordo, com escopo somente leitura vindo do acordo; e a lista privada, integralmente editável, com rótulos filtrados e vida de 24 horas no aparelho até a sincronização. Marcar itens não avisa a outra parte e não gera métrica de ritmo." },
  { categoria: "Pagamento", q: "Como declaro o pagamento?", a: `No atendimento, você declara "Pagamento Confirmado" quando verificar o valor recebido no aplicativo do seu banco. A plataforma não custodia valores e não sabe se o dinheiro chegou — a declaração é sua.` },
  { categoria: "Pagamento", q: "O que acontece em divergência de pagamento?", a: `A divergência declaratória registra a diferença entre o que foi combinado e o que cada parte declarou. Depois de ${K.divergenciaAvisoHoras} horas mantida, as duas partes recebem aviso. A plataforma não decide quem tem razão e não aplica efeito sobre nenhuma conta.` },
  { categoria: "Segurança e dados", q: "Como denuncio uma conduta abusiva?", a: "Na tela própria de denúncia, com resposta humana em até 24 horas úteis. O registro aciona bloqueio cautelar bilateral de novos acordos entre as partes e preserva as provas para apuração." },
  { categoria: "Segurança e dados", q: "Quem acessa meus dados?", a: "Você pode pedir o relatório de quem acessou seus dados pelo canal de direitos, com resposta em até 15 dias. Consultas a registros protegidos exigem vínculo a denúncia aberta, justificativa registrada e trilha auditada." },
  { categoria: "Segurança e dados", q: "O que a plataforma guarda sobre mim?", a: "Cadastro com formato de documento validado, agenda, orçamentos, faixas publicadas, carteira de clientes próprios com endereço privado e estados dos acordos. Nunca guarda credenciais de imóveis, fotos de imóveis, dados de acompanhantes ou dados de saúde." },
];

const CATEGORIAS = ["Todas", "Conta e acesso", "Agenda e solicitações", "Pagamento", "Segurança e dados"];

export default function AjudaPage() {
  const [busca, setBusca] = React.useState("");
  const [categoria, setCategoria] = React.useState("Todas");

  const termo = busca.trim().toLowerCase();
  const filtrados = ARTIGOS.filter((a) => {
    const naCategoria = categoria === "Todas" || a.categoria === categoria;
    const naBusca = !termo || a.q.toLowerCase().includes(termo) || a.a.toLowerCase().includes(termo);
    return naCategoria && naBusca;
  });

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Central de ajuda</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Respostas curtas sobre conta, agenda, pagamento e dados.</Caption>
        </div>

        <Card className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="busca-ajuda">
            Buscar artigo
          </label>
          <input
            id="busca-ajuda"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Digite um termo, como bloqueio ou divergência"
            className="h-12 w-full rounded-lg border border-input bg-elevated px-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
          />
          <div className="flex flex-wrap gap-2">
            {CATEGORIAS.map((c) => (
              <button
                key={c}
                onClick={() => setCategoria(c)}
                aria-pressed={categoria === c}
                className={
                  "min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring " +
                  (categoria === c ? "border-primary bg-primary-forte text-primary-foreground" : "border-border bg-elevated text-foreground hover:bg-surface")
                }
              >
                {c}
              </button>
            ))}
          </div>
        </Card>

        {filtrados.length === 0 ? (
          <EmptyState
            titulo="Nenhum artigo com esse termo"
            texto="Tente outra palavra ou abra o Fale Conosco — toda mensagem gera protocolo e resposta humana."
            acao={{ href: "/aliada/fale-conosco", label: "Ir ao Fale Conosco" }}
          />
        ) : (
          <div className="space-y-3">
            {filtrados.map((p) => (
              <Card key={p.q} className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{p.categoria}</p>
                <CardTitle>{p.q}</CardTitle>
                <p className="text-sm text-foreground/90">{p.a}</p>
              </Card>
            ))}
          </div>
        )}

        <FixedNotice>{TXT.naoCustodia}</FixedNotice>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link href="/aliada/fale-conosco">
            <Button variant="secondary" className="w-full">Fale Conosco</Button>
          </Link>
          <Link href="/aliada/emergencia">
            <Button variant="outline" className="w-full">Orientação de emergência</Button>
          </Link>
        </div>

        <Caption>
          Não encontrou o que precisava? Use o Fale Conosco — toda mensagem gera protocolo e resposta em até{" "}
          {K.respostaGeralDias} dias úteis. Denúncia de conduta abusiva tem tela e prazo próprios.
        </Caption>
      </div>
    </AppShell>
  );
}
