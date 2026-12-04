"use client";

// A-55 — Relatórios (PRO): no LIVRE, rota inexistente (404 por ausência estrutural, AD-18).
// No plano pago: faturamento por período sobre acordos concluídos, com supressão
// estrutural em lote — apenas data, valor, primeiro nome e bairro. Zero logradouro,
// zero número, zero complemento, zero telefone no arquivo gerado.
import * as React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  EmptyState,
  FixedNotice,
  ScreenTitle,
  SectionTitle,
  Segmented,
  toast,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { baixarArquivo, extrairBairro } from "../_kit4b/compartilhado";
import { brl, dataBR } from "@/lib/utils";

type Periodo = "30" | "90" | "365";

export default function RelatoriosPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();
  const [periodo, setPeriodo] = React.useState<Periodo>("30");

  if (!pro) return null;
  const profissionalId = pro.id;

  // Relatório é recurso da assinatura paga (A-55 "PRO", AD-18): no LIVRE a rota
  // não existe — ausência estrutural, sem conteúdo oculto ou bloqueado.
  if (pro.plano.id === "livre") notFound();

  const limite = new Date();
  limite.setDate(limite.getDate() - Number(periodo));
  const limiteISO = limite.toISOString();

  const acordos = db.acordos
    .filter((a) => a.profissionalId === profissionalId && ["concluido", "avaliado"].includes(a.estado))
    .filter((a) => a.data >= limiteISO.slice(0, 10))
    .sort((a, b) => b.data.localeCompare(a.data));

  const linhas = acordos.map((a) => {
    const contratante = db.contratantes.find((c) => c.id === a.contratanteId);
    const imovel = db.imoveis.find((i) => i.id === a.imovelId);
    return {
      data: a.data,
      valorMin: a.valorTotalMin,
      valorMax: a.valorTotalMax,
      meioPagamento: a.meioPagamento,
      primeiroNome: contratante?.nomeCompleto.split(" ")[0] ?? "—",
      bairro: imovel ? extrairBairro(imovel.enderecoCompleto) : "—",
      // Supressão estrutural: logradouro, número, complemento e telefone não existem nesta consulta.
    };
  });

  const totalMin = acordos.reduce((acc, a) => acc + a.valorTotalMin, 0);
  const totalMax = acordos.reduce((acc, a) => acc + a.valorTotalMax, 0);

  function exportar() {
    baixarArquivo(`faturamento-${periodo}dias.json`, JSON.stringify({
      tipo: "Relatório de faturamento — exportação para contador",
      periodoDias: Number(periodo),
      geradoEm: new Date().toISOString(),
      nota: "Supressão aplicada: sem logradouro, número, complemento ou telefone em lote.",
      linhas,
      totalMin,
      totalMax,
    }, null, 2));
    toast.sucesso("Arquivo gerado com a supressão obrigatória de endereço e telefone em lote.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Relatórios</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Faturamento por período, sobre acordos concluídos. O valor do serviço circula direto entre as partes.</Caption>

      <Card>
        <div className="max-w-md">
          <Segmented<Periodo>
            value={periodo}
            onChange={setPeriodo}
            options={[
              { value: "30", label: "30 dias" },
              { value: "90", label: "90 dias" },
              { value: "365", label: "12 meses" },
            ]}
          />
        </div>
      </Card>

      <SectionTitle>Acordos concluídos no período</SectionTitle>
      {acordos.length === 0 ? (
        <EmptyState
          titulo="Nenhum acordo concluído neste período"
          texto="Acordos concluídos aparecem aqui com data, faixa de valor, primeiro nome do contratante e bairro."
        />
      ) : (
        <Card>
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Faturamento por período: data, valor, primeiro nome e bairro</caption>
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="py-2 pr-2 font-semibold">Data</th>
                  <th scope="col" className="py-2 pr-2 font-semibold">Valor</th>
                  <th scope="col" className="py-2 pr-2 font-semibold">Primeiro nome</th>
                  <th scope="col" className="py-2 font-semibold">Bairro</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map((l, i) => (
                  <tr key={`${l.data}-${i}`} className="border-b border-border/60">
                    <td className="py-2 pr-2">{dataBR(l.data)}</td>
                    <td className="py-2 pr-2 font-semibold">{brl(l.valorMin)} – {brl(l.valorMax)}</td>
                    <td className="py-2 pr-2">{l.primeiroNome}</td>
                    <td className="py-2">{l.bairro}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td className="py-2 pr-2 font-semibold">Total</td>
                  <td className="py-2 pr-2 font-semibold">{brl(totalMin)} – {brl(totalMax)}</td>
                  <td className="py-2" colSpan={2}>
                    <Caption>{acordos.length} acordo{acordos.length > 1 ? "s" : ""} concluído{acordos.length > 1 ? "s" : ""}</Caption>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      )}

      <FixedNotice>
        A supressão é aplicada antes da geração do arquivo: logradouro, número do imóvel, complemento e telefone não
        existem nesta consulta, em nenhum formato ou filtro. O acesso individual ao endereço de cada acordo segue
        disponível na tela do acordo, enquanto necessário à execução.
      </FixedNotice>

      <div>
        <Button onClick={exportar} disabled={acordos.length === 0}>Exportar para contador</Button>
      </div>
    </div>
  );
}
