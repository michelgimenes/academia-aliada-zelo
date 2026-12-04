"use client";

// A-24 — Carteira: três origens, uma lista. Cliente Preferido (estrela privada).
// Cota de 5 clientes ativos no LIVRE; aviso neutro de estouro; contador fixo.
import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Badge,
  Button,
  Caption,
  Card,
  EmptyState,
  Field,
  FixedNotice,
  Input,
  Modal,
  QuotaNotice,
  ScreenTitle,
  SectionTitle,
  Segmented,
  Textarea,
  toast,
  ListRow,
} from "@/components/kit";
import { TXT, K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { maskTelefone } from "@/lib/utils";
import { ROTULO_ORIGEM } from "../_kit4b/compartilhado";
import { Star } from "lucide-react";
import type { CarteiraCliente } from "@/lib/types";

type Filtro = "todas" | "proprio" | "captado_link" | "zelo";

export default function CarteiraPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();
  const add = useApp((s) => s.add);
  const router = useRouter();

  const [filtro, setFiltro] = React.useState<Filtro>("todas");
  const [modalAberto, setModalAberto] = React.useState(false);
  const salvandoClienteRef = React.useRef(false); // C104 — duplo envio no modal de cliente

  if (!pro) return null;
  const livre = pro.plano.id === "livre";
  const todos = db.carteira.filter((c) => c.profissionalId === pro.id);
  const ativos = todos.filter((c) => !c.arquivado);
  const arquivados = todos.filter((c) => c.arquivado);
  const preferidos = ativos.filter((c) => c.preferido);
  const cotaCheia = livre && ativos.length >= K.carteiraLivre;
  const lista = filtro === "todas" ? ativos : ativos.filter((c) => c.origem === filtro);

  const preferidosMaximo = livre && preferidos.length >= K.preferidosLivre;

  function alternarPreferido(c: CarteiraCliente) {
    if (!c.preferido && preferidosMaximo) {
      toast.info(`Você já marcou ${K.preferidosLivre} clientes preferidos no plano gratuito. Desmarque um antes de escolher outro.`);
      return;
    }
    useApp.getState().update("carteira", c.id, { preferido: !c.preferido });
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Clientes</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Clientes próprios, captados pelo seu link e clientes do ZELO em uma lista privada sua.</Caption>

      {/* Contador por plano */}
      <Card highlight="primary">
        {livre ? (
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">
              {ativos.length} de {K.carteiraLivre} clientes ativos
            </p>
            <Link href="/aliada/assinatura">
              <Button variant="tertiary" size="sm">Ver planos</Button>
            </Link>
          </div>
        ) : (
          <p className="text-sm font-semibold">Carteira ilimitada no seu plano</p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          Clientes preferidos: {preferidos.length}
          {livre ? ` de ${K.preferidosLivre}` : ""}
        </p>
      </Card>

      <FixedNotice>{TXT.carteiraContador}</FixedNotice>

      {cotaCheia && <QuotaNotice>{TXT.carteiraCheia}</QuotaNotice>}

      <div className="flex flex-wrap items-center gap-2">
        <Segmented<Filtro>
          value={filtro}
          onChange={setFiltro}
          options={[
            { value: "todas", label: "Todas" },
            { value: "proprio", label: "Próprios" },
            { value: "captado_link", label: "Meu link" },
            { value: "zelo", label: "ZELO" },
          ]}
          className="flex-1"
        />
        <Button onClick={() => setModalAberto(true)} disabled={cotaCheia}>Cadastrar cliente próprio</Button>
      </div>

      <div className="flex items-center justify-between">
        <SectionTitle>Clientes ativos</SectionTitle>
        <Link href="/aliada/carteira/arquivados">
          <Button variant="ghost" size="sm">Arquivados ({arquivados.length})</Button>
        </Link>
      </div>

      {lista.length === 0 ? (
        <EmptyState
          titulo="Nenhum cliente nesta origem"
          texto="Cadastre um cliente próprio ou filtre por outra origem. O registro é privado e nunca gera mensagem, SMS, e-mail ou convite ao telefone informado."
          acao={{ label: "Cadastrar cliente próprio", onClick: () => setModalAberto(true) }}
        />
      ) : (
        <div className="space-y-2">
          {lista.map((c) => (
            <ListRow key={c.id} href={`/aliada/carteira/${c.id}`} className="items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-base font-semibold">{c.nomeCompleto}</p>
                  <Badge variant={c.origem === "proprio" ? "inativo" : c.origem === "captado_link" ? "pro" : "ativo"}>
                    {ROTULO_ORIGEM[c.origem]}
                  </Badge>
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">Bairro {c.bairro || "—"}</p>
              </div>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  alternarPreferido(c);
                }}
                aria-label={c.preferido ? `Remover ${c.nomeCompleto} dos preferidos` : `Marcar ${c.nomeCompleto} como preferido`}
                aria-pressed={c.preferido}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-muted"
              >
                <Star className={`h-5 w-5 ${c.preferido ? "fill-amber text-warning-texto" : "text-muted-foreground"}`} aria-hidden />
              </button>
            </ListRow>
          ))}
        </div>
      )}

      <ModalClienteNovo
        open={modalAberto}
        onClose={() => setModalAberto(false)}
        onSalvar={(dados) => {
          if (salvandoClienteRef.current) return; // C104 — cliques múltiplos no mesmo tick: um registro só
          salvandoClienteRef.current = true;
          setTimeout(() => { salvandoClienteRef.current = false; }, 0);
          const id = add("carteira", {
            profissionalId: pro.id,
            nomeCompleto: dados.nome,
            telefone: dados.telefone,
            endereco: dados.endereco,
            bairro: dados.bairro,
            origem: "proprio",
            preferido: false,
            observacoes: dados.observacoes,
            arquivado: false,
            criadoEm: new Date().toISOString(),
          });
          setModalAberto(false);
          toast.sucesso("Cliente próprio cadastrado. O registro é privado seu.");
          router.push(`/aliada/carteira/${id}`);
        }}
        bloqueado={cotaCheia}
      />
    </div>
  );
}

