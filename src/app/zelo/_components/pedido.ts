// Estado da busca/seleção do contratante ZELO — sessionStorage (chaves zelo_*)
// Módulo local do pacote de rotas Z-01…Z-30 (Task 6). Não edita arquivos compartilhados.
import type { EntradaBusca } from "@/lib/search";
import type { PassoRelaxamento } from "@/lib/search";
import type { Contratante, Imovel, Janela, Profissional, Solicitacao } from "@/lib/types";
import { K, JANELAS } from "@/lib/constants";

export const KEY_BUSCA = "zelo_busca";
export const KEY_SELECAO = "zelo_selecao";
export const KEY_RELAXAMENTO = "zelo_relaxamento";
export const KEY_FILTRO_CONFERIDAS = "zelo_filtro_conferidas";
export const KEY_RESULTADOS_ULTIMOS = "zelo_resultados_ultimos";

export interface ItemSub {
  codigo: string;
  quantidade: number;
  subRespostas?: Record<string, string | number>;
}

export interface PedidoBusca {
  servicoA?: string;
  extrasB: ItemSub[];
  extrasC: ItemSub[];
  servicosE: ItemSub[];
  imovelId?: string;
  imovelAreaM2?: number;
  data: string; // ISO date
  janela: Janela;
  duracaoPretendida: number;
  faixaMin?: number;
  faixaMax?: number;
  aceitaDeslocamento: boolean;
  insumosPref: "contratante" | "profissional" | "tanto_faz";
  convivencia: { animaisLivre: boolean; criancasIdosos: boolean; condominioRegra: boolean; vaga: boolean };
  bairro: string;
  cidade: string;
  uf: string;
  // C82 — canal de entrada do pedido (PRD: contas preexistentes registram o canal
  // deste pedido). "link" quando o fluxo nasce no link de divulgação da profissional.
  origem?: "busca" | "link";
}

export interface SelecaoState {
  horario: string; // "data|janela"
  ids: string[];
}

// Contraproposta gravada como campo adicional da Solicitação (não altera o tipo compartilhado)
export interface Contraproposta {
  rodada: number;
  data: string; // ISO date
  janela: Janela;
  faixaMin: number;
  faixaMax: number;
  mensagem?: string;
  momento: string;
}

export type SolicitacaoComContraproposta = Solicitacao & { contraproposta?: Contraproposta };

export function solComContraproposta(s: Solicitacao): SolicitacaoComContraproposta {
  return s as SolicitacaoComContraproposta;
}

