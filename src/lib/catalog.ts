// Catálogo único de serviços — mesma lista nos dois cadastros (PRD §14).
// Coeficientes de tempo: valores fixos, genéricos, técnicos e publicados.
// Nunca derivados de dados de outras profissionais; nunca variando por região.

export interface CatalogoItem {
  codigo: string;
  nome: string;
  descricao: string; // ≤100
  bloco: "A" | "B" | "C" | "D" | "E";
  tipo: "exclusivo" | "multipla" | "capacidade" | "secundario";
  subPergunta?: { chave: string; rotulo: string; opcoes?: string[]; tipo?: "quantidade" | "selecao" }[];
  classificacao: "rigido" | "avisavel" | "ordenavel";
  ativo: boolean;
  regulado?: boolean;
  coeficienteMin?: number; // horas por unidade (piso)
  coeficienteMax?: number; // horas por unidade (teto)
  exigeD2?: boolean; // acima de 2 metros
}

export const CATALOGO: CatalogoItem[] = [
  // Bloco A — Tipo de limpeza (escolha exclusiva)
  { codigo: "A1", nome: "Manutenção", descricao: "Varrer, passar pano, tirar pó, bancadas, sanitários e lixo. Imóvel em estado razoável.", bloco: "A", tipo: "exclusivo", classificacao: "ordenavel", ativo: true, coeficienteMin: 3.0, coeficienteMax: 4.0 },
  { codigo: "A2", nome: "Faxina detalhada", descricao: "Tudo da manutenção mais desengordurar, desencrostar, pontos altos e baixos, manchas e interior de móveis.", bloco: "A", tipo: "exclusivo", classificacao: "ordenavel", ativo: true, coeficienteMin: 5.0, coeficienteMax: 7.0 },
  { codigo: "A3", nome: "Pós-obra ou pós-mudança", descricao: "Remoção de resíduo de cimento, tinta, rejunte e poeira fina. Exige a capacidade de remoção de resíduo de obra.", bloco: "A", tipo: "exclusivo", classificacao: "rigido", ativo: true, coeficienteMin: 6.0, coeficienteMax: 9.0 },
  // Bloco B — Ambientes e superfícies (múltipla escolha, disponível quando há limpeza)
  { codigo: "B1", nome: "Cozinha completa", descricao: "Limpeza completa da cozinha.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, coeficienteMin: 0.5, coeficienteMax: 0.7 },
  { codigo: "B2", nome: "Coifa ou exaustor", descricao: "Desengordurar coifa ou exaustor.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, coeficienteMin: 0.4, coeficienteMax: 0.6 },
  { codigo: "B3", nome: "Ilha ou bancada em pedra", descricao: "Ilha ou bancada em pedra.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, coeficienteMin: 0.2, coeficienteMax: 0.3 },
  { codigo: "B4", nome: "Churrasqueira", descricao: "Interna ou externa.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "tipo", rotulo: "Interna ou externa?", opcoes: ["Interna", "Externa"] }], coeficienteMin: 0.8, coeficienteMax: 1.2 },
  { codigo: "B5", nome: "Geladeira e freezer (parte interna)", descricao: "Interior de geladeira e freezer.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, coeficienteMin: 0.5, coeficienteMax: 0.7 },
  { codigo: "B6", nome: "Armários e gavetas (parte interna)", descricao: "Interior de armários e gavetas.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "quantidade", rotulo: "Quantos armários e gavetas?", tipo: "quantidade" }], coeficienteMin: 0.12, coeficienteMax: 0.2 },
  { codigo: "B7", nome: "Guarda-roupas e cômodas (parte interna)", descricao: "Interior de guarda-roupas e cômodas.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "quantidade", rotulo: "Quantos guarda-roupas e cômodas?", tipo: "quantidade" }], coeficienteMin: 0.15, coeficienteMax: 0.25 },
  { codigo: "B8", nome: "Vidros, janelas e blindex", descricao: "Até 2 metros ou acima de 2 metros.", bloco: "B", tipo: "multipla", classificacao: "rigido", ativo: true, subPergunta: [{ chave: "altura", rotulo: "Altura", opcoes: ["Até 2 metros", "Acima de 2 metros"] }, { chave: "quantidade", rotulo: "Quantidade", tipo: "quantidade" }], coeficienteMin: 0.15, coeficienteMax: 0.25, exigeD2: true },
  { codigo: "B9", nome: "Box e blindex do banheiro", descricao: "Desencrostar box e blindex.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "quantidade", rotulo: "Quantidade de boxes", tipo: "quantidade" }], coeficienteMin: 0.4, coeficienteMax: 0.6 },
  { codigo: "B10", nome: "Banheiro (azulejo, rejunte, louças)", descricao: "Azulejo, rejunte e louças. Lavabo contado separado.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "quantidade", rotulo: "Quantidade (lavabo separado)", tipo: "quantidade" }], coeficienteMin: 0.4, coeficienteMax: 0.6 },
  { codigo: "B11", nome: "Paredes internas (lavar)", descricao: "Lavagem de paredes internas.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "area", rotulo: "Área aproximada", opcoes: ["Até 30 m²", "31 a 60 m²", "Acima de 60 m²"] }], coeficienteMin: 1.0, coeficienteMax: 2.0 },
  { codigo: "B12", nome: "Paredes externas (lavar)", descricao: "Até 2 metros ou acima de 2 metros.", bloco: "B", tipo: "multipla", classificacao: "rigido", ativo: true, subPergunta: [{ chave: "altura", rotulo: "Altura", opcoes: ["Até 2 metros", "Acima de 2 metros"] }], coeficienteMin: 1.0, coeficienteMax: 2.0, exigeD2: true },
  { codigo: "B13", nome: "Forro e teto", descricao: "Gesso, PVC, madeira ou laje.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "material", rotulo: "Material", opcoes: ["Gesso", "PVC", "Madeira", "Laje"] }], coeficienteMin: 1.0, coeficienteMax: 2.0 },
  { codigo: "B14", nome: "Áreas externas", descricao: "Quintal, varanda ou garagem.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "ambientes", rotulo: "Quais ambientes?", opcoes: ["Quintal", "Varanda", "Garagem"] }], coeficienteMin: 0.6, coeficienteMax: 1.0 },
  { codigo: "B15", nome: "Piscina", descricao: "Especialidade específica.", bloco: "B", tipo: "multipla", classificacao: "ordenavel", ativo: true, coeficienteMin: 1.5, coeficienteMax: 2.5 },
  // Bloco C — Pisos e trava de compatibilidade
  { codigo: "C1", nome: "Passar cera", descricao: "Cera em piso compatível. Depende de máquina pelas duas vias.", bloco: "C", tipo: "multipla", classificacao: "rigido", ativo: true, subPergunta: [{ chave: "piso", rotulo: "Tipo de piso", opcoes: ["Madeira", "Laminado", "Porcelanato", "Granito", "Outro"] }], coeficienteMin: 1.0, coeficienteMax: 1.5 },
  { codigo: "C2", nome: "Revitalização de piso interno", descricao: "Revitalização de piso interno.", bloco: "C", tipo: "multipla", classificacao: "rigido", ativo: true, subPergunta: [{ chave: "piso", rotulo: "Tipo de piso", opcoes: ["Madeira", "Laminado", "Porcelanato", "Granito", "Outro"] }, { chave: "area", rotulo: "Área", opcoes: ["Até 30 m²", "31 a 60 m²", "Acima de 60 m²"] }], coeficienteMin: 1.5, coeficienteMax: 2.5 },
  { codigo: "C3", nome: "Revitalização de piso externo", descricao: "Revitalização de piso externo.", bloco: "C", tipo: "multipla", classificacao: "rigido", ativo: true, subPergunta: [{ chave: "piso", rotulo: "Tipo de piso", opcoes: ["Madeira", "Laminado", "Porcelanato", "Granito", "Outro"] }, { chave: "area", rotulo: "Área", opcoes: ["Até 30 m²", "31 a 60 m²", "Acima de 60 m²"] }], coeficienteMin: 2.0, coeficienteMax: 3.0 },
  // Bloco D — Capacidades técnicas (declarações)
  { codigo: "D1", nome: "Trabalha em casa de madeira", descricao: "Capacidade declarada para imóveis com estrutura de madeira.", bloco: "D", tipo: "capacidade", classificacao: "rigido", ativo: true },
  { codigo: "D2", nome: "Trabalho acima de 2 metros", descricao: "Trabalho em altura acima de 2 metros, com EPI e acesso próprios.", bloco: "D", tipo: "capacidade", classificacao: "rigido", ativo: true },
  { codigo: "D3", nome: "Opera enceradeira ou vaporizador", descricao: "Opera equipamento de piso.", bloco: "D", tipo: "capacidade", classificacao: "rigido", ativo: true },
  { codigo: "D4", nome: "Remove resíduo de obra", descricao: "Capacidade para pós-obra e pós-mudança.", bloco: "D", tipo: "capacidade", classificacao: "rigido", ativo: true },
  // Bloco E — Serviços residenciais secundários (múltipla, independente de limpeza)
  { codigo: "E1", nome: "Lavar ou passar roupa", descricao: "Lavar e/ou passar roupa.", bloco: "E", tipo: "secundario", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "modalidade", rotulo: "Modalidade", opcoes: ["Só lavar", "Só passar", "Ambos"] }, { chave: "volume", rotulo: "Volume estimado", opcoes: ["Pequeno", "Médio", "Grande"] }], coeficienteMin: 1.0, coeficienteMax: 2.0 },
  { codigo: "E2", nome: "Lavar louça", descricao: "Lavar louça do dia ou acumulada.", bloco: "E", tipo: "secundario", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "volume", rotulo: "Volume", opcoes: ["Rotina diária", "Acúmulo", "Pós-evento"] }], coeficienteMin: 0.5, coeficienteMax: 1.0 },
  { codigo: "E3", nome: "Cozinhar", descricao: "Preparo de refeições.", bloco: "E", tipo: "secundario", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "refeicoes", rotulo: "Refeições", tipo: "quantidade" }, { chave: "pessoas", rotulo: "Pessoas", tipo: "quantidade" }, { chave: "ingredientes", rotulo: "Quem fornece os ingredientes?", opcoes: ["Eu", "A profissional", "Combinar"] }], coeficienteMin: 1.0, coeficienteMax: 2.5 },
  { codigo: "E5", nome: "Jardinagem", descricao: "Corte de grama, poda e recolhimento de folhas.", bloco: "E", tipo: "secundario", classificacao: "ordenavel", ativo: true, subPergunta: [{ chave: "area", rotulo: "Área aproximada", opcoes: ["Até 30 m²", "31 a 60 m²", "Acima de 60 m²"] }, { chave: "escopo", rotulo: "Escopo", opcoes: ["Corte de grama", "Poda", "Recolhimento de folhas"] }, { chave: "ferramentas", rotulo: "Ferramentas disponíveis", opcoes: ["No imóvel", "Da profissional", "Combinar"] }], coeficienteMin: 1.0, coeficienteMax: 2.0 },
  { codigo: "E6", nome: "Limpeza de calhas", descricao: "Limpeza de calhas.", bloco: "E", tipo: "secundario", classificacao: "rigido", ativo: true, subPergunta: [{ chave: "altura", rotulo: "Altura", opcoes: ["Até 2 metros", "Acima de 2 metros"] }], coeficienteMin: 1.0, coeficienteMax: 2.0, exigeD2: true },
  { codigo: "E7", nome: "Dedetização", descricao: "Serviço regulado. Exige declaração de habilitação e licença sanitária conferida.", bloco: "E", tipo: "secundario", classificacao: "rigido", ativo: true, regulado: true, subPergunta: [{ chave: "praga", rotulo: "Tipo de praga", opcoes: ["Baratas", "Cupins", "Roedores", "Outras"] }, { chave: "ambiente", rotulo: "Ambiente", opcoes: ["Interno", "Externo", "Ambos"] }], coeficienteMin: 1.0, coeficienteMax: 2.0 },
  { codigo: "E8", nome: "Mudança de móveis pesados", descricao: "Mudança de móveis pesados pela titular.", bloco: "E", tipo: "secundario", classificacao: "rigido", ativo: true, subPergunta: [{ chave: "itens", rotulo: "Quantidade de itens", tipo: "quantidade" }, { chave: "escadas", rotulo: "Escadas ou elevador?", opcoes: ["Escadas", "Elevador"] }, { chave: "peso", rotulo: "Peso aproximado por item", opcoes: ["Até 30 kg", "31 a 60 kg", "61 a 90 kg", "Acima de 90 kg"] }], coeficienteMin: 0.5, coeficienteMax: 1.5 },
  { codigo: "E9", nome: "Limpeza de fossa", descricao: "Serviço regulado. Exige declaração de habilitação e licença ambiental conferida.", bloco: "E", tipo: "secundario", classificacao: "rigido", ativo: true, regulado: true, subPergunta: [{ chave: "capacidade", rotulo: "Capacidade", opcoes: ["Pequena", "Média", "Grande"] }, { chave: "acesso", rotulo: "Acesso ao local", opcoes: ["Fácil", "Difícil"] }], coeficienteMin: 2.0, coeficienteMax: 4.0 },
];

export const SERVICOS_LIMPEZA = CATALOGO.filter((i) => i.bloco === "A");
export const SERVICOS_SECUNDARIOS = CATALOGO.filter((i) => i.bloco === "E");

export const FAIXAS_PORTE = [
  { codigo: "p1", nome: "Até 50 m²", min: 0, max: 50, acrescimoHoras: 0.0 },
  { codigo: "p2", nome: "51 a 100 m²", min: 51, max: 100, acrescimoHoras: 0.5 },
  { codigo: "p3", nome: "101 a 150 m²", min: 101, max: 150, acrescimoHoras: 1.0 },
  { codigo: "p4", nome: "151 a 200 m²", min: 151, max: 200, acrescimoHoras: 1.5 },
  { codigo: "p5", nome: "Acima de 200 m²", min: 201, max: 9999, acrescimoHoras: 2.0 },
];

export const PISOS = ["Madeira", "Laminado", "Porcelanato", "Granito", "Outro"];

export const PRODUTOS = ["Água sanitária", "Amoníaco", "Desengordurante", "Ácido", "Solvente", "Perfumaria forte"];

export const EQUIPAMENTOS = ["Enceradeira", "Vaporizador", "Lavadora de alta pressão", "Passadeira", "Extensão de altura"];

export const cat = (codigo: string) => CATALOGO.find((i) => i.codigo === codigo);

// Item efetivo do catálogo: base estática + sobreposição do painel do Admin
// (reclassificação/renome/desativação persistida em localStorage — N1-i do plano).
// O motor de busca honra a classificação EFETIVA: um item reclassificado como
// "Avisável" no Admin passa a informar divergência em vez de bloquear (§1080).
export interface EstadoCatalogoAdmin {
  alteracoes: Record<string, { classificacao?: CatalogoItem["classificacao"]; nome?: string; ativo?: boolean }>;
  criados: CatalogoItem[];
}

let cacheOverrides: { bruto: string; alteracoes: EstadoCatalogoAdmin["alteracoes"]; criados: CatalogoItem[] } | null = null;

function overridesAdmin(): EstadoCatalogoAdmin["alteracoes"] {
  if (typeof window === "undefined") return {};
  try {
    const bruto = window.localStorage.getItem("admin_catalogo_overrides");
    if (!bruto) return {};
    if (cacheOverrides?.bruto === bruto) return cacheOverrides.alteracoes;
    const estado = JSON.parse(bruto) as EstadoCatalogoAdmin;
    cacheOverrides = { bruto, alteracoes: estado.alteracoes ?? {}, criados: estado.criados ?? [] };
    return cacheOverrides.alteracoes;
  } catch {
    return {};
  }
}

export function catEfetiva(codigo: string): CatalogoItem | undefined {
  const base = cat(codigo);
  if (!base) return undefined;
  const alt = overridesAdmin()[codigo];
  if (!alt) return base;
  return { ...base, ...alt };
}

// Tabela fixa publicada de coeficientes (AD-22) — versão versionada
export const COEFICIENTES_VERSAO = "COEF-2026-1";

// Pesos de ordenação publicados (P-07 bloco 4)
export const PESOS = { nivel: 35, avaliacao: 30, perfilCompleto: 20, distancia: 15 };
export const PESOS_VERSAO = "PESOS-2026-1";
