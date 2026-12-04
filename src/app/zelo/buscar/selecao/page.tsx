"use client";

// Z-11 — Seleção de profissionais para o horário. Contador "X de 3 para este horário".
// Quarta solicitação para o mesmo horário bloqueada com explicação (RigidBlockAlert).
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  toast,
  Avatar, Button, Caption, Card, CardTitle, EmptyState, Field, Input,
  ListRow, RigidBlockAlert, ScreenTitle, Select, WindowPicker,
} from "@/components/kit";
import { K } from "@/lib/constants";
import { cat } from "@/lib/catalog";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataBR } from "@/lib/utils";
import {
  lerPedido, lerSelecao, salvarSelecao, removerSelecao, salvarPedido, nomeJanela, hojeISO,
  bairroDoImovel, cidadeUFDoImovel,
} from "@/app/zelo/_components/pedido";
import { PropertySummary } from "@/app/zelo/_components/kit-extra";

export default function SelecaoPage() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const contratante = useContratanteAtual();
  const pedido = React.useMemo(() => lerPedido(), []);
  const [selecao, setSelecao] = React.useState(lerSelecao());
  const [imovelId, setImovelId] = React.useState(pedido?.imovelId ?? "");
  const [data, setData] = React.useState(pedido?.data ?? "");
  const [janela, setJanela] = React.useState(pedido?.janela ?? "manha");

  const imoveis = db.imoveis.filter((i) => i.contratanteId === contratante?.id && i.ativo);
  const imovelPedido = pedido ? db.imoveis.find((i) => i.id === pedido.imovelId) : undefined;
  const bairroReferencia = (pedido?.bairro || (imovelPedido ? bairroDoImovel(imovelPedido) : "") || (imovelPedido ? cidadeUFDoImovel(imovelPedido).cidade : "")) ?? "";

  if (!pedido) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Seleção</ScreenTitle>
        <EmptyState
          titulo="Nenhuma busca em andamento"
          texto="Comece um pedido para selecionar profissionais."
          acao={{ href: "/zelo/buscar", label: "Começar uma busca" }}
        />
      </AppShell>
    );
  }

  const salvarHorario = () => {
    if (!data) {
      toast.erro("Informe a data do horário.");
      return;
    }
    if (data < hojeISO()) {
      toast.erro("Escolha uma data a partir de hoje.");
      return;
    }
    const novo = { ...pedido, data, janela };
    salvarPedido(novo);
    const ids = selecao.horario && selecao.horario !== `${data}|${janela}` ? [] : selecao.ids;
    const nova = { horario: `${data}|${janela}`, ids };
    salvarSelecao(nova);
    setSelecao(nova);
    toast.sucesso("Horário atualizado. A seleção segue para este horário.");
  };

  const salvarImovel = () => {
    if (!imovelId) {
      toast.erro("Selecione o imóvel deste pedido.");
      return;
    }
    const imovel = db.imoveis.find((i) => i.id === imovelId);
    salvarPedido({ ...pedido, imovelId, imovelAreaM2: imovel?.areaM2 });
    toast.sucesso("Imóvel vinculado ao pedido.");
  };

  const horarioResumo = pedido.data ? `${dataBR(pedido.data)} · janela da ${nomeJanela(pedido.janela).toLowerCase()}` : "horário ainda não definido";

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Sua seleção</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            <span className="font-semibold">{selecao.ids.length} de 3</span> para este horário — {horarioResumo}.
          </Caption>
        </div>

        {selecao.ids.length >= K.solicitacoesSimultaneas && (
          <RigidBlockAlert motivo={`Limite de ${K.solicitacoesSimultaneas} solicitações simultâneas para o mesmo horário. Para enviar a outra profissional, confirme ou desista uma das solicitações deste horário — a desistência após 12 horas não consome cota.`} />
        )}

        {!pedido.data && (
          <Card className="space-y-3" highlight="primary">
            <CardTitle>Definir o horário deste pedido</CardTitle>
            <Field label="Data pretendida" required>
                <Input type="date" value={data} onChange={(e) => setData(e.target.value)} min={hojeISO()} />
              </Field>
            <Field label="Janela pretendida">
              <WindowPicker value={janela} onChange={(v) => setJanela(v as typeof janela)} />
            </Field>
            <Button onClick={salvarHorario}>Salvar horário</Button>
          </Card>
        )}

        {!pedido.imovelId && (
          <Card className="space-y-3" highlight="primary">
            <CardTitle>Escolher o imóvel deste pedido</CardTitle>
            {imoveis.length === 0 ? (
              <Caption>Nenhum imóvel ativo. Cadastre em Imóveis para continuar.</Caption>
            ) : (
              <>
                <Field label="Imóvel" required>
                  <Select
                    value={imovelId}
                    onChange={(e) => setImovelId(e.target.value)}
                    placeholder="Escolha o imóvel"
                    options={imoveis.map((i) => ({ value: i.id, label: i.apelido }))}
                  />
                </Field>
                <Button onClick={salvarImovel}>Vincular imóvel</Button>
              </>
            )}
          </Card>
        )}

        {selecao.ids.length === 0 ? (
          <EmptyState
            titulo="Nenhuma profissional selecionada"
            texto="Selecione até 3 profissionais nos resultados da busca para este horário."
            acao={{ href: "/zelo/buscar/resultados", label: "Ver resultados" }}
          />
        ) : (
          <div className="space-y-2">
            {selecao.ids.map((id) => {
              const pro = db.profissionais.find((p) => p.id === id);
              if (!pro) return null;
              const imovel = db.imoveis.find((i) => i.id === pedido.imovelId);
              const mesmaPessoa = db.sessao?.userId === pro.id;
              return (
                <Card key={id} className="space-y-2">
                  <div className="flex items-start gap-3">
                    <Avatar nome={pro.nomeExibicao} foto={pro.fotoRosto} size={48} />
                    <div className="min-w-0 flex-1">
                      <p className="font-heading font-semibold">{pro.nomeExibicao}</p>
                      <p className="text-sm text-muted-foreground">
                        {pedido.servicoA ? cat(pedido.servicoA)?.nome : pedido.servicosE.map((s) => cat(s.codigo)?.nome).join(", ")}
                        {imovel ? ` · ${imovel.apelido}` : ""}
                      </p>
                      {imovel && (
                        <PropertySummary
                          tipoConstrucao={imovel.tipoConstrucao}
                          areaM2={imovel.areaM2}
                          quartos={imovel.quartos}
                          banheiros={imovel.banheiros}
                          andar={imovel.andar}
                          elevador={imovel.elevador}
                          escadas={imovel.escadas}
                          className="mt-1"
                        />
                      )}
                    </div>
                  </div>
                  {mesmaPessoa && (
                    <RigidBlockAlert motivo="Esta conta é a mesma pessoa da profissional selecionada. O envio será bloqueado na revisão — e o aparelho nunca é banido por isso." />
                  )}
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        removerSelecao(id);
                        setSelecao(lerSelecao());
                        toast.info("Profissional removida da seleção.");
                      }}
                    >
                      Remover
                    </Button>
                    <Button
                      variant="tertiary"
                      onClick={() => {
                        salvarSelecao(selecao);
                        router.push("/zelo/buscar/revisao");
                      }}
                    >
                      Revisar e enviar
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <ListRow
          onClick={() => {
            salvarSelecao(selecao);
            router.push("/zelo/buscar/revisao");
          }}
        >
          <span className="font-semibold">Continuar para revisão e envio</span>
          <span aria-hidden>›</span>
        </ListRow>

        <Caption>
          Bairro de referência do pedido: {bairroReferencia || "—"}. As faixas pretendidas seguem as publicadas por cada profissional quando vierem do perfil público.
        </Caption>
      </div>
    </AppShell>
  );
}
