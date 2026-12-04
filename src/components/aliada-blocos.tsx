"use client";

// Blocos auxiliares do núcleo de execução ALIADA (tarefa 4-a).
// Não substitui o kit (kit.tsx permanece canônico); apenas concentra
// helpers de domínio usados por várias telas do núcleo.

import { cat } from "@/lib/catalog";
import { JANELAS, TXT, K, rotuloFactual } from "@/lib/constants";
import type {
  Acordo, Contratante, Imovel, ItemQuantidade, Profissional,
  Solicitacao, ChecklistItem, CarteiraCliente,
} from "@/lib/types";
import { brl, dataBR, dataHoraBR, uid } from "@/lib/utils";

/* ---------- Janelas ---------- */
export function nomeJanela(j: string): string {
  return JANELAS.find((x) => x.id === j)?.nome ?? j;
}

const INICIO_PADRAO: Record<string, string> = {
  manha: "08:00",
  tarde: "13:00",
  dia_inteiro: "08:00",
  noite: "19:00",
};

// Início preferido da janela no dia informado (grade da profissional), com fallback factual
export function inicioJanela(pro: Profissional | undefined, dataISO: string, janela: string): string {
  const diaSemana = new Date(`${dataISO}T12:00:00`).getDay();
  const bloco = pro?.agenda.grade.find((g) => g.dia === diaSemana && g.janela === janela);
  return bloco?.inicioPreferida ?? INICIO_PADRAO[janela] ?? "12:00";
}

function dataComHora(dataISO: string, hora: string): Date {
  return new Date(`${dataISO}T${hora.length === 5 ? hora : "12:00"}:00`);
}

// Prazo de resposta: 24 h desde o primeiro momento elegível, ou 2 h antes da janela, o que ocorrer primeiro
export function prazoSolicitacao(sol: Solicitacao, pro: Profissional | undefined): Date {
  const base = sol.inicioPrazo ? new Date(sol.inicioPrazo) : new Date(sol.criadoEm);
  const fimPrazo = new Date(base.getTime() + K.prazoRespostaHoras * 60 * 60 * 1000);
  const inicioJanelaData = dataComHora(sol.data, inicioJanela(pro, sol.data, sol.janela));
  const limiteJanela = new Date(inicioJanelaData.getTime() - K.antecedenciaMinimaHoras * 60 * 60 * 1000);
  return fimPrazo < limiteJanela ? fimPrazo : limiteJanela;
}

/* ---------- Escopo ---------- */
function rotuloSub(codigo: string, chave: string): string {
  return cat(codigo)?.subPergunta?.find((s) => s.chave === chave)?.rotulo ?? chave;
}

export function rotuloItem(item: ItemQuantidade): string {
  const nome = cat(item.codigo)?.nome ?? item.codigo;
  const subs = item.subRespostas && Object.keys(item.subRespostas).length > 0
    ? " (" + Object.entries(item.subRespostas).map(([k, v]) => `${rotuloSub(item.codigo, k)}: ${String(v)}`).join("; ") + ")"
    : "";
  return `${nome}${subs}`;
}

export function escopoLinhas(escopo: ItemQuantidade[]): string[] {
  return escopo.map((it) => `${rotuloItem(it)}${it.quantidade > 1 ? ` × ${it.quantidade}` : ""}`);
}

/* ---------- Prioridades (rótulos factuais dos cômodos) ---------- */
export const ROTULOS_PRIORIDADE: Record<string, string> = {
  cozinha: "Cozinha",
  banheiros: "Banheiros",
  quartos: "Quartos",
  sala: "Sala",
  area_externa: "Área externa",
  lavabos: "Lavabos",
  outros: "Outros ambientes",
};

export function chavesPrioridade(prioridades: Record<string, "prioritario" | "secundario">, tipo: "prioritario" | "secundario"): string[] {
  return Object.entries(prioridades).filter(([, v]) => v === tipo).map(([k]) => k);
}

/* ---------- Hash simples para o resumo criptográfico do aceite (demonstração) ---------- */
export function hashSimples(texto: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x1000193;
  for (let i = 0; i < texto.length; i++) {
    h1 = (h1 ^ texto.charCodeAt(i)) * 0x01000193;
    h1 >>>= 0;
    h2 = (h2 + texto.charCodeAt(i) * (i + 7)) * 0x85ebca6b;
    h2 >>>= 0;
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, "0");
  return `sha256:${hex(h1)}${hex(h2)}`;
}

