"use client";

// A-37a (definida por AD-13) — Faixas de valores: publicação e edição das faixas
// por serviço declarado e porte. O PRD define "faixas de preço editáveis" (Parte 2)
// e o Documento UI/UX não tinha tela correspondente — omissão corrigida aqui.
// Porte: bloco A usa p1–p5 (faixas de área); bloco E usa valor único.
// Nenhum preço é sugerido pela plataforma: só a profissional define.
import * as React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, ConfirmDanger, DualMoneyRange, EmptyState,
  Field, ScreenTitle, Select, toast,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { cat, FAIXAS_PORTE } from "@/lib/catalog";
import { brl } from "@/lib/utils";
import type { Profissional } from "@/lib/types";
import { Trash2 } from "lucide-react";

export default function FaixasPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

// Serviços que a profissional declara fazer (blocos A e E — os que recebem faixa)
function servicosFaz(pro: Profissional): { codigo: string; nome: string; bloco: string }[] {
  return Object.entries(pro.servicos)
    .filter(([, v]) => v === "faz")
    .map(([codigo]) => ({ codigo, nome: cat(codigo)?.nome ?? codigo, bloco: cat(codigo)?.bloco ?? "" }))
    .filter((s) => s.bloco === "A" || s.bloco === "E");
}

function nomePorte(codigo: string): string {
  if (codigo === "unico") return "Valor único";
  return FAIXAS_PORTE.find((p) => p.codigo === codigo)?.nome ?? codigo;
}

function Conteudo() {
  const pro = useProfissionalAtual();
  const update = useApp((s) => s.update);

  const [servico, setServico] = React.useState("");
  const [porte, setPorte] = React.useState("unico");
  const [min, setMin] = React.useState(0);
  const [max, setMax] = React.useState(0);
  const [removendo, setRemovendo] = React.useState<number | null>(null);

  if (!pro) notFound();
  const proN = pro;
  const meus = servicosFaz(proN);

  const opcoesServico = meus.map((s) => ({ value: s.codigo, label: s.nome }));
  const servicoEscolhido = meus.find((s) => s.codigo === servico);
  const opcoesPorte =
    servicoEscolhido?.bloco === "A"
      ? FAIXAS_PORTE.map((p) => ({ value: p.codigo, label: p.nome }))
      : [{ value: "unico", label: "Valor único" }];

  const mudarServico = (codigo: string) => {
    setServico(codigo);
    const bloco = meus.find((s) => s.codigo === codigo)?.bloco;
    setPorte(bloco === "A" ? "p1" : "unico");
  };

  function adicionar() {
    if (!servico) { toast.erro("Escolha o serviço."); return; }
    if (!(min > 0) || !(max >= min)) {
      toast.erro("Informe mínimo e máximo: máximo precisa ser maior ou igual ao mínimo, e maior que zero.");
      return;
    }
    if (proN.faixas.some((f) => f.servico === servico && f.porte === porte)) {
      toast.erro("Já existe faixa publicada para este serviço e porte. Remova a existente para substituir.");
      return;
    }
    update("profissionais", proN.id, {
      faixas: [...proN.faixas, { servico, porte, min, max }],
    });
    toast.sucesso("Faixa publicada no seu perfil público.");
    setServico("");
    setPorte("unico");
    setMin(0);
    setMax(0);
  }

  function remover() {
    if (removendo === null) return;
    update("profissionais", proN.id, { faixas: proN.faixas.filter((_, i) => i !== removendo) });
    setRemovendo(null);
    toast.sucesso("Faixa removida do perfil público.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Faixas de valores</ScreenTitle>
      <Caption className="mt-1.5 mb-6">
        Sua precificação em faixas definidas por você. Nenhum preço é sugerido pela plataforma e nenhum valor é
        imposto. O contratante sempre vê: “Estimativa baseada nas faixas publicadas pela profissional. O valor final é
        combinado entre vocês após o pedido completo.”
      </Caption>

      <Card>
        <CardTitle>Faixas publicadas</CardTitle>
        <div className="mt-3">
          {proN.faixas.length === 0 ? (
            <EmptyState
              titulo="Nenhuma faixa publicada"
              texto="Publique ao menos uma faixa para completar o bloco “Faixas publicadas” do perfil. Você publica só para os serviços que declara fazer."
            />
          ) : (
            <ul className="space-y-2">
              {proN.faixas.map((f, i) => (
                <li
                  key={`${f.servico}-${f.porte}-${i}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{cat(f.servico)?.nome ?? f.servico}</p>
                    <p className="text-xs text-muted-foreground">{nomePorte(f.porte)}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">{brl(f.min)} – {brl(f.max)}</p>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remover faixa de ${cat(f.servico)?.nome ?? f.servico}, ${nomePorte(f.porte)}`}
                    onClick={() => setRemovendo(i)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      <Card>
        <CardTitle>Publicar nova faixa</CardTitle>
        {meus.length === 0 ? (
          <Caption className="mt-2">
            Você ainda não declarou nenhum serviço do bloco A (limpeza) ou E (adicionais). Declare em
            Serviços e capacidades para poder publicar faixas.
          </Caption>
        ) : (
          <div className="mt-3 space-y-3">
            <Field label="Serviço">
              <Select
                value={servico}
                onChange={(e) => mudarServico(e.target.value)}
                placeholder="Escolha o serviço"
                options={opcoesServico}
              />
            </Field>
            <Field label="Porte" help={servicoEscolhido?.bloco === "A" ? "Faixas de área do imóvel, iguais às da busca." : "Serviços adicionais usam valor único."}>
              <Select value={porte} onChange={(e) => setPorte(e.target.value)} options={opcoesPorte} />
            </Field>
            <DualMoneyRange
              min={min}
              max={max}
              onMin={(v) => setMin(v ?? 0)}
              onMax={(v) => setMax(v ?? 0)}
              labelMin="Mínimo (R$)"
              labelMax="Máximo (R$)"
            />
            <div className="flex flex-wrap gap-2">
              <Button onClick={adicionar}>Publicar faixa</Button>
              <Button
                variant="tertiary"
                onClick={() => { setServico(""); setPorte("unico"); setMin(0); setMax(0); }}
              >
                Limpar
              </Button>
            </div>
          </div>
        )}
      </Card>

      <ConfirmDanger
        open={removendo !== null}
        onClose={() => setRemovendo(null)}
        onConfirm={remover}
        titulo="Remover faixa publicada"
        texto="A faixa deixa de aparecer no seu perfil público e nas estimativas. Acordos já confirmados não são afetados."
        botaoConfirmar="Remover"
      />
    </div>
  );
}
