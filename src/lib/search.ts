// Motor de busca em três camadas + relaxamento progressivo (PRD Parte 4)
// Camada 1: bloqueios rígidos · Camada 2: avisos de divergência · Camada 3: ordenação neutra
import type { Profissional, Solicitacao, Imovel, Contratante } from "./types";
import { PESOS, cat, catEfetiva, FAIXAS_PORTE } from "./catalog";
import { K } from "./constants";
import { distanciaCentroide } from "./geo";

export interface Aviso {
  codigo: string;
  texto: string;
}

export interface EntradaBusca {
  contratante: Pick<Contratante, "insumosPref" | "convivenciaCriancaIdoso">;
  imovel?: Imovel;
  retrato: Solicitacao["retrato"];
  servicoA?: string;
  servicosE: { codigo: string; quantidade: number; subRespostas?: Record<string, string | number> }[];
  extrasB: Solicitacao["extrasB"];
  extrasC: Solicitacao["extrasC"];
  data: string;
  janelaId: Solicitacao["janela"];
  faixaMin: number;
  faixaMax: number;
  duracaoPretendida?: number;
  bairro: string;
  cidade: string;
  uf: string;
  aceitaDeslocamento: boolean;
  convivencia: { animaisLivre: boolean; criancasIdosos: boolean; condominioRegra: boolean; vaga: boolean };
  filtroSoConferidas: boolean; // desativado por padrão (PRD §8.2)
  relaxRaio?: boolean; // interno (relaxamento)
  relaxData?: boolean; // interno (relaxamento)
}

export interface Fatores {
  nivel: number;
  avaliacao: number;
  perfilCompleto: number;
  distancia: number;
  pontuacao: number;
}

export interface ResultadoBusca {
  profissional: Profissional;
  fatores: Fatores;
  avisos: Aviso[];
}

