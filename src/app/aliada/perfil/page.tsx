"use client";

// A-37 (redesenhado por AD-12) — Perfil público como um hub acionável, na ordem do
// que a profissional precisa: 1) link público com "Copiar" e "Abrir em nova aba";
// 2) prévia "como o contratante verá" SEMPRE visível (sem alternador);
// 3) edição direta nesta tela (foto, descrição, experiência, bairro-base);
// 4) indicador dos 7 blocos com destino de edição em cada bloco;
// 5) demais destinos de edição com o que cada um edita e a visibilidade do dado.
// Substitui a "lista de campos" estática e a prévia oculta por alternador da
// especificação original (erro corrigido no ADENDO — AD-12).
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  SectionTitle,
  Button,
  Caption,
  Card,
  CardTitle,
  Field,
  Input,
  ListRow,
  ScreenTitle,
  Textarea,
  toast,
} from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { slugProfissional } from "@/lib/utils";
import { PreviaPublica, ContadorCaracteres, bairroBaseDe } from "../_kit4b/compartilhado";
import { CheckCircle2, Circle, Copy, ExternalLink, ChevronRight } from "lucide-react";
import type { Profissional } from "@/lib/types";

export default function PerfilPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

// Os 7 blocos — cada um com o destino onde se completa/edição (AD-12)
function blocosDe(pro: Profissional): { nome: string; completo: boolean; destino: string; rotuloDestino: string }[] {
  const nestaTela = "nesta tela";
  return [
    {
      nome: "Descrição e foto de rosto",
      completo: (pro.descricao?.length ?? 0) > 0 && !!pro.fotoRosto,
      destino: nestaTela,
      rotuloDestino: "Editar nesta tela",
    },
    { nome: "Serviços declarados", completo: Object.values(pro.servicos).some((v) => v === "faz"), destino: "/aliada/perfil/servicos", rotuloDestino: "Serviços e capacidades" },
    { nome: "Capacidades técnicas", completo: Object.values(pro.capacidades).every((v) => typeof v === "boolean"), destino: "/aliada/perfil/servicos", rotuloDestino: "Serviços e capacidades" },
    {
      nome: "Limites físicos de atendimento",
      completo: pro.limites.areaMax > 0 && pro.limites.banheirosMax > 0 && pro.limites.quartosMax > 0 && pro.limites.andarMax > 0 && pro.limites.alturaMax > 0,
      destino: "/aliada/perfil/limites",
      rotuloDestino: "Limites e insumos",
    },
    {
      nome: "Convivência e acesso",
      completo: pro.animais !== undefined && typeof pro.condominioRegra === "boolean" && typeof pro.vagaExigida === "boolean",
      destino: "/aliada/perfil/limites",
      rotuloDestino: "Limites e insumos",
    },
    { nome: "Agenda declarada", completo: pro.agenda.grade.length > 0, destino: "/aliada/agenda", rotuloDestino: "Agenda — aba Grade" },
    { nome: "Faixas publicadas", completo: pro.faixas.length > 0, destino: "/aliada/perfil/faixas", rotuloDestino: "Faixas de valores" },
  ];
}

