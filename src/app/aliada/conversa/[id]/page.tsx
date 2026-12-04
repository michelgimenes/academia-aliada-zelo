"use client";

// A-08 — Conversa entre as partes: fluxo SÓ DE TEXTO.
// K39 FixedNotice persistente (credenciais) + bloqueio heurístico antes do envio
// (conteúdo bloqueado não é gravado nem transmitido) + modo somente leitura quando aplicável.
// Zero botão de anexar em nenhuma circunstância.

import * as React from "react";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, EmptyState, FixedNotice, Input, RigidBlockAlert,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual, nomeUsuario } from "@/lib/store";
import { TXT } from "@/lib/constants";
import { bloquearCredencial, dataHoraBR, horaBR } from "@/lib/utils";

export default function ConversaPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Conversa</ScreenTitle>
<Caption className="mt-1.5 mb-6">Mensagens com o contratante desta solicitação. A plataforma não lê o conteúdo.</Caption>
      <ConversaInner />
    </AppShell>
  );
}

function ConversaInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();

  const conversa = db.conversas.find((c) => c.id === id && (c.parteA === me?.id || c.parteB === me?.id));
  if (!me || !conversa) notFound();

  const outraParte = conversa.parteA === me.id ? conversa.parteB : conversa.parteA;
  const [texto, setTexto] = React.useState("");
  const [erro, setErro] = React.useState<string | null>(null);
  const fimRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    fimRef.current?.scrollIntoView({ block: "nearest" });
  }, [conversa.mensagens.length]);

  const enviar = () => {
    if (!texto.trim()) return;
    if (conversa.somenteLeitura) return;
    // Bloqueio heurístico antes do envio: o conteúdo bloqueado não é gravado,
    // não é transmitido e não é retido em nenhuma forma.
    if (bloquearCredencial(texto)) {
      setErro(
        "Esta mensagem parece conter senha, código de portaria, chave ou instrução de acesso e não foi enviada. Combine a entrada no imóvel pelo aplicativo de mensagem ou por ligação, fora da plataforma."
      );
      return;
    }
    setErro(null);
    update("conversas", conversa.id, {
      mensagens: [
        ...conversa.mensagens,
        { id: `m_${Date.now().toString(36)}`, conversaId: conversa.id, autorId: me.id, texto: texto.trim(), criadoEm: new Date().toISOString() },
      ],
    });
    setTexto("");
  };

  return (
    <div className="space-y-3">
        <FixedNotice tone="warning">{TXT.chatCredenciais}</FixedNotice>

        <Card className="space-y-1">
          <CardTitle>Conversa com {nomeUsuario(outraParte)}</CardTitle>
          <Caption>
            Nome de exibição {conversa.somenteLeitura ? "em modo somente leitura" : "das duas partes"}. Mensagens são eliminadas 90 dias após a conclusão ou o cancelamento do atendimento.
          </Caption>
        </Card>

        {conversa.somenteLeitura && (
          <FixedNotice>
            Esta conversa está em modo somente leitura. Novas mensagens não podem ser enviadas.
          </FixedNotice>
        )}

        <div className="max-h-96 overflow-y-auto rounded-xl border border-border bg-surface p-3" aria-label="Mensagens da conversa" aria-live="polite">
          {conversa.mensagens.length === 0 ? (
            <EmptyState titulo="Nenhuma mensagem" texto="Escreva a primeira mensagem. Esta conversa transporta exclusivamente texto." />
          ) : (
            <ul className="space-y-3">
              {conversa.mensagens.map((m) => (
                <li key={m.id} className={m.autorId === me.id ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={
                      m.sistema
                        ? "max-w-[85%] rounded-lg border border-border bg-elevated px-3 py-2 text-sm text-muted-foreground"
                        : m.autorId === me.id
                          ? "max-w-[85%] rounded-lg bg-primary-forte px-3 py-2 text-sm text-primary-foreground"
                          : "max-w-[85%] rounded-lg bg-elevated px-3 py-2 text-sm"
                    }
                  >
                    <p className="text-xs font-semibold opacity-80">
                      {m.sistema ? "Registro do sistema" : m.autorId === me.id ? "Você" : nomeUsuario(m.autorId)} · {horaBR(m.criadoEm)}
                    </p>
                    <p className="whitespace-pre-wrap">{m.texto}</p>
                  </div>
                </li>
              ))}
              <div ref={fimRef} />
            </ul>
          )}
        </div>

        {!conversa.somenteLeitura && (
          <div className="space-y-2">
            {erro && <RigidBlockAlert motivo={erro} />}
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") enviar(); }}
                  placeholder="Escreva sua mensagem (somente texto)"
                  aria-label="Escrever mensagem"
                />
              </div>
              <Button onClick={enviar} disabled={!texto.trim()}>Enviar</Button>
            </div>
            <Caption>Esta conversa transporta exclusivamente texto. Não existe envio de imagem, documento, arquivo, áudio ou comprovante — troque-os por canal externo, sob responsabilidade das partes.</Caption>
            <Caption>Última mensagem: {conversa.mensagens.length > 0 ? dataHoraBR(conversa.mensagens[conversa.mensagens.length - 1].criadoEm) : "—"}</Caption>
          </div>
        )}
    </div>
  );
}
