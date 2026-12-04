"use client";

// Z-07/Z-08/Z-09 — Relaxamento progressivo da busca (PRD §31).
// Janela semanal NUNCA alargada — o que se move é a data. Nunca tela vazia.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Card, CardTitle, Caption, Button, Field, Input, FixedNotice, EmptyState, toast, ScreenTitle } from "@/components/kit";
import { buscarComRelaxamento, buscar, bloqueiosRigidos, type PassoRelaxamento, type EntradaBusca } from "@/lib/search";
import { cat } from "@/lib/catalog";
import { useApp, useContratanteAtual } from "@/lib/store";
import { nowISO } from "@/lib/utils";
import { lerPedido, lerRelaxamento, entradaDoPedido, salvarRelaxamento, KEY_FILTRO_CONFERIDAS } from "@/app/zelo/_components/pedido";
import { ResultadoCard } from "@/app/zelo/_components/resultado-card";
import type { Profissional } from "@/lib/types";

function explicacaoEscassez(entrada: EntradaBusca, profissionais: Profissional[]): string[] {
  const contagem: Record<string, number> = {};
  for (const p of profissionais) {
    if (p.oculto) continue;
    for (const b of bloqueiosRigidos(p, entrada)) contagem[b] = (contagem[b] ?? 0) + 1;
  }
  const textos: Record<string, () => string> = {
    raio: () => "São poucas profissionais na sua região imediata.",
    regiao_excluida: () => "Algumas profissionais excluíram explicitamente a sua região do atendimento.",
    janela_data: () => "Poucas profissionais declaram janelas compatíveis com a data pretendida.",
    animais: () => "Poucas profissionais atendem com animais circulando livremente.",
    condominio: () => "Poucas profissionais declaram atender condomínios com regra de acesso.",
    vaga: () => "A falta de vaga de estacionamento exclui as profissionais que exigem vaga garantida.",
    D1: () => "Casa de madeira exige declaração específica de capacidade, pouco comum.",
    D2: () => "Trabalho acima de 2 metros é pouco declarado entre as profissionais da região.",
    D4: () => "Pós-obra ou pós-mudança exige capacidade específica, pouco declarada.",
    area: () => "O porte do imóvel excede a área máxima declarada pela maioria.",
    banheiros: () => "O número de banheiros excede o máximo declarado pela maioria.",
    quartos: () => "O número de quartos excede o máximo declarado pela maioria.",
    andar: () => "O andar sem elevador excede o limite declarado pela maioria.",
    escadas: () => "Escadas íngremes são restrição declarada da maioria das profissionais.",
    peso: () => "O peso aproximado dos itens excede o limite declarado pela maioria.",
    piso: () => "O tipo de piso solicitado é pouco atendido.",
    maquina: () => "Serviços de piso dependem de máquina (da profissional ou no imóvel); há poucas declarações compatíveis.",
    produto: () => "As restrições de produtos reduzem a compatibilidade neste pedido.",
  };
  return Object.entries(contagem)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([codigo]) => {
      if (codigo.startsWith("servico_") || codigo.startsWith("habilitacao_")) {
        const cod = codigo.split("_")[1];
        return `São poucas profissionais com o serviço "${cat(cod)?.nome ?? cod}" declarado na região.`;
      }
      const base = codigo.split("_")[0];
      const fn = textos[base] ?? textos[codigo];
      return fn ? fn() : "Um requisito declarado pelas profissionais reduziu a lista.";
    });
}