// Tag de visibilidade reutilizada nas listas (AD-12)
function TagVisibilidade({ valor }: { valor: "Público" | "Privado" }) {
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center rounded-full px-2 text-xs font-semibold ${
        valor === "Público" ? "bg-primary-forte text-primary-foreground" : "bg-muted-foreground text-on-muted"
      }`}
    >
      {valor}
    </span>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();
  const update = useApp((s) => s.update);

  const pago = !!pro && pro.plano.id !== "livre";

  const [descricao, setDescricao] = React.useState("");
  const [experiencia, setExperiencia] = React.useState<number>(0);
  const [bairroBase, setBairroBase] = React.useState("");
  const [fotoNome, setFotoNome] = React.useState("");
  const [carregado, setCarregado] = React.useState(false);
  const [origem, setOrigem] = React.useState("");
  const [copiado, setCopiado] = React.useState(false);

  React.useEffect(() => {
    if (pro && !carregado) {
      setDescricao(pro.descricao ?? "");
      setExperiencia(pro.experiencia ?? 0);
      setBairroBase(bairroBaseDe(pro));
      const fotoAtual = pro.fotoRosto ?? "";
      setFotoNome(fotoAtual.startsWith("simulada://") ? decodeURIComponent(fotoAtual.replace("simulada://", "")) : fotoAtual ? "Foto enviada" : "");
      setCarregado(true);
    }
  }, [pro, carregado]);

  React.useEffect(() => {
    setOrigem(window.location.origin);
  }, []);

  if (!pro) return null;
  const proN = pro;
  const blocos = blocosDe(pro);
  const completos = blocos.filter((b) => b.completo).length;

  const slug = pago ? slugProfissional(proN.id, proN.nomeExibicao, proN.slugPersonalizado) : "";
  const urlPublica = origem && slug ? `${origem}/zelo/p/${slug}` : "";

  async function copiarLink() {
    if (!urlPublica) return;
    try {
      await navigator.clipboard.writeText(urlPublica);
      setCopiado(true);
      toast.sucesso("Endereço copiado para a área de transferência.");
    } catch {
      toast.erro("Não foi possível copiar agora. Selecione o endereço e copie manualmente.");
    }
  }

  function salvar() {
    update("profissionais", proN.id, {
      descricao,
      experiencia,
      bairroBase: bairroBase.trim() || undefined,
      fotoRosto: fotoNome ? `simulada://${encodeURIComponent(fotoNome)}` : undefined,
    });
    toast.sucesso("Perfil atualizado. A prévia abaixo reflete o que o contratante verá.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Perfil público</ScreenTitle>
<Caption className="mt-1.5 mb-6">Seu link público, a prévia de como o contratante vê seu perfil e atalhos de edição.</Caption>

      {/* 1 — Link público: copiar e abrir em nova aba (AD-12) */}
      {pago ? (
        <Card highlight="primary">
          <CardTitle>Seu link público</CardTitle>
          <Caption className="mt-1">
            Qualquer pessoa com este endereço vê seu perfil e pode pedir orçamento. Use nos seus canais.
          </Caption>
          <p className="mt-2 break-all rounded-lg border border-border bg-surface p-3 text-sm font-semibold">
            {urlPublica || `/zelo/p/${slug}`}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={copiarLink}>
              <Copy className="h-4 w-4" aria-hidden />
              {copiado ? "Copiado" : "Copiar link"}
            </Button>
            <a href={urlPublica || `/zelo/p/${slug}`} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="secondary">
                <ExternalLink className="h-4 w-4" aria-hidden /> Abrir em nova aba
              </Button>
            </a>
          </div>
        </Card>
      ) : (
        <Card highlight="primary">
          <CardTitle>Link público de divulgação</CardTitle>
          <Caption className="mt-1">
            Recurso da assinatura paga: endereço próprio para compartilhar seu perfil e receber pedidos. No plano
            gratuito você vê como funciona, sem endereço ativo.
          </Caption>
          <div className="mt-3">
            <Link href="/aliada/link">
              <Button size="sm" variant="secondary">Ver Link de divulgação</Button>
            </Link>
          </div>
        </Card>
      )}

      {/* 2 — Prévia sempre visível, logo acima da edição (AD-12) */}
      <div className="space-y-2">
        <SectionTitle>Prévia: como o contratante verá</SectionTitle>
        <Caption>Projeção pública do seu perfil — cartão, selo ou rótulo factual, contadores e faixas publicadas. Salvar abaixo atualiza a prévia.</Caption>
        <PreviaPublica pro={pro} />
      </div>

      {/* 3 — Edição direta nesta tela (AD-12) */}
      <Card>
        <CardTitle>Editar nesta tela</CardTitle>
        <div className="mt-3 space-y-3">
          <Field label="Foto de rosto" help="Aparece na busca, no perfil público e na prévia.">
            <div className="rounded-xl border border-border bg-elevated p-3">
              <p className="text-sm">{fotoNome ? `Foto atual: ${fotoNome}` : "Nenhuma foto enviada."}</p>
              <label className="mt-2 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg border-2 border-primary text-sm font-semibold text-primary-texto hover:bg-primary/10">
                {fotoNome ? "Trocar foto" : "Enviar foto"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const nome = e.target.files?.[0]?.name ?? "";
                    setFotoNome(nome);
                    if (nome) toast.sucesso("Foto selecionada. Salve para aplicar.");
                  }}
                />
              </label>
              {fotoNome && (
                <button
                  type="button"
                  onClick={() => { setFotoNome(""); toast.sucesso("Foto removida. Salve para aplicar."); }}
                  className="mt-2 min-h-[44px] w-full rounded-lg text-sm font-semibold text-destructive-texto hover:bg-muted"
                >
                  Remover foto
                </button>
              )}
              <Caption className="mt-2">Demonstração: o arquivo não é enviado, só o nome fica registrado.</Caption>
            </div>
          </Field>
          <Field label="Descrição curta" help="Aparece na busca, no perfil e na prévia de compartilhamento.">
            <Textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={K.descricaoPerfilMax + 50} />
          </Field>
          <div className="flex justify-end"><ContadorCaracteres valor={descricao} max={K.descricaoPerfilMax} /></div>
          <Field label="Anos de experiência autodeclarados">
            <Input type="number" min={0} max={60} value={experiencia} onChange={(e) => setExperiencia(Number(e.target.value) || 0)} />
          </Field>
          <Field label="Bairro-base" help="Base para a distância na busca. Sem número ou complemento: o endereço exato nunca é público.">
            <Input value={bairroBase} onChange={(e) => setBairroBase(e.target.value)} />
          </Field>
        </div>
        <div className="mt-4">
          <Button onClick={salvar}>Salvar alterações</Button>
        </div>
      </Card>

      {/* 4 — Indicador dos 7 blocos, cada bloco com destino de edição (AD-12) */}
      <Card>
        <CardTitle>Completar o perfil</CardTitle>
        <p className="mt-1 text-sm font-semibold">{completos} de 7 blocos completos</p>
        <ul className="mt-3 space-y-2">
          {blocos.map((b) => (
            <li key={b.nome} className="flex items-start gap-2 rounded-lg p-2 hover:bg-surface">
              {b.completo ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success-texto" aria-hidden />
              ) : (
                <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
              )}
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${b.completo ? "" : "text-foreground"}`}>{b.nome}</p>
                {b.destino === "nesta tela" ? (
                  <Caption className="mt-0.5">Você edita este bloco em &quot;Editar nesta tela&quot;, acima.</Caption>
                ) : (
                  <Link href={b.destino} className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-primary-texto underline">
                    {b.completo ? "Editar em " : "Completar em "}{b.rotuloDestino}
                  </Link>
                )}
              </div>
              <span className="ml-auto shrink-0 text-xs font-semibold text-muted-foreground">{b.completo ? "Completo" : "Ausente"}</span>
            </li>
          ))}
        </ul>
        <Caption className="mt-2">O indicador mede preenchimento, não desempenho. Resposta negativa pontua igual. Sem gamificação e sem notificação de progresso: completa os blocos quando e como quiser.</Caption>
      </Card>

      {/* 5 — Demais destinos de edição, com visibilidade de cada dado (AD-12) */}
      <SectionTitle>Editar outras partes do perfil</SectionTitle>
      <div className="space-y-2">
        {[
          { href: "/aliada/perfil/servicos", nome: "Serviços e capacidades", desc: "O que você faz e suas capacidades técnicas.", vis: "Público" },
          { href: "/aliada/perfil/limites", nome: "Limites e insumos", desc: "Limites físicos, animais, condomínio, vaga, insumos e equipamentos.", vis: "Público" },
          { href: "/aliada/perfil/area", nome: "Área de atendimento", desc: "Raio, bairro-base e regiões excluídas.", vis: "Público" },
          { href: "/aliada/perfil/regulados", nome: "Serviços regulados", desc: "Declaração de habilitação para dedetização e limpeza de fossa.", vis: "Público" },
          { href: "/aliada/perfil/referencias", nome: "Referências", desc: "Contagem declarada de referências.", vis: "Público" },
          { href: "/aliada/perfil/pagamento", nome: "Pagamento e condições", desc: "Meios aceitos e momento do pagamento. A chave nunca é pública.", vis: "Público" },
          { href: "/aliada/perfil/cancelamento", nome: "Política de cancelamento", desc: "Sua política própria de cancelamento.", vis: "Público" },
          { href: "/aliada/perfil/faixas", nome: "Faixas de valores", desc: "Preço por serviço e porte, publicado no perfil.", vis: "Público" },
          { href: "/aliada/perfil/ocultar", nome: "Ocultar perfil", desc: "Sai da busca e do link público até você reexibir.", vis: "Privado" },
        ].map((d) => (
          <ListRow key={d.href} href={d.href}>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{d.nome}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{d.desc}</span>
            </span>
            <TagVisibilidade valor={d.vis as "Público" | "Privado"} />
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          </ListRow>
        ))}
      </div>
      <Caption>
        Permanecem privados, fora desta tela: nome completo, documento, endereço, telefone, chave de pagamento, agenda
        detalhada, carteira, orçamentos e listas privadas.
      </Caption>
    </div>
  );
}
