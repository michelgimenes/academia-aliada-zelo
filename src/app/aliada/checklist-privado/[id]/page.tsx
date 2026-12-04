"use client";

// A-17 — Lista privada de tarefas · Formato 2 (cliente próprio):
// mesma arquitetura de 4 seções, integralmente editável (adicionar/remover itens,
// editar rótulo de itens de nota), sem regra bilateral.
// Rótulo digitado só é aceito após filtro heurístico (credenciais, endereços, telefones).

import * as React from "react";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, ChecklistItemRow, ContextSessionHeader, Field, FixedNotice,
  Input, PendingMarksBadge, Segmented, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { bloquearCredencial, nowISO, uid } from "@/lib/utils";
import type { ChecklistItem } from "@/lib/types";
import { SECOES_CHECKLIST, escopoLinhas } from "@/components/aliada-blocos";
import { X } from "lucide-react";

type SecaoId = ChecklistItem["secao"];

function rotuloProibido(texto: string): string | null {
  if (bloquearCredencial(texto)) return "Rótulos não podem conter senhas, códigos, chaves ou instruções de acesso.";
  if (/\(?\d{2}\)?\s?9?\s?\d{4}-?\d{4}/.test(texto)) return "Rótulos não podem conter telefones. O contato fica na ficha do cliente.";
  if (/(rua|avenida|av\.|estrada|alameda|travessa)\s+\S+\s*,?\s*\d{2,5}/i.test(texto)) return "Rótulos não podem conter endereço. O endereço fica na ficha do cliente.";
  return null;
}

export default function ChecklistPrivadoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Lista do compromisso</ScreenTitle>
<Caption className="mt-1.5 mb-6">Sua lista pessoal para o compromisso — visível só para você.</Caption>
      <ChecklistPrivadoInner />
    </AppShell>
  );
}

function ChecklistPrivadoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const add = useApp((s) => s.add);
  const me = useProfissionalAtual();

  const compromisso = db.compromissos.find((c) => c.id === id && c.profissionalId === me?.id);
  if (!me || !compromisso) notFound();

  const cliente = db.carteira.find((c) => c.id === compromisso.clienteId);
  const gravado = db.checklistPrivado.find((c) => c.compromissoId === compromisso.id);

  // Lista básica derivada do escopo combinado quando ainda não existe lista gravada
  const observacoesCliente = cliente?.observacoes ?? "";
  const derivados = React.useMemo<ChecklistItem[]>(() => {
    const itens: ChecklistItem[] = [];
    if (observacoesCliente) itens.push({ id: uid("it"), descricao: observacoesCliente, secao: "alertas", marcado: false });
    for (const l of escopoLinhas(compromisso.escopo)) itens.push({ id: uid("it"), descricao: l, secao: "prioritarios", marcado: false });
    return itens;
  }, [observacoesCliente, compromisso.escopo]);

  const base: ChecklistItem[] = gravado?.itens ?? derivados;
  const [itens, setItens] = React.useState<ChecklistItem[]>(base);
  const [novaSecao, setNovaSecao] = React.useState<SecaoId>("prioritarios");
  const [novoTexto, setNovoTexto] = React.useState("");
  const [erroNovo, setErroNovo] = React.useState<string | null>(null);
  const [editandoId, setEditandoId] = React.useState<string | null>(null);
  const [textoEdicao, setTextoEdicao] = React.useState("");
  const [erroEdicao, setErroEdicao] = React.useState<string | null>(null);

  React.useEffect(() => {
    setItens(gravado?.itens ?? derivados);
  }, [gravado?.itens, derivados]);

  const pendentes = itens.filter((it) => {
    const original = base.find((b) => b.id === it.id);
    if (!original) return true;
    return original.marcado !== it.marcado || original.descricao !== it.descricao;
  }).length + (base.length !== itens.length ? Math.abs(itens.length - base.length) : 0);

  const alternar = (itemId: string) => {
    if (itens.find((it) => it.id === itemId)?.secao === "alertas") return;
    setItens((atual) => atual.map((it) => (it.id === itemId ? { ...it, marcado: !it.marcado } : it)));
  };

  const adicionar = () => {
    const texto = novoTexto.trim();
    if (!texto) return;
    const proibido = rotuloProibido(texto);
    if (proibido) { setErroNovo(proibido); return; }
    setErroNovo(null);
    setItens((atual) => [...atual, { id: uid("it"), descricao: texto, secao: novaSecao, marcado: false }]);
    setNovoTexto("");
  };

  const remover = (itemId: string) => {
    setItens((atual) => atual.filter((it) => it.id !== itemId));
  };

  const iniciarEdicao = (it: ChecklistItem) => {
    setEditandoId(it.id);
    setTextoEdicao(it.descricao);
    setErroEdicao(null);
  };

  const salvarEdicao = () => {
    const texto = textoEdicao.trim();
    if (!texto || !editandoId) { setEditandoId(null); return; }
    const proibido = rotuloProibido(texto);
    if (proibido) { setErroEdicao(proibido); return; }
    setErroEdicao(null);
    setItens((atual) => atual.map((it) => (it.id === editandoId ? { ...it, descricao: texto } : it)));
    setEditandoId(null);
  };

  const salvar = () => {
    const agora = nowISO();
    if (gravado) {
      update("checklistPrivado", gravado.id, { itens, ultimaGravacao: agora });
    } else {
      add("checklistPrivado", { compromissoId: compromisso.id, itens, ultimaGravacao: agora });
    }
    toast.sucesso("Lista salva e confirmada item a item.");
  };

  const porSecao = (secao: SecaoId) => itens.filter((it) => it.secao === secao);

  return (
    <>
      <ContextSessionHeader
        origem="Cliente próprio — fora do ZELO"
        cliente={cliente?.nomeCompleto ?? "Cliente próprio"}
        imovel={cliente ? `Ficha privada · ${cliente.bairro}` : "Ficha privada"}
      />

      <div className="space-y-4 pb-40">
        <Card className="space-y-2">
          <CardTitle>Escopo combinado com o cliente</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {escopoLinhas(compromisso.escopo).map((l) => <li key={l}>• {l}</li>)}
          </ul>
          <Caption>Esta lista é integralmente editável por você. Não existe regra bilateral: você organiza livremente.</Caption>
        </Card>

        {/* C134 [2.17.0] — marcação neutra aposentada: o acento base do kit (AD-52) cobre todos os cartões */}
        {SECOES_CHECKLIST.map((secao) => (
          <Card key={secao.id}>
            <div className="space-y-1">
              <CardTitle>{secao.titulo}</CardTitle>
              <Caption>{secao.ajuda}</Caption>
            </div>
            <div className="mt-2 divide-y divide-border">
              {porSecao(secao.id).map((it) => (
                <div key={it.id} className="space-y-1 py-1">
                  {editandoId === it.id ? (
                    <div className="space-y-2 p-2">
                      <Field label="Rótulo do item" error={erroEdicao ?? undefined}>
                        <Input value={textoEdicao} onChange={(e) => setTextoEdicao(e.target.value)} aria-label="Editar rótulo do item" />
                      </Field>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={salvarEdicao}>Salvar rótulo</Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditandoId(null)}>Cancelar</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <div className="min-w-0 flex-1">
                        <ChecklistItemRow item={{ id: it.id, descricao: it.descricao, secao: it.secao, marcado: it.marcado }} onToggle={() => alternar(it.id)} disabled={secao.id === "alertas"} />
                      </div>
                      <Button size="icon" variant="ghost" onClick={() => iniciarEdicao(it)} aria-label={`Editar rótulo de ${it.descricao}`}>
                        <span className="text-xs font-semibold">Aa</span>
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => remover(it.id)} aria-label={`Remover item ${it.descricao}`}>
                        <X className="h-4 w-4" aria-hidden />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
              {porSecao(secao.id).length === 0 && <p className="px-3 py-3 text-sm text-muted-foreground">Nenhum item nesta seção.</p>}
            </div>
          </Card>
        ))}

        <Card className="space-y-3">
          <CardTitle>Adicionar item</CardTitle>
          <Segmented
            value={novaSecao}
            onChange={(v) => setNovaSecao(v as SecaoId)}
            options={[
              { value: "alertas", label: "Alerta" },
              { value: "prioritarios", label: "Prioritário" },
              { value: "secundarios", label: "Secundário" },
              { value: "notas", label: "Nota" },
            ]}
          />
          <Field label="Rótulo do item" error={erroNovo ?? undefined} help="Não use credenciais, endereços ou telefones nos rótulos.">
            <Input value={novoTexto} onChange={(e) => setNovoTexto(e.target.value)} placeholder="Ex.: levar pá nova" aria-label="Rótulo do novo item" />
          </Field>
          <div className="flex items-center gap-3">
            <Button onClick={adicionar} disabled={!novoTexto.trim()}>Adicionar</Button>
          </div>
        </Card>

        <FixedNotice>
          Rótulos digitados só são aceitos após filtro de credenciais, endereços e telefones. Lista, marcações e notas ficam visíveis apenas para você e nunca são comparadas à base de contratantes do ZELO — mesmo quando os dados coincidem, não há alerta, sugestão de vínculo ou convite.
        </FixedNotice>

        {gravado?.ultimaGravacao && (
          <Caption>Última gravação confirmada: {new Date(gravado.ultimaGravacao).toLocaleString("pt-BR")}</Caption>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-14 z-30 lg:bottom-0">
        <PendingMarksBadge n={pendentes} />
        <div className="border-t border-border bg-elevated px-4 py-3 safe-bottom">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <Caption>{pendentes === 1 ? "1 alteração aguardando confirmação" : `${pendentes} alterações aguardando confirmação`}</Caption>
            <Button onClick={salvar} disabled={pendentes === 0}>Salvar</Button>
          </div>
        </div>
      </div>
    </>
  );
}
