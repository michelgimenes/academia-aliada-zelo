"use client";

// A-25 — Ficha do cliente da carteira: edição completa, preferido, arquivamento
// com confirmação crítica, histórico quando aplicável e exportação individual.
import * as React from "react";
import { useParams, useRouter, notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Badge,
  Button,
  Caption,
  Card,
  CardTitle,
  ConfirmDanger,
  Field,
  FixedNotice,
  Input,
  SectionTitle,
  StatusPill,
  Textarea,
  ToggleDeclaracao,
  toast,
  ScreenTitle,
} from "@/components/kit";
import { TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { baixarArquivo, ROTULO_ORIGEM } from "../../_kit4b/compartilhado";
import { dataBR, brl, maskTelefone } from "@/lib/utils";
import { Star } from "lucide-react";

export default function FichaClientePage() {
  return (
    <AppShell app="aliada" >
        <ScreenTitle>Ficha do cliente</ScreenTitle>
<Caption className="mt-1.5 mb-6">Dados, histórico e acordos deste cliente em uma ficha só.</Caption>
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();
  const update = useApp((s) => s.update);

  const [nome, setNome] = React.useState("");
  const [telefone, setTelefone] = React.useState("");
  const [endereco, setEndereco] = React.useState("");
  const [bairro, setBairro] = React.useState("");
  const [observacoes, setObservacoes] = React.useState("");
  const [confirmarArquivo, setConfirmarArquivo] = React.useState(false);
  const carregado = React.useRef(false);

  const cliente = pro ? db.carteira.find((c) => c.id === id && c.profissionalId === pro.id) : undefined;

  React.useEffect(() => {
    if (cliente && !carregado.current) {
      setNome(cliente.nomeCompleto);
      setTelefone(cliente.telefone);
      setEndereco(cliente.endereco);
      setBairro(cliente.bairro);
      setObservacoes(cliente.observacoes);
      carregado.current = true;
    }
  }, [cliente]);

  if (!pro) return null;
  if (!cliente) notFound();
  const clienteN = cliente;

  const livre = pro.plano.id === "livre";
  const ativos = db.carteira.filter((c) => c.profissionalId === pro.id && !c.arquivado);
  const preferidosAtivos = ativos.filter((c) => c.preferido && c.id !== clienteN.id).length;
  const preferidosMaximo = livre && preferidosAtivos >= 5;

  // Histórico: acordos ZELO quando o cliente é da plataforma (match pelo nome completo no seed de
  // demonstração) e compromissos próprios por identificador de clienteN.
  const contratanteVinculado = clienteN.origem !== "proprio"
    ? db.contratantes.find((ct) => ct.nomeCompleto === clienteN.nomeCompleto)
    : undefined;
  const acordos = contratanteVinculado
    ? db.acordos.filter((a) => a.profissionalId === pro.id && a.contratanteId === contratanteVinculado.id)
    : [];
  const compromissos = db.compromissos.filter((cp) => cp.profissionalId === pro.id && cp.clienteId === clienteN.id);
  const temHistorico = acordos.length > 0 || compromissos.length > 0;

  function salvar() {
    if (!nome.trim()) { toast.erro("Informe um nome ou identificação de uso próprio."); return; }
    update("carteira", clienteN.id, {
      nomeCompleto: nome.trim(),
      telefone,
      endereco,
      bairro,
      observacoes,
    });
    toast.sucesso("Ficha atualizada. Os dados permanecem privados seus.");
  }

  function exportarIndividual() {
    baixarArquivo(`cliente-${clienteN.id}.json`, JSON.stringify({
      exportadoEm: new Date().toISOString(),
      cliente: {
        id: clienteN.id,
        nomeCompleto: clienteN.nomeCompleto,
        telefone: clienteN.telefone,
        endereco: clienteN.endereco,
        bairro: clienteN.bairro,
        origem: clienteN.origem,
        preferido: clienteN.preferido,
        observacoes: clienteN.observacoes,
        criadoEm: clienteN.criadoEm,
      },
    }, null, 2));
    toast.sucesso("Arquivo individual gerado.");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-xl [overflow-wrap:anywhere] min-w-0">{clienteN.nomeCompleto}</CardTitle>
          <Badge variant={clienteN.origem === "proprio" ? "inativo" : clienteN.origem === "captado_link" ? "pro" : "ativo"}>
            {ROTULO_ORIGEM[clienteN.origem]}
          </Badge>
          {clienteN.arquivado && <StatusPill estado="arquivado" />}
        </div>
        <button
          onClick={() => {
            if (!clienteN.preferido && preferidosMaximo) {
              toast.info("Você já marcou 5 clientes preferidos no plano gratuito. Desmarque um antes de escolher outro.");
              return;
            }
            update("carteira", clienteN.id, { preferido: !clienteN.preferido });
          }}
          aria-label={clienteN.preferido ? "Remover dos clientes preferidos" : "Marcar como cliente preferido"}
          aria-pressed={clienteN.preferido}
          className="flex h-11 items-center gap-2 rounded-lg border border-border bg-elevated px-3 text-sm font-semibold hover:bg-muted"
        >
          <Star className={`h-5 w-5 ${clienteN.preferido ? "fill-amber text-warning-texto" : "text-muted-foreground"}`} aria-hidden />
          {clienteN.preferido ? "Preferido" : "Marcar preferido"}
        </button>
      </div>

      {clienteN.origem === "proprio" && <FixedNotice>{TXT.clienteProprio}</FixedNotice>}
      {clienteN.origem === "captado_link" && (
        <FixedNotice>
          Contratante cuja conta no ZELO nasceu pelo seu link de divulgação. O rótulo é informativo e não cria exclusividade de clienteN.
        </FixedNotice>
      )}
      {clienteN.origem === "zelo" && (
        <FixedNotice>
          Oriundo de busca, favoritos ou pedido em aberto no ZELO. O rótulo é informativo e privado seu.
        </FixedNotice>
      )}

      <Card>
        <CardTitle>Dados da ficha</CardTitle>
        <div className="mt-3 space-y-3">
          <Field label="Nome ou identificação de uso próprio" required>
            <Input value={nome} onChange={(e) => setNome(e.target.value)} />
          </Field>
          <Field label="Telefone" help="Opcional, uso exclusivo seu. Nada é enviado a este número.">
            <Input inputMode="tel" value={telefone} onChange={(e) => setTelefone(maskTelefone(e.target.value))} />
          </Field>
          <Field label="Endereço de uso privado" help="Guardado apenas para o seu deslocamento na sua agenda. Nunca cruza com a base de contratantes e nunca aparece em orçamentos.">
            <Input value={endereco} onChange={(e) => setEndereco(e.target.value)} />
          </Field>
          <Field label="Bairro">
            <Input value={bairro} onChange={(e) => setBairro(e.target.value)} />
          </Field>
          <Field label="Observações operacionais">
            <Textarea value={observacoes} onChange={(e) => setObservacoes(e.target.value)} />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={salvar}>Salvar ficha</Button>
          <Button variant="outline" onClick={exportarIndividual}>Exportar esta ficha</Button>
        </div>
      </Card>

      <Card>
        <CardTitle>Histórico deste cliente</CardTitle>
        {!temHistorico ? (
          <Caption className="mt-2">
            {clienteN.origem === "proprio"
              ? "Sessões com clientes próprios aparecem aqui quando você registra compromissos na agenda."
              : "Acordos pelo ZELO aparecem aqui quando este cliente tem acordo registrado com você."}
          </Caption>
        ) : (
          <div className="mt-3 space-y-2">
            {acordos.map((a) => (
              <div key={a.id} className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Acordo · {dataBR(a.data)}</p>
                  <StatusPill estado={a.estado} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {brl(a.valorTotalMin)} – {brl(a.valorTotalMax)} · {a.meioPagamento}
                </p>
              </div>
            ))}
            {compromissos.map((cp) => (
              <div key={cp.id} className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Compromisso próprio · {dataBR(cp.data)}</p>
                  <StatusPill estado={cp.estado} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {brl(cp.valorMin)} – {brl(cp.valorMax)} · {cp.meioPagamento}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {!clienteN.arquivado ? (
        <Card>
          <CardTitle>Remover da lista ativa</CardTitle>
          <Caption className="mt-1">
            O arquivamento oculta o registro da lista ativa e permanece guardado. É possível desarquivar depois na página de arquivados.
          </Caption>
          <div className="mt-3">
            <Button variant="outline" onClick={() => setConfirmarArquivo(true)}>Arquivar cliente</Button>
          </div>
        </Card>
      ) : (
        <Card>
          <CardTitle>Cliente arquivado</CardTitle>
          <Caption className="mt-1">
            Arquivado em {dataBR(clienteN.arquivadoEm)}. Você pode desarquivar na página de arquivados.
          </Caption>
        </Card>
      )}

      <ConfirmDanger
        open={confirmarArquivo}
        onClose={() => setConfirmarArquivo(false)}
        onConfirm={() => {
          update("carteira", clienteN.id, { arquivado: true, arquivadoEm: new Date().toISOString() });
          setConfirmarArquivo(false);
          toast.sucesso("Cliente arquivado. O registro permanece guardado.");
          router.push("/aliada/carteira");
        }}
        titulo="Arquivar cliente"
        texto={`Arquivar ${clienteN.nomeCompleto}? A lista ativa do plano gratuito tem 5 vagas e o arquivamento de cliente próprio sem acordo aberto libera vaga.`}
        botaoConfirmar="Arquivar"
      />
    </div>
  );
}
