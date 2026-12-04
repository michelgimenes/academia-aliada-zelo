"use client";

// A-09 — Acordo digital (K55 AgreementViewer):
// 13 cláusulas travadas; personalização restrita à cláusula 6 e às descrições da cláusula 2 (plano pago);
// K56 VersionDiff quando houver histórico de versões; download em documento; StatusPill; ações
// (aceite eletrônico, nova versão, quitação, divergência, não comparecimento, cancelamento dentro da tela).

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, Field, FixedNotice, ListRow,
  Modal, MoneyHighlight, StatusPill, Textarea, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { TXT } from "@/lib/constants";
import { nowISO, dataBR, dataHoraBR } from "@/lib/utils";
import { clausulasDoAcordo, escopoLinhas, textoAcordoDownload } from "@/components/aliada-blocos";
import { ChevronRight, Download, FileText } from "lucide-react";

export default function AcordoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Acordo digital</ScreenTitle>
<Caption className="mt-1.5 mb-6">Cláusulas estruturais, aceites eletrônicos e download do texto completo.</Caption>
      <AcordoInner />
    </AppShell>
  );
}

function AcordoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();

  const acordo = db.acordos.find((a) => a.id === id && a.profissionalId === me?.id);
  if (!me || !acordo) notFound();

  const contratante = db.contratantes.find((c) => c.id === acordo.contratanteId);
  const imovel = db.imoveis.find((i) => i.id === acordo.imovelId);
  const pagamento = db.pagamentos.find((p) => p.acordoId === acordo.id);
  const conversa = db.conversas.find((c) => c.acordoId === acordo.id || c.solicitacaoId === acordo.solicitacaoId);

  const planoPago = me.plano.id === "pro_mensal" || me.plano.id === "pro_anual";
  const clausulas = clausulasDoAcordo(acordo, contratante, me, imovel);

  const [editando, setEditando] = React.useState(false);
  const [desc2, setDesc2] = React.useState(acordo.clausula2Descricao);
  const [clausula6, setClausula6] = React.useState(acordo.clausula6Texto);
  const [cancelamentoAberto, setCancelamentoAberto] = React.useState(false);

  React.useEffect(() => {
    setDesc2(acordo.clausula2Descricao);
    setClausula6(acordo.clausula6Texto);
  }, [acordo.clausula2Descricao, acordo.clausula6Texto]);

  const salvarPersonalizacao = () => {
    update("acordos", acordo.id, { clausula2Descricao: desc2.trim() || acordo.clausula2Descricao, clausula6Texto: clausula6.trim() || acordo.clausula6Texto });
    setEditando(false);
    toast.sucesso("Personalização salva nas cláusulas permitidas.");
  };

  const baixarAcordo = () => {
    const atual = db.acordos.find((a) => a.id === id);
    if (!atual) return;
    const texto = textoAcordoDownload(atual, clausulasDoAcordo(atual, contratante, me, imovel));
    const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `acordo-${atual.id}-v${atual.versao}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.sucesso("Download do acordo gerado.");
  };

  const agora = new Date();
  const antesDaJanela = agora.toISOString().slice(0, 10) < acordo.data;
  const aceitesFaltando = !acordo.aceiteProfissional || !acordo.aceiteContratante;

  return (
    <div className="space-y-4">
        <Card highlight="primary" className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle>Acordo digital · v{acordo.versao}</CardTitle>
              <Caption>{contratante?.nomeExibicao ?? "Contratante"} · {imovel?.apelido ?? "Imóvel"}</Caption>
            </div>
            <StatusPill estado={acordo.estado} />
          </div>
          {/* C118 ([2.12.0]) — valor combinado único (min=max) tem exibição própria; faixa mantém a exibição de faixa */}
          <MoneyHighlight>
            {acordo.valorTotalMin === acordo.valorTotalMax
              ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(acordo.valorTotalMin)
              : `${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(acordo.valorTotalMin)} – ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(acordo.valorTotalMax)}`}
          </MoneyHighlight>
          {acordo.valorTotalMin === acordo.valorTotalMax ? (
            <Caption>Valor combinado · meio de pagamento: {acordo.meioPagamento} · quitação única ao término da sessão</Caption>
          ) : (
            <Caption>Faixa total combinada · meio de pagamento: {acordo.meioPagamento} · quitação única ao término da sessão</Caption>
          )}
          {/* PRD §22.12 — acordo: aviso obrigatório de não-processamento de valores */}
          <FixedNotice>{TXT.semAmbientePagamento}</FixedNotice>
          <div className="flex flex-wrap gap-2 pt-1">
            <StatusPill estado={acordo.aceiteProfissional ? "conferida" : "nao_conferida"} />
            <span className="text-sm text-muted-foreground">Aceite da profissional</span>
            <StatusPill estado={acordo.aceiteContratante ? "conferida" : "nao_conferida"} />
            <span className="text-sm text-muted-foreground">Aceite do contratante</span>
          </div>
        </Card>

        {aceitesFaltando && (
          <FixedNotice tone="warning">
            Falta aceite bilateral nesta versão. Até o novo aceite das duas partes, o conteúdo alterado aguarda confirmação.
          </FixedNotice>
        )}

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Documento do acordo</CardTitle>
            <Button size="sm" variant="outline" onClick={baixarAcordo}>
              <Download className="h-4 w-4" aria-hidden /> Baixar documento
            </Button>
          </div>
          <ol className="space-y-4">
            {clausulas.map((c) => (
              <li key={c.numero} className="space-y-1">
                <p className="text-sm font-semibold">Cláusula {c.numero} — {c.titulo}</p>
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">{c.texto}</p>
              </li>
            ))}
          </ol>
          <Caption>
            As cláusulas estruturais 1 a 13 são imutáveis em todos os planos. A personalização disponível ao assinante pago restringe-se ao texto da cláusula 6 e às descrições operacionais da cláusula 2. O download fica disponível por 5 anos após a conclusão.
          </Caption>
        </Card>

        {planoPago ? (
          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Personalização (plano pago)</CardTitle>
              <Button size="sm" variant={editando ? "ghost" : "secondary"} onClick={() => setEditando(!editando)}>
                {editando ? "Cancelar" : "Editar"}
              </Button>
            </div>
            {editando ? (
              <div className="space-y-3">
                <Field label="Descrição operacional da cláusula 2">
                  <Textarea value={desc2} onChange={(e) => setDesc2(e.target.value)} />
                </Field>
                <Field label="Texto da cláusula 6 — política de cancelamento">
                  <Textarea value={clausula6} onChange={(e) => setClausula6(e.target.value)} />
                </Field>
                <Button className="w-full" onClick={salvarPersonalizacao}>Salvar personalização</Button>
                <Caption>
                  Vedado introduzir sinal antecipado, cobrança prévia ou responsabilidade da plataforma. Se a alteração modificar escopo, data, valor ou condição, gere uma nova versão para novo aceite bilateral.
                </Caption>
              </div>
            ) : (
              <Caption>
                Você pode editar o texto da cláusula 6 (política de cancelamento) e as descrições operacionais da cláusula 2. As demais cláusulas são travadas.
              </Caption>
            )}
          </Card>
        ) : (
          <FixedNotice>
            Personalização de cláusulas é exclusiva de planos pagos. No plano gratuito, o acordo digital completo está disponível com os textos padrão.
          </FixedNotice>
        )}

        {acordo.historicoVersoes.length > 0 && (
          <Card className="space-y-3">
            <CardTitle>Versões anteriores</CardTitle>
            {acordo.historicoVersoes.map((v) => (
              <div key={`${v.versao}-${v.momento}`} className="rounded-lg border border-border p-3">
                <p className="text-sm font-semibold">Versão v{v.versao} · {dataHoraBR(v.momento)}</p>
                <p className="text-sm text-muted-foreground">Motivo: {v.motivo}</p>
                <div className="mt-2 grid gap-2 md:grid-cols-2">
                  <div className="rounded-md bg-surface p-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Escopo em v{v.versao}</p>
                    <ul className="text-sm text-muted-foreground">
                      {escopoLinhas(v.escopo).map((l) => <li key={l}>• {l}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-md bg-surface p-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Escopo atual (v{acordo.versao})</p>
                    <ul className="text-sm">
                      {escopoLinhas(acordo.escopo).map((l) => <li key={l}>• {l}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
            <Caption>Versões anteriores permanecem acessíveis às duas partes. Marcar itens na lista privada de tarefas não gera nova versão.</Caption>
          </Card>
        )}

        <Card className="space-y-2">
          <CardTitle>Datas e eventos do ciclo</CardTitle>
          <p className="text-sm">Criado pelo aceite bilateral: {dataHoraBR(acordo.criadoEm)}</p>
          {acordo.declaracaoConclusao.momento && <p className="text-sm">Conclusão declarada: {dataHoraBR(acordo.declaracaoConclusao.momento)}</p>}
          {acordo.cancelamento && <p className="text-sm">Cancelamento ({acordo.cancelamento.antesJanela ? "antes da janela" : "após início da janela"}): {dataHoraBR(acordo.cancelamento.momento)}</p>}
          <p className="text-sm text-muted-foreground">Sessão: {dataBR(acordo.data)} · janela registrada no acordo.</p>
        </Card>

        <section aria-label="Ações do acordo" className="grid gap-2">
          {!acordo.aceiteProfissional && (
            <Link href={`/aliada/acordo/${acordo.id}/aceite`}>
              <Button className="w-full">Aceite eletrônico (pendente da profissional)</Button>
            </Link>
          )}
          <ListRow href={`/aliada/atendimento/${acordo.id}`}>
            <span className="flex items-center gap-2 text-sm font-semibold"><FileText className="h-4 w-4 text-primary" aria-hidden /> Abrir atendimento</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          <ListRow href={`/aliada/acordo/${acordo.id}/nova-versao`}>
            <span className="text-sm font-semibold">Nova versão do acordo</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          <ListRow href={`/aliada/acordo/${acordo.id}/quitacao`}>
            <span className="text-sm font-semibold">Quitação declaratória {pagamento ? `· ${pagamento.estado === "confirmado_ambos" ? "confirmada por ambos" : "em andamento"}` : ""}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          <ListRow href={`/aliada/acordo/${acordo.id}/divergencia`}>
            <span className="text-sm font-semibold">Divergência declaratória</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          <ListRow href={`/aliada/acordo/${acordo.id}/nao-comparecimento`}>
            <span className="text-sm font-semibold">Não comparecimento</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          <ListRow href={`/aliada/checklist-acordo/${acordo.id}`}>
            <span className="text-sm font-semibold">Lista privada de tarefas do acordo</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          {conversa && (
            <ListRow href={`/aliada/conversa/${conversa.id}`}>
              <span className="text-sm font-semibold">Conversa com {contratante?.nomeExibicao ?? "contratante"}</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </ListRow>
          )}
          {!["cancelado_antes", "cancelado_janela", "nao_comparecimento", "avaliado"].includes(acordo.estado) && (
            <Button variant="danger" className="w-full" onClick={() => setCancelamentoAberto(true)}>
              Cancelar acordo
            </Button>
          )}
        </section>

        <Modal
          open={cancelamentoAberto}
          onClose={() => setCancelamentoAberto(false)}
          titulo="Cancelar acordo"
          actions={
            <>
              <Button variant="secondary" onClick={() => setCancelamentoAberto(false)}>Manter acordo</Button>
              <Button
                variant="danger"
                onClick={() => {
                  const momento = nowISO();
                  update("acordos", acordo.id, {
                    estado: antesDaJanela ? "cancelado_antes" : "cancelado_janela",
                    cancelamento: { por: "profissional", antesJanela: antesDaJanela, momento },
                  });
                  setCancelamentoAberto(false);
                  toast.sucesso(antesDaJanela ? "Acordo cancelado antes da sessão. O contato é ocultado em até 60 segundos." : "Cancelamento registrado após o início da janela.");
                }}
              >
                Confirmar cancelamento
              </Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">
            {antesDaJanela
              ? "Cancelamento antes da data da sessão: o estado fica Cancelado antes da sessão e nome completo e telefone voltam a ser ocultados da interface do contratante em até 60 segundos."
              : "Cancelamento depois do início da janela: o estado fica Cancelado após início da janela e o contato permanece pelo prazo padrão de 30 dias."}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            A política de cancelamento que vocês escreveram na cláusula 6 é aplicada entre as partes. A plataforma não cobra, não multa e não decide quem deve pagar.
          </p>
        </Modal>
    </div>
  );
}
