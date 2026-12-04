"use client";

// Z-03 — Ficha completa do imóvel (§66.1), editável, com desativação via ConfirmDanger.
// A ficha completa nunca contém campo de instrução de acesso, senha, código, chave,
// trinca ou foto do imóvel (ausência estrutural §4/§66).
import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Card, CardTitle, Caption, Button, StatusPill, ConfirmDanger, toast, ScreenTitle } from "@/components/kit";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataBR } from "@/lib/utils";
import { ImovelForm, imovelParaForm, validarImovel, type ImovelFormDados } from "@/app/zelo/_components/imovel-form";

export default function FichaImovelPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();
  const [confirmarDesativar, setConfirmarDesativar] = React.useState(false);

  const imovel = db.imoveis.find((i) => i.id === params?.id);

  const [dados, setDados] = React.useState<ImovelFormDados | null>(null);
  const [erros, setErros] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (imovel && !dados) setDados(imovelParaForm(imovel));
    // carrega uma vez por imóvel
  }, [params?.id, imovel?.id, imovel, dados]);

  if (!imovel || (contratante && imovel.contratanteId !== contratante.id)) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Ficha do imóvel</ScreenTitle>
        <Card className="space-y-3">
          <CardTitle>Imóvel não encontrado</CardTitle>
          <Caption>Este imóvel não existe ou pertence a outra conta.</Caption>
          <Button variant="secondary" onClick={() => router.push("/zelo/imoveis")}>Voltar aos imóveis</Button>
        </Card>
      </AppShell>
    );
  }

  if (!dados) return null;

  const salvar = () => {
    const v = validarImovel(dados);
    setErros(v);
    if (Object.keys(v).length > 0) {
      toast.erro("Corrija os campos destacados antes de salvar.");
      return;
    }
    update("imoveis", imovel.id, { ...dados });
    toast.sucesso("Ficha atualizada.");
  };

  const desativar = () => {
    update("imoveis", imovel.id, { ativo: false });
    setConfirmarDesativar(false);
    toast.info("Imóvel desativado. Ele não aparece na busca nem recebe pedidos.");
  };

  const reativar = () => {
    update("imoveis", imovel.id, { ativo: true });
    toast.sucesso("Imóvel reativado.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-start justify-between gap-2 mb-6">
          <div>
            <ScreenTitle>{imovel.apelido}</ScreenTitle>
            <Caption className="mt-1.5">Cadastrado em {dataBR(imovel.criadoEm)} · CEP {imovel.cep || "—"}</Caption>
          </div>
          <StatusPill estado={imovel.ativo ? "ativa" : "inativo"} />
        </div>

        <Card className="space-y-2">
          <CardTitle>Endereço completo</CardTitle>
          <p className="text-sm">{imovel.enderecoCompleto}</p>
          <Caption>Visível apenas nas telas do seu atendimento após a confirmação do acordo. As profissionais recebem somente o retrato físico do imóvel, sem endereço exato.</Caption>
        </Card>

        {!imovel.ativo && (
          <Card className="space-y-2">
            <Caption>Este imóvel está desativado. Reative para usá-lo em novas buscas.</Caption>
            <Button variant="secondary" onClick={reativar}>Reativar imóvel</Button>
          </Card>
        )}

        <ImovelForm dados={dados} setDados={setDados} erros={erros} onSalvar={salvar} onCancelar={() => router.push("/zelo/imoveis")} tituloSalvar="Salvar alterações" />

        {imovel.ativo && (
          <Card className="space-y-2">
            <CardTitle>Desativar imóvel</CardTitle>
            <Caption>Desativar não apaga a ficha. O imóvel apenas deixa de aparecer na busca e de receber pedidos.</Caption>
            <Button variant="danger" onClick={() => setConfirmarDesativar(true)}>Desativar</Button>
          </Card>
        )}

        <ConfirmDanger
          open={confirmarDesativar}
          onClose={() => setConfirmarDesativar(false)}
          onConfirm={desativar}
          titulo="Desativar imóvel"
          texto={`O imóvel "${imovel.apelido}" deixa de aparecer na busca e não recebe pedidos. Você pode reativá-lo depois.`}
          botaoConfirmar="Desativar"
        />
      </div>
    </AppShell>
  );
}
