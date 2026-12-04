"use client";

// A-28 — Exportação de dados da conta em um toque, sem custo, em qualquer plano.
// Gera JSON com o Painel de Autonomia (declarações), perfil, acordos e orçamentos.
import * as React from "react";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  FixedNotice,
  ScreenTitle,
  toast,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { baixarArquivo } from "../_kit4b/compartilhado";
import { BLOCOS_AUTONOMIA } from "../_kit4b/autonomia-blocos";
import { dataHoraBR, nowISO } from "@/lib/utils";

export default function ExportarDadosPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const pro = useProfissionalAtual();

  if (!pro) return null;
  const profissionalId = pro.id;

  function exportar() {
    const acordos = db.acordos.filter((a) => a.profissionalId === profissionalId);
    const orcamentos = db.orcamentos.filter((o) => o.profissionalId === profissionalId);
    // C108 — §1844 (exportação integral dos próprios dados) e §1885/§2130 (clientes próprios
    // entram integralmente, inclusive endereço privado, com registro da exportação).
    const carteira = db.carteira.filter((c) => c.profissionalId === profissionalId);
    const compromissos = db.compromissos.filter((c) => c.profissionalId === profissionalId);
    const listasPrivadas = db.checklistPrivado.filter((l) => compromissos.some((c) => c.id === l.compromissoId));
    const atual = useApp.getState().db.profissionais.find((p) => p.id === profissionalId);
    if (!atual) return;
    const { senha: _senha, ...perfil } = atual;
    void _senha;
    const conteudo = {
      tipo: "Exportação de dados da conta — ALIADA",
      geradoEm: new Date().toISOString(),
      painelAutonomia: {
        descricao: "Declarações do artefato de autonomia. Contagens de solicitação não entram nesta exportação.",
        blocos: BLOCOS_AUTONOMIA.map((b, i) => ({ numero: i + 1, texto: b })),
      },
      perfil,
      carteira,
      agenda: { compromissos, listasPrivadas },
      acordos,
      orcamentos,
    };
    // §1885/§2130 — registro da exportação: append-only na trilha de ações, guarda de 5 anos.
    add("trilha", {
      autor: atual.nomeExibicao,
      dataHora: nowISO(),
      origemRede: "navegador da própria conta",
      alvo: "Exportação de dados da conta (JSON)",
      estadoAnterior: "—",
      estadoNovo: `arquivo gerado com ${carteira.length} cliente(s) próprio(s), ${orcamentos.length} orçamento(s) e ${acordos.length} acordo(s)`,
      motivo: "Direito de exportação em qualquer plano, sem custo; clientes próprios integrais",
    });
    baixarArquivo("dados-aliada.json", JSON.stringify(conteudo, null, 2));
    toast.sucesso("Arquivo dados-aliada.json gerado em um toque, sem custo.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Exportação de dados</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Baixar em um toque, em qualquer plano, sem custo. O arquivo é gerado no seu aparelho.</Caption>

      <Card highlight="primary">
        <CardTitle>O que vem no arquivo</CardTitle>
        <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
          <li>Painel de Autonomia: as declarações do artefato de cinco anos</li>
          <li>Seu perfil completo, exceto senha</li>
          <li>Carteira de clientes próprios, integralmente — inclusive endereço privado e observações, porque são seus</li>
          <li>Agenda: compromissos com clientes próprios e suas listas de tarefas privadas</li>
          <li>Acordos registrados com você</li>
          <li>Orçamentos salvos, com regime, faixas e diferenças</li>
        </ul>
        <div className="mt-4">
          <Button onClick={exportar}>Exportar meus dados</Button>
        </div>
      </Card>

      <FixedNotice>
        A exportação é um direito seu em qualquer plano. Arquivos de clientes do ZELO em lote não incluem endereço,
        número, complemento ou telefone; dados de clientes próprios entram integralmente, porque são seus.
      </FixedNotice>

      <Card>
        <Caption>Última geração: esta sessão, {dataHoraBR(new Date().toISOString())}.</Caption>
      </Card>
    </div>
  );
}
