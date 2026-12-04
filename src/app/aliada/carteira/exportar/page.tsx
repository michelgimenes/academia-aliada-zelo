"use client";

// A-27 — Exportação da carteira em duas versões, com escolha obrigatória.
// Completa: dados da profissional para uso próprio (clientes próprios por integralmente;
// clientes da plataforma sem endereço/telefone, vedada exportação em lote desses dados).
// Minimizada: sem telefone e sem endereço de nenhum cliente — para contador ou planilha.
import * as React from "react";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  EmptyState,
  FixedNotice,
  ScreenTitle,
  toast,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { baixarArquivo, ROTULO_ORIGEM } from "../../_kit4b/compartilhado";

type Modo = null | "completa" | "minimizada";

export default function ExportarCarteiraPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();
  const [modo, setModo] = React.useState<Modo>(null);

  if (!pro) return null;
  const clientes = db.carteira.filter((c) => c.profissionalId === pro.id);

  function primeiroNome(nome: string) {
    return nome.split(" ")[0];
  }

  function exportar() {
    if (modo === "completa") {
      const conteudo = clientes.map((c) => {
        const proprio = c.origem === "proprio";
        return {
          nome: c.nomeCompleto,
          origem: ROTULO_ORIGEM[c.origem],
          preferido: c.preferido,
          bairro: c.bairro,
          // Cliente próprio: dados integralmente seus (inclui contato e endereço privado).
          // Cliente da plataforma: contato e endereço são suprimidos em lote por regra de privacidade.
          telefone: proprio ? c.telefone : undefined,
          endereco: proprio ? c.endereco : undefined,
          observacoes: c.observacoes,
          arquivado: c.arquivado,
          arquivadoEm: c.arquivadoEm,
          criadoEm: c.criadoEm,
        };
      });
      baixarArquivo("carteira-completa.json", JSON.stringify({
        tipo: "Carteira — visão da profissional (uso próprio)",
        exportadoEm: new Date().toISOString(),
        clientes: conteudo,
      }, null, 2));
    } else if (modo === "minimizada") {
      const conteudo = clientes.map((c) => ({
        primeiroNome: primeiroNome(c.nomeCompleto),
        origem: ROTULO_ORIGEM[c.origem],
        bairro: c.bairro,
        preferido: c.preferido,
        arquivado: c.arquivado,
      }));
      baixarArquivo("carteira-minimizada.json", JSON.stringify({
        tipo: "Carteira — versão minimizada para contador ou planilha (sem telefone e sem endereço)",
        exportadoEm: new Date().toISOString(),
        clientes: conteudo,
      }, null, 2));
    } else {
      return;
    }
    toast.sucesso("Arquivo gerado com registro da exportação.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Exportar carteira</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Escolha uma das duas versões antes de gerar o arquivo. A escolha é obrigatória.</Caption>

      {clientes.length === 0 ? (
        <EmptyState titulo="Carteira vazia" texto="Cadastre clientes para gerar arquivos de exportação." />
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            <Card highlight={modo === "completa" ? "primary" : "none"}>
              <CardTitle>Visão da profissional (completa)</CardTitle>
              <Caption className="mt-1">
                Para uso próprio. Inclui observações, marcação de preferido e situação de arquivo. Clientes próprios
                entram integralmente, com telefone e endereço privado, porque esses dados são seus.
              </Caption>
              <Caption className="mt-2">
                Clientes do ZELO e captados pelo seu link entram sem telefone e sem endereço: endereços residenciais
                de contratantes não são exportáveis em lote em nenhuma superfície.
              </Caption>
              <div className="mt-3">
                <Button variant={modo === "completa" ? "primary" : "secondary"} onClick={() => setModo("completa")}>
                  {modo === "completa" ? "Selecionada" : "Selecionar versão completa"}
                </Button>
              </div>
            </Card>

            <Card highlight={modo === "minimizada" ? "primary" : "none"}>
              <CardTitle>Versão minimizada (contador ou planilha)</CardTitle>
              <Caption className="mt-1">
                Sem telefone e sem endereço de nenhum cliente. Contém primeiro nome, bairro, origem, preferido e
                situação de arquivo — o suficiente para organização financeira ou planilha de gestão.
              </Caption>
              <div className="mt-3">
                <Button variant={modo === "minimizada" ? "primary" : "secondary"} onClick={() => setModo("minimizada")}>
                  {modo === "minimizada" ? "Selecionada" : "Selecionar versão minimizada"}
                </Button>
              </div>
            </Card>
          </div>

          <FixedNotice>
            Sem versão escolhida, nenhum arquivo é gerado. Toda exportação fica registrada com data e hora, e os dados
            permanecem na sua conta inalterados.
          </FixedNotice>

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={exportar} disabled={modo === null}>Gerar arquivo</Button>
            <Caption>{clientes.length} {clientes.length === 1 ? "cliente incluído" : "clientes incluídos"} no arquivo.</Caption>
          </div>
        </>
      )}
    </div>
  );
}
