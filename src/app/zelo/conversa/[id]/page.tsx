"use client";

// Z-17 — Conversa entre as partes (idêntica à conversa ALIADA com identidade ZELO).
// FixedNotice TXT.chatCredenciais no topo · fluxo SÓ DE TEXTO (zero anexo) ·
// bloqueio heurístico bloquearCredencial() · somente leitura quando bloqueada.
import * as React from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Button, FixedNotice, EmptyState, Caption, toast, ScreenTitle, Card } from "@/components/kit";
import { TXT } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { bloquearCredencial, dataHoraBR, cn, nowISO, uid } from "@/lib/utils";
import type { Mensagem } from "@/lib/types";

export default function ConversaPage() {
  const params = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const contratante = useContratanteAtual();
  const update = useApp((s) => s.update);
  const [texto, setTexto] = React.useState("");
  const fimRef = React.useRef<HTMLDivElement | null>(null);

  const conversa = db.conversas.find((c) => c.id === params?.id);

  React.useEffect(() => {
    fimRef.current?.scrollIntoView({ block: "end" });
  }, [conversa?.mensagens.length]);

  if (!conversa) {
    return (
      <AppShell app="zelo">
        <ScreenTitle>Conversa</ScreenTitle>
<Caption className="mt-1.5 mb-6">Mensagens com a profissional desta solicitação. A plataforma não lê o conteúdo.</Caption>
        <EmptyState titulo="Conversa não encontrada" texto="Esta conversa não existe ou foi encerrada." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const enviando = (autorId: string) => autorId === contratante?.id;

  const enviar = () => {
    const t = texto.trim();
    if (!t || !contratante) return;
    if (bloquearCredencial(t)) {
      // conteúdo bloqueado não é gravado, não é transmitido e não é retido
      toast.erro("Mensagem não enviada: parece conter senha, código, chave ou instrução de acesso. Reescreva sem esses dados e combine a entrada por aplicativo de mensagem ou ligação.");
      setTexto("");
      return;
    }
    const msg: Mensagem = { id: uid("msg"), conversaId: conversa.id, autorId: contratante.id, texto: t, criadoEm: nowISO() };
    update("conversas", conversa.id, { mensagens: [...conversa.mensagens, msg] });
    setTexto("");
  };

  return (
    <AppShell app="zelo">
      <ScreenTitle>Conversa</ScreenTitle>
<Caption className="mt-1.5 mb-6">Mensagens com a profissional desta solicitação. A plataforma não lê o conteúdo.</Caption>
      <div className="mx-auto flex max-w-2xl flex-col gap-3">
        <FixedNotice>{TXT.chatCredenciais}</FixedNotice>

        {/* C134 [2.17.0] — contêiner convertido a Card do kit: entra no acento base do topo (AD-52) */}
        <Card className="flex-1 space-y-3" aria-label="Mensagens da conversa" aria-live="polite">
          {conversa.mensagens.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma mensagem ainda. Escreva o primeiro texto — apenas texto circula por aqui.</p>
          )}
          {conversa.mensagens.map((m) => (
            <div key={m.id} className={cn("max-w-[85%] rounded-xl px-3 py-2 text-sm", enviando(m.autorId) ? "ml-auto bg-primary-forte text-primary-foreground" : "bg-surface")}>
              <p className="whitespace-pre-wrap">{m.texto}</p>
              <p className={cn("mt-1 text-xs", enviando(m.autorId) ? "text-primary-foreground/80" : "text-muted-foreground")}>
                {m.autorId === contratante?.id ? "Você" : "Profissional"} · {dataHoraBR(m.criadoEm)}
              </p>
            </div>
          ))}
          <div ref={fimRef} />
        </Card>

        {conversa.somenteLeitura ? (
          <div className="rounded-lg border border-border bg-surface p-3 text-sm" role="note">
            Conversa em modo somente leitura. Nenhuma parte pode enviar mensagens neste momento.
          </div>
        ) : (
          <div className="space-y-2">
            <label htmlFor="mensagem" className="sr-only">
              Escrever mensagem de texto
            </label>
            <textarea
              id="mensagem"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva sua mensagem (só texto)"
              className="min-h-[88px] w-full rounded-lg border border-input bg-elevated px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-ring"
            />
            <div className="flex items-center justify-between gap-2">
              <Caption>A conversa transporta exclusivamente texto. Comprovantes, fotos e documentos circulam por canal externo, sob responsabilidade das partes.</Caption>
              <Button onClick={enviar} disabled={!texto.trim()}>Enviar</Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
