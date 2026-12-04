"use client";

// Z-26 — Recontratação (§48): reaproveita imóvel e escopo do último acordo concluído,
// com revalidação OBRIGATÓRIA das travas técnicas e da janela (bloqueiosRigidos).
// Violação → RigidBlockAlert explicativo; nenhuma trava é relaxada. Envio cria
// Solicitação de origem "favoritos" e Conversa.
import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Card, CardTitle, Caption, Button, EmptyState, RigidBlockAlert, FixedNotice, DatePicker,
  WindowPicker, Avatar, toast,
  ScreenTitle,
  Skeleton,
} from "@/components/kit";
import { cat } from "@/lib/catalog";
import { TXT, JANELAS } from "@/lib/constants";
import { useApp, useContratanteAtual, useHydrated } from "@/lib/store";
import { bloqueiosRigidos, validarSubmissao, type EntradaBusca } from "@/lib/search";
import { nowISO, addDays } from "@/lib/utils";
import { Link as LinkIcon } from "lucide-react";
import { hojeISO, bairroDoImovel, cidadeUFDoImovel, perfilIndisponivel, dataTemJanela, proximasDatasCompativeis, inicioJanelaHora } from "@/app/zelo/_components/pedido";
import type { Janela } from "@/lib/types";

function textoBloqueio(codigo: string): string {
  const mapa: Record<string, string> = {
    D1: "casa de madeira exige capacidade declarada pela profissional",
    D2: "item acima de 2 metros exige capacidade em altura declarada",
    D3: "serviço de piso exige equipamento operado pela profissional",
    D4: "pós-obra ou pós-mudança exige capacidade específica declarada",
    area: "a área do imóvel excede o limite declarado",
    banheiros: "o número de banheiros excede o máximo declarado",
    quartos: "o número de quartos excede o máximo declarado",
    andar: "o andar sem elevador excede o limite declarado",
    escadas: "escadas íngremes são restrição declarada dela",
    peso: "o peso por item excede o limite declarado",
    animais: "política de animais declarada não é compatível",
    condominio: "regra de acesso de condomínio declarada não é compatível",
    vaga: "ela exige vaga de estacionamento e o imóvel não declara",
    janela_data: "a data pretendida não tem janela declarada na grade dela",
    raio: "o endereço está fora do raio declarado",
    regiao_excluida: "sua região está excluída do atendimento dela",
  };
  if (codigo.startsWith("servico_")) return `o serviço ${codigo.replace("servico_", "")} não consta entre os que ela declara realizar`;
  if (codigo.startsWith("habilitacao_")) return `a habilitação regulada de ${codigo.replace("habilitacao_", "")} não está liberada`;
  if (codigo.startsWith("piso_")) return "o tipo de piso não consta entre os tipos declarados por ela";
  if (codigo.startsWith("maquina_")) return "o serviço de piso depende de máquina pelas duas vias e nenhuma está declarada";
  if (codigo.startsWith("produto_")) return `ela não usa o produto ${codigo.replace("produto_", "")} que o escopo exige evitar`;
  return mapa[codigo] ?? "um requisito declarado por ela não é compatível com o pedido";
}

