"use client";

// A-49 — Nível e selos: nível atual com LevelContainer, tabela de níveis e a
// conferência documental como atributo independente, motivo quando a atribuição
// foi manual, aviso de perda de mérito com 15 dias. Zero rebaixamento por
// decurso de prazo em qualquer texto ou ação.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  DocumentSeal,
  FactualLabel,
  FixedNotice,
  LevelContainer,
  ScreenTitle,
  SectionTitle,
  toast,
} from "@/components/kit";
import { K, rotuloFactual } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";

export default function NivelPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();
  const db = useApp((s) => s.db);

  if (!pro) return null;

  function explicarSelo() {
    toast.info(
      "O selo de conferência documental confirma apenas a validação estática do documento com a foto de rosto: não há checagem de antecedentes, não há biometria, não há conferência de idoneidade de terceiros e não há garantia de conduta futura."
    );
  }

  const elegivelConferencia = pro.plano.id === "pro_anual" && pro.plano.primeiraCobrancaConfirmada;

  return (
    <div className="space-y-4">
      <ScreenTitle>Nível e selos</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Nível de destaque e conferência documental são atributos independentes: um não altera o outro.</Caption>

      <LevelContainer nivel={pro.nivel}>
        <p className="font-heading text-lg font-semibold">Nível {pro.nivel}</p>
        <p className="text-sm text-muted-foreground">
          {pro.nivel === 3
            ? "Destaque Premium — assinatura paga somada a critério objetivo de mérito ou atribuição manual auditada."
            : pro.nivel === 2
              ? "Profissional PRO — assinatura paga ativa com pagamento confirmado."
              : "Padrão — cadastro básico validado, sem assinatura ativa."}
        </p>
        {pro.nivel === 3 && (
          <p className="mt-2 rounded-lg border border-border bg-surface p-3 text-sm">
            <strong>Motivo registrado:</strong> {pro.nivelMotivo ?? "critério objetivo de mérito ou atribuição manual auditada."}
          </p>
        )}
      </LevelContainer>

      <Card>
        <CardTitle>Tabela de níveis</CardTitle>
        <div className="mt-3 space-y-2">
          {[
            { n: 1, nome: "Padrão", condicao: "Cadastro básico validado, sem assinatura ativa" },
            { n: 2, nome: "Profissional PRO", condicao: "Assinatura paga ativa, mensal ou anual, com pagamento confirmado" },
            { n: 3, nome: "Destaque Premium", condicao: "Assinatura paga somada a critério objetivo de mérito ou atribuição manual auditada" },
          ].map((l) => (
            <div key={l.n} className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 ${pro.nivel === l.n ? "border-primary bg-primary-soft" : "border-border bg-surface"}`}>
              <div>
                <p className="text-sm font-semibold">
                  Nível {l.n} · {l.nome}
                  {pro.nivel === l.n && <span className="ml-2 text-xs font-bold text-primary-texto">Seu nível</span>}
                </p>
                <p className="text-xs text-muted-foreground">{l.condicao}</p>
              </div>
            </div>
          ))}
        </div>
        <Caption className="mt-2">
          O Nível 3 não é plano comercial separado: é destaque por mérito ou parceria, sempre com motivo registrado em
          trilha auditada.
        </Caption>
      </Card>

      <SectionTitle>Conferência documental — atributo independente</SectionTitle>
      <Card>
        <div className="flex flex-wrap items-center gap-3">
          {pro.conferencia === "conferida" ? <DocumentSeal /> : <FactualLabel estado={pro.conferencia} />}
          <Button variant="ghost" onClick={explicarSelo}>O que o selo significa (um toque)</Button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{rotuloFactual(pro.conferencia)}</p>
        <Caption className="mt-2">
          Pagar não altera o estado de conferência; conferir documento não altera o nível. Um assinante mensal é Nível 2
          sem selo; um assinante anual com conferência concluída é Nível 2 com selo.
        </Caption>
        {elegivelConferencia ? (
          <div className="mt-3">
            <Link href="/aliada/conferencia">
              <Button variant="secondary">Ir para a conferência documental</Button>
            </Link>
          </div>
        ) : (
          <div className="mt-3">
            <Link href="/aliada/assinatura">
              <Button variant="secondary">Ver assinatura</Button>
            </Link>
          </div>
        )}
      </Card>

      {db.trilha.some((t) => t.alvo.includes(pro.nomeExibicao) || t.alvo.includes(pro.id)) && (
        <Card>
          <CardTitle>Registros de alteração de nível (trilha auditada)</CardTitle>
          <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
            {db.trilha
              .filter((t) => t.alvo.includes(pro.nomeExibicao) || t.alvo.includes(pro.id))
              .map((t) => (
                <li key={t.id} className="rounded-lg border border-border bg-surface p-3">
                  {t.estadoAnterior} → {t.estadoNovo} · {t.motivo} · {t.dataHora}
                </li>
              ))}
          </ul>
        </Card>
      )}

      <FixedNotice>
        A perda do critério de mérito é comunicada com antecedência mínima de {K.avisoPerdaMeritoDias} dias, em texto
        neutro. Nenhum selo possui prazo de validade: não existe rebaixamento, ocultação de selo, perda de posição ou
        redução de visibilidade por decurso de prazo, de qualquer natureza.
      </FixedNotice>
    </div>
  );
}
