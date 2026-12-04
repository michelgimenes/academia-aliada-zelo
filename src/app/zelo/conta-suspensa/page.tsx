"use client";

// C-21 — Conta encerrada/suspensa do contratante ZELO. Tela neutra, sem menção a
// motivo, com canal de contestação por e-mail e prazo final de 10 dias úteis, sem
// efeito suspensivo. Renderiza fora do shell: também aparece logo após o logout da
// exclusão de conta. Espelho da tela equivalente da ALIADA, com identidade ZELO.
import Link from "next/link";
import { HydrationGate } from "@/components/shell";
import { ScreenTitle, Button, Card, CardTitle, Caption, FixedNotice } from "@/components/kit";
import { K } from "@/lib/constants";

export default function ContaSuspensaPage() {
  return (
      <HydrationGate app="zelo">
        <main className="min-h-dvh bg-background px-4 py-10">
          <div className="mx-auto max-w-md space-y-6">
            <div className="space-y-1 text-center">
              <p className="font-heading text-2xl font-bold text-primary">ZELO</p>
              <ScreenTitle className="mb-6">Conta indisponível no momento</ScreenTitle>
            </div>

            <Card className="space-y-3">
              <CardTitle>Estado da conta</CardTitle>
              <p className="text-sm text-muted-foreground">
                Esta conta está indisponível para entrada. Pedidos, conversas e acordos associados ficam pausados, e
                o acesso à busca continua possível sem conta.
              </p>
              <FixedNotice>
                A plataforma não informa motivo nesta tela. Se você quer contestar o encerramento do contrato de
                licença de uso, use o canal de contestação abaixo.
              </FixedNotice>
            </Card>

            <Card className="space-y-3">
              <CardTitle>Canal de contestação</CardTitle>
              <p className="text-sm">
                Escreva para <span className="font-heading font-bold">contestacao@zelo.demo</span> informando o
                e-mail confirmado da conta. A resposta final sai em até {K.respostaContestacaoDias} dias úteis.
              </p>
              <Caption>
                A contestação não tem efeito suspensivo: não suspende o encerramento nem restaura acesso durante a
                análise. Não existe instância de julgamento interna, prazo de defesa prévia nem recurso adicional.
              </Caption>
            </Card>

            <Card className="space-y-2">
              <CardTitle>Registros</CardTitle>
              <p className="text-sm text-muted-foreground">
                Registros sob prazo legal permanecem íntegros e acessíveis às partes conforme as regras de guarda —
                acordos por 5 anos a partir da conclusão, aceites por 5 anos, registros de acesso por 6 meses.
              </p>
            </Card>

            <div className="flex flex-col gap-2">
              <Link href="/"><Button className="w-full">Voltar ao início</Button></Link>
              <Caption>Se você encerrou a conta por autoatendimento e recebeu o e-mail de confirmação com link válido por 24 horas, siga as instruções dele.</Caption>
            </div>
          </div>
        </main>
      </HydrationGate>
  );
}