/* ---------- Checklist derivado do escopo e das preferências ---------- */
export const SECOES_CHECKLIST: { id: ChecklistItem["secao"]; titulo: string; ajuda: string }[] = [
  { id: "alertas", titulo: "Alertas da casa", ajuda: "Restrições e cuidados deste imóvel. Não é marcável e fica visível durante toda a sessão." },
  { id: "prioritarios", titulo: "Prioritários", ajuda: "Execução garantida dentro da duração combinada." },
  { id: "secundarios", titulo: "Secundários", ajuda: "Atendidos apenas se houver tempo hábil." },
  { id: "notas", titulo: "Notas privadas", ajuda: "Lembretes seus para esta sessão. Estritamente privados." },
];

export function gerarItensChecklist(
  escopo: ItemQuantidade[],
  prioridades: Record<string, "prioritario" | "secundario">,
  alertas: string[]
): ChecklistItem[] {
  const itens: ChecklistItem[] = [];
  for (const a of alertas) itens.push({ id: uid("it"), descricao: a, secao: "alertas", marcado: false });
  const prioritarios = chavesPrioridade(prioridades, "prioritario");
  const secundarios = chavesPrioridade(prioridades, "secundario");
  if (prioritarios.length > 0 || secundarios.length > 0) {
    for (const k of prioritarios)
      itens.push({ id: uid("it"), descricao: `${ROTULOS_PRIORIDADE[k] ?? k} — prioritário`, secao: "prioritarios", marcado: false });
    for (const item of escopo)
      itens.push({ id: uid("it"), descricao: escopoLinhas([item])[0], secao: "prioritarios", marcado: false });
    for (const k of secundarios)
      itens.push({ id: uid("it"), descricao: `${ROTULOS_PRIORIDADE[k] ?? k} — secundário`, secao: "secundarios", marcado: false });
  } else {
    for (const item of escopo)
      itens.push({ id: uid("it"), descricao: escopoLinhas([item])[0], secao: "prioritarios", marcado: false });
  }
  return itens;
}

export function alertasDoAcordo(imovel: Imovel | undefined, sol: Solicitacao | undefined, pro: Profissional, contratante: Contratante | undefined): string[] {
  const alertas: string[] = [];
  const restricoes = sol?.retrato.produtosRestricao ?? [];
  for (const p of restricoes) alertas.push(`Não usar produto: ${p}`);
  for (const p of pro.insumos.produtosNaoUsados) alertas.push(`Profissional não usa: ${p}`);
  if (sol?.convivencia.animaisLivre) alertas.push("Animal no imóvel — confirmar onde fica durante o serviço");
  if (sol?.convivencia.criancasIdosos || contratante?.convivenciaCriancaIdoso) alertas.push("Crianças ou idosos presentes durante o serviço");
  if (sol?.convivencia.condominioRegra || imovel?.condominioRegraAcesso) alertas.push("Condomínio com regra de acesso — combinar liberação com a portaria");
  if (sol?.convivencia.vaga === false) alertas.push("Sem vaga de estacionamento garantida");
  if (imovel?.observacoes) alertas.push(imovel.observacoes);
  alertas.push(`Insumos: ${pro.insumos.fornecimento === "levo" ? "fornecidos pela profissional" : pro.insumos.fornecimento === "contratante" ? "fornecidos pelo contratante" : "a combinar entre as partes"}`);
  return alertas;
}

/* ---------- Rótulo de origem / estados ---------- */
export function pillEstadoCompromisso(estado: string): string {
  return estado === "nao_compareceu" ? "nao_comparecimento" : estado;
}

export function origemSolicitacao(origem: Solicitacao["origem"]): string {
  const mapa: Record<Solicitacao["origem"], string> = {
    busca: "Busca no ZELO",
    link: "Link de divulgação",
    favoritos: "Favoritos",
    pedido_aberto: "Pedido em aberto",
  };
  return mapa[origem];
}