// ---------- Camada 1: bloqueios rígidos ----------
export function bloqueiosRigidos(p: Profissional, e: EntradaBusca): string[] {
  const bloqueios: string[] = [];
  const r = e.retrato;

  // 1. Serviço declarado (prevalência de "não faz") — o motor honra a classificação (N1-i):
  //    · "não faz" EXPLÍCITO bloqueia sempre (recusa declarada vale para qualquer classe);
  //    · item NÃO DECLARADO bloqueia só quando a classificação é rígida;
  //    · item NÃO DECLARADO classificado "Avisável" não bloqueia — vira aviso na Camada 2 (§1080).
  const naoDeclaradoBloqueia = (codigo: string) => {
    const decl = p.servicos[codigo];
    if (decl === "faz") return false;
    if (decl === "nao_faz") return true;
    return catEfetiva(codigo)?.classificacao === "rigido";
  };
  if (e.servicoA && naoDeclaradoBloqueia(e.servicoA)) bloqueios.push(`servico_${e.servicoA}`);
  for (const s of e.servicosE) {
    if (naoDeclaradoBloqueia(s.codigo)) bloqueios.push(`servico_${s.codigo}`);
  }

  // 2. Habilitações e capacidades
  for (const s of e.servicosE) {
    const c = cat(s.codigo);
    if (c?.regulado && !p.servicos[s.codigo]) bloqueios.push(`habilitacao_${s.codigo}`);
  }
  const exigeD2 = [...e.extrasB, ...e.extrasC, ...e.servicosE].some(
    (i) => cat(i.codigo)?.exigeD2 && i.subRespostas?.altura === "Acima de 2 metros"
  );
  if (exigeD2 && !p.capacidades.D2) bloqueios.push("D2");
  if (r.tipoConstrucao === "madeira" && !p.capacidades.D1) bloqueios.push("D1");
  if (e.servicoA === "A3" && !p.capacidades.D4) bloqueios.push("D4");

  // 3. Compatibilidade de piso (C1/C2/C3): tipo declarado + máquina por uma das duas vias
  for (const c of e.extrasC) {
    const tipoPiso = (c.subRespostas?.piso as string) || e.imovel?.pisoPredominante || "";
    if (tipoPiso && !p.tiposPiso.includes(tipoPiso)) { bloqueios.push(`piso_${c.codigo}`); continue; }
    const viaPro = p.capacidades.D3 && p.insumos.equipamentosPossui.some((eq) => eq === "Enceradeira" || eq === "Vaporizador");
    const viaImovel = (e.imovel?.equipamentosImovel ?? []).some((eq) => eq === "Enceradeira" || eq === "Vaporizador");
    if (!viaPro && !viaImovel) bloqueios.push(`maquina_${c.codigo}`);
  }

  // 4. Limites físicos
  if (r.areaM2 > p.limites.areaMax) bloqueios.push("area");
  if (r.banheiros > p.limites.banheirosMax) bloqueios.push("banheiros");
  if (r.quartos > p.limites.quartosMax) bloqueios.push("quartos");
  if (!r.elevador && r.andar > p.limites.andarMax) bloqueios.push("andar");
  if (r.escadas === "ingremes" && !p.limites.escadasIngremes) bloqueios.push("escadas");
  const e8 = e.servicosE.find((s) => s.codigo === "E8");
  if (e8) {
    const faixasPeso: Record<string, number> = { "Até 30 kg": 30, "31 a 60 kg": 60, "61 a 90 kg": 90, "Acima de 90 kg": 120 };
    const peso = faixasPeso[String(e8.subRespostas?.peso)] ?? 30;
    if (peso > p.limites.pesoMaxItem) bloqueios.push("peso");
  }

  // 5. Restrições de insumos
  for (const prod of r.produtosRestricao) {
    if (p.insumos.produtosNaoUsados.includes(prod)) bloqueios.push(`produto_${prod}`);
  }

  // 6. Convivência e acesso
  if (e.convivencia.animaisLivre && p.animais !== "livre") bloqueios.push("animais");
  if (e.convivencia.condominioRegra && !p.condominioRegra) bloqueios.push("condominio");
  if (!e.convivencia.vaga && p.vagaExigida) bloqueios.push("vaga");

  // 7. Raio e regiões excluídas (raio relaxado no passo 1; cidade/UF NUNCA se cruzam — C75:
  //    "Ampliamos a busca em até 15 km" não pode exibir profissional de outra cidade/estado)
  if (p.cidade !== e.cidade || p.uf !== e.uf) {
    bloqueios.push("raio");
  } else {
    const d = distanciaCentroide(e.bairro, e.cidade, e.uf, p);
    if (!e.relaxRaio && d > p.area.raio) bloqueios.push("raio");
    if (p.area.regioesExcluidas.some((reg) => e.bairro.toLowerCase().includes(reg.toLowerCase()))) bloqueios.push("regiao_excluida");
  }

  // 8. Janela declarada compatível com a DATA pretendida (relaxado no passo 2)
  if (!e.relaxData && e.data && !Number.isNaN(new Date(e.data + "T12:00:00").getTime())) {
    const dow = new Date(e.data + "T12:00:00").getDay();
    const janelaOk = p.agenda.grade.some((g) => g.dia === dow && janelaCompativel(g.janela, e.janelaId));
    const bloqueado = p.agenda.diasBloqueados.includes(e.data);
    if (!janelaOk || bloqueado) bloqueios.push("janela_data");
  }

  return bloqueios;
}

function janelaCompativel(declarada: string, pedida: string): boolean {
  if (declarada === "dia_inteiro") return true;
  return declarada === pedida;
}

