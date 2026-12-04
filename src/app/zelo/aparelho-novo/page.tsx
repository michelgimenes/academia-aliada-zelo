"use client";

// C-12 — Aparelho novo. Todo acesso de aparelho novo gera alerta por e-mail e exige
// confirmação antes de liberar o acesso. A sessão de 30 dias só vale em aparelho
// marcado como confiável pela própria pessoa. Demonstração com botão. Espelho da
// tela equivalente da ALIADA, com identidade ZELO.
import * as React from "react";
import Link from "next/link";
import { HydrationGate } from "@/components/shell";
import { ScreenTitle, Button, Card, CardTitle, Caption, FixedNotice, toast } from "@/components/kit";

export default function AparelhoNovoPage() {
  const [confirmado, setConfirmado] = React.useState(false);

  const confirmar = () => {
    setConfirmado(true);
    toast.sucesso("Aparelho confirmado. O acesso fica liberado neste navegador.");
  };

  return (
      <HydrationGate app="zelo">
        <main className="min-h-dvh bg-background px-4 py-10">
          <div className="mx-auto max-w-md space-y-6">
            <div className="space-y-1 text-center">
              <p className="font-heading text-2xl font-bold text-primary">ZELO</p>
              <ScreenTitle>Acesso por aparelho novo</ScreenTitle>
              <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Confirmação de entrada em um aparelho ainda não confiável.</Caption>
            </div>

            <Card className="space-y-3">
              <CardTitle>E-mail de alerta (demonstração)</CardTitle>
              <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                <p className="font-semibold">Assunto: novo acesso à sua conta ZELO</p>
                <p className="mt-2 text-muted-foreground">
                  Detectamos um acesso à sua conta a partir de um aparelho novo: navegador deste computador,
                  hoje. Se você reconhece este acesso, confirme pelo botão da tela. Se não reconhece, solicite a
                  recuperação de senha — cada link substitui o anterior e encerra as sessões em outros aparelhos.
                </p>
              </div>
              <Caption>O alerta parte sempre para o e-mail confirmado da conta. Nunca pedimos código por SMS.</Caption>
            </Card>

            {!confirmado ? (
              <Card className="space-y-4">
                <p className="text-sm">
                  Acesso só é liberado após a confirmação abaixo. Sem confirmação, a entrada deste aparelho permanece
                  bloqueada, e a conta continua funcionando normalmente nos aparelhos já confiáveis.
                </p>
                <Button onClick={confirmar} className="w-full">Fui eu — confirmar este aparelho</Button>
                <Button variant="secondary" className="w-full" onClick={() => toast.info("Solicite a recuperação de senha para bloquear este acesso e proteger a conta.")}>
                  Não fui eu
                </Button>
              </Card>
            ) : (
              <Card className="space-y-3">
                <p className="text-sm">
                  Aparelho confirmado. A sessão deste navegador dura 30 dias, e o aparelho passa a constar em
                  Segurança da conta, onde você pode remover a confiança ou encerrar todas as sessões a qualquer momento.
                </p>
                <Link href="/zelo/entrar">
                  <Button className="w-full">Continuar para a entrada</Button>
                </Link>
              </Card>
            )}

            <FixedNotice>
              A proteção por falhas de acesso é por conta, nunca por aparelho: 10 falhas seguidas bloqueiam a conta
              por 30 minutos, em qualquer dispositivo.
            </FixedNotice>

            <Caption>
              <Link href="/zelo/entrar" className="font-semibold text-primary-texto underline">Voltar para a entrada</Link>
              {" · "}
              <Link href="/zelo/recuperar" className="font-semibold text-primary-texto underline">Recuperar senha</Link>
            </Caption>
          </div>
        </main>
      </HydrationGate>
  );
}