// Bairro do imóvel extraído do endereço completo — exibe apenas o bairro,
// nunca o endereço exato antes do acordo (mesma heurística do módulo ZELO).
export function bairroDoImovel(imovel: Imovel | undefined): string {
  if (!imovel) return "";
  const partes = imovel.enderecoCompleto.split(",").map((s) => s.trim());
  if (partes.length >= 3) {
    const bairro = partes[partes.length - 3];
    const uf = partes[partes.length - 1];
    if (bairro && uf && !bairro.toLowerCase().includes("ap") && bairro.length < 60) return bairro;
  }
  return "";
}

/* ---------- Cláusulas do acordo (PRD §37.2) ---------- */
export interface Clausula {
  numero: number;
  titulo: string;
  texto: string;
}

const FORNECIMENTO_LABEL: Record<string, string> = {
  levo: "fornecidos pela profissional",
  contratante: "fornecidos pelo contratante",
  tanto_faz: "a combinar entre as partes",
};

export function clausulasDoAcordo(
  acordo: Acordo,
  contratante: Contratante | undefined,
  profissional: Profissional,
  imovel: Imovel | undefined
): Clausula[] {
  const escopo = escopoLinhas(acordo.escopo);
  const prioritarios = chavesPrioridade(acordo.prioridades, "prioritario").map((k) => ROTULOS_PRIORIDADE[k] ?? k);
  const secundarios = chavesPrioridade(acordo.prioridades, "secundario").map((k) => ROTULOS_PRIORIDADE[k] ?? k);
  return [
    {
      numero: 1,
      titulo: "Identificação das partes",
      texto: `Contratante: ${contratante?.nomeCompleto ?? "—"} (${contratante?.tipoPessoa === "pj" ? "pessoa jurídica" : "pessoa física"}). ` +
        `Profissional: ${profissional.nomeCompleto}, profissional autônoma. ` +
        `Registro factual do estado de conferência documental da profissional: ${rotuloFactual(profissional.conferencia)}`,
    },
    {
      numero: 2,
      titulo: "Descrição do serviço",
      texto:
        `${acordo.clausula2Descricao}\n` +
        `Escopo combinado: ${escopo.length > 0 ? escopo.join("; ") : "—"}. ` +
        (prioritarios.length > 0 ? `Prioritários: ${prioritarios.join(", ")}. ` : "") +
        (secundarios.length > 0 ? `Secundários: ${secundarios.join(", ")}. ` : "") +
        TXT.prioridades,
    },
    {
      numero: 3,
      titulo: "Local, data e duração",
      texto: `Endereço do imóvel: ${imovel?.enderecoCompleto ?? "combinado entre as partes"}. Data: ${dataBR(acordo.data)}. ` +
        `Janela: ${nomeJanela(acordo.janela)}. Duração estimada: ${acordo.duracaoEstimada} horas — este número é uma estimativa, não um registro de tempo.`,
    },
    {
      numero: 4,
      titulo: "Valor e quitação",
      // C118 ([2.12.0]) — regime único (min=max) redige "Valor combinado"; faixa redige intervalo
      texto:
        (acordo.valorTotalMin === acordo.valorTotalMax
          ? `Valor combinado: ${brl(acordo.valorTotalMin)}. Meio de pagamento: ${acordo.meioPagamento}. `
          : `Valor total combinado: de ${brl(acordo.valorTotalMin)} a ${brl(acordo.valorTotalMax)}. Meio de pagamento: ${acordo.meioPagamento}. ` +
            `Este acordo registra faixa — as partes confirmam o valor exato no momento da quitação. `) +
        `Momento único de quitação: ao término da sessão. As partes ratificam a inexistência de retenção, custódia, divisão ou garantia financeira pela plataforma. ${TXT.naoCustodia}`,
    },
    {
      numero: 5,
      titulo: "Insumos e equipamentos",
      texto: `Insumos: ${FORNECIMENTO_LABEL[profissional.insumos.fornecimento] ?? "a combinar"}. ` +
        `Equipamentos declarados pela profissional: ${profissional.insumos.equipamentosPossui.length > 0 ? profissional.insumos.equipamentosPossui.join(", ") : "nenhum"}. ` +
        `Equipamentos informados no imóvel: ${imovel?.equipamentosImovel.length ? imovel.equipamentosImovel.join(", ") : "nenhum"}. ` +
        `Quando a compatibilidade de piso se apoiar apenas no equipamento do imóvel: ${TXT.pisoEquipamento}`,
    },
    {
      numero: 6,
      titulo: "Política de cancelamento",
      texto: acordo.clausula6Texto,
    },
    {
      numero: 7,
      titulo: "Acesso ao imóvel",
      texto: `Regra de condomínio e portaria: ${imovel?.condominioRegraAcesso ? "o imóvel informa regra de acesso — combinar liberação" : "sem regra especial informada"}. ` +
        `Animais: ${imovel?.observacoes ? "ver observações do imóvel na cláusula de local" : "combinado entre as partes"}. Presença de terceiros: combinada entre as partes. ` +
        `Declaração expressa: "As instruções de entrada no imóvel — senhas, códigos, chaves — não são coletadas nem guardadas pela plataforma. As partes as trocam diretamente pelo canal que preferirem. Se o condomínio exige liberação prévia, as partes combinam diretamente quem será informado à portaria; a plataforma não registra visitantes nem acompanhantes." ${TXT.acessoAcordo}`,
    },
    {
      numero: 8,
      titulo: "Imagens do imóvel",
      texto: "Qualquer registro fotográfico do imóvel é feito pelas partes por seus próprios meios, fora da plataforma, que não solicita, não recebe e não armazena imagens do imóvel.",
    },
    {
      numero: 9,
      titulo: "Ausência de vínculo",
      texto: "As partes declaram a inexistência de vínculo empregatício entre si e com a plataforma, que atua exclusivamente como fornecedora de software e não é parte na prestação do serviço.",
    },
    {
      numero: 10,
      titulo: "Limites da plataforma",
      texto: "A plataforma não garante qualidade, pontualidade ou resultado; não realiza pagamento por danos ou prejuízos; não decide quem tem razão em desacordos; não define preço.",
    },
    {
      numero: 11,
      titulo: "Tratamento de contato",
      texto: "As partes tomam ciência de que nome completo e telefone voltam a ser ocultados da interface do contratante em cancelamento anterior à data da sessão, e de que o registro interno do vínculo é preservado pelo prazo legal para eventual apuração de denúncia.",
    },
    {
      numero: 12,
      titulo: "Natureza das declarações técnicas",
      texto: "As capacidades técnicas declaradas são autodeclarações da profissional, sem certificação, validação presencial de aptidão ou fornecimento de equipamento pela plataforma.",
    },
    {
      numero: 13,
      titulo: "Foro, dados e direitos",
      texto: `Foro eleito: comarca de ${profissional.cidade} - ${profissional.uf}. Tratamento de dados conforme o Aviso de Privacidade publicado. ` +
        "Canal de direitos acessível sem conta, com prazo de resposta de 15 dias.",
    },
  ];
}