export default function RelaxamentoPage() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const contratante = useContratanteAtual();

  const pedido = React.useMemo(() => lerPedido(), []);
  const salvo = React.useMemo(() => lerRelaxamento(), []);
  const [selecao, setSelecao] = React.useState<string[]>([]);
  const [email, setEmail] = React.useState("");
  const [esperaOk, setEsperaOk] = React.useState(false);
  const [versao, setVersao] = React.useState(0);
  const [modo, setModo] = React.useState<"escolha4" | "resultados4" | "zero">("resultados4");

  const imovel = db.imoveis.find((i) => i.id === pedido?.imovelId);

  const calculo = React.useMemo(() => {
    if (!pedido) return null;
    const entrada = entradaDoPedido(
      pedido,
      contratante,
      imovel,
      typeof window !== "undefined" && window.sessionStorage.getItem(KEY_FILTRO_CONFERIDAS) === "1"
    );
    const t0 = performance.now();
    const passos = salvo && salvo.length > 0 ? salvo : buscarComRelaxamento(entrada, db.profissionais);
    const duracaoMs = performance.now() - t0;
    if ((!salvo || salvo.length === 0) && passos.length > 0) salvarRelaxamento(passos);
    // se alguém chegar aqui sem relaxamento e com resultados diretos, volta aos resultados
    const r0 = passos.length === 0 ? buscar(entrada, db.profissionais) : [];
    return { entrada, passos, parcial: duracaoMs > 3000, r0Vazio: passos.length === 0 ? r0.length === 0 : true };
  }, [pedido, contratante, imovel, db.profissionais, salvo]);

  React.useEffect(() => {
    if (!calculo) return;
    if (calculo.passos.length === 0 && !calculo.r0Vazio) {
      router.replace("/zelo/buscar/resultados");
      return;
    }
    const u = calculo.passos[calculo.passos.length - 1];
    if (calculo.passos.length === 0 || (u?.passo === 4 && u.resultados.length === 0)) setModo("zero");
    else if (u?.passo === 4) setModo("escolha4");
  }, [calculo, router]);

  if (!pedido) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Relaxamento da busca</ScreenTitle>
        <EmptyState titulo="Nenhuma busca em andamento" texto="Comece um pedido para buscar profissionais." acao={{ href: "/zelo/buscar", label: "Começar uma busca" }} />
      </AppShell>
    );
  }

  if (!calculo) return null;

  const { entrada, passos, parcial } = calculo;
  const ultimo = passos[passos.length - 1];
  const passo4 = ultimo?.passo === 4 ? ultimo : undefined;
  const zeroAtivo = modo === "zero" || (passos.length === 0 && calculo.r0Vazio);

  const resumoPedido = () => {
    const servico = (pedido.servicoA ? cat(pedido.servicoA)?.nome : undefined) ?? (pedido.servicosE[0] ? cat(pedido.servicosE[0].codigo)?.nome : undefined) ?? "serviço";
    const janelaNome = pedido.janela === "manha" ? "manhã" : pedido.janela === "tarde" ? "tarde" : pedido.janela === "noite" ? "noite" : "dia inteiro";
    return `${servico} em ${pedido.bairro || pedido.cidade}, ${pedido.data}, janela da ${janelaNome}`;
  };

  const favoritar = (proId: string) => {
    if (!contratante) return;
    const existente = db.favoritos.find((f) => f.contratanteId === contratante.id && f.profissionalId === proId);
    if (existente) {
      useApp.getState().remove("favoritos", existente.id);
    } else {
      if (db.favoritos.filter((f) => f.contratanteId === contratante.id).length >= 50) {
        toast.erro("Limite de 50 favoritos. Remova um na lista de favoritos antes de salvar outra.");
        return;
      }
      add("favoritos", { contratanteId: contratante.id, profissionalId: proId, criadoEm: nowISO() });
    }
    setVersao((v) => v + 1);
  };

  const selecionar = (proId: string) => {
    if (selecao.includes(proId)) {
      setSelecao(selecao.filter((i) => i !== proId));
      return;
    }
    if (selecao.length >= 3) {
      toast.erro("Limite de 3 profissionais para este horário. Remova uma seleção antes de incluir outra.");
      return;
    }
    setSelecao([...selecao, proId]);
    toast.sucesso("Profissional adicionada à seleção.");
  };

  const registrarEspera = () => {
    if (!email.includes("@")) {
      toast.erro("Informe um e-mail válido para o aviso.");
      return;
    }
    add("listaEspera", { contratanteId: contratante?.id ?? "", resumo: resumoPedido(), criadoEm: nowISO() });
    setEsperaOk(true);
    toast.sucesso("Lista de espera registrada.");
  };

  const cards = (passo: PassoRelaxamento) => (
    <div className="space-y-4">
      {passo.resultados.map((r) => (
        <ResultadoCard
          key={r.profissional.id}
          resultado={r}
          pedido={pedido}
          selecionado={selecao.includes(r.profissional.id)}
          podeSelecionar={selecao.length < 3 || selecao.includes(r.profissional.id)}
          favoritado={!!contratante && db.favoritos.some((f) => f.contratanteId === contratante.id && f.profissionalId === r.profissional.id)}
          onFavoritar={() => favoritar(r.profissional.id)}
          onSelecionar={() => selecionar(r.profissional.id)}
        />
      ))}
      {selecao.length > 0 && <Button onClick={() => router.push("/zelo/buscar/selecao")}>Ir para a seleção ({selecao.length} de 3)</Button>}
    </div>
  );

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4" data-versao={versao}>
        <div className="mb-6">
          <ScreenTitle>Ajustes da busca</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            O relaxamento preserva todos os requisitos de segurança. Nenhuma janela semanal declarada é alargada — o que se move é a data procurada.
          </Caption>
        </div>

        {parcial && (
          <div className="rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm" role="alert">
            <p className="font-semibold">Busca parcial</p>
            <p className="mt-1">A busca ultrapassou o teto de 3 segundos e retornou o melhor conjunto parcial obtido.</p>
            <div className="mt-2">
              <Button variant="secondary" onClick={() => router.push("/zelo/buscar")}>Refinar</Button>
            </div>
          </div>
        )}

        {passos.map((p) => (
          <Card key={p.passo} className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Passo {p.passo} de 4</p>
            <p className="text-sm">{p.texto}</p>
            {p.passo !== 4 ? (
              p.resultados.length > 0 ? (
                cards(p)
              ) : (
                <Caption>Nenhum resultado neste passo; a busca segue ao próximo.</Caption>
              )
            ) : modo === "escolha4" ? (
              <>
                <p className="text-sm font-semibold">Escolha explícita — remover extras opcionais?</p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button onClick={() => setModo("resultados4")}>Procurar sem os extras opcionais</Button>
                  <Button variant="secondary" onClick={() => setModo("zero")}>Manter meu pedido</Button>
                </div>
              </>
            ) : modo === "resultados4" ? (
              <>
                <FixedNotice>Busca sem os extras opcionais escolhida. Os requisitos de segurança continuam valendo; nenhum campo rígido foi relaxado.</FixedNotice>
                {cards(p)}
              </>
            ) : null}
          </Card>
        ))}

        {zeroAtivo && (
          <>
            {!passo4 && passos.length > 0 && (
              <EmptyState titulo="Sem resultado nos passos anteriores" texto="A busca segue para as opções de continuação abaixo." />
            )}

            <Card className="space-y-3" highlight="primary">
              <CardTitle>Lista de espera por e-mail</CardTitle>
              <p className="text-sm text-muted-foreground">Avisamos quando surgir profissional compatível com o seu pedido na região.</p>
              {esperaOk ? (
                <p className="text-sm font-semibold text-success-texto">Lista de espera confirmada. Você receberá o aviso no e-mail informado.</p>
              ) : (
                <>
                  <Field label="Seu e-mail" required>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com.br" />
                  </Field>
                  <p className="text-sm text-muted-foreground">Pedido: {resumoPedido()}.</p>
                  <Button onClick={registrarEspera}>Registrar na lista de espera</Button>
                </>
              )}
            </Card>

            <Card className="space-y-2">
              <div className="flex items-center gap-2">
                <CardTitle>Pedidos em aberto</CardTitle>
              </div>
              <p className="text-sm text-muted-foreground">
                Publicar um pedido em aberto — visível a candidatas da região, sem nome, sem endereço exato e sem imagens — é uma alternativa à busca direta. Esta é uma sugestão informativa, não uma oferta ativa.
              </p>
              <Button variant="secondary" onClick={() => router.push("/zelo/pedidos-abertos")}>Conhecer pedidos em aberto</Button>
            </Card>

            <Card className="space-y-2">
              <CardTitle>Por que a busca ficou restrita</CardTitle>
              <Caption>Campos declarados pelas profissionais que reduziram a lista, em linguagem comum e sem julgamento.</Caption>
              <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
                {explicacaoEscassez(entrada, db.profissionais).map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
              <FixedNotice>A janela semanal declarada pelas profissionais nunca é alargada. Nos passos de data, o que se move é a data procurada, dentro das janelas declaradas.</FixedNotice>
              <Caption>Este espaço não apresenta oferta de assinatura: a escassez de resultado não é usada como argumento de venda.</Caption>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