function guard(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function ler<T>(key: string, padrao: T): T {
  const s = guard();
  if (!s) return padrao;
  try {
    const raw = s.getItem(key);
    if (!raw) return padrao;
    return JSON.parse(raw) as T;
  } catch {
    return padrao;
  }
}

function gravar(key: string, valor: unknown) {
  const s = guard();
  if (!s) return;
  try {
    s.setItem(key, JSON.stringify(valor));
  } catch {
    /* modo privado: estado vive só na memória */
  }
}

// ---------- Pedido ----------
export function lerPedido(): PedidoBusca | null {
  return ler<PedidoBusca | null>(KEY_BUSCA, null);
}

export function salvarPedido(p: PedidoBusca) {
  gravar(KEY_BUSCA, p);
}

export function horarioDoPedido(p: PedidoBusca): string {
  return `${p.data}|${p.janela}`;
}

// ---------- Seleção (máx 3 por horário — PRD §35.2) ----------
export function lerSelecao(): SelecaoState {
  return ler<SelecaoState>(KEY_SELECAO, { horario: "", ids: [] });
}

export function salvarSelecao(s: SelecaoState) {
  gravar(KEY_SELECAO, s);
}

export function adicionarSelecao(profissionalId: string, horario: string): { ok: boolean; motivo?: string } {
  const atual = lerSelecao();
  if (atual.horario && atual.horario !== horario && atual.ids.length > 0) {
    // troca de horário reinicia a seleção (limite é por horário)
    gravar(KEY_SELECAO, { horario, ids: [profissionalId] });
    return { ok: true };
  }
  if (atual.ids.includes(profissionalId)) return { ok: true };
  if (atual.ids.length >= K.solicitacoesSimultaneas)
    return { ok: false, motivo: `Você já selecionou ${K.solicitacoesSimultaneas} profissionais para este horário. Confirme ou remova uma antes de selecionar outra.` };
  gravar(KEY_SELECAO, { horario, ids: [...atual.ids, profissionalId] });
  return { ok: true };
}

export function removerSelecao(profissionalId: string) {
  const atual = lerSelecao();
  gravar(KEY_SELECAO, { horario: atual.horario, ids: atual.ids.filter((i) => i !== profissionalId) });
}

export function limparSelecao() {
  gravar(KEY_SELECAO, { horario: "", ids: [] });
}

// ---------- Relaxamento / resultados ----------
export function lerRelaxamento(): PassoRelaxamento[] | null {
  return ler<PassoRelaxamento[] | null>(KEY_RELAXAMENTO, null);
}

export function salvarRelaxamento(passos: PassoRelaxamento[]) {
  gravar(KEY_RELAXAMENTO, passos);
}

export function salvarResultadosUltimos(ids: string[]) {
  gravar(KEY_RESULTADOS_ULTIMOS, ids);
}

export function lerResultadosUltimos(): string[] {
  return ler<string[]>(KEY_RESULTADOS_ULTIMOS, []);
}

// ---------- Filtro opcional (PRD §8.2) — desativado por padrão ----------
export function lerFiltroConferidas(): boolean {
  const s = guard();
  if (!s) return false;
  return s.getItem(KEY_FILTRO_CONFERIDAS) === "1";
}

export function salvarFiltroConferidas(v: boolean) {
  const s = guard();
  if (!s) return;
  s.setItem(KEY_FILTRO_CONFERIDAS, v ? "1" : "0");
}

// ---------- Construção da EntradaBusca do motor ----------
export function entradaDoPedido(
  p: PedidoBusca,
  contratante: Pick<Contratante, "insumosPref" | "convivenciaCriancaIdoso"> | undefined,
  imovel: Imovel | undefined,
  filtroSoConferidas: boolean
): EntradaBusca {
  return {
    contratante: {
      insumosPref: p.insumosPref ?? contratante?.insumosPref ?? "tanto_faz",
      convivenciaCriancaIdoso: p.convivencia.criancasIdosos || (contratante?.convivenciaCriancaIdoso ?? false),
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
    servicoA: p.servicoA,
    servicosE: p.servicosE.map((s) => ({ codigo: s.codigo, quantidade: s.quantidade, subRespostas: s.subRespostas })),
    extrasB: p.extrasB.map((s) => ({ ...s })),
    extrasC: p.extrasC.map((s) => ({ ...s })),
    data: p.data,
    janelaId: p.janela,
    faixaMin: p.faixaMin ?? 0,
    faixaMax: p.faixaMax ?? 0,
    duracaoPretendida: p.duracaoPretendida,
    bairro: p.bairro,
    cidade: p.cidade,
    uf: p.uf,
    aceitaDeslocamento: p.aceitaDeslocamento,
    convivencia: p.convivencia,
    filtroSoConferidas,
  };
}

// ---------- Datas e janelas ----------
const INICIO_JANELA: Record<Janela, number> = { manha: 8, tarde: 12, dia_inteiro: 8, noite: 18 };

export function inicioJanelaHora(j: Janela): number {
  return INICIO_JANELA[j];
}

export function nomeJanela(j: Janela): string {
  return JANELAS.find((x) => x.id === j)?.nome ?? j;
}

function janelaCompativel(declarada: Janela, pedida: Janela): boolean {
  if (declarada === "dia_inteiro") return true;
  return declarada === pedida;
}

export function dataTemJanela(pro: Profissional, dataISO: string, janelaId: Janela): boolean {
  const dow = new Date(dataISO + "T12:00:00").getDay();
  const ok = pro.agenda.grade.some((g) => g.dia === dow && janelaCompativel(g.janela, janelaId));
  return ok && !pro.agenda.diasBloqueados.includes(dataISO);
}

// Até 3 próximas datas compatíveis com a grade declarada (Estágio 1 e resultados)
export function proximasDatasCompativeis(pro: Profissional, dataISO: string, janelaId: Janela, max = 3): string[] {
  const out: string[] = [];
  const base = new Date(dataISO + "T12:00:00");
  for (let i = 0; i < 21 && out.length < max; i++) {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    if (i > 0 && dataTemJanela(pro, iso, janelaId)) out.push(iso);
  }
  return out;
}

// "Disponível até" factual: 24 h a partir do primeiro momento elegível ou 2 h antes da janela
export function disponivelAte(primeiroAvisoElegivel: string | undefined, criadoEm: string, dataISO: string, janela: Janela): string {
  const base = primeiroAvisoElegivel ?? criadoEm;
  const prazo = new Date(base).getTime() + K.prazoRespostaHoras * 3600000;
  const inicio = new Date(dataISO + "T12:00:00");
  inicio.setHours(inicioJanelaHora(janela), 0, 0, 0);
  const limite = Math.min(prazo, inicio.getTime() - 2 * 3600000);
  return new Date(limite).toISOString();
}

export function horasDesde(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 3600000;
}

// ---------- Auxiliares de apresentação ----------
export function bairroDoImovel(imovel: Imovel): string {
  const partes = imovel.enderecoCompleto.split(",").map((s) => s.trim()).filter(Boolean);
  if (partes.length >= 3) {
    // Varre de trás para frente ignorando cidade/UF, números e complementos (ap., casa, bloco...)
    const complementos = ["ap", "apt", "apto", "apartamento", "casa", "bloco", "fundos", "sobrado", "unidade"];
    for (let i = partes.length - 2; i >= 0; i--) {
      const parte = partes[i];
      const baixo = parte.toLowerCase();
      const soNumeros = /^[0-9\s.snbº°/-]+$/.test(baixo);
      const complemento = complementos.some((c) => baixo.startsWith(c));
      if (!soNumeros && !complemento && parte.length >= 3 && parte.length < 60) return parte;
    }
  }
  return "";
}

export function cidadeUFDoImovel(imovel: Imovel): { cidade: string; uf: string } {
  const partes = imovel.enderecoCompleto.split(",").map((s) => s.trim());
  const ultima = partes[partes.length - 1] ?? "";
  // Última parte no formato "Cidade - UF"; cidade separada por vírgula quando existir
  const uf = ultima.includes("-") ? ultima.split("-").pop()?.trim() ?? "" : "";
  const cidadeDaUltima = ultima.includes("-") ? ultima.split("-")[0]?.trim() ?? "" : ultima;
  const anterior = partes[partes.length - 2] ?? "";
  const cidade = anterior && !/^[0-9\s.snbº°,-]*$/.test(anterior) && anterior.length > 2 ? cidadeDaUltima || anterior : cidadeDaUltima;
  return { cidade, uf };
}

export function servicosQueFaz(pro: Profissional, limite = 4): string[] {
  // nomeCurto via catálogo é resolvido pela página; aqui devolve códigos "faz" ordenados
  return Object.keys(pro.servicos)
    .filter((c) => pro.servicos[c] === "faz")
    .sort((a, b) => a.localeCompare(b))
    .slice(0, limite);
}

export function perfilIndisponivel(pro: Profissional): boolean {
  // PRD §48: perfil oculto ou sem assinatura — "Indisponível no momento", sem revelar motivo
  return pro.oculto || pro.plano.id === "livre";
}

export function hojeISO(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