export default function RecontratarPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const contratante = useContratanteAtual();

  const proId = params?.id ?? "";
  const pro = db.profissionais.find((p) => p.id === proId);

  const ultimoAcordo = React.useMemo(() => {
    if (!contratante) return undefined;
    return db.acordos
      .filter((a) => a.contratanteId === contratante.id && a.profissionalId === proId && (a.estado === "concluido" || a.estado === "avaliado"))
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))[0];
  }, [db.acordos, contratante, proId]);

  // C80 — a data default honra a grade semanal declarada (§ favoritos, "dois toques"):
  // mantém a data do último acordo quando ainda futura e coberta pela grade; caso
  // contrário pré-seleciona, via proximasDatasCompativeis, a próxima data compatível
  // com a grade para a janela pretendida (estrita a partir de amanhã, mesma
  // antecedência prática do default anterior) que também passe pela revalidação de
  // submissão — em vez de um hoje+2 fixo que pode nascer bloqueado por "janela_data".
  // A revalidação obrigatória (bloqueiosRigidos + validarSubmissao) permanece intacta.
  const janelaInicial = (ultimoAcordo?.janela ?? "manha") as Janela;
  const dataAcordoCompativel =
    ultimoAcordo && ultimoAcordo.data > hojeISO() && pro && dataTemJanela(pro, ultimoAcordo.data, janelaInicial)
      ? ultimoAcordo.data
      : undefined;
  const candidatas = pro ? proximasDatasCompativeis(pro, hojeISO(), janelaInicial, 6) : [];
  const candidataElegivel = pro
    ? candidatas.find((d) => validarSubmissao(pro, d, inicioJanelaHora(janelaInicial), new Date()).ok)
    : undefined;
  const dataInicial = dataAcordoCompativel ?? candidataElegivel ?? candidatas[0] ?? addDays(hojeISO(), 2);
  const [data, setData] = React.useState(dataInicial);
  const [janela, setJanela] = React.useState<Janela>(janelaInicial);
  const hidratado = useHydrated();
  const [tocouHorario, setTocouHorario] = React.useState(false);
  // C80 — no carregamento direto (deep link) o store hidrata DEPOIS da primeira
  // renderização (o db nasce vazio), então o default dependente do db é aplicado
  // uma única vez quando a hidratação termina — desde que a pessoa não tenha
  // ajustado data ou janela (intenção explícita sempre vence o default).
  React.useEffect(() => {
    if (!hidratado || tocouHorario) return;
    setData(dataInicial);
    setJanela(janelaInicial);
  }, [hidratado, tocouHorario, dataInicial, janelaInicial]);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  if (!pro) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Recontratar</ScreenTitle>
        <EmptyState titulo="Profissional não encontrada" texto="Esta favorita não existe mais." acao={{ href: "/zelo/favoritos", label: "Voltar aos favoritos" }} />
      </AppShell>
    );
  }

  // C81 — PRD §48: perfil oculto ou sem assinatura permanece na lista como
  // "Indisponível no momento", sem revelar motivo, e o pedido de recontratação é
  // bloqueado antes do envio (PRD, linha 36: "pedido bloqueado com explicação").
  // A URL direta não pode contornar a marcação da lista.
  if (perfilIndisponivel(pro)) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Recontratar</ScreenTitle>
        <EmptyState
          titulo="Indisponível no momento"
          texto="Esta profissional permanece na sua lista privada, mas não pode receber um novo pedido de recontratação agora. Você pode montar um novo pedido pela busca quando quiser."
          acao={{ href: "/zelo/favoritos", label: "Voltar aos favoritos" }}
        />
      </AppShell>
    );
  }

  if (!ultimoAcordo) {
    return (
      <AppShell app="zelo">
        <EmptyState
          titulo="Nenhum acordo concluído para reaproveitar"
          texto="A recontratação reaproveita o imóvel e o escopo do último acordo concluído com esta profissional. Você também pode montar um novo pedido pela busca."
          acao={{ href: "/zelo/buscar", label: "Buscar profissionais" }}
        />
      </AppShell>
    );
  }

  const imovel = db.imoveis.find((i) => i.id === ultimoAcordo.imovelId);
  const nomeJanela = (JANELAS.find((j) => j.id === janela)?.nome ?? janela).toLowerCase();

  // ---------- Revalidação obrigatória (bloqueiosRigidos) ----------
  const entrada: EntradaBusca = {
    contratante: {
      insumosPref: contratante.insumosPref,
      convivenciaCriancaIdoso: contratante.convivenciaCriancaIdoso,
    },
    imovel,
    retrato: imovel
      ? {
          tipoConstrucao: imovel.tipoConstrucao,
          areaM2: imovel.areaM2,
          quartos: imovel.quartos,
          banheiros: imovel.banheiros,
          andar: imovel.andar,
          elevador: imovel.elevador,
          escadas: imovel.escadas,
          produtosRestricao: [],
        }
      : { tipoConstrucao: "alvenaria", areaM2: 0, quartos: 0, banheiros: 0, andar: 0, elevador: true, escadas: "normais", produtosRestricao: [] },
    servicoA: ultimoAcordo.escopo.find((i) => i.codigo.startsWith("A"))?.codigo,
    servicosE: ultimoAcordo.escopo.filter((i) => i.codigo.startsWith("E")).map((i) => ({ codigo: i.codigo, quantidade: i.quantidade, subRespostas: i.subRespostas })),
    extrasB: ultimoAcordo.escopo.filter((i) => i.codigo.startsWith("B")),
    extrasC: ultimoAcordo.escopo.filter((i) => i.codigo.startsWith("C")),
    data,
    janelaId: janela,
    faixaMin: ultimoAcordo.valorTotalMin,
    faixaMax: ultimoAcordo.valorTotalMax,
    duracaoPretendida: ultimoAcordo.duracaoEstimada,
    bairro: (imovel && (bairroDoImovel(imovel) || cidadeUFDoImovel(imovel).cidade)) || contratante.cidade,
    cidade: imovel ? cidadeUFDoImovel(imovel).cidade || pro.cidade : pro.cidade,
    uf: imovel ? cidadeUFDoImovel(imovel).uf || pro.uf : pro.uf,
    aceitaDeslocamento: true,
    convivencia: {
      animaisLivre: false,
      criancasIdosos: contratante.convivenciaCriancaIdoso,
      condominioRegra: imovel?.condominioRegraAcesso ?? false,
      vaga: imovel?.vagaEstacionamento ?? true,
    },
    filtroSoConferidas: false,
  };

  const bloqueios = bloqueiosRigidos(pro, entrada);
  const validacao = validarSubmissao(pro, data, janela === "manha" || janela === "dia_inteiro" ? 8 : janela === "tarde" ? 12 : 18, new Date());
  const podeEnviar = bloqueios.length === 0 && validacao.ok;

  const enviar = () => {
    if (!podeEnviar) {
      toast.erro("Corrija a data ou a janela antes de enviar.");
      return;
    }
    const idSol = add("solicitacoes", {
      contratanteId: contratante.id,
      imovelId: ultimoAcordo.imovelId,
      profissionalId: pro.id,
      origem: "favoritos" as const,
      estado: "enviada" as const,
      servicoA: entrada.servicoA,
      extrasB: entrada.extrasB,
      extrasC: entrada.extrasC,
      servicosE: entrada.servicosE,
      prioridades: ultimoAcordo.prioridades,
      aceitePrioridades: true,
      data,
      janela,
      duracaoPretendida: ultimoAcordo.duracaoEstimada,
      datasAlternativas: [],
      faixaPretendidaMin: ultimoAcordo.valorTotalMin,
      faixaPretendidaMax: ultimoAcordo.valorTotalMax,
      aceitaDeslocamento: true,
      retrato: entrada.retrato,
      convivencia: entrada.convivencia,
      rodadasContraproposta: 0,
      criadoEm: nowISO(),
    });
    add("conversas", { solicitacaoId: idSol, parteA: pro.id, parteB: contratante.id, somenteLeitura: false, mensagens: [], criadoEm: nowISO() });
    toast.sucesso("Pedido de recontratação enviado. O prazo de resposta segue a regra padrão.");
    router.push("/zelo/solicitacoes");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Recontratar {pro.nomeExibicao}</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Reaproveita o imóvel e o escopo do último acordo concluído. Tudo é revalidado antes do envio.</Caption>
        </div>

        <Card className="space-y-3">
          <div className="flex items-start gap-3">
            <Avatar nome={pro.nomeExibicao} foto={pro.fotoRosto} size={56} />
            <div className="min-w-0 flex-1">
              <p className="font-heading font-semibold">{pro.nomeExibicao}</p>
              <p className="text-sm text-muted-foreground">{pro.cidade} — {pro.uf}</p>
            </div>
          </div>
          <Caption>Último acordo concluído: {ultimoAcordo.clausula2Descricao}</Caption>
          <p className="text-sm">
            <span className="font-semibold">Escopo reaproveitado: </span>
            {ultimoAcordo.escopo.map((i) => `${cat(i.codigo)?.nome ?? i.codigo}${i.quantidade > 1 ? ` (${i.quantidade})` : ""}`).join(", ")}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Imóvel: </span>
            {imovel ? `${imovel.apelido} · ${imovel.areaM2} m²` : "imóvel do acordo não existe mais — escolha outro na busca"}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Faixa do último acordo: </span>
            R$ {ultimoAcordo.valorTotalMin}–{ultimoAcordo.valorTotalMax} · {ultimoAcordo.meioPagamento}
          </p>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Data e janela para o novo pedido</CardTitle>
          <FieldDatePicker data={data} setData={(v) => { setTocouHorario(true); setData(v); }} />
          <WindowPicker value={janela} onChange={(v) => { setTocouHorario(true); setJanela(v as Janela); }} />
          <Caption>A janela semanal declarada pela profissional nunca é alargada — o pedido só é enviado para data com janela compatível.</Caption>
        </Card>

        {bloqueios.length > 0 && (
          <Card className="space-y-2">
            <CardTitle>Revalidação das travas técnicas</CardTitle>
            <RigidBlockAlert
              motivo={`A recontratação não pode ser enviada: ${bloqueios.map(textoBloqueio).join("; ")}. Alterações de catálogo ou de perfil podem tornar o pedido incompatível, e nenhuma trava é relaxada.`}
            />
            <FixedNotice>
              Escolha outra profissional compatível para este pedido — a busca mantém todas as travas.
              <a href="/zelo/buscar" className="ml-2 inline-flex items-center gap-1 font-semibold text-primary-texto underline">
                <LinkIcon className="h-4 w-4" aria-hidden /> Buscar profissionais
              </a>
            </FixedNotice>
          </Card>
        )}

        {bloqueios.length === 0 && !validacao.ok && validacao.motivo && (
          // C49 — o motivo da validação (b) já traz "Horários válidos a partir das Xh.";
          // o sufixo antigo repetia a mesma frase duas vezes.
          <RigidBlockAlert motivo={`Envio bloqueado: ${validacao.motivo}`} />
        )}

        {bloqueios.length === 0 && (
          <FixedNotice>Revalidação completa: todas as travas técnicas do catálogo e da grade declarada foram conferidas contra o perfil atual de {pro.nomeExibicao}.</FixedNotice>
        )}

        <Button onClick={enviar} disabled={!podeEnviar}>
          {podeEnviar ? `Enviar pedido para ${data}, janela da ${nomeJanela}` : "Envio bloqueado pela revalidação"}
        </Button>
        <Caption>O envio cria uma solicitação de origem favoritos, com prazo de resposta padrão. A faixa pretendida segue o último acordo; ela pode contrapropor.</Caption>
      </div>
    </AppShell>
  );
}

function FieldDatePicker({ data, setData }: { data: string; setData: (v: string) => void }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold">Data pretendida</span>
      <DatePicker value={data} onChange={setData} min={hojeISO()} />
    </label>
  );
}
