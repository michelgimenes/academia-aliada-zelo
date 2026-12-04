"use client";

// Z-10 + P-01/P-02 — Perfil público (Estágio 1, sem cadastro).
// Sem auth: Providers + LegalFooter (não AppShell). Formulário de EXATAMENTE 4 conjuntos.
// Nada de nome, CPF, telefone, e-mail, imagem ou aceite. Registro apenas agregado.
import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { HydrationGate, Providers } from "@/components/shell";
import {
  ScreenTitle,
  Avatar, Button, Card, CardTitle, Caption, Field, Input, Select, WindowPicker,
  FactualLabel, DocumentSeal, LevelContainer, RatingSummary, ClientCounter, ReferenceCounter,
  LegalFooter, WarningCard, FixedNotice, EmptyState,
} from "@/components/kit";
import { CATALOGO, FAIXAS_PORTE, cat } from "@/lib/catalog";
import { TXT, rotuloFactual, JANELAS, msgFaixaEstimadaLink } from "@/lib/constants";
import { useApp, getDB } from "@/lib/store";
import { findProfissionalBySlug, slugifyNome, hojeISO, brl } from "@/lib/utils";
import type { Janela } from "@/lib/types";
import type { ItemSub } from "../../_components/pedido";

interface PedidoEstagio {
  servicoA?: string;
  servicosE: ItemSub[];
  faixaMin: number;
  faixaMax: number;
  data: string;
  janela: Janela;
  bairro: string;
  cidade: string;
  uf: string;
}

function temJanelaCompativel(p: { agenda: { grade: { dia: number; janela: Janela }[] } }, dataISO: string, janelaId: Janela): boolean {
  const dow = new Date(dataISO + "T12:00:00").getDay();
  return p.agenda.grade.some((g) => g.dia === dow && (g.janela === "dia_inteiro" || g.janela === janelaId));
}

