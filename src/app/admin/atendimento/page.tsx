"use client";

// AD-08 — Atendimento: filas do Fale Conosco por assunto, triagem com motivo registrado
// e resposta. Canal de direitos destacado. ZERO chamado de pendência de pagamento e
// ZERO bloqueio por inadimplência (texto fixo).
import * as React from "react";
import Link from "next/link";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { Button, Card, Field, FixedNotice, Modal, ScreenTitle, SectionTitle, StatusPill, Textarea, toast, Caption } from "@/components/kit";
import { useApp, useCollection, useApiMutations, nomeUsuario } from "@/lib/store";
import { K, DIREITOS } from "@/lib/constants";
import { dataHoraBR } from "@/lib/utils";
import type { FaleConoscoMsg } from "@/lib/types";

const ASSUNTO_DIREITOS = "Dados e privacidade";

function AtendimentoAdmin() {
  const faleConosco = useCollection("faleConosco");
  const { update, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const [triarAberto, setTriarAberto] = React.useState<FaleConoscoMsg | null>(null);
  const [motivoTriagem, setMotivoTriagem] = React.useState("");
  const [erroTriagem, setErroTriagem] = React.useState<string | undefined>(undefined);
  const [responderAberto, setResponderAberto] = React.useState<FaleConoscoMsg | null>(null);
  const [textoResposta, setTextoResposta] = React.useState("");
  const [erroResposta, setErroResposta] = React.useState<string | undefined>(undefined);

  const porAssunto = React.useMemo(() => {
    const mapa = new Map<string, FaleConoscoMsg[]>();
    for (const m of faleConosco) {
      const lista = mapa.get(m.assunto) ?? [];
      lista.push(m);
      mapa.set(m.assunto, lista);
    }
    return [...mapa.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  }, [faleConosco]);

  const confirmarTriagem = async () => {
    if (!triarAberto) return;
    if (motivoTriagem.trim().length < 5) {
      setErroTriagem("Registre o motivo da triagem (mínimo de 5 caracteres).");
      return;
    }
    await update("faleConosco", triarAberto.id, { estado: "em_analise" });
    gravarTrilha(
      update,
      autor,
      `Fale Conosco ${triarAberto.protocolo} (${triarAberto.assunto})`,
      triarAberto.estado,
      "em_analise",
      `Triagem com motivo registrado: ${motivoTriagem.trim()}`
    );
    setTriarAberto(null);
    setMotivoTriagem("");
    toast.info("Triagem registrada com motivo.");
  };

  const responder = async () => {
    if (!responderAberto) return;
    if (textoResposta.trim().length < 10) {
      setErroResposta("Escreva a resposta ao usuário (mínimo de 10 caracteres).");
      return;
    }
    await update("faleConosco", responderAberto.id, { estado: "respondida", resposta: textoResposta.trim() });
    gravarTrilha(
      update,
      autor,
      `Fale Conosco ${responderAberto.protocolo} (${responderAberto.assunto})`,
      responderAberto.estado,
      "respondida",
      "Resposta registrada dentro do prazo por tipo de assunto."
    );
    setResponderAberto(null);
    setTextoResposta("");
    toast.sucesso("Resposta registrada.");
  };

  const direitos = faleConosco.filter((m) => m.assunto === ASSUNTO_DIREITOS);
  const demais = porAssunto.filter(([assunto]) => assunto !== ASSUNTO_DIREITOS);

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Atendimento</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Filas do Fale Conosco por assunto, triagem do assunto de serviço e pagamento, com prazos por tipo.
        </Caption>
      </div>

      <Card highlight="primary">
        <div className="space-y-3">
          <p className="font-heading text-lg font-semibold">Canal de direitos (destacado)</p>
          <p className="text-sm text-muted-foreground">
            Solicitações de dados e direitos seguem este canal, com resposta em até {K.respostaDireitosDias} dias. O
            titular pode solicitar relatório de quem acessou seus dados pelo canal de direitos.
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {DIREITOS.slice(0, 5).map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <Link href="/publica/direitos" className="inline-block">
            <Button variant="secondary" size="sm" className="min-h-[44px]">Abrir canal de direitos sem conta</Button>
          </Link>
        </div>
      </Card>

      <FixedNotice tone="warning">
        Não existe chamado de pendência de pagamento e não existe bloqueio por inadimplência neste atendimento. Questões
        de cobrança de assinatura seguem a gestão de planos e a conciliação financeira, sem restrição de
        uso por atraso.
      </FixedNotice>

      {direitos.length > 0 && (
        <section aria-label="Fila do canal de direitos">
          <SectionTitle className="mb-3">Fila do canal de direitos ({ASSUNTO_DIREITOS})</SectionTitle>
          <div className="grid gap-4">
            {direitos.map((m) => (
              <MensagemCard key={m.id} m={m} onTriar={() => setTriarAberto(m)} onResponder={() => setResponderAberto(m)} />
            ))}
          </div>
        </section>
      )}

      {demais.map(([assunto, msgs]) => (
        <section key={assunto} aria-label={`Fila ${assunto}`}>
          <SectionTitle className="mb-3">{assunto} ({msgs.length})</SectionTitle>
          <div className="grid gap-4">
            {msgs.map((m) => (
              <MensagemCard key={m.id} m={m} onTriar={() => setTriarAberto(m)} onResponder={() => setResponderAberto(m)} />
            ))}
          </div>
        </section>
      ))}

      {faleConosco.length === 0 && (
        <p className="text-sm text-muted-foreground">Nenhuma mensagem no Fale Conosco no momento.</p>
      )}

      <Modal open={triarAberto !== null} onClose={() => setTriarAberto(null)} titulo="Triagem com motivo registrado">
        <div className="space-y-4">
          <Field label="Motivo da triagem" required error={erroTriagem}>
            <Textarea
              value={motivoTriagem}
              onChange={(e) => setMotivoTriagem(e.target.value)}
              maxLength={300}
              placeholder="Ex.: encaminhar para fila de serviço e pagamento"
              aria-label="Motivo da triagem"
            />
          </Field>
          <p className="text-xs text-muted-foreground">A triagem fica registrada na trilha imutável com autor, data, hora e motivo.</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" onClick={() => setTriarAberto(null)} className="flex-1">Cancelar</Button>
            <Button onClick={confirmarTriagem} className="flex-1" disabled={isLoading("faleConosco", triarAberto?.id)}>Registrar triagem</Button>
          </div>
        </div>
      </Modal>

      <Modal open={responderAberto !== null} onClose={() => setResponderAberto(null)} titulo="Responder mensagem">
        <div className="space-y-4">
          {responderAberto && (
            <p className="text-sm text-muted-foreground">
              {responderAberto.protocolo} · {responderAberto.assunto} · enviado em {dataHoraBR(responderAberto.criadoEm)}
            </p>
          )}
          <Field label="Resposta" required error={erroResposta}>
            <Textarea value={textoResposta} onChange={(e) => setTextoResposta(e.target.value)} maxLength={800} aria-label="Resposta" />
          </Field>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" onClick={() => setResponderAberto(null)} className="flex-1">Cancelar</Button>
            <Button onClick={responder} className="flex-1" disabled={isLoading("faleConosco", responderAberto?.id)}>Enviar resposta</Button>
          </div>
        </div>
      </Modal>

      <RodapeInterdicoes />
    </div>
  );
}

function MensagemCard({ m, onTriar, onResponder }: { m: FaleConoscoMsg; onTriar: () => void; onResponder: () => void }) {
  return (
    <Card>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">
            {m.protocolo} · {nomeUsuario(m.userId)}
          </p>
          <StatusPill estado={m.estado === "enviada" ? "enviada" : m.estado === "em_analise" ? "em_analise" : "respondida"} />
        </div>
        <p className="text-xs text-muted-foreground">
          Assunto: {m.assunto} · Anexos declarados: {m.anexos} · {dataHoraBR(m.criadoEm)}
        </p>
        <p className="text-sm">{m.texto}</p>
        {m.resposta && (
          <div className="rounded-lg border border-border bg-surface p-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Resposta registrada</p>
            <p className="mt-1">{m.resposta}</p>
          </div>
        )}
        {m.estado !== "respondida" && (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onTriar}>Triar com motivo</Button>
            <Button onClick={onResponder}>Responder</Button>
          </div>
        )}
      </div>
    </Card>
  );
}

export default function AdminAtendimento() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <AtendimentoAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}