export function textoAcordoDownload(acordo: Acordo, clausulas: Clausula[]): string {
  const linhas: string[] = [
    "ACORDO DIGITAL — ALIADA · ZELO",
    `Versão: v${acordo.versao}`,
    `Identificador: ${acordo.id}`,
    `Criado em: ${dataHoraBR(acordo.criadoEm)}`,
    "",
  ];
  for (const c of clausulas) linhas.push(`Cláusula ${c.numero} — ${c.titulo}`, c.texto, "");
  linhas.push(
    "Aceite eletrônico",
    "Não é certificado digital qualificado. A força probatória decorre do aceite mútuo deste meio, declarado pelas partes no próprio documento.",
    ""
  );
  if (acordo.aceiteProfissional)
    linhas.push(`Aceite da profissional: ${dataHoraBR(acordo.aceiteProfissional.dataHora)} · origem ${acordo.aceiteProfissional.origemRede} · ${acordo.aceiteProfissional.aparelho} · resumo ${acordo.aceiteProfissional.resumo}`);
  if (acordo.aceiteContratante)
    linhas.push(`Aceite do contratante: ${dataHoraBR(acordo.aceiteContratante.dataHora)} · origem ${acordo.aceiteContratante.origemRede} · ${acordo.aceiteContratante.aparelho} · resumo ${acordo.aceiteContratante.resumo}`);
  return linhas.join("\n");
}

/* ---------- Carteira ---------- */
export function clientesAtivos(carteira: CarteiraCliente[], profissionalId: string): CarteiraCliente[] {
  return carteira.filter((c) => c.profissionalId === profissionalId && !c.arquivado);
}