export default function PerfilPublico() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);

  // (re)solução do slug — ordem canônica (C111/N4): (1) igualdade exata com slug
  // personalizado do registro; (2) mapa determinístico do seed; (3) fallback por
  // prefixo do nome (compatibilidade com links antigos de navegadores diversos).
  const pro = React.useMemo(() => {
    const slug = (params?.slug ?? "").toLowerCase();
    const personalizado = db.profissionais.find((p) => (p.slugPersonalizado ?? "").toLowerCase() === slug && slug !== "");
    if (personalizado) return personalizado;
    const direto = findProfissionalBySlug(slug);
    if (direto) return db.profissionais.find((p) => p.id === direto.id);
    return db.profissionais.find((p) => slug.startsWith(slugifyNome(p.nomeExibicao)));
  }, [params, db.profissionais]);

  const indisponivel = !!pro && pro.oculto;
  const semLink = !!pro && !indisponivel && pro.plano.id === "livre";

  // não indexação quando indisponível (instrução de não indexação)
  React.useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    if (indisponivel || semLink) meta.content = "noindex, nofollow";
    return () => {
      if (meta) meta.content = "index, follow";
    };
  }, [indisponivel, semLink]);

  // ---- Estágio 1: exatamente 4 conjuntos ----
  const [cepBairro, setCepBairro] = React.useState("");
  const [servico, setServico] = React.useState("");
  const [porte, setPorte] = React.useState("");
  const [data, setData] = React.useState("");
  const [janela, setJanela] = React.useState<Janela>("manha");

  if (!pro) {
    return (
      <Providers>
        <HydrationGate app="zelo">
          <div className="flex min-h-dvh flex-col bg-background">
            <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-10">
              <EmptyState
                titulo="Perfil não encontrado"
                texto="O endereço acessado não corresponde a um perfil ativo do ZELO."
                acao={{ href: "/", label: "Ir para a página inicial" }}
              />
            </main>
          </div>
        </HydrationGate>
      </Providers>
    );
  }

  if (indisponivel || semLink) {
    return (
      <Providers>
        <HydrationGate app="zelo">
          <div className="flex min-h-dvh flex-col bg-background">
            <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-10">
              <EmptyState
                titulo={indisponivel ? "Perfil indisponível no momento" : "Link direto indisponível"}
                texto={indisponivel ? "Este endereço está indisponível no momento." : "A divulgação por link direto não está disponível para este perfil."}
                acao={{ href: "/zelo/buscar", label: "Buscar profissionais no ZELO" }}
              />
            </main>
            <LegalFooter />
          </div>
        </HydrationGate>
      </Providers>
    );
  }

  // ---------- projeção pública completa ----------
  const servicosFaz = Object.keys(pro.servicos).filter((c) => pro.servicos[c] === "faz");
  const nomesServicos = servicosFaz.map((c) => cat(c)?.nome ?? c);
  const categoriaPrincipal = CATALOGO.find((c) => servicosFaz.includes(c.codigo) && c.bloco === "A")?.nome ?? nomesServicos[0] ?? "—";
  const servicoSel = CATALOGO.find((c) => c.codigo === servico);
  const porteSel = FAIXAS_PORTE.find((f) => f.codigo === porte);
  const faixaPublicada = pro.faixas.find(
    (f) => f.servico === servico && (servicoSel?.bloco === "A" ? f.porte === porteSel?.codigo : f.porte === "unico")
  );
  const porteAreaEstimada = porteSel ? Math.min(porteSel.max, Math.max(porteSel.min + 1, porteSel.min + 20)) : 0;
  const incompatPorte = porteSel && pro.limites.areaMax > 0 && porteAreaEstimada > pro.limites.areaMax;
  const incompatServico = !!servico && !servicosFaz.includes(servico);

  const dataCompativel = !!data && temJanelaCompativel(pro, data, janela);
  const datasCompativeis: string[] = [];
  if (data && !dataCompativel) {
    const base = new Date(data + "T12:00:00");
    for (let i = 1; i <= 21 && datasCompativeis.length < 3; i++) {
      const d = new Date(base);
      d.setDate(d.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      if (temJanelaCompativel(pro, iso, janela) && !pro.agenda.diasBloqueados.includes(iso)) datasCompativeis.push(iso);
    }
  }

  const logadoComoContratante = db.sessao?.role === "contratante";

  const solicitar = () => {
    if (!logadoComoContratante) {
      router.push(`/zelo/entrar?next=${encodeURIComponent("/zelo/p/" + (params?.slug ?? ""))}`);
      return;
    }
    const temFaixa = !!faixaPublicada;
    const pedido: PedidoEstagio = {
      servicoA: servicoSel?.bloco === "A" ? servico : undefined,
      servicosE: servicoSel?.bloco === "E" ? [{ codigo: servico, quantidade: 1 }] : [],
      faixaMin: temFaixa ? faixaPublicada.min : 0,
      faixaMax: temFaixa ? faixaPublicada.max : 0,
      data,
      janela,
      bairro: cepBairro,
      cidade: pro.cidade,
      uf: pro.uf,
    };
    try {
      const prev = window.sessionStorage.getItem("zelo_busca");
      const anterior = prev ? (JSON.parse(prev) as Record<string, unknown>) : {};
      window.sessionStorage.setItem(
        "zelo_busca",
        JSON.stringify({
          extrasB: [],
          extrasC: [],
          duracaoPretendida: 4,
          aceitaDeslocamento: true,
          insumosPref: "tanto_faz",
          convivencia: { animaisLivre: false, criancasIdosos: false, condominioRegra: false, vaga: true },
          ...anterior,
          ...pedido,
          // C82 — o canal de entrada deste pedido é o link de divulgação (PRD §divulgação).
          origem: "link" as const,
        })
      );
      const c = getDB().contratantes.find((x) => x.id === db.sessao?.userId);
      if (c) {
        const horario = `${data || hojeISO()}|${janela}`;
        const raw = window.sessionStorage.getItem("zelo_selecao");
        const atual = raw ? (JSON.parse(raw) as { horario: string; ids: string[] }) : { horario: "", ids: [] };
        const ids =
          atual.horario && atual.horario !== horario
            ? [pro.id]
            : atual.ids.includes(pro.id)
              ? atual.ids
              : atual.ids.length >= 3
                ? atual.ids
                : [...atual.ids, pro.id];
        window.sessionStorage.setItem("zelo_selecao", JSON.stringify({ horario, ids }));
      }
      router.push("/zelo/buscar/selecao");
    } catch {
      /* sem storage: segue o fluxo por navegação */
    }
  };

  const acaoUnica = () => {
    if (!servico) return;
    solicitar();
  };

  return (
    <Providers>
      <HydrationGate app="zelo">
        <div className="flex min-h-dvh flex-col bg-background">
          <header className="sticky top-0 z-30 border-b border-border bg-background">
            <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
              <span className="font-heading text-lg font-bold text-primary-texto">ZELO</span>
              <span className="text-sm text-muted-foreground">Perfil público</span>
            </div>
          </header>

          <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-6">
            <Card className="space-y-3">
              <div className="flex items-start gap-4">
                <Avatar nome={pro.nomeExibicao} foto={pro.fotoRosto} size={72} />
                <div className="min-w-0">
                  <ScreenTitle>{pro.nomeExibicao}</ScreenTitle>
                  <p className="text-sm font-semibold text-primary-texto">{categoriaPrincipal}</p>
                  <p className="text-sm text-muted-foreground">
                    {pro.cidade} — {pro.uf} · atende em raio de {pro.area.raio} km
                  </p>
                </div>
              </div>
              {pro.conferencia === "conferida" ? <DocumentSeal /> : <FactualLabel estado={pro.conferencia} />}
              <LevelContainer nivel={pro.nivel}>
                <RatingSummary media={pro.notaMedia} contagem={pro.avaliacoesCount} />
                <div className="mt-1 space-y-0.5">
                  <ClientCounter n={pro.clientesAtendidos} />
                  <ReferenceCounter n={pro.referenciasCount} />
                </div>
              </LevelContainer>
              {pro.descricao && <p className="text-sm text-foreground/90">{pro.descricao}</p>}
            </Card>

            <Card className="space-y-3">
              <CardTitle>Serviços declarados</CardTitle>
              <ul className="flex flex-wrap gap-2">
                {nomesServicos.map((n) => (
                  <li key={n} className="rounded-full border border-border bg-surface px-3 py-1 text-sm">{n}</li>
                ))}
              </ul>
            </Card>

            <Card className="space-y-2">
              <CardTitle>Capacidades e limites declarados</CardTitle>
              <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
                {pro.capacidades.D1 && <li>Trabalha em casa de madeira</li>}
                {pro.capacidades.D2 && <li>Trabalho acima de 2 metros, com EPI e acesso próprios</li>}
                {pro.capacidades.D3 && <li>Opera enceradeira ou vaporizador</li>}
                {pro.capacidades.D4 && <li>Remove resíduo de obra (pós-obra e pós-mudança)</li>}
                <li>Área máxima atendida: {pro.limites.areaMax} m²</li>
                <li>Máximo de banheiros por sessão: {pro.limites.banheirosMax}</li>
                <li>Máximo de quartos por sessão: {pro.limites.quartosMax}</li>
                <li>Andar máximo sem elevador: {pro.limites.andarMax}</li>
                <li>Peso máximo por item em mudança: {pro.limites.pesoMaxItem} kg</li>
              </ul>
            </Card>

            <Card className="space-y-2">
              <CardTitle>Condições de convivência e acesso</CardTitle>
              <p className="text-sm text-foreground/90">
                {pro.animais === "livre" ? "Atende com animais circulando livremente." : pro.animais === "outro_comodo" ? "Atende com animais mantidos em outro cômodo." : "Não atende com animais no imóvel durante o serviço."}
              </p>
              <p className="text-sm text-foreground/90">{pro.condominioRegra ? "Atende condomínios com regra de acesso." : "Não atende condomínios com regra de acesso."}</p>
              <p className="text-sm text-foreground/90">{pro.vagaExigida ? "Exige vaga de estacionamento (usa veículo próprio)." : "Não exige vaga de estacionamento."}</p>
            </Card>

            <Card className="space-y-2">
              <CardTitle>Faixas publicadas</CardTitle>
              <ul className="space-y-1 text-sm">
                {pro.faixas.length === 0 && <li className="text-muted-foreground">Nenhuma faixa publicada ainda.</li>}
                {pro.faixas.map((f) => (
                  <li key={`${f.servico}-${f.porte}`} className="flex justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                    <span>
                      {cat(f.servico)?.nome ?? f.servico}
                      {f.porte !== "unico" ? ` · porte ${FAIXAS_PORTE.find((p) => p.codigo === f.porte)?.nome ?? f.porte}` : ""}
                    </span>
                    <span className="font-semibold">{brl(f.min)} – {brl(f.max)}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="space-y-2">
              <CardTitle>Condições declaradas</CardTitle>
              <p className="text-sm text-foreground/90">
                Insumos: {pro.insumos.fornecimento === "levo" ? "a profissional leva os produtos" : pro.insumos.fornecimento === "contratante" ? "prefere que o contratante forneça" : "combinar com o contratante"}
                {pro.insumos.produtosNaoUsados.length > 0 ? ` · não usa: ${pro.insumos.produtosNaoUsados.join(", ")}` : ""}
              </p>
              <p className="text-sm text-foreground/90">Política de cancelamento: {pro.politicaCancelamento}</p>
              <p className="text-sm text-foreground/90">
                Formas de pagamento: {pro.pagamento.meios.map((m) => (m === "pix" ? "Pix" : m === "dinheiro" ? "Dinheiro" : m === "transferencia" ? "Transferência" : "Maquininha")).join(", ")}
              </p>
            </Card>

            {/* ---------- Estágio 1 — exatamente 4 conjuntos ---------- */}
            <Card className="space-y-4" highlight="primary">
              <CardTitle>Pedir estimativa com esta profissional</CardTitle>
              <Field label="1. CEP ou bairro">
                <Input value={cepBairro} onChange={(e) => setCepBairro(e.target.value)} placeholder="Bairro de referência ou CEP" />
              </Field>
              <Field label="2. Tipo de serviço">
                <Select
                  value={servico}
                  onChange={(e) => setServico(e.target.value)}
                  placeholder="Escolha o serviço"
                  options={CATALOGO.filter((i) => i.ativo && (i.bloco === "A" || i.bloco === "E")).map((i) => ({ value: i.codigo, label: i.nome }))}
                />
              </Field>
              <Field label="3. Porte aproximado do imóvel">
                <Select
                  value={porte}
                  onChange={(e) => setPorte(e.target.value)}
                  placeholder="Faixa de área aproximada"
                  options={FAIXAS_PORTE.map((f) => ({ value: f.codigo, label: f.nome }))}
                />
              </Field>
              <Field label="4. Data pretendida e janela (opcional)">
                <div className="space-y-2">
                  {/* C77 — input com rótulo programático próprio (o Field envolve um div, não o campo) */}
                  <Input type="date" aria-label="Data pretendida" value={data} onChange={(e) => setData(e.target.value)} min={hojeISO()} />
                  <WindowPicker value={janela} onChange={(v) => setJanela(v as Janela)} />
                </div>
              </Field>

              {servico && !incompatServico && (
                <div className="rounded-lg border border-border bg-surface p-3">
                  {faixaPublicada ? (
                    <>
                      <p className="text-sm text-muted-foreground">Faixa estimada publicada</p>
                      <p className="font-heading text-2xl font-bold">
                        {brl(faixaPublicada.min)} – {brl(faixaPublicada.max)}
                      </p>
                      {/* PRD §22.12 — primeiro estágio do link público (mensagem obrigatória verbatim) */}
                      <p className="mt-2 text-sm text-muted-foreground">{msgFaixaEstimadaLink(faixaPublicada.min, faixaPublicada.max)}</p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">Esta profissional não publicou faixa para esta combinação de serviço e porte. A conversa de valor acontece depois do pedido completo.</p>
                  )}
                </div>
              )}

              {incompatServico && (
                <WarningCard>
                  Esta profissional não declara realizar o serviço escolhido. Você pode continuar a conversa, mas as profissionais compatíveis com este serviço aparecem na busca do ZELO.
                </WarningCard>
              )}
              {incompatPorte && (
                <WarningCard>
                  O porte aproximado excede a área máxima declarada por esta profissional ({pro.limites.areaMax} m²). A incompatibilidade é informativa — você decide como seguir.
                </WarningCard>
              )}

              {data && !dataCompativel && (
                <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <p className="font-semibold">Sem janela declarada para esta data</p>
                  {datasCompativeis.length > 0 ? (
                    <>
                      <p className="mt-1 text-muted-foreground">Até 3 próximas datas compatíveis com a grade declarada:</p>
                      <ul className="mt-1 list-disc pl-5">
                        {datasCompativeis.map((d) => (
                          <li key={d}>
                            {new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" })}
                            {" — "}
                            {JANELAS.find((x) => x.id === janela)?.nome.toLowerCase()}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="mt-1 text-muted-foreground">Nenhuma data compatível nas próximas semanas para esta janela.</p>
                  )}
                </div>
              )}
              {data && dataCompativel && (
                <FixedNotice>
                  {JANELAS.find((x) => x.id === janela)?.nome} tem janela declarada por esta profissional na data escolhida. A confirmação depende do pedido completo.
                </FixedNotice>
              )}

              <FixedNotice>{TXT.estagio1}</FixedNotice>
              <Button onClick={acaoUnica} disabled={!servico}>Solicitar disponibilidade com esta faixa</Button>
              <Caption>Este formulário não pede nome, telefone, e-mail ou documento. Nada é enviado a ninguém neste estágio; o registro é apenas agregado e anônimo.</Caption>
            </Card>

            <Caption>
              Estado de conferência documental: {rotuloFactual(pro.conferencia)}
            </Caption>
          </main>

          <LegalFooter />
        </div>
      </HydrationGate>
    </Providers>
  );
}
