"use client";

// Z-conta — Meu perfil (contratante). Edição de nome de exibição, telefone,
// forma de pagamento habitual, preferência de insumos e convivência com
// crianças/idosos. CPF sempre mascarado; PJ exibe razão social e CNPJ mascarado.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Field, Input, Select, ToggleDeclaracao, toast , Skeleton } from "@/components/kit";
import { useApp, useContratanteAtual } from "@/lib/store";
import { mascararChave, maskTelefone, formatarCPF } from "@/lib/utils";

export default function PerfilPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  const [nomeExibicao, setNomeExibicao] = React.useState(contratante?.nomeExibicao ?? "");
  const [telefone, setTelefone] = React.useState(contratante?.telefone ?? "");
  const [formaPagamento, setFormaPagamento] = React.useState(contratante?.formaPagamentoHabitual ?? "Pix");
  const [insumos, setInsumos] = React.useState(contratante?.insumosPref ?? "tanto_faz");
  const [criancas, setCriancas] = React.useState(contratante?.convivenciaCriancaIdoso ?? false);

  React.useEffect(() => {
    if (contratante && !nomeExibicao) setNomeExibicao(contratante.nomeExibicao);
    // prefill único na hidratação
  }, [contratante?.id, contratante, nomeExibicao]);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const salvar = () => {
    if (!nomeExibicao.trim()) {
      toast.erro("Informe o nome de exibição.");
      return;
    }
    const patch: Record<string, unknown> = {
      nomeExibicao: nomeExibicao.trim(),
      telefone,
      formaPagamentoHabitual: formaPagamento,
      insumosPref: insumos,
      convivenciaCriancaIdoso: criancas,
    };
    update("contratantes", contratante.id, patch);
    update("users", contratante.id, patch);
    toast.sucesso("Perfil atualizado.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Meu perfil</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Estes dados identificam você nas conversas e nos acordos. Nada é publicado em perfis públicos.</Caption>
        </div>

        <Card className="space-y-3">
          <CardTitle>Identificação</CardTitle>
          <div>
            <p className="text-sm font-semibold">Nome completo</p>
            <p className="text-sm text-muted-foreground">{contratante.nomeCompleto}</p>
          </div>
          <Field label="Nome de exibição" help="É assim que você aparece nas conversas, nos acordos e nas avaliações.">
            <Input value={nomeExibicao} onChange={(e) => setNomeExibicao(e.target.value)} />
          </Field>
          <Field label="Telefone">
            <Input value={telefone} onChange={(e) => setTelefone(maskTelefone(e.target.value))} inputMode="tel" placeholder="(00) 00000-0000" />
          </Field>
          <div>
            <p className="text-sm font-semibold">Cadastro com formato de CPF validado</p>
            <p className="text-sm text-muted-foreground">{formatarCPF(contratante.cpf)}</p>
            <Caption>O número completo aparece só nas telas da sua própria conta e nunca é compartilhado com profissionais — para elas e para as outras partes ele é sempre mascarado.</Caption>
          </div>
          {contratante.tipoPessoa === "pj" && (
            <div>
              <p className="text-sm font-semibold">Razão social</p>
              <p className="text-sm text-muted-foreground">{contratante.razaoSocial ?? "—"}</p>
              <p className="text-sm font-semibold mt-2">CNPJ</p>
              <p className="text-sm text-muted-foreground">{mascararChave(contratante.cnpjEmpresa ?? "")}</p>
            </div>
          )}
        </Card>

        <Card className="space-y-3">
          <CardTitle>Preferências de pedido</CardTitle>
          <Field label="Forma de pagamento habitual" help="Referência para a conversa. A plataforma não custodia valores.">
            <Select
              value={formaPagamento}
              onChange={(e) => setFormaPagamento(e.target.value)}
              options={[
                { value: "Pix", label: "Pix" },
                { value: "Dinheiro", label: "Dinheiro" },
                { value: "Transferência", label: "Transferência" },
                { value: "Maquininha", label: "Maquininha" },
                { value: "Combinar", label: "Combinar com a profissional" },
              ]}
            />
          </Field>
          <Field label="Insumos — quem fornece de hábito">
            <Select
              value={insumos}
              onChange={(e) => setInsumos(e.target.value as typeof insumos)}
              options={[
                { value: "contratante", label: "Eu forneço os produtos" },
                { value: "profissional", label: "A profissional leva" },
                { value: "tanto_faz", label: "Combinar a cada pedido" },
              ]}
            />
          </Field>
          <ToggleDeclaracao
            checked={criancas}
            onChange={setCriancas}
            titulo="Habitualmente há crianças ou idosos no imóvel"
            texto="Quando marcado, os pedidos avisam a profissional para combinarem antes — sem bloquear ninguém."
          />
        </Card>

        <Button onClick={salvar}>Salvar alterações</Button>
        <Caption>E-mail, cidade e termo de aceite ficam nas telas próprias da conta. Dados de saúde, acompanhantes e credenciais de acesso não são coletados pela plataforma.</Caption>
      </div>
    </AppShell>
  );
}
