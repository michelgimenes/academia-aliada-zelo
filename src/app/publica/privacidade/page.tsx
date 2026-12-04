"use client";

// P-08 — Aviso de Privacidade versionado (v2.1), acessível sem conta. Resumo dos
// papéis das duas aplicações, retenções resumidas da tabela mestra (§64.2),
// direitos do titular, encarregado nomeado e canal de direitos sem conta.
import { PublicShell } from "@/components/shell";
import { ScreenTitle, LegalFooter, Card, CardTitle, Caption, Badge } from "@/components/kit";
import { DIREITOS } from "@/lib/constants";

const VERSAO = "v2.1 — vigente desde 01/11/2026";

const RETENCOES: { dado: string; prazo: string }[] = [
  { dado: "Nome, documento cadastral, nascimento, telefone e e-mail", prazo: "Conta ativa mais 90 dias; depois eliminação, salvo obrigação legal" },
  { dado: "Imagem de documento oficial (exclusivo do ciclo anual pago)", prazo: "Eliminada em até 30 dias após a conferência; guarda-se resultado, data e responsável" },
  { dado: "Foto de rosto do perfil", prazo: "Enquanto a conta estiver ativa" },
  { dado: "Resultado da conferência documental", prazo: "5 anos, com acesso auditado" },
  { dado: "Acordos e todas as versões", prazo: "5 anos a partir da conclusão do atendimento" },
  { dado: "Mensagens da conversa", prazo: "90 dias após conclusão ou cancelamento, o que ocorrer primeiro" },
  { dado: "Mensagens preservadas por denúncia formal", prazo: "Tempo necessário à apuração, até 5 anos, com motivo registrado" },
  { dado: "Endereço de cliente próprio na carteira", prazo: "Enquanto a profissional não o elimine; nunca trafega em superfície compartilhada" },
  { dado: "Janelas declaradas, faixas publicadas e aceites de termos", prazo: "5 anos, como prova de autonomia" },
  { dado: "Registro transitório de recusa", prazo: "Até 90 dias, sem contagem individual persistida além disso" },
  { dado: "Registros de acesso ao sistema", prazo: "6 meses, conforme obrigação legal" },
  { dado: "Consentimentos e versões de termos aceitos", prazo: "5 anos a partir do término da relação contratual" },
  { dado: "Mensagens do Fale Conosco", prazo: "12 meses; 5 anos quando versarem sobre direitos de dados ou houver denúncia" },
  { dado: "Marcações locais no aparelho", prazo: "Apagamento após sincronização confirmada; validade máxima de 24 horas; zero dado pessoal" },
];

export default function PrivacidadePage() {
  return (
    <PublicShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <div className="min-w-0">
              <ScreenTitle>Aviso de Privacidade</ScreenTitle>
              <Caption className="mt-1.5">Como seus dados são coletados, usados e protegidos nos dois aplicativos.</Caption>
            </div>
            <Badge variant="verificacao">{VERSAO}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Documento público e versionado. Cada alteração entra em vigor com aviso prévio de 30 dias, publicado no
            mural das aplicações e enviado por e-mail às contas afetadas.
          </p>
        </div>

        <Card className="space-y-2">
          <CardTitle>Papéis das duas aplicações</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>
              <span className="font-semibold">ALIADA — ferramenta da profissional.</span> Guarda cadastro com formato de
              documento validado, agenda, orçamentos, faixas publicadas, carteira de clientes próprios com endereço
              privado e estados dos acordos quando existentes.
            </li>
            <li>
              <span className="font-semibold">ZELO — aplicativo do contratante.</span> Guarda cadastro, imóveis com
              retrato físico compartilhado sem endereço exato, pedidos, favoritos e estados dos acordos.
            </li>
            <li>
              As duas contas são separadas: sessão, dados e aceites não se misturam, e nenhuma aplicação lê os dados
              privados da outra.
            </li>
          </ul>
          <Caption>Nunca coletamos: credenciais de acesso a imóveis, fotos de imóveis, dados de acompanhantes, dados de saúde e dados de terceiros não usuários.</Caption>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Retenção resumida — tabela mestra</CardTitle>
          <p className="text-sm text-muted-foreground">Todo prazo tem evento de início explícito. Resumo das entradas principais:</p>
          {/* C52 — padrão defensivo igual às tabelas da administração: em zoom de 200%
              (WCAG 1.4.4) a tabela rola dentro da região em vez de cortar conteúdo. */}
          <div
            className="overflow-x-auto rounded-lg border border-border"
            tabIndex={0}
            role="region"
            aria-label="Tabela de prazos de retenção — role horizontalmente se necessário"
          >
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Informação</th>
                  <th className="px-3 py-2">Guarda</th>
                </tr>
              </thead>
              <tbody>
                {RETENCOES.map((r) => (
                  <tr key={r.dado} className="border-t border-border">
                    <td className="px-3 py-2">{r.dado}</td>
                    <td className="px-3 py-2 text-muted-foreground">{r.prazo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Caption>Eliminação de conta não apaga registros sob prazo legal; a tela de exclusão lista nominalmente o que permanece.</Caption>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Seus direitos</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            {DIREITOS.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="text-sm text-foreground/90">
            Pedidos recebem resposta humana em até 15 dias, pelo canal de direitos — que também funciona sem conta,
            para titulares citados em conteúdo publicado por usuários. O titular pode pedir o relatório de quem
            acessou seus dados; consultas a registros protegidos exigem vínculo a denúncia aberta, justificativa
            registrada e trilha auditada.
          </p>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Encarregado de dados</CardTitle>
          <p className="text-sm text-foreground/90">
            Encarregado nomeado com canal dedicado: <span className="font-heading font-bold">encarregado@aliada.demo</span>.
            Horário de resposta e detalhes na página própria do encarregado.
          </p>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Compartilhamento</CardTitle>
          <p className="text-sm text-foreground/90">
            Nenhum dado é vendido. Não há compartilhamento comercial com terceiros. O perfil público mostra apenas o
            que a profissional declarou para divulgação e o rótulo factual de conferência; o endereço de cliente
            próprio nunca sai da carteira privada dela.
          </p>
        </Card>
      </div>
      <LegalFooter />
    </PublicShell>
  );
}