// ---------- Camada 2: avisos de divergência (nunca penaliza) ----------
export function avisosDivergencia(p: Profissional, e: EntradaBusca): Aviso[] {
  const avisos: Aviso[] = [];

  if (e.contratante.insumosPref === "contratante" && p.insumos.fornecimento === "levo")
    avisos.push({ codigo: "insumos", texto: "Você informou que fornece os produtos; esta profissional prefere levar os dela. Combinem antes." });
  if (e.contratante.insumosPref === "profissional" && p.insumos.fornecimento === "contratante")
    avisos.push({ codigo: "insumos", texto: "Esta profissional prefere que você forneça os produtos. Combinem antes." });

  if (e.extrasC.length > 0) {
    const viaPro = p.capacidades.D3 && p.insumos.equipamentosPossui.length > 0;
    if (!viaPro && (e.imovel?.equipamentosImovel.length ?? 0) > 0)
      avisos.push({ codigo: "piso_equipamento", texto: "O serviço de piso depende do equipamento existente no imóvel. Confirme o modelo e a compatibilidade com o produto antes do início." });
  }

  if (e.duracaoPretendida && e.servicoA) {
    const a = cat(e.servicoA);
    const porte = FAIXAS_PORTE.find((f) => e.retrato.areaM2 >= f.min && e.retrato.areaM2 <= f.max);
    if (a?.coeficienteMin) {
      const estimada = Math.round(a.coeficienteMin + (porte?.acrescimoHoras ?? 0));
      if (estimada > e.duracaoPretendida)
        avisos.push({ codigo: "duracao", texto: `Você pretende ${e.duracaoPretendida} horas; a estimativa dela para este imóvel é de ${estimada} horas.` });
    }
  }

  if (e.servicoA) {
    const porte = FAIXAS_PORTE.find((f) => e.retrato.areaM2 >= f.min && e.retrato.areaM2 <= f.max);
    const faixaPub = p.faixas.find((f) => f.servico === e.servicoA && (porte ? f.porte === porte.codigo : f.porte === "unico"));
    if (faixaPub && e.faixaMin > 0 && e.faixaMin < faixaPub.min)
      avisos.push({ codigo: "faixa_abaixo", texto: `Sua faixa pretendida está abaixo da faixa publicada por esta profissional (R$ ${faixaPub.min} a R$ ${faixaPub.max}). Ela pode contrapropor.` });
  }

  if (e.convivencia.criancasIdosos)
    avisos.push({ codigo: "criancas_idosos", texto: "Você informou que haverá crianças ou idosos no imóvel durante o serviço. Esta profissional não declarou atendimento nessa condição. Combinem antes." });

  if (!e.aceitaDeslocamento && p.area.deslocamento === "sim")
    avisos.push({ codigo: "deslocamento", texto: "Esta profissional cobra deslocamento e você marcou que não pretende pagar. Combinem antes." });

  // N1-i — item selecionado classificado "Avisável" que a profissional não declara
  // (ou declara "não faz" — caso possível em extras B/C, que nunca bloqueiam por
  // declaração): divergência informada antes do envio (§1080), sem bloquear a busca.
  const selecionados = (
    [e.servicoA, ...e.servicosE.map((s) => s.codigo), ...e.extrasB.map((i) => i.codigo), ...e.extrasC.map((i) => i.codigo)].filter(
      (c): c is string => !!c
    )
  );
  for (const codigo of [...new Set(selecionados)]) {
    if (catEfetiva(codigo)?.classificacao !== "avisavel") continue;
    const nome = catEfetiva(codigo)?.nome ?? codigo;
    const decl = p.servicos[codigo];
    if (!decl) {
      avisos.push({ codigo: `item_avisavel_${codigo}`, texto: `Ela não declara este serviço (${nome}); combinem antes.` });
    } else if (decl === "nao_faz") {
      avisos.push({ codigo: `item_avisavel_${codigo}`, texto: `Ela não faz este serviço (${nome}); combinem antes.` });
    }
  }

  return avisos;
}

// ---------- Camada 3: ordenação neutra ----------
export function fatorPerfilCompleto(p: Profissional): number {
  const blocos = [
    (p.descricao?.length ?? 0) > 0 && !!p.fotoRosto ? 1 : 0,
    Object.values(p.servicos).some((v) => v === "faz") ? 1 : 0,
    Object.values(p.capacidades).every((v) => typeof v === "boolean") ? 1 : 0,
    p.limites.areaMax > 0 && p.limites.banheirosMax > 0 && p.limites.quartosMax > 0 && p.limites.andarMax > 0 && p.limites.alturaMax > 0 ? 1 : 0,
    p.animais !== undefined && typeof p.condominioRegra === "boolean" && typeof p.vagaExigida === "boolean" ? 1 : 0,
    p.agenda.grade.length > 0 ? 1 : 0,
    p.faixas.length > 0 ? 1 : 0,
  ];
  return blocos.reduce((a, b) => a + b, 0) / 7;
}

