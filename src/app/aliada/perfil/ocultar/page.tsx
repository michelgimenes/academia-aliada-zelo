"use client";

// A-45 — Ocultar perfil: declaração de efeitos antes de confirmar; sem prazo
// máximo e sem justificativa. Ocultar não interrompe nada que já estava combinado.
import * as React from "react";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  ConfirmDanger,
  FixedNotice,
  ScreenTitle,
  StatusPill,
  toast,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";

export default function OcultarPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();
  const update = useApp((s) => s.update);
  const [confirmar, setConfirmar] = React.useState(false);
  const [confirmarReexibir, setConfirmarReexibir] = React.useState(false);

  if (!pro) return null;

  return (
    <div className="space-y-4">
      <ScreenTitle className="mb-6">Ocultar perfil</ScreenTitle>
      <div className="flex items-center gap-3">
        <StatusPill estado={pro.oculto ? "inativo" : "ativa"} />
        <Caption>{pro.oculto ? "Seu perfil está oculto neste momento." : "Seu perfil está visível na busca."}</Caption>
      </div>

      <Card highlight="amber">
        <CardTitle>O que acontece ao ocultar</CardTitle>
        <ul className="mt-2 space-y-1.5 text-sm text-foreground">
          <li>Você sai da busca imediatamente.</li>
          <li>Você não recebe novas solicitações nem notificações de solicitação.</li>
          <li>O link público passa a exibir informações neutras, sem formulário.</li>
          <li>O cache do servidor de borda é invalidado em menos de 5 segundos.</li>
        </ul>
        <div className="mt-3 rounded-lg border border-border bg-surface p-3">
          <p className="text-sm font-semibold">O que continua normalmente</p>
          <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
            <li>Acordos confirmados seguem em pé.</li>
            <li>Conversas abertas continuam disponíveis.</li>
            <li>Prazos de avaliação, retenção e pagamento não mudam.</li>
            <li>Sessões e compromissos com clientes próprios seguem acessíveis.</li>
          </ul>
        </div>
        <Caption className="mt-3">Sem prazo máximo de ocultação e sem justificativa. Reexibir quando quiser, aqui mesmo.</Caption>
      </Card>

      {!pro.oculto ? (
        <>
          <Button onClick={() => setConfirmar(true)}>Ocultar meu perfil</Button>
          <ConfirmDanger
            open={confirmar}
            onClose={() => setConfirmar(false)}
            onConfirm={() => {
              update("profissionais", pro.id, { oculto: true });
              setConfirmar(false);
              toast.sucesso("Perfil oculto. Você sai da busca imediatamente.");
            }}
            titulo="Confirmar ocultação"
            texto="Você confirma que leu os efeitos declarados acima e deseja ocultar o perfil? Nada que já estava combinado é interrompido."
            botaoConfirmar="Ocultar"
          />
        </>
      ) : (
        <>
          <FixedNotice>
            Enquanto estiver oculto, o link público exibe apenas informações neutras com instrução de não indexação, e
            nenhum dado seu é mostrado na página.
          </FixedNotice>
          <Button onClick={() => setConfirmarReexibir(true)}>Reexibir meu perfil</Button>
          <ConfirmDanger
            open={confirmarReexibir}
            onClose={() => setConfirmarReexibir(false)}
            onConfirm={() => {
              update("profissionais", pro.id, { oculto: false });
              setConfirmarReexibir(false);
              toast.sucesso("Perfil reexibido. Você volta a aparecer na busca.");
            }}
            titulo="Confirmar reexibição"
            texto="Reexibir o perfil devolve você à busca imediatamente. Confirma?"
            botaoConfirmar="Reexibir"
          />
        </>
      )}
    </div>
  );
}