function ModalClienteNovo({
  open,
  onClose,
  onSalvar,
  bloqueado,
}: {
  open: boolean;
  onClose: () => void;
  onSalvar: (d: { nome: string; telefone: string; endereco: string; bairro: string; observacoes: string }) => void;
  bloqueado: boolean;
}) {
  const [nome, setNome] = React.useState("");
  const [telefone, setTelefone] = React.useState("");
  const [endereco, setEndereco] = React.useState("");
  const [bairro, setBairro] = React.useState("");
  const [observacoes, setObservacoes] = React.useState("");
  const [erro, setErro] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setNome("");
      setTelefone("");
      setEndereco("");
      setBairro("");
      setObservacoes("");
      setErro("");
    }
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} titulo="Cadastrar cliente próprio" size="lg">
      <FixedNotice>{TXT.cadastroClienteProprio}</FixedNotice>
      <div className="mt-3 space-y-3">
        <Field label="Nome ou identificação de uso próprio" required error={erro}>
          <Input value={nome} onChange={(e) => { setNome(e.target.value); setErro(""); }} />
        </Field>
        <Field label="Telefone" help="Opcional. Para uso exclusivo seu — nada é enviado a este número.">
          <Input inputMode="tel" value={telefone} onChange={(e) => setTelefone(maskTelefone(e.target.value))} />
        </Field>
        <Field label="Endereço de uso privado" help="Guardado apenas para o seu deslocamento. Nunca aparece em orçamentos nem em qualquer superfície do ZELO.">
          <Input value={endereco} onChange={(e) => setEndereco(e.target.value)} />
        </Field>
        <Field label="Bairro">
          <Input value={bairro} onChange={(e) => setBairro(e.target.value)} />
        </Field>
        <Field label="Observações operacionais">
          <Textarea value={observacoes} onChange={(e) => setObservacoes(e.target.value)} />
        </Field>
        {bloqueado && <QuotaNotice>{TXT.carteiraCheia}</QuotaNotice>}
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <Button
          onClick={() => {
            if (!nome.trim()) { setErro("Informe um nome ou identificação de uso próprio."); return; }
            onSalvar({ nome: nome.trim(), telefone, endereco, bairro, observacoes });
          }}
          disabled={bloqueado}
        >
          Salvar cliente
        </Button>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
      </div>
    </Modal>
  );
}