export function pontuar(p: Profissional, e: EntradaBusca): Fatores {
  const nivel = PESOS.nivel * (p.nivel === 3 ? 1 : p.nivel === 2 ? 0.7 : 0);
  const av = p.avaliacoesCount >= K.limiarAvaliacoes && p.notaMedia !== undefined ? PESOS.avaliacao * ((p.notaMedia - 1) / 4) : PESOS.avaliacao * K.valorNeutro;
  const perfil = PESOS.perfilCompleto * fatorPerfilCompleto(p);
  const d = distanciaCentroide(e.bairro, e.cidade, e.uf, p);
  const dist = d === 0 ? PESOS.distancia : PESOS.distancia * Math.max(0, 1 - d / Math.max(1, p.area.raio));
  const pontuacao = nivel + av + perfil + dist;
  return { nivel, avaliacao: av, perfilCompleto: perfil, distancia: dist, pontuacao: Math.round(pontuacao * 10) / 10 };
}

function executar(e: EntradaBusca, profissionais: Profissional[]): ResultadoBusca[] {
  const elegiveis = profissionais.filter((p) => !p.oculto);
  const resultados: ResultadoBusca[] = elegiveis
    .filter((p) => (e.filtroSoConferidas ? p.conferencia === "conferida" : true))
    .filter((p) => bloqueiosRigidos(p, e).length === 0)
    .map((p) => ({ profissional: p, fatores: pontuar(p, e), avisos: avisosDivergencia(p, e) }));
  return resultados.sort((a, b) => b.fatores.pontuacao - a.fatores.pontuacao || a.profissional.id.localeCompare(b.profissional.id));
}

export function buscar(e: EntradaBusca, profissionais: Profissional[]): ResultadoBusca[] {
  return executar(e, profissionais);
}

// ---------- Relaxamento progressivo (PRD §31): nunca tela vazia ----------
export interface PassoRelaxamento {
  passo: 1 | 2 | 3 | 4;
  texto: string;
  resultados: ResultadoBusca[];
}

const TEXTOS = {
  1: "Não encontramos profissionais compatíveis na sua região imediata. Ampliamos a busca em até 15 km.",
  2: "Ampliamos também para os próximos 7 dias, dentro das janelas que as profissionais declararam.",
  3: "Mostramos profissionais que atendem todos os requisitos de segurança, mas com preferências diferentes das suas. Você combina os detalhes com elas.",
  4: "Alguns extras tornam a busca muito restrita. Quer procurar sem eles e combinar depois? Os requisitos de segurança continuam valendo.",
} as const;

export function buscarComRelaxamento(e: EntradaBusca, profissionais: Profissional[]): PassoRelaxamento[] {
  const dataInvalida = !e.data || Number.isNaN(new Date(e.data + "T12:00:00").getTime());
  if (dataInvalida) e = { ...e, relaxData: true };
  const r0 = executar(e, profissionais);
  if (r0.length > 0) return [];

  const passos: PassoRelaxamento[] = [];
  const e1 = { ...e, relaxRaio: true };
  const r1 = executar(e1, profissionais);
  if (r1.length > 0) return [{ passo: 1, texto: TEXTOS[1], resultados: r1 }];

  // Passo 2: datas alternativas + 7 dias seguintes, dentro das janelas declaradas
  const datas = [e.data, ...next7Days(e.data)];
  let r2: ResultadoBusca[] = [];
  for (const dt of datas) {
    r2 = executar({ ...e1, data: dt }, profissionais);
    if (r2.length > 0) break;
  }
  if (r2.length > 0)
    return [
      { passo: 1, texto: TEXTOS[1], resultados: [] },
      { passo: 2, texto: TEXTOS[2], resultados: r2 },
    ];

  // Passo 3: apenas preferências avisáveis — tudo que era rígido continua rígido
  const r3 = executar({ ...e1, relaxData: true }, profissionais);
  if (r3.length > 0)
    return [
      { passo: 1, texto: TEXTOS[1], resultados: [] },
      { passo: 2, texto: TEXTOS[2], resultados: [] },
      { passo: 3, texto: TEXTOS[3], resultados: r3 },
    ];

  // Passo 4: reduzir ao núcleo essencial — sugere remover extras opcionais, com escolha explícita
  const e4: EntradaBusca = {
    ...e1,
    relaxData: true,
    extrasB: e.extrasB.filter((i) => catEfetiva(i.codigo)?.classificacao === "rigido"),
    extrasC: e.extrasC.filter((i) => catEfetiva(i.codigo)?.classificacao === "rigido"),
    servicosE: e.servicosE.filter((s) => catEfetiva(s.codigo)?.classificacao === "rigido"),
  };
  const r4 = executar(e4, profissionais);
  return [
    { passo: 1, texto: TEXTOS[1], resultados: [] },
    { passo: 2, texto: TEXTOS[2], resultados: [] },
    { passo: 3, texto: TEXTOS[3], resultados: [] },
    { passo: 4, texto: TEXTOS[4], resultados: r4 },
  ];
}

