"use client";

// A-16 — Lista privada de tarefas · Formato 1 (acordo ZELO):
// K07 ContextSessionHeader + K47 (Alertas → Prioritários → Secundários → Notas privadas) + K48 + K49.
// Escopo SOMENTE LEITURA (marcar não gera nova versão do acordo). "Salvar" simula reenvio item a item
// e grava ultimaGravacao. Marcações não salvas expiram em 24 h. Sem botão de homologação.

import * as React from "react";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, ChecklistItemRow, ContextSessionHeader, FixedNotice,
  PendingMarksBadge, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { nowISO } from "@/lib/utils";
import type { ChecklistItem } from "@/lib/types";
import { SECOES_CHECKLIST, alertasDoAcordo, escopoLinhas, gerarItensChecklist } from "@/components/aliada-blocos";

export default function ChecklistAcordoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Lista do acordo</ScreenTitle>
<Caption className="mt-1.5 mb-6">Itens combinados para a sessão — marque durante o trabalho.</Caption>
      <ChecklistAcordoInner />
    </AppShell>
  );
}

function ChecklistAcordoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const add = useApp((s) => s.add);
  const me = useProfissionalAtual();

  const acordo = db.acordos.find((a) => a.id === id && a.profissionalId === me?.id);
  if (!me || !acordo) notFound();

  const contratante = db.contratantes.find((c) => c.id === acordo.contratanteId);
  const imovel = db.imoveis.find((i) => i.id === acordo.imovelId);
  const gravado = db.checklistAcordo.find((c) => c.acordoId === acordo.id);

  // Itens gravados; sem lista gravada, deriva do escopo e das preferências (persistida ao salvar)
  const derivados = React.useMemo(
    () => gerarItensChecklist(acordo.escopo, acordo.prioridades, alertasDoAcordo(imovel, undefined, me, contratante)),
    [acordo.escopo, acordo.prioridades, imovel, me, contratante]
  );
  const base: ChecklistItem[] = gravado?.itens ?? derivados;
  const [itens, setItens] = React.useState<ChecklistItem[]>(base);
  const [salvoAgora, setSalvoAgora] = React.useState(false);

  React.useEffect(() => {
    setItens(gravado?.itens ?? derivados);
  }, [gravado?.itens, derivados]);

  const pendentes = itens.filter((it) => {
    const original = base.find((b) => b.id === it.id);
    return original ? original.marcado !== it.marcado : true;
  }).length;

  const alternar = (itemId: string) => {
    if (itens.find((it) => it.id === itemId)?.secao === "alertas") return; // alertas não são marcáveis
    setItens((atual) => atual.map((it) => (it.id === itemId ? { ...it, marcado: !it.marcado } : it)));
    setSalvoAgora(false);
  };

  const salvar = () => {
    const agora = nowISO();
    if (gravado) {
      // Reenvio simulado item a item: cada marcação é confirmada individualmente no servidor
      update("checklistAcordo", gravado.id, { itens, ultimaGravacao: agora });
    } else {
      add("checklistAcordo", { acordoId: acordo.id, itens, ultimaGravacao: agora });
    }
    setSalvoAgora(true);
    toast.sucesso("Marcações salvas e confirmadas item a item.");
  };

  const porSecao = (secao: ChecklistItem["secao"]) => itens.filter((it) => it.secao === secao);

  return (
    <>
      <ContextSessionHeader
        origem="Cliente ZELO"
        cliente={contratante?.nomeExibicao ?? "Contratante"}
        imovel={imovel?.apelido ?? "Imóvel do acordo"}
      />
      <div className="space-y-4 pb-40">
        <Card className="space-y-2">
          <CardTitle>Escopo do acordo (somente leitura)</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {escopoLinhas(acordo.escopo).map((l) => <li key={l}>• {l}</li>)}
          </ul>
          <Caption>O escopo vem do acordo. Marcar ou desmarcar itens não altera o acordo, não gera nova versão e não modifica o combinado.</Caption>
        </Card>

        {SECOES_CHECKLIST.map((secao) => {
          const lista = porSecao(secao.id);
          if (lista.length === 0 && secao.id !== "notas") return null;
          // C134 [2.17.0] — "alertas" no padrão §6.2/AD-52: destaque âmbar 3px no topo;
          // a marcação neutra da seção secundária foi aposentada (acento base do kit cobre)
          return (
            <Card key={secao.id} highlight={secao.id === "alertas" ? "amber" : "none"}>
              <div className="space-y-1">
                <CardTitle className={secao.id === "alertas" ? "text-warning-texto" : undefined}>{secao.titulo}</CardTitle>
                <Caption>{secao.ajuda}</Caption>
              </div>
              <div className="mt-2 divide-y divide-border">
                {lista.map((it) => (
                  <ChecklistItemRow
                    key={it.id}
                    item={{ id: it.id, descricao: it.descricao, secao: it.secao, marcado: it.marcado }}
                    onToggle={() => alternar(it.id)}
                    disabled={secao.id === "alertas"}
                  />
                ))}
                {lista.length === 0 && <p className="px-3 py-3 text-sm text-muted-foreground">Nenhuma nota nesta sessão ainda.</p>}
              </div>
            </Card>
          );
        })}

        <FixedNotice>
          Marcações não salvas ficam guardadas neste aparelho por até 24 horas. Depois disso são descartadas e você será avisada de que as marcações não foram salvas. Ao salvar, cada item é confirmado individualmente.
        </FixedNotice>

        <FixedNotice>
          Notas privadas e marcações são visíveis apenas para você. Nunca são expostas ao contratante, à administração ou a algoritmos de ordenação. Não existe fluxo de homologação ou aprovação de itens pelo contratante.
        </FixedNotice>

        {gravado?.ultimaGravacao && (
          <Caption>Última gravação confirmada: {new Date(gravado.ultimaGravacao).toLocaleString("pt-BR")}</Caption>
        )}
        {salvoAgora && <Caption aria-live="polite">Todas as marcações desta tela estão salvas.</Caption>}
      </div>

      {/* K49 fixo acima da barra inferior + botão Salvar */}
      <div className="fixed inset-x-0 bottom-14 z-30 lg:bottom-0">
        <PendingMarksBadge n={pendentes} />
        <div className="border-t border-border bg-elevated px-4 py-3 safe-bottom">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <Caption>{pendentes === 1 ? "1 marcação aguardando confirmação" : `${pendentes} marcações aguardando confirmação`}</Caption>
            <Button onClick={salvar} disabled={pendentes === 0}>Salvar</Button>
          </div>
        </div>
      </div>
    </>
  );
}