function next7Days(iso: string): string[] {
  const out: string[] = [];
  if (!iso || Number.isNaN(new Date(iso + "T12:00:00").getTime())) return out;
  const base = new Date(iso + "T12:00:00");
  for (let i = 1; i <= 7; i++) {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

// Validação cumulativa de submissão (PRD §21.3): antecedência + prazo elegível
export function validarSubmissao(
  profissional: Profissional,
  dataISO: string,
  inicioJanelaHora: number,
  momentoEnvio: Date
): { ok: boolean; motivo?: string; primeirosHorariosValidos?: number[] } {
  const ant = profissional.agenda.antecedenciaMinima;
  const inicioJanela = new Date(dataISO + "T12:00:00");
  inicioJanela.setHours(inicioJanelaHora, 0, 0, 0);
  // (a) momento_envio + antecedência ≤ início da janela
  const limiteA = new Date(momentoEnvio.getTime() + ant * 3600000);
  if (limiteA.getTime() > inicioJanela.getTime())
    return { ok: false, motivo: `A janela começa antes da antecedência mínima declarada pela profissional (${ant} horas).`, primeirosHorariosValidos: [] };
  // (b) primeiro momento elegível de notificação + 2h ≤ início da janela
  const notif = primeiroMomentoElegivel(profissional, dataISO, momentoEnvio);
  if (notif && new Date(notif.getTime() + 2 * 3600000).getTime() > inicioJanela.getTime()) {
    const h = Math.max(inicioJanela.getHours() + 1, 10);
    return { ok: false, motivo: "O prazo de resposta não teria tempo para correr antes do início da janela. Horários válidos a partir das " + h + "h.", primeirosHorariosValidos: [h, h + 1, h + 2] };
  }
  return { ok: true };
}

// C82 — Primeiro momento elegível de notificação (PRD §58 + §21.3): primeira abertura de
// QUALQUER janela declarada ≥ momento do envio, olhando os sete dias anteriores ao serviço
// e o próprio dia. Antes, apenas as janelas do dia do serviço entravam na conta, o que
// bloqueava pedidos remotos de profissionais com aberturas menos de 2h antes da janela.
export function primeiroMomentoElegivel(profissional: Profissional, dataISO: string, momentoEnvio: Date): Date | null {
  const inicioMap: Record<string, number> = { manha: 8, tarde: 12, dia_inteiro: 8, noite: 18 };
  const base = new Date(dataISO + "T12:00:00");
  const candidatos: Date[] = [];
  for (let i = 7; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(d.getDate() - i);
    const dow = d.getDay();
    const grades = profissional.agenda.grade.filter((g) => g.dia === dow);
    for (const g of grades) {
      const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate(), inicioMap[g.janela], 0, 0, 0);
      if (dt.getTime() >= momentoEnvio.getTime()) candidatos.push(dt);
    }
  }
  if (candidatos.length === 0) return null;
  return candidatos.sort((a, b) => a.getTime() - b.getTime())[0];
}
