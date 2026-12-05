// ATENÇÃO: ARQUIVO GERADO — não editar manualmente.
// Fonte de verdade: prisma/seed.ts (recompilar com esbuild após mudanças):
//   npx esbuild prisma/seed.ts --bundle --platform=node --format=esm --charset=utf8 \
//     --external:@prisma/client --outfile=prisma/seed.generated.mjs
// O bundle é commitado para que o seed rode na Railway com Node puro
// (sem runner TypeScript no deploy).
// prisma/seed.ts
import { PrismaClient } from "@prisma/client";

// src/lib/constants.ts
var K = {
  bloqueioTentativas: 10,
  bloqueioDuracaoMin: 30,
  sessaoDias: 30,
  linkValidadeMin: 15,
  encerramentoRemotoSeg: 60,
  antecedenciaMinimaHoras: 2,
  prazoRespostaHoras: 24,
  pausaNoturnaInicio: 21,
  pausaNoturnaFim: 8,
  desistenciaHoras: 12,
  solicitacoesSimultaneas: 3,
  solicitacoesAbertasNovo: 3,
  solicitacoesAbertasPosAcordo: 10,
  solicitacoesMesLivre: 3,
  rodadasContraproposta: 2,
  conclusaoAutomaticaHoras: 24,
  avaliacaoCegaDias: 7,
  limiarAvaliacoes: 3,
  valorNeutro: 0.5,
  contatoPosSessaoDias: 30,
  ocultacaoCancelamentoSeg: 60,
  retencaoMensagensDias: 90,
  retencaoRecusaDias: 90,
  liquidezJanelaDias: 30,
  divergenciaAvisoHoras: 48,
  divergenciaComposicaoDias: 5,
  imoveisPorContratante: 10,
  favoritosMax: 50,
  carteiraLivre: 5,
  preferidosLivre: 5,
  orcamentosLivre: 10,
  historicoLivreDias: 90,
  obsPagamentoMax: 150,
  descricaoPerfilMax: 300,
  descItemCatalogoMax: 100,
  textoRecomendacaoMax: 200,
  experienciaDias: 14,
  tentativasCobranca: ["D+1", "D+3", "D+7"],
  cortesiaDias: 7,
  arrependimentoDias: 7,
  participacaoAnualAlerta: 35,
  participacaoAnualTeto: 40,
  conferenciaAlvoHoras: 24,
  conferenciaMaxHoras: 48,
  conferenciaAlertaRejeicao: 20,
  chaveGranpazMin: 5,
  respostaDenunciaHoras: 24,
  respostaGeralDias: 3,
  respostaDireitosDias: 15,
  respostaContestacaoDias: 10,
  mensagensGeraisDia: 5,
  anexosFaleConosco: 3,
  muralTituloMax: 80,
  muralTextoMax: 1500,
  avisoPesoDias: 30,
  avisoPerdaMeritoDias: 15,
  relaxamentoRaioDegraus: [5, 10, 15],
  relaxamentoDataDias: 7,
  buscaTetoSeg: 3,
  acessoPublicoPorMin: 30,
  cachePassivoSeg: 300,
  cacheExposicaoSeg: 5,
  abortSeg: 5,
  retryIntervaloSeg: 15,
  marcaLocalValidadeHoras: 24,
  valorQuitacaoPt: 24,
  planoMensal: 49.9,
  planoAnual: 499,
  planoAnualMensalEq: 41.58
};

// src/lib/seed.ts
var DB_VERSION = 9;
var hoje = /* @__PURE__ */ new Date();
var iso = (d2) => d2.toISOString();
var dia = (offset, h = 10, m = 0) => {
  const d2 = new Date(hoje);
  d2.setDate(d2.getDate() + offset);
  d2.setHours(h, m, 0, 0);
  return iso(d2);
};
var dataISO = (offset) => dia(offset).slice(0, 10);
var termosV = "v2.1-2026-11-01";
function proBase(p) {
  return {
    role: "profissional",
    emailConfirmado: true,
    telefoneConfirmado: true,
    telefone: "(11) 90000-0000",
    nascimento: "1990-05-12",
    cidade: "São Paulo",
    uf: "SP",
    senha: "demo1234",
    termos: { aliada: termosV, privacidade_aliada: termosV },
    criadoEm: dia(-200),
    descricao: "",
    experiencia: 5,
    servicos: {},
    capacidades: { D1: false, D2: false, D3: false, D4: false },
    limites: { areaMax: 200, banheirosMax: 3, quartosMax: 4, andarMax: 4, alturaMax: 2, pesoMaxItem: 40, escadasIngremes: false, madeira: false },
    insumos: { fornecimento: "levo", produtosNaoUsados: [], equipamentosPossui: ["Enceradeira"] },
    animais: "livre",
    condominioRegra: true,
    vagaExigida: true,
    veiculoProprio: true,
    tiposPiso: ["Madeira", "Laminado", "Porcelanato"],
    area: { raio: 15, regioesExcluidas: [], deslocamento: "faixa" },
    agenda: {
      grade: [
        { dia: 1, janela: "manha", inicioPreferida: "08:00", duracaoEstimada: 4, meioPeriodo: true },
        { dia: 2, janela: "manha", inicioPreferida: "08:00", duracaoEstimada: 4, meioPeriodo: true },
        { dia: 3, janela: "tarde", inicioPreferida: "13:00", duracaoEstimada: 6, meioPeriodo: false },
        { dia: 4, janela: "manha", inicioPreferida: "08:00", duracaoEstimada: 4, meioPeriodo: true },
        { dia: 5, janela: "dia_inteiro", inicioPreferida: "08:00", duracaoEstimada: 8, meioPeriodo: false }
      ],
      antecedenciaMinima: 2,
      limiteServicosDia: 2,
      diasBloqueados: [],
      excecoes: []
    },
    faixas: [],
    pagamento: { meios: ["pix", "dinheiro"], chave: "marta@aliada.demo", observacoes: "Aceito combinar horários de chegada com antecedência.", aceitaNegociar: false },
    politicaCancelamento: "Cancelamento com aviso até 24 horas antes: sem cobrança. Cancelamentos após esse prazo: combinado direto entre as partes.",
    referenciasCount: 3,
    conferencia: "nao_conferida",
    nivel: 1,
    oculto: false,
    clientesAtendidos: 0,
    avaliacoesCount: 0,
    plano: { id: "livre", emExperiencia: false, status: "ativa", primeiraCobrancaConfirmada: false },
    notificacoesPrefs: {},
    fotoRosto: "/fotos/pro-marta.svg",
    ...p
  };
}
function seedDB() {
  const marta = proBase({
    id: "pro_marta",
    nomeCompleto: "Marta Ferreira Oliveira",
    nomeExibicao: "Marta Oliveira",
    email: "marta@demo.com.br",
    cpf: "52998224725",
    telefone: "(11) 98888-1234",
    fotoRosto: "/fotos/pro-marta.svg",
    descricao: "Há 8 anos cuidando de residências com atenção a detalhes. Trabalho com produtos que escolho com você, agenda que eu mesma defino e preço que combina em conversa direta.",
    experiencia: 8,
    servicos: { A1: "faz", A2: "faz", A3: "faz", B1: "faz", B2: "faz", B3: "faz", B4: "faz", B5: "faz", B6: "faz", B7: "faz", B8: "faz", B9: "faz", B10: "faz", B11: "nao_faz", B12: "nao_faz", B13: "faz", B14: "faz", B15: "nao_faz", C1: "faz", C2: "faz", C3: "nao_faz", E1: "faz", E2: "faz", E3: "nao_faz", E5: "faz", E6: "nao_faz", E7: "faz", E8: "faz", E9: "nao_faz" },
    capacidades: { D1: true, D2: true, D3: true, D4: true },
    D2AceiteRisco: true,
    limites: { areaMax: 200, banheirosMax: 3, quartosMax: 4, andarMax: 4, alturaMax: 4, pesoMaxItem: 60, escadasIngremes: false, madeira: true },
    insumos: { fornecimento: "levo", produtosNaoUsados: ["Ácido"], equipamentosPossui: ["Enceradeira", "Vaporizador"] },
    animais: "livre",
    faixas: [
      { servico: "A1", porte: "p2", min: 160, max: 220 },
      { servico: "A1", porte: "p3", min: 200, max: 280 },
      { servico: "A2", porte: "p2", min: 280, max: 360 },
      { servico: "A2", porte: "p3", min: 338, max: 480 },
      { servico: "A3", porte: "p3", min: 420, max: 560 },
      { servico: "E1", porte: "unico", min: 80, max: 140 },
      { servico: "E5", porte: "unico", min: 90, max: 160 }
    ],
    conferencia: "conferida",
    nivel: 3,
    nivelMotivo: "Reputação consolidada — via recente: 30 avaliações ou mais nos últimos 12 meses, média 4,8 ou mais",
    clientesAtendidos: 12,
    notaMedia: 4.9,
    avaliacoesCount: 4,
    plano: { id: "pro_anual", emExperiencia: false, status: "ativa", primeiraCobrancaConfirmada: true },
    notificacoesPrefs: { nova_solicitacao: { push: true, email: true }, contraproposta: { push: true, email: true }, lembrete_sessao: { push: true, email: false } },
    criadoEm: dia(-400)
  });
  const renata = proBase({
    id: "pro_renata",
    nomeCompleto: "Renata Alves Souza",
    nomeExibicao: "Renata Souza",
    email: "renata@demo.com.br",
    cpf: "11144477735",
    telefone: "(11) 97777-4321",
    fotoRosto: "/fotos/pro-renata.svg",
    descricao: "Profissional autônoma, organizada e pontual. Prefiro imóveis até 100 m² e combino tudo direto com você.",
    experiencia: 3,
    servicos: { A1: "faz", A2: "faz", B1: "faz", B9: "faz", B10: "faz", E1: "faz", E2: "faz", E3: "faz" },
    capacidades: { D1: false, D2: false, D3: false, D4: false },
    limites: { areaMax: 100, banheirosMax: 2, quartosMax: 3, andarMax: 2, alturaMax: 2, pesoMaxItem: 30, escadasIngremes: false, madeira: false },
    insumos: { fornecimento: "contratante", produtosNaoUsados: ["Água sanitária", "Amoníaco"], equipamentosPossui: [] },
    animais: "outro_comodo",
    tiposPiso: ["Porcelanato", "Granito"],
    area: { raio: 10, regioesExcluidas: ["Cidade Jardim"], deslocamento: "combinar" },
    agenda: {
      grade: [
        { dia: 2, janela: "manha", inicioPreferida: "08:00", duracaoEstimada: 4, meioPeriodo: true },
        { dia: 4, janela: "tarde", inicioPreferida: "13:00", duracaoEstimada: 4, meioPeriodo: true },
        { dia: 6, janela: "manha", inicioPreferida: "09:00", duracaoEstimada: 3, meioPeriodo: true }
      ],
      antecedenciaMinima: 4,
      limiteServicosDia: 1,
      diasBloqueados: [],
      excecoes: []
    },
    faixas: [
      { servico: "A1", porte: "p2", min: 150, max: 190 },
      { servico: "A2", porte: "p2", min: 220, max: 300 },
      { servico: "E3", porte: "unico", min: 70, max: 120 }
    ],
    pagamento: { meios: ["pix"], chave: "renata@demo.com.br", observacoes: "", aceitaNegociar: true },
    politicaCancelamento: "Aviso de 12 horas antes.",
    referenciasCount: 2,
    conferencia: "nao_conferida",
    nivel: 1,
    plano: { id: "livre", emExperiencia: false, status: "ativa", primeiraCobrancaConfirmada: false },
    avaliacoesCount: 2,
    notaMedia: 4.6,
    criadoEm: dia(-150)
  });
  const ana = proBase({
    id: "pro_ana",
    nomeCompleto: "Ana Paula Lima Barros",
    nomeExibicao: "Ana Lima",
    email: "ana@demo.com.br",
    cpf: "12345678909",
    telefone: "(11) 96666-9999",
    fotoRosto: "/fotos/pro-ana.svg",
    descricao: "Especialista em faxinas detalhadas e pós-obra. Equipamento próprio de vapor e enceradeira.",
    experiencia: 6,
    servicos: { A1: "faz", A2: "faz", A3: "faz", B1: "faz", B2: "faz", B5: "faz", B8: "faz", B9: "faz", B10: "faz", B12: "faz", C2: "faz", E1: "faz", E2: "faz" },
    capacidades: { D1: false, D2: true, D3: true, D4: true },
    D2AceiteRisco: true,
    limites: { areaMax: 180, banheirosMax: 3, quartosMax: 4, andarMax: 5, alturaMax: 3, pesoMaxItem: 50, escadasIngremes: true, madeira: false },
    insumos: { fornecimento: "tanto_faz", produtosNaoUsados: [], equipamentosPossui: ["Enceradeira", "Vaporizador", "Lavadora de alta pressão"] },
    animais: "nao",
    tiposPiso: ["Madeira", "Laminado", "Porcelanato", "Granito"],
    area: { raio: 20, regioesExcluidas: [], deslocamento: "sim" },
    agenda: {
      grade: [
        { dia: 1, janela: "tarde", inicioPreferida: "13:00", duracaoEstimada: 5, meioPeriodo: false },
        { dia: 2, janela: "tarde", inicioPreferida: "13:00", duracaoEstimada: 5, meioPeriodo: false },
        { dia: 3, janela: "manha", inicioPreferida: "08:00", duracaoEstimada: 6, meioPeriodo: false },
        { dia: 4, janela: "manha", inicioPreferida: "08:00", duracaoEstimada: 6, meioPeriodo: false },
        { dia: 5, janela: "manha", inicioPreferida: "08:00", duracaoEstimada: 6, meioPeriodo: false },
        { dia: 5, janela: "tarde", inicioPreferida: "13:00", duracaoEstimada: 4, meioPeriodo: true }
      ],
      antecedenciaMinima: 2,
      limiteServicosDia: 2,
      diasBloqueados: [],
      excecoes: []
    },
    faixas: [
      { servico: "A1", porte: "p3", min: 180, max: 240 },
      { servico: "A2", porte: "p3", min: 300, max: 400 },
      { servico: "A3", porte: "p3", min: 450, max: 600 }
    ],
    pagamento: { meios: ["pix", "dinheiro", "transferencia"], chave: "11966669999", observacoes: "", aceitaNegociar: false },
    politicaCancelamento: "Cancelamento até a véspera sem cobrança.",
    referenciasCount: 3,
    conferencia: "nao_conferida",
    nivel: 2,
    clientesAtendidos: 5,
    notaMedia: 4.7,
    avaliacoesCount: 6,
    plano: { id: "pro_mensal", emExperiencia: false, status: "ativa", primeiraCobrancaConfirmada: false },
    criadoEm: dia(-250)
  });
  const juliana = proBase({
    id: "pro_juliana",
    nomeCompleto: "Juliana Costa Ferraz",
    nomeExibicao: "Juliana Ferraz",
    email: "juliana@demo.com.br",
    cpf: "98765432100",
    telefone: "(11) 95555-0000",
    fotoRosto: "/fotos/pro-juliana.svg",
    descricao: "Dedetização com habilitação técnica e atendimento residencial.",
    experiencia: 4,
    servicos: { A1: "faz", A2: "faz", E7: "faz", E5: "faz" },
    capacidades: { D1: false, D2: false, D3: false, D4: false },
    limites: { areaMax: 150, banheirosMax: 2, quartosMax: 3, andarMax: 3, alturaMax: 2, pesoMaxItem: 30, escadasIngremes: false, madeira: false },
    insumos: { fornecimento: "levo", produtosNaoUsados: [], equipamentosPossui: [] },
    animais: "nao",
    tiposPiso: ["Porcelanato"],
    area: { raio: 15, regioesExcluidas: [], deslocamento: "sim" },
    agenda: { grade: [{ dia: 3, janela: "manha", inicioPreferida: "08:00", duracaoEstimada: 4, meioPeriodo: true }, { dia: 5, janela: "tarde", inicioPreferida: "13:00", duracaoEstimada: 4, meioPeriodo: true }], antecedenciaMinima: 2, limiteServicosDia: 1, diasBloqueados: [], excecoes: [] },
    faixas: [
      { servico: "A1", porte: "p2", min: 140, max: 180 },
      { servico: "E7", porte: "unico", min: 200, max: 300 }
    ],
    pagamento: { meios: ["pix"], chave: "juliana@demo.com.br", observacoes: "", aceitaNegociar: false },
    politicaCancelamento: "Combinado entre as partes.",
    referenciasCount: 2,
    conferencia: "em_analise",
    nivel: 2,
    avaliacoesCount: 1,
    notaMedia: 5,
    plano: { id: "pro_anual", emExperiencia: false, status: "ativa", primeiraCobrancaConfirmada: true },
    criadoEm: dia(-90)
  });
  const users = [
    { ...marta },
    { ...renata },
    { ...ana },
    { ...juliana },
    {
      id: "con_carlos",
      role: "contratante",
      nomeCompleto: "Carlos Eduardo Mendes",
      nomeExibicao: "Carlos Mendes",
      email: "carlos@demo.com.br",
      emailConfirmado: true,
      telefone: "(11) 93333-2222",
      telefoneConfirmado: true,
      cpf: "39053344705",
      nascimento: "1985-03-20",
      cidade: "São Paulo",
      uf: "SP",
      senha: "demo1234",
      termos: { zelo: termosV, privacidade_zelo: termosV },
      criadoEm: dia(-120),
      origemCadastro: "link",
      profissionalDeOrigem: "pro_marta",
      canalEntrada: "link",
      tipoPessoa: "pf",
      formaPagamentoHabitual: "Pix",
      insumosPref: "contratante",
      convivenciaCriancaIdoso: false
    },
    {
      id: "con_beatriz",
      role: "contratante",
      nomeCompleto: "Beatriz Ramos Nunes",
      nomeExibicao: "Beatriz Nunes",
      email: "beatriz@demo.com.br",
      emailConfirmado: true,
      telefone: "(11) 92222-1111",
      telefoneConfirmado: true,
      cpf: "49653899051",
      nascimento: "1992-08-14",
      cidade: "São Paulo",
      uf: "SP",
      senha: "demo1234",
      termos: { zelo: termosV, privacidade_zelo: termosV },
      criadoEm: dia(-80),
      origemCadastro: "busca",
      canalEntrada: "busca",
      tipoPessoa: "pf",
      formaPagamentoHabitual: "Transferência",
      insumosPref: "tanto_faz",
      convivenciaCriancaIdoso: true
    },
    {
      id: "con_solar",
      role: "contratante",
      nomeCompleto: "Residencial Solar da Montanha LTDA",
      nomeExibicao: "Residencial Solar",
      email: "contato@solardemo.com.br",
      emailConfirmado: true,
      telefone: "(11) 3111-2222",
      telefoneConfirmado: true,
      cpf: "79612491510",
      nascimento: "1978-01-30",
      cidade: "São Paulo",
      uf: "SP",
      senha: "demo1234",
      termos: { zelo: termosV, privacidade_zelo: termosV },
      criadoEm: dia(-60),
      origemCadastro: "parceria",
      canalEntrada: "busca",
      tipoPessoa: "pj",
      razaoSocial: "Residencial Solar da Montanha LTDA",
      cnpjEmpresa: "19131243097",
      cpfResponsavel: "79612491510",
      nascimentoResponsavel: "1978-01-30",
      formaPagamentoHabitual: "Transferência",
      insumosPref: "profissional",
      convivenciaCriancaIdoso: false
    }
  ];
  const contratantes = users.filter((u) => u.role === "contratante");
  const imoveis = [
    {
      id: "imo_1",
      contratanteId: "con_carlos",
      apelido: "Apartamento Pinheiros",
      cep: "05423-120",
      enderecoCompleto: "Rua Harmonia, 342, ap. 71, Pinheiros, São Paulo - SP",
      tipoConstrucao: "alvenaria",
      areaM2: 95,
      quartos: 2,
      banheiros: 2,
      lavabos: 0,
      pavimentos: 1,
      andar: 7,
      elevador: true,
      escadas: "normais",
      pisoPredominante: "Porcelanato",
      forro: "Gesso",
      vidrosJanelas: 8,
      boxesBlindex: 2,
      ilha: false,
      coifa: true,
      churrasqueiraInterna: false,
      areasExternas: ["Varanda"],
      guardasRoupas: 3,
      condominioRegraAcesso: true,
      vagaEstacionamento: true,
      equipamentosImovel: [],
      observacoes: "Portaria pede identificação prévia. Combinar chegada.",
      ativo: true,
      criadoEm: dia(-100)
    },
    {
      id: "imo_2",
      contratanteId: "con_carlos",
      apelido: "Casa do Interior",
      cep: "12900-000",
      enderecoCompleto: "Estrada da Serra, 1200, Bom Retiro, Bragança Paulista - SP",
      tipoConstrucao: "madeira",
      areaM2: 140,
      quartos: 3,
      banheiros: 2,
      lavabos: 1,
      pavimentos: 2,
      andar: 0,
      elevador: false,
      escadas: "ingremes",
      pisoPredominante: "Madeira",
      forro: "Madeira",
      vidrosJanelas: 12,
      boxesBlindex: 1,
      ilha: false,
      coifa: false,
      churrasqueiraInterna: true,
      areasExternas: ["Quintal"],
      guardasRoupas: 4,
      condominioRegraAcesso: false,
      vagaEstacionamento: true,
      equipamentosImovel: ["Enceradeira"],
      observacoes: "Casa de madeira. Cão pequeno circulando.",
      ativo: true,
      criadoEm: dia(-90)
    },
    {
      id: "imo_3",
      contratanteId: "con_beatriz",
      apelido: "Apto Perdizes",
      cep: "05015-000",
      enderecoCompleto: "Rua Ministro Sinésio Rocha, 90, ap. 52, Perdizes, São Paulo - SP",
      tipoConstrucao: "alvenaria",
      areaM2: 80,
      quartos: 2,
      banheiros: 1,
      lavabos: 1,
      pavimentos: 1,
      andar: 3,
      elevador: true,
      escadas: "normais",
      pisoPredominante: "Laminado",
      forro: "PVC",
      vidrosJanelas: 6,
      boxesBlindex: 1,
      ilha: true,
      coifa: false,
      churrasqueiraInterna: false,
      areasExternas: [],
      guardasRoupas: 2,
      condominioRegraAcesso: true,
      vagaEstacionamento: false,
      equipamentosImovel: [],
      observacoes: "Duas crianças pequenas em casa durante o serviço.",
      ativo: true,
      criadoEm: dia(-70)
    },
    {
      id: "imo_4",
      contratanteId: "con_solar",
      apelido: "Solar — Salão e áreas comuns",
      cep: "04571-000",
      enderecoCompleto: "Av. Engenheiro Luís Carlos Berrini, 1740, Brooklin, São Paulo - SP",
      tipoConstrucao: "alvenaria",
      areaM2: 220,
      quartos: 0,
      banheiros: 4,
      lavabos: 2,
      pavimentos: 1,
      andar: 0,
      elevador: false,
      escadas: "normais",
      pisoPredominante: "Granito",
      forro: "Laje",
      vidrosJanelas: 16,
      boxesBlindex: 4,
      ilha: false,
      coifa: false,
      churrasqueiraInterna: false,
      areasExternas: ["Garagem"],
      guardasRoupas: 0,
      condominioRegraAcesso: true,
      vagaEstacionamento: true,
      equipamentosImovel: ["Enceradeira", "Lavadora de alta pressão"],
      observacoes: "Salão de festas e áreas comuns.",
      ativo: true,
      criadoEm: dia(-55)
    }
  ];
  const sol1 = {
    id: "sol_1",
    contratanteId: "con_carlos",
    imovelId: "imo_1",
    profissionalId: "pro_marta",
    origem: "link",
    estado: "em_conversa",
    servicoA: "A2",
    extrasB: [{ codigo: "B2", quantidade: 1 }, { codigo: "B9", quantidade: 2 }, { codigo: "B10", quantidade: 2 }],
    extrasC: [],
    servicosE: [],
    prioridades: { cozinha: "prioritario", banheiros: "prioritario", quartos: "secundario" },
    aceitePrioridades: true,
    data: dataISO(2),
    janela: "tarde",
    duracaoPretendida: 6,
    datasAlternativas: [],
    faixaPretendidaMin: 300,
    faixaPretendidaMax: 380,
    aceitaDeslocamento: true,
    retrato: { tipoConstrucao: "alvenaria", areaM2: 95, quartos: 2, banheiros: 2, andar: 7, elevador: true, escadas: "normais", produtosRestricao: ["Ácido"] },
    convivencia: { animaisLivre: false, criancasIdosos: false, condominioRegra: true, vaga: true },
    rodadasContraproposta: 1,
    primeiroAvisoElegivel: dia(1, 13, 0),
    inicioPrazo: dia(1, 13, 0),
    criadoEm: dia(0, 9, 15)
  };
  const sol2 = {
    id: "sol_2",
    contratanteId: "con_beatriz",
    imovelId: "imo_3",
    profissionalId: "pro_renata",
    origem: "busca",
    estado: "enviada",
    servicoA: "A1",
    extrasB: [{ codigo: "B9", quantidade: 1 }],
    extrasC: [],
    servicosE: [{ codigo: "E3", quantidade: 2, subRespostas: { refeicoes: 2, pessoas: 4, ingredientes: "Eu" } }],
    prioridades: { cozinha: "prioritario" },
    aceitePrioridades: true,
    data: dataISO(4),
    janela: "tarde",
    duracaoPretendida: 4,
    datasAlternativas: [dataISO(5)],
    faixaPretendidaMin: 180,
    faixaPretendidaMax: 230,
    aceitaDeslocamento: false,
    retrato: { tipoConstrucao: "alvenaria", areaM2: 80, quartos: 2, banheiros: 1, andar: 3, elevador: true, escadas: "normais", produtosRestricao: [] },
    convivencia: { animaisLivre: false, criancasIdosos: true, condominioRegra: true, vaga: false },
    rodadasContraproposta: 0,
    primeiroAvisoElegivel: dia(0, 13, 0),
    inicioPrazo: dia(0, 13, 0),
    criadoEm: dia(-1, 10, 0)
  };
  const sol3 = {
    id: "sol_3",
    contratanteId: "con_carlos",
    imovelId: "imo_2",
    profissionalId: "pro_ana",
    origem: "busca",
    estado: "convertida",
    servicoA: "A3",
    extrasB: [{ codigo: "B8", quantidade: 6, subRespostas: { altura: "Até 2 metros" } }],
    extrasC: [{ codigo: "C2", quantidade: 1, subRespostas: { piso: "Madeira", area: "31 a 60 m²" } }],
    servicosE: [],
    prioridades: {},
    aceitePrioridades: true,
    data: dataISO(3),
    janela: "manha",
    duracaoPretendida: 8,
    datasAlternativas: [],
    faixaPretendidaMin: 450,
    faixaPretendidaMax: 520,
    aceitaDeslocamento: true,
    retrato: { tipoConstrucao: "madeira", areaM2: 140, quartos: 3, banheiros: 2, andar: 0, elevador: false, escadas: "ingremes", produtosRestricao: [] },
    convivencia: { animaisLivre: true, criancasIdosos: false, condominioRegra: false, vaga: true },
    rodadasContraproposta: 0,
    criadoEm: dia(-3, 15, 0)
  };
  const conv1 = {
    id: "conv_1",
    solicitacaoId: "sol_1",
    parteA: "pro_marta",
    parteB: "con_carlos",
    somenteLeitura: false,
    mensagens: [
      { id: "m1", conversaId: "conv_1", autorId: "con_carlos", texto: "Olá, Marta! Enviei a solicitação com a faixa de R$ 300 a 380. Podemos combinar?", criadoEm: dia(0, 9, 20) },
      { id: "m2", conversaId: "conv_1", autorId: "pro_marta", texto: "Olá, Carlos! Consigo atender na terça à tarde. Combino a chegada com a portaria por telefone no dia.", criadoEm: dia(0, 9, 40) }
    ],
    criadoEm: dia(0, 9, 20)
  };
  const ac1 = {
    id: "ac_1",
    solicitacaoId: "sol_3",
    contratanteId: "con_carlos",
    profissionalId: "pro_marta",
    imovelId: "imo_2",
    versao: 1,
    estado: "confirmado",
    clausula2Descricao: "Pós-mudança em casa de madeira: remoção de resíduo leve, 6 janelas até 2 metros e revitalização de piso interno madeira (31 a 60 m²).",
    clausula6Texto: "Cancelamento até a véspera da janela sem cobrança. Após esse prazo, combinado direto entre as partes.",
    data: dataISO(3),
    janela: "manha",
    duracaoEstimada: 8,
    valorTotalMin: 480,
    valorTotalMax: 520,
    meioPagamento: "Pix",
    escopo: [{ codigo: "A3", quantidade: 1 }, { codigo: "B8", quantidade: 6, subRespostas: { altura: "Até 2 metros" } }, { codigo: "C2", quantidade: 1, subRespostas: { piso: "Madeira", area: "31 a 60 m²" } }],
    prioridades: {},
    aceiteProfissional: { parte: "profissional", dataHora: dia(-2, 10, 5), origemRede: "192.168.0.10", aparelho: "Navegador desktop", versao: "v1", resumo: "sha256:8f3a...", codigo: "482913" },
    aceiteContratante: { parte: "contratante", dataHora: dia(-2, 10, 12), origemRede: "192.168.0.22", aparelho: "iPhone SE", versao: "v1", resumo: "sha256:2bb1...", codigo: "739204" },
    declaracaoConclusao: { por: [] },
    criadoEm: dia(-2, 10, 12),
    historicoVersoes: []
  };
  const ac2 = {
    id: "ac_2",
    solicitacaoId: "sol_2",
    contratanteId: "con_beatriz",
    profissionalId: "pro_marta",
    imovelId: "imo_3",
    versao: 1,
    estado: "concluido",
    clausula2Descricao: "Manutenção de apartamento 80 m² com 1 box desencrostado e cozinha prioritária.",
    clausula6Texto: "Cancelamento até 12h antes, sem cobrança.",
    data: dataISO(-8),
    janela: "manha",
    duracaoEstimada: 4,
    valorTotalMin: 190,
    valorTotalMax: 240,
    meioPagamento: "Pix",
    escopo: [{ codigo: "A1", quantidade: 1 }, { codigo: "B9", quantidade: 1 }],
    prioridades: { cozinha: "prioritario" },
    aceiteProfissional: { parte: "profissional", dataHora: dia(-10, 9, 0), origemRede: "192.168.0.10", aparelho: "Navegador desktop", versao: "v1", resumo: "sha256:11ff...", codigo: "112233" },
    aceiteContratante: { parte: "contratante", dataHora: dia(-10, 9, 10), origemRede: "192.168.0.30", aparelho: "Moto G Power", versao: "v1", resumo: "sha256:44ee...", codigo: "445566" },
    declaracaoConclusao: { por: ["profissional", "contratante"], momento: dia(-8, 13, 0) },
    criadoEm: dia(-10, 9, 10),
    historicoVersoes: []
  };
  const ac3 = {
    id: "ac_3",
    solicitacaoId: void 0,
    contratanteId: "con_carlos",
    profissionalId: "pro_marta",
    imovelId: "imo_1",
    versao: 1,
    estado: "concluido",
    clausula2Descricao: "Manutenção de apartamento 95 m² com cozinha e 2 banheiros prioritários.",
    clausula6Texto: "Cancelamento até a véspera, sem cobrança.",
    data: dataISO(-2),
    janela: "manha",
    duracaoEstimada: 4,
    valorTotalMin: 200,
    valorTotalMax: 280,
    meioPagamento: "Dinheiro",
    escopo: [{ codigo: "A1", quantidade: 1 }, { codigo: "B10", quantidade: 2 }],
    prioridades: { cozinha: "prioritario", banheiros: "prioritario" },
    aceiteProfissional: { parte: "profissional", dataHora: dia(-5, 18, 0), origemRede: "192.168.0.10", aparelho: "Navegador desktop", versao: "v1", resumo: "sha256:9c9c...", codigo: "998877" },
    aceiteContratante: { parte: "contratante", dataHora: dia(-5, 18, 5), origemRede: "192.168.0.22", aparelho: "iPhone SE", versao: "v1", resumo: "sha256:aaaa...", codigo: "334455" },
    declaracaoConclusao: { por: ["profissional", "contratante"], momento: dia(-2, 12, 30) },
    criadoEm: dia(-5, 18, 5),
    historicoVersoes: []
  };
  const pag1 = { id: "pag_1", acordoId: "ac_1", estado: "aguardando", valorMin: 480, valorMax: 520, chavePix: "marta@aliada.demo", meioPagamento: "Pix", criadoEm: dia(-2, 10, 12) };
  const pag2 = { id: "pag_2", acordoId: "ac_2", estado: "confirmado_ambos", valorMin: 190, valorMax: 240, chavePix: "marta@aliada.demo", meioPagamento: "Pix", criadoEm: dia(-10, 9, 10) };
  const pag3 = { id: "pag_3", acordoId: "ac_3", estado: "confirmado_ambos", valorMin: 200, valorMax: 280, chavePix: "marta@aliada.demo", meioPagamento: "Dinheiro", criadoEm: dia(-5, 18, 5) };
  const checklistAc1 = {
    id: "chk_ac_1",
    acordoId: "ac_1",
    itens: [
      { id: "i1", descricao: "Verificar cabeceiras e rodapés de madeira antes de aplicar produto", secao: "alertas", marcado: false },
      { id: "i2", descricao: "Coletar cão pequeno antes de iniciar áreas externas", secao: "alertas", marcado: false },
      { id: "i3", descricao: "Remoção de resíduo de cimento — sala", secao: "prioritarios", marcado: false },
      { id: "i4", descricao: "Remoção de resíduo — cozinha", secao: "prioritarios", marcado: false },
      { id: "i5", descricao: "6 janelas até 2 metros", secao: "prioritarios", marcado: false },
      { id: "i6", descricao: "Revitalização de piso interno (madeira, 31 a 60 m²)", secao: "prioritarios", marcado: false },
      { id: "i7", descricao: "Quartos: aspiração geral", secao: "secundarios", marcado: false },
      { id: "i8", descricao: "Banheiros: desincrustante leve", secao: "secundarios", marcado: false },
      { id: "i9", descricao: "Lembrar de levar extensão para vaporizador", secao: "notas", marcado: false }
    ],
    ultimaGravacao: dia(0, 7, 0)
  };
  const compromisso1 = {
    id: "comp_1",
    profissionalId: "pro_marta",
    clienteId: "cli_1",
    data: dataISO(0),
    janela: "manha",
    inicioPreferida: "08:00",
    duracaoEstimada: 4,
    escopo: [{ codigo: "A2", quantidade: 1 }, { codigo: "B5", quantidade: 1 }],
    valorMin: 320,
    valorMax: 380,
    meioPagamento: "Dinheiro",
    observacoes: "Sempre leva os próprios insumos.",
    estado: "agendado",
    criadoEm: dia(-4, 9, 0)
  };
  const compromisso2 = {
    id: "comp_2",
    profissionalId: "pro_marta",
    clienteId: "cli_2",
    data: dataISO(6),
    janela: "manha",
    inicioPreferida: "08:00",
    duracaoEstimada: 6,
    escopo: [{ codigo: "A1", quantidade: 1 }],
    valorMin: 220,
    valorMax: 260,
    meioPagamento: "Pix",
    observacoes: "",
    estado: "agendado",
    criadoEm: dia(-3, 11, 0)
  };
  const chkPriv1 = {
    id: "chk_priv_1",
    compromissoId: "comp_1",
    itens: [
      { id: "p1", descricao: "Geladeira por dentro (cliente pediu)", secao: "prioritarios", marcado: false },
      { id: "p2", descricao: "Faxina detalhada cozinha", secao: "prioritarios", marcado: false },
      { id: "p3", descricao: "Puxar pó geral", secao: "secundarios", marcado: false },
      { id: "p4", descricao: "Levar pá e escova novas", secao: "notas", marcado: false }
    ],
    ultimaGravacao: dia(0, 7, 5)
  };
  const carteira = [
    { id: "cli_1", profissionalId: "pro_marta", nomeCompleto: "Silvana Prado Meirelles", telefone: "(11) 91234-5678", endereco: "Rua Girassol, 810, Vila Madalena, São Paulo - SP", bairro: "Vila Madalena", origem: "proprio", preferido: true, observacoes: "Gata e cão em casa, ficam no quarto.", arquivado: false, criadoEm: dia(-300) },
    { id: "cli_2", profissionalId: "pro_marta", nomeCompleto: "Rafael Tavares", telefone: "(11) 94444-1212", endereco: "Rua Bela Cintra, 2100, ap. 34, Consolação, São Paulo - SP", bairro: "Consolação", origem: "proprio", preferido: false, observacoes: "", arquivado: false, criadoEm: dia(-240) },
    { id: "cli_3", profissionalId: "pro_marta", nomeCompleto: "Carlos Eduardo Mendes", telefone: "(11) 93333-2222", endereco: "Rua Harmonia, 342, ap. 71, Pinheiros, São Paulo - SP", bairro: "Pinheiros", origem: "captado_link", preferido: true, observacoes: "Cliente do link — apartamento e casa de interior.", arquivado: false, criadoEm: dia(-120) },
    { id: "cli_4", profissionalId: "pro_marta", nomeCompleto: "Beatriz Ramos Nunes", telefone: "(11) 92222-1111", endereco: "Rua Ministro Sinésio Rocha, 90, ap. 52, Perdizes, São Paulo - SP", bairro: "Perdizes", origem: "zelo", preferido: false, observacoes: "", arquivado: false, criadoEm: dia(-80) },
    { id: "cli_5", profissionalId: "pro_marta", nomeCompleto: "Elaine Sousa Prado", telefone: "(11) 91111-3311", endereco: "Rua Cardinal Arcoverde, 1880, ap. 12, Pinheiros, São Paulo - SP", bairro: "Pinheiros", origem: "zelo", preferido: false, observacoes: "", arquivado: false, criadoEm: dia(-60) },
    { id: "cli_6", profissionalId: "pro_marta", nomeCompleto: "Helena Duarte", telefone: "(11) 95555-8811", endereco: "Rua Wisard, 305, Vila Madalena, São Paulo - SP", bairro: "Vila Madalena", origem: "proprio", preferido: false, observacoes: "Reforma no quarto, suspendeu até março.", arquivado: true, arquivadoEm: dia(-30), criadoEm: dia(-200) }
  ];
  const avaliacoes = [
    { id: "av_1", acordoId: "ac_2", autorId: "con_beatriz", autorRole: "contratante", alvoId: "pro_marta", pontualidade: 5, qualidade: 5, comunicacao: 5, comentario: "Excelente trabalho, cozinha ficou impecável e chegou no horário combinado.", resposta: "Obrigada, Beatriz! Foi um prato cuidar do seu apartamento.", publicadaEm: dia(-6), criadoEm: dia(-6) },
    { id: "av_2", acordoId: "ac_2", autorId: "pro_marta", autorRole: "profissional", alvoId: "con_beatriz", pontualidade: 5, qualidade: 5, comunicacao: 5, clarezaEscopo: 5, respeito: 5, cumprimentoPagamento: 5, comentario: "Escopo bem explicado e pagamento no combinado.", publicadaEm: dia(-6), criadoEm: dia(-6) },
    { id: "av_3", acordoId: "ac_3", autorId: "con_carlos", autorRole: "contratante", alvoId: "pro_marta", pontualidade: 5, qualidade: 4, comunicacao: 5, comentario: "Muito boa. Chegou 10 minutos antes e avisou.", criadoEm: dia(-1) },
    { id: "av_4", acordoId: "ac_x", autorId: "con_solar", autorRole: "contratante", alvoId: "pro_marta", pontualidade: 4, qualidade: 5, comunicacao: 5, comentario: "Trabalho cuidadoso nas áreas comuns.", publicadaEm: dia(-40), criadoEm: dia(-40) },
    { id: "av_5", acordoId: "ac_y", autorId: "con_solar", autorRole: "contratante", alvoId: "pro_marta", pontualidade: 5, qualidade: 5, comunicacao: 4, comentario: "Voltamos a contratar.", publicadaEm: dia(-25), criadoEm: dia(-25) },
    { id: "av_6", acordoId: "ac_2", autorId: "pro_marta", autorRole: "profissional", alvoId: "con_carlos", pontualidade: 5, qualidade: 5, comunicacao: 5, clarezaEscopo: 5, respeito: 5, cumprimentoPagamento: 5, comentario: "Cliente claro e organizado.", criadoEm: dia(-1) }
  ];
  const favoritos = [
    { id: "fav_1", contratanteId: "con_carlos", profissionalId: "pro_marta", criadoEm: dia(-100) },
    { id: "fav_2", contratanteId: "con_carlos", profissionalId: "pro_ana", criadoEm: dia(-50) }
  ];
  const orcamentos = [
    {
      id: "orc_1",
      profissionalId: "pro_marta",
      clienteCarteiraId: "cli_3",
      modo: "detalhado",
      regime: "calculado",
      estado: "rascunho",
      servicoA: "A2",
      extrasB: [{ codigo: "B2", quantidade: 1 }, { codigo: "B10", quantidade: 2 }, { codigo: "B8", quantidade: 6, subRespostas: { altura: "Até 2 metros" } }],
      extrasC: [],
      servicosE: [],
      retrato: { tipoConstrucao: "alvenaria", areaM2: 120, quartos: 2, banheiros: 2, andar: 7, elevador: true, escadas: "normais", produtosRestricao: ["Ácido"] },
      custos: { valorHora: 30, insumos: 25, custoEquipamento: 0, margem: 15, deslocamento: 20 },
      horasPiso: 8.1,
      horasTeto: 11.3,
      faixaSugeridaMin: 328.2,
      faixaSugeridaMax: 438.6,
      faixaFinalMin: 420,
      faixaFinalMax: 480,
      diferencaMin: 27.97,
      diferencaMax: 9.44,
      observacoes: "Coifa sempre leva mais tempo quando nunca foi limpa.",
      criadoEm: dia(-6),
      atualizadoEm: dia(-6)
    },
    {
      id: "orc_2",
      profissionalId: "pro_marta",
      clienteCarteiraId: "cli_1",
      modo: "simplificado",
      regime: "misto",
      estado: "rascunho",
      servicoA: "A1",
      extrasB: [],
      extrasC: [],
      servicosE: [{ codigo: "E1", sub: { modalidade: "Ambos", volume: "Médio" }, min: 90, max: 130, tempo: 2 }],
      retrato: { tipoConstrucao: "alvenaria", areaM2: 60, quartos: 2, banheiros: 1, andar: 1, elevador: true, escadas: "normais", produtosRestricao: [] },
      custos: { valorHora: 28, insumos: 20, custoEquipamento: 0, margem: 10, deslocamento: 15 },
      horasPiso: 3,
      horasTeto: 4,
      faixaSugeridaMin: 219.4,
      faixaSugeridaMax: 290.2,
      faixaFinalMin: 240,
      faixaFinalMax: 300,
      diferencaMin: 18.01,
      diferencaMax: 6.75,
      observacoes: "Lavagem de roupa cobrada por peça quando passa de 10.",
      criadoEm: dia(-9),
      atualizadoEm: dia(-9)
    },
    {
      id: "orc_3",
      profissionalId: "pro_marta",
      modo: "simplificado",
      regime: "manual_puro",
      estado: "rascunho",
      servicoA: void 0,
      extrasB: [],
      extrasC: [],
      servicosE: [{ codigo: "E5", sub: { area: "31 a 60 m²", escopo: "Poda", ferramentas: "No imóvel" }, min: 90, max: 160, tempo: 2 }],
      retrato: { tipoConstrucao: "alvenaria", areaM2: 0, quartos: 0, banheiros: 0, andar: 0, elevador: true, escadas: "normais", produtosRestricao: [] },
      custos: { valorHora: 30, insumos: 0, custoEquipamento: 0, margem: 0, deslocamento: 25 },
      horasPiso: 0,
      horasTeto: 0,
      faixaFinalMin: 90,
      faixaFinalMax: 160,
      diferencaMin: "nao_aplicavel",
      diferencaMax: "nao_aplicavel",
      observacoes: "",
      criadoEm: dia(-12),
      atualizadoEm: dia(-12)
    },
    {
      id: "orc_4",
      profissionalId: "pro_renata",
      modo: "simplificado",
      regime: "calculado",
      estado: "rascunho",
      servicoA: "A1",
      extrasB: [],
      extrasC: [],
      servicosE: [],
      retrato: { tipoConstrucao: "alvenaria", areaM2: 80, quartos: 2, banheiros: 1, andar: 3, elevador: true, escadas: "normais", produtosRestricao: [] },
      custos: { valorHora: 26, insumos: 18, custoEquipamento: 0, margem: 12, deslocamento: 10 },
      horasPiso: 3.5,
      horasTeto: 4.5,
      faixaSugeridaMin: 132.08,
      faixaSugeridaMax: 161.2,
      faixaFinalMin: 140,
      faixaFinalMax: 175,
      diferencaMin: 6,
      diferencaMax: 8.56,
      observacoes: "",
      criadoEm: dia(-14),
      atualizadoEm: dia(-14)
    }
  ];
  const mural = [
    { id: "mur_1", titulo: "Nova tabela de coeficientes entra em vigor em 30 dias", texto: "A tabela fixa de coeficientes de tempo será atualizada. Os novos valores serão publicados na página Entenda nossos Selos na data exata da vigência. Nenhum preço é sugerido pela plataforma; as faixas continuam sendo definidas por cada profissional.", publicoAlvo: "profissionais", filtroAssinatura: false, validade: dataISO(30), publicadoEm: dia(-2), lidoPor: [] },
    { id: "mur_2", titulo: "Manutenção programada domingo, 2h às 3h", texto: "Neste intervalo o aplicativo pode ficar indisponível por alguns minutos. As marcações da lista privada continuam salvas localmente por 24 horas.", publicoAlvo: "todas", filtroAssinatura: false, validade: dataISO(7), publicadoEm: dia(-1), lidoPor: [] }
  ];
  const faleConosco = [
    { id: "fc_1", userId: "con_carlos", assunto: "Dúvida sobre a conta", texto: "Como altero a cidade da minha conta?", anexos: 0, protocolo: "2026-1119-482913", estado: "respondida", resposta: "Você pode solicitar a alteração em Perfil → Cidade e UF. Enviaremos um link de confirmação ao seu e-mail.", criadoEm: dia(-20) },
    { id: "fc_2", userId: "pro_marta", assunto: "Assinatura", texto: "Quero trocar do plano mensal para o anual. Como funciona o crédito?", anexos: 0, protocolo: "2026-1110-771204", estado: "em_analise", criadoEm: dia(-9) }
  ];
  const denuncias = [
    { id: "den_1", denuncianteId: "con_beatriz", denunciadoId: "con_solar", tipo: "conduta_abusiva", relato: "Contratante insistiu em combinar valores fora do combinado e pressionou por horários extras sem acordo.", estado: "em_apuracao", bloqueioCautelar: true, criadoEm: dia(-4) }
  ];
  const filaConferencia = [
    { id: "fila_conf_1", profissionalId: "pro_juliana", documentoEnviado: true, estado: "em_analise", enviadoEm: dia(0, 9, 0), prazoAlvo: dia(1, 12, 0) }
  ];
  const filaLicencas = [
    { id: "fila_lic_1", profissionalId: "pro_juliana", servico: "E7", declaracaoHabilitacao: true, documentoEnviado: true, estado: "em_analise", enviadoEm: dia(0, 9, 5) }
  ];
  const trilha = [
    { id: "tr_1", autor: "Ana Paula Ribeiro (SuperAdmin)", dataHora: dia(-5, 11, 0), origemRede: "10.0.0.4", alvo: "Pesos de ordenação PESOS-2026-1", estadoAnterior: "PESOS-2025-3", estadoNovo: "PESOS-2026-1", motivo: "Revisão trimestral aprovada com parecer jurídico e aviso prévio de 30 dias" },
    { id: "tr_2", autor: "Regina Melo (Gestor)", dataHora: dia(-15, 15, 30), origemRede: "10.0.0.7", alvo: "Nível de destaque — pro_marta", estadoAnterior: "2", estadoNovo: "3", motivo: "Reputação consolidada — via recente (32 avaliações em 12 meses, média 4,9)" }
  ];
  const incidentes = [
    { id: "inc_1", tipo: "Invalidação de cache acima do limite", indicadorZero: "Exposição residual > 5 s", responsavel: "Ana Paula Ribeiro", estado: "aberto", bloqueiaPublicacao: true, criadoEm: dia(-1, 14, 0), descricao: "Simulado em teste de borda: descarte confirmado em 6,2 s. Geração sem cache forçada na resposta seguinte. Violação de indicador-zero (§60.2): bloqueia nova publicação até a correção (§70.3)." }
  ];
  const notificacoes = [
    { id: "n1", userId: "pro_marta", evento: "nova_solicitacao", titulo: "Nova solicitação de serviço", texto: "Carlos Mendes enviou uma solicitação de faxina detalhada para a terça, janela da tarde.", canal: ["push", "email"], lida: false, criadoEm: dia(0, 9, 20) },
    { id: "n2", userId: "pro_marta", evento: "acordo_confirmado", titulo: "Acordo confirmado", texto: "O acordo de pós-mudança na Casa do Interior foi confirmado pelas duas partes.", canal: ["push", "email"], lida: true, criadoEm: dia(-2, 10, 12) },
    { id: "n3", userId: "con_carlos", evento: "acordo_confirmado", titulo: "Acordo confirmado", texto: "Sua solicitação de pós-mudança foi aceita e o acordo está confirmado.", canal: ["push", "email"], lida: false, criadoEm: dia(-2, 10, 12) }
  ];
  const dispositivos = [
    { id: "disp_1", userId: "pro_marta", nome: "Chrome — Windows", confiavel: true, ultimoAcesso: dia(0, 8, 0) },
    { id: "disp_2", userId: "con_carlos", nome: "iPhone SE — Safari", confiavel: true, ultimoAcesso: dia(0, 8, 30) },
    { id: "disp_3", userId: "con_carlos", nome: "Chrome — Android (Moto G Power)", confiavel: false, ultimoAcesso: dia(-3, 19, 0) }
  ];
  const adminUsers = [
    { id: "ad_1", nome: "Ana Paula Ribeiro", email: "ana.paula@aliada.admin", papel: "SuperAdmin", twoFA: true },
    { id: "ad_2", nome: "Regina Melo", email: "regina@aliada.admin", papel: "SuperAdmin", twoFA: true },
    { id: "ad_3", nome: "Pedro Salles", email: "pedro@aliada.admin", papel: "Admin", twoFA: true },
    { id: "ad_4", nome: "Yara Costa", email: "yara@aliada.admin", papel: "Gestor", twoFA: false },
    { id: "ad_5", nome: "Lucas Andrade", email: "lucas@aliada.admin", papel: "Suporte", twoFA: false },
    { id: "ad_6", nome: "Marina Freitas", email: "marina@aliada.admin", papel: "Financeiro", twoFA: false }
  ];
  const demandaReprimida = [
    { regiao: "Pinheiros/Itaim (SP)", servico: "A3", pedidos: 12 },
    { regiao: "Santo André (ABC)", servico: "E5", pedidos: 8 },
    { regiao: "Perdizes (SP)", servico: "E7", pedidos: 6 }
  ];
  const listaEspera = [
    { id: "le_1", contratanteId: "con_beatriz", resumo: "Manutenção em Perdizes, sexta pela manhã, área 80 m²", criadoEm: dia(-2) }
  ];
  const db = {
    version: DB_VERSION,
    users,
    profissionais: [marta, renata, ana, juliana],
    contratantes,
    imoveis,
    solicitacoes: [sol1, sol2, sol3],
    conversas: [conv1],
    acordos: [ac1, ac2, ac3],
    pagamentos: [pag1, pag2, pag3],
    checklistAcordo: [checklistAc1],
    checklistPrivado: [chkPriv1],
    carteira,
    compromissos: [compromisso1, compromisso2],
    orcamentos,
    avaliacoes,
    favoritos,
    recomendacoes: [],
    faleConosco,
    mural,
    notificacoes,
    denuncias,
    listaEspera,
    adminUsers,
    filaConferencia,
    filaLicencas,
    trilha,
    incidentes,
    dispositivos,
    consultaRegistroProtegido: [],
    demandaReprimida,
    pedidosAbertos: [],
    candidaturas: [],
    planos: [],
    sessao: null,
    adminSessao: null,
    portaoGranpaz: "aberto",
    coeficientesVersao: "COEF-2026-1",
    pesosVersao: "PESOS-2026-1"
  };
  void K;
  return db;
}

// prisma/seed.ts
var prisma = new PrismaClient();
var force = process.argv.includes("--force");
var d = (v) => v ? new Date(v) : null;
var ds = (v) => v ? new Date(v) : void 0;
var str = (v) => v === void 0 || v === null ? "" : String(v);
async function wipe() {
  const modelos = [
    "sessao",
    "dispositivo",
    "mensagem",
    "conversa",
    "checklistPrivado",
    "checklistAcordo",
    "pagamento",
    "avaliacao",
    "favorito",
    "recomendacao",
    "notificacao",
    "muralAviso",
    "denuncia",
    "listaEspera",
    "faleConoscoMsg",
    "trilhaAcao",
    "incidente",
    "consultaRegistroProtegido",
    "demandaReprimida",
    "pedidosAbertos",
    "candidaturas",
    "planoExtra",
    "filaConferenciaItem",
    "filaLicencaItem",
    "certificado",
    "compromissoProprio",
    "orcamento",
    "carteiraCliente",
    "acordo",
    "solicitacao",
    "imovel",
    "contratante",
    "profissional",
    "adminUser",
    "user"
  ];
  for (const m of modelos) {
    await prisma[m].deleteMany({});
  }
}
async function main() {
  const total = await prisma.user.count();
  if (total > 0 && !force) {
    console.log(`Banco já possui ${total} usuário(s) — seed ignorado (use --force para resetar).`);
    return;
  }
  if (force) {
    console.log("Apagando dados existentes (--force)...");
    await wipe();
  }
  const db = seedDB();
  const adminUserRows = db.adminUsers.map((a) => ({
    id: a.id,
    role: "admin",
    nomeCompleto: a.nome,
    nomeExibicao: a.nome,
    email: a.email,
    emailConfirmado: true,
    telefone: "",
    telefoneConfirmado: false,
    cpf: `adm-${a.id}`,
    // admins não possuem CPF no seed; identificador único
    nascimento: /* @__PURE__ */ new Date("1970-01-01"),
    cidade: "São Paulo",
    uf: "SP",
    senha: "demo1234",
    termos: {},
    criadoEm: /* @__PURE__ */ new Date()
  }));
  for (const u of adminUserRows) {
    await prisma.user.create({ data: u });
  }
  const profDefaults = (p) => ({
    descricao: str(p.descricao),
    experiencia: p.experiencia ?? 0,
    servicos: p.servicos ?? {},
    capacidades: p.capacidades ?? {},
    D2AceiteRisco: p.D2AceiteRisco ?? null,
    limites: p.limites ?? {},
    insumos: p.insumos ?? {},
    animais: str(p.animais) || "livre",
    condominioRegra: p.condominioRegra ?? false,
    vagaExigida: p.vagaExigida ?? false,
    veiculoProprio: p.veiculoProprio ?? false,
    tiposPiso: p.tiposPiso ?? [],
    area: p.area ?? {},
    agenda: p.agenda ?? {},
    faixas: p.faixas ?? [],
    pagamento: p.pagamento ?? {},
    politicaCancelamento: str(p.politicaCancelamento) || "Combinado entre as partes.",
    referenciasCount: p.referenciasCount ?? 0,
    conferencia: str(p.conferencia) || "nao_conferida",
    nivel: p.nivel ?? 1,
    nivelMotivo: p.nivelMotivo ?? null,
    oculto: p.oculto ?? false,
    clientesAtendidos: p.clientesAtendidos ?? 0,
    notaMedia: p.notaMedia ?? null,
    avaliacoesCount: p.avaliacoesCount ?? 0,
    plano: p.plano ?? { id: "livre" },
    notificacoesPrefs: p.notificacoesPrefs ?? {},
    slugPersonalizado: p.slugPersonalizado ?? null
  });
  const contrDefaults = (c) => ({
    formaPagamentoHabitual: str(c.formaPagamentoHabitual) || "Pix",
    insumosPref: str(c.insumosPref) || "contratante",
    convivenciaCriancaIdoso: c.convivenciaCriancaIdoso ?? false
  });
  const userPayload = (u) => ({
    id: u.id,
    role: u.role,
    nomeCompleto: u.nomeCompleto,
    nomeExibicao: u.nomeExibicao,
    email: u.email,
    emailConfirmado: u.emailConfirmado ?? false,
    telefone: str(u.telefone),
    telefoneConfirmado: u.telefoneConfirmado ?? false,
    cpf: u.cpf,
    nascimento: new Date(u.nascimento),
    cidade: str(u.cidade),
    uf: str(u.uf),
    bairroBase: u.bairroBase ?? null,
    senha: str(u.senha),
    fotoRosto: u.fotoRosto ?? null,
    termos: u.termos ?? {},
    criadoEm: new Date(u.criadoEm),
    origemCadastro: u.origemCadastro ?? null,
    profissionalDeOrigem: u.profissionalDeOrigem ?? null,
    canalEntrada: u.canalEntrada ?? null,
    bloqueadoAte: d(u.bloqueadoAte),
    tipoPessoa: u.tipoPessoa ?? null,
    razaoSocial: u.razaoSocial ?? null,
    cnpjEmpresa: u.cnpjEmpresa ?? null,
    cpfResponsavel: u.cpfResponsavel ?? null,
    nascimentoResponsavel: u.nascimentoResponsavel ? new Date(u.nascimentoResponsavel) : null
  });
  for (const u of db.users) {
    await prisma.user.create({
      data: u.role === "profissional" ? { ...userPayload(u), profissional: { create: { id: u.id, ...profDefaults(u) } } } : { ...userPayload(u), contratante: { create: { id: u.id, ...contrDefaults(u) } } }
    });
  }
  for (const p of db.profissionais) {
    const existe = await prisma.profissional.findUnique({ where: { id: p.id } });
    if (existe) continue;
    await prisma.user.create({
      data: { ...userPayload(p), profissional: { create: { id: p.id, ...profDefaults(p) } } }
    });
  }
  for (const a of db.adminUsers) {
    await prisma.adminUser.create({
      data: {
        id: a.id,
        userId: a.id,
        nome: a.nome,
        email: a.email,
        papel: a.papel,
        twoFA: a.twoFA ?? true,
        ativa: true
      }
    });
  }
  for (const im of db.imoveis) {
    await prisma.imovel.create({
      data: {
        id: im.id,
        contratanteId: im.contratanteId,
        apelido: im.apelido,
        cep: im.cep,
        enderecoCompleto: im.enderecoCompleto,
        tipoConstrucao: im.tipoConstrucao,
        areaM2: im.areaM2,
        quartos: im.quartos,
        banheiros: im.banheiros,
        lavabos: im.lavabos ?? 0,
        pavimentos: im.pavimentos ?? 1,
        andar: im.andar ?? 0,
        elevador: im.elevador ?? false,
        escadas: im.escadas,
        pisoPredominante: im.pisoPredominante,
        forro: im.forro,
        vidrosJanelas: im.vidrosJanelas ?? 0,
        boxesBlindex: im.boxesBlindex ?? 0,
        ilha: im.ilha ?? false,
        coifa: im.coifa ?? false,
        churrasqueiraInterna: im.churrasqueiraInterna ?? false,
        areasExternas: im.areasExternas ?? [],
        guardasRoupas: im.guardasRoupas ?? 0,
        condominioRegraAcesso: im.condominioRegraAcesso ?? false,
        vagaEstacionamento: im.vagaEstacionamento ?? false,
        equipamentosImovel: im.equipamentosImovel ?? [],
        observacoes: str(im.observacoes),
        ativo: im.ativo ?? true,
        criadoEm: new Date(im.criadoEm)
      }
    });
  }
  await prisma.solicitacao.create({
    data: {
      id: "sol_ac3",
      contratanteId: "con_carlos",
      imovelId: "imo_1",
      profissionalId: "pro_marta",
      origem: "busca",
      estado: "convertida",
      servicoA: "A1",
      extrasB: [{ codigo: "B10", quantidade: 2 }],
      extrasC: [],
      servicosE: [],
      prioridades: { cozinha: "prioritario", banheiros: "prioritario" },
      aceitePrioridades: true,
      data: /* @__PURE__ */ new Date(),
      janela: "manha",
      duracaoPretendida: 4,
      datasAlternativas: [],
      faixaPretendidaMin: 200,
      faixaPretendidaMax: 280,
      aceitaDeslocamento: false,
      retrato: {},
      convivencia: {},
      rodadasContraproposta: 0,
      criadoEm: /* @__PURE__ */ new Date()
    }
  });
  for (const s of db.solicitacoes) {
    await prisma.solicitacao.create({
      data: {
        id: s.id,
        contratanteId: s.contratanteId,
        imovelId: s.imovelId,
        profissionalId: s.profissionalId,
        origem: str(s.origem) || "busca",
        estado: s.estado,
        servicoA: s.servicoA ?? null,
        extrasB: s.extrasB ?? [],
        extrasC: s.extrasC ?? [],
        servicosE: s.servicosE ?? [],
        prioridades: s.prioridades ?? {},
        aceitePrioridades: s.aceitePrioridades ?? false,
        data: new Date(s.data),
        janela: s.janela,
        duracaoPretendida: s.duracaoPretendida ?? 4,
        datasAlternativas: (s.datasAlternativas ?? []).map((x) => new Date(x)),
        faixaPretendidaMin: s.faixaPretendidaMin ?? 0,
        faixaPretendidaMax: s.faixaPretendidaMax ?? 0,
        aceitaDeslocamento: s.aceitaDeslocamento ?? false,
        retrato: s.retrato ?? {},
        convivencia: s.convivencia ?? {},
        rodadasContraproposta: s.rodadasContraproposta ?? 0,
        primeiroAvisoElegivel: d(s.primeiroAvisoElegivel),
        inicioPrazo: d(s.inicioPrazo),
        criadoEm: new Date(s.criadoEm),
        encerradoEm: d(s.encerradoEm)
      }
    });
  }
  for (const a of db.acordos) {
    await prisma.acordo.create({
      data: {
        id: a.id,
        // ac_3 não tinha solicitação → aponta para a sintética sol_ac3
        solicitacaoId: a.solicitacaoId ?? "sol_ac3",
        contratanteId: a.contratanteId,
        profissionalId: a.profissionalId,
        imovelId: a.imovelId,
        versao: a.versao ?? 1,
        estado: str(a.estado) || "confirmado",
        clausula2Descricao: str(a.clausula2Descricao),
        clausula6Texto: str(a.clausula6Texto),
        data: new Date(a.data),
        janela: a.janela,
        duracaoEstimada: a.duracaoEstimada ?? 4,
        valorTotalMin: a.valorTotalMin ?? 0,
        valorTotalMax: a.valorTotalMax ?? 0,
        meioPagamento: a.meioPagamento,
        escopo: a.escopo ?? [],
        prioridades: a.prioridades ?? {},
        aceiteProfissional: a.aceiteProfissional ?? null,
        aceiteContratante: a.aceiteContratante ?? null,
        declaracaoConclusao: a.declaracaoConclusao ?? { por: [] },
        recorrencia: a.recorrencia ?? false,
        criadoEm: new Date(a.criadoEm),
        cancelamento: a.cancelamento ?? null,
        naoComparecimento: a.naoComparecimento ?? null,
        historicoVersoes: a.historicoVersoes ?? []
      }
    });
  }
  for (const c of db.conversas) {
    const { mensagens, ...conversa } = c;
    await prisma.conversa.create({
      data: {
        id: conversa.id,
        solicitacaoId: conversa.solicitacaoId ?? null,
        acordoId: conversa.acordoId ?? null,
        parteA: conversa.parteA,
        parteB: conversa.parteB,
        somenteLeitura: conversa.somenteLeitura ?? false,
        criadoEm: new Date(conversa.criadoEm),
        encerradaEm: d(conversa.encerradaEm)
      }
    });
    for (const m of mensagens ?? []) {
      await prisma.mensagem.create({
        data: {
          id: m.id,
          conversaId: m.conversaId ?? conversa.id,
          autorId: m.autorId,
          texto: m.texto,
          criadoEm: new Date(m.criadoEm),
          sistema: m.sistema ?? false
        }
      });
    }
  }
  for (const p of db.pagamentos) {
    await prisma.pagamento.create({
      data: {
        id: p.id,
        acordoId: p.acordoId,
        estado: p.estado,
        valorMin: p.valorMin ?? 0,
        valorMax: p.valorMax ?? 0,
        chavePix: str(p.chavePix),
        meioPagamento: str(p.meioPagamento) || "Pix",
        desfechoDivergencia: p.desfechoDivergencia ?? null,
        aviso48h: d(p.aviso48h),
        criadoEm: new Date(p.criadoEm)
      }
    });
  }
  for (const c of db.checklistAcordo) {
    await prisma.checklistAcordo.create({
      data: {
        id: c.id,
        acordoId: c.acordoId,
        itens: c.itens ?? [],
        ultimaGravacao: d(c.ultimaGravacao)
      }
    });
  }
  for (const cli of db.carteira) {
    await prisma.carteiraCliente.create({
      data: {
        id: cli.id,
        profissionalId: cli.profissionalId,
        nomeCompleto: cli.nomeCompleto,
        telefone: cli.telefone,
        endereco: str(cli.endereco),
        bairro: str(cli.bairro),
        origem: str(cli.origem) || "proprio",
        preferido: cli.preferido ?? false,
        observacoes: str(cli.observacoes),
        arquivado: cli.arquivado ?? false,
        arquivadoEm: d(cli.arquivadoEm),
        criadoEm: new Date(cli.criadoEm)
      }
    });
  }
  for (const comp of db.compromissos) {
    await prisma.compromissoProprio.create({
      data: {
        id: comp.id,
        profissionalId: comp.profissionalId,
        clienteId: comp.clienteId,
        data: new Date(comp.data),
        janela: comp.janela,
        inicioPreferida: str(comp.inicioPreferida) || "08:00",
        duracaoEstimada: comp.duracaoEstimada ?? 4,
        escopo: comp.escopo ?? [],
        valorMin: comp.valorMin ?? 0,
        valorMax: comp.valorMax ?? 0,
        meioPagamento: str(comp.meioPagamento) || "Pix",
        observacoes: str(comp.observacoes),
        estado: str(comp.estado) || "agendado",
        criadoEm: new Date(comp.criadoEm)
      }
    });
  }
  for (const c of db.checklistPrivado) {
    await prisma.checklistPrivado.create({
      data: {
        id: c.id,
        compromissoId: c.compromissoId,
        itens: c.itens ?? [],
        ultimaGravacao: d(c.ultimaGravacao)
      }
    });
  }
  for (const o of db.orcamentos) {
    await prisma.orcamento.create({
      data: {
        id: o.id,
        profissionalId: o.profissionalId,
        clienteCarteiraId: o.clienteCarteiraId ?? null,
        modo: o.modo,
        regime: o.regime,
        estado: o.estado,
        servicoA: o.servicoA ?? null,
        extrasB: o.extrasB ?? [],
        extrasC: o.extrasC ?? [],
        servicosE: o.servicosE ?? [],
        retrato: o.retrato ?? {},
        custos: o.custos ?? {},
        horasPiso: o.horasPiso ?? 0,
        horasTeto: o.horasTeto ?? 0,
        faixaSugeridaMin: o.faixaSugeridaMin ?? null,
        faixaSugeridaMax: o.faixaSugeridaMax ?? null,
        faixaFinalMin: o.faixaFinalMin ?? 0,
        faixaFinalMax: o.faixaFinalMax ?? 0,
        // diferencaMin/Max são String no banco (número | "nao_aplicavel")
        diferencaMin: str(o.diferencaMin) || "nao_aplicavel",
        diferencaMax: str(o.diferencaMax) || "nao_aplicavel",
        observacoes: str(o.observacoes),
        clonadoDe: o.clonadoDe ?? null,
        trilha: o.trilha ?? [],
        criadoEm: new Date(o.criadoEm),
        atualizadoEm: ds(o.atualizadoEm)
      }
    });
  }
  const remapAcordo = { ac_x: "ac_2", ac_y: "ac_3" };
  for (const av of db.avaliacoes) {
    const alvoRole = av.alvoId?.startsWith("pro_") ? "profissional" : "contratante";
    const autorRole = av.autorRole ?? (av.autorId?.startsWith("pro_") ? "profissional" : "contratante");
    await prisma.avaliacao.create({
      data: {
        id: av.id,
        acordoId: remapAcordo[av.acordoId] ?? av.acordoId,
        autorId: av.autorId,
        autorRole,
        alvoId: av.alvoId,
        profissionalId: alvoRole === "profissional" ? av.alvoId : null,
        contratanteId: alvoRole === "contratante" ? av.alvoId : null,
        autorProfissionalId: autorRole === "profissional" ? av.autorId : null,
        autorContratanteId: autorRole === "contratante" ? av.autorId : null,
        pontualidade: av.pontualidade,
        qualidade: av.qualidade,
        comunicacao: av.comunicacao,
        clarezaEscopo: av.clarezaEscopo ?? null,
        respeito: av.respeito ?? null,
        cumprimentoPagamento: av.cumprimentoPagamento ?? null,
        comentario: str(av.comentario),
        resposta: av.resposta ?? null,
        moderada: av.moderada ?? false,
        motivoModeracao: av.motivoModeracao ?? null,
        publicadaEm: d(av.publicadaEm),
        criadoEm: new Date(av.criadoEm)
      }
    });
  }
  for (const f of db.favoritos) {
    await prisma.favorito.create({
      data: { id: f.id, contratanteId: f.contratanteId, profissionalId: f.profissionalId, criadoEm: new Date(f.criadoEm) }
    });
  }
  for (const r of db.recomendacoes ?? []) {
    await prisma.recomendacao.create({
      data: {
        id: r.id,
        profissionalId: r.profissionalId,
        autorId: r.autorId,
        etiquetas: r.etiquetas ?? [],
        texto: str(r.texto),
        autorizacaoNominal: r.autorizacaoNominal ?? false,
        revogada: r.revogada ?? false,
        publicada: r.publicada ?? false,
        criadoEm: new Date(r.criadoEm)
      }
    });
  }
  for (const fc of db.faleConosco) {
    await prisma.faleConoscoMsg.create({
      data: {
        id: fc.id,
        userId: fc.userId,
        assunto: fc.assunto,
        texto: str(fc.texto),
        anexos: fc.anexos ?? 0,
        protocolo: fc.protocolo,
        estado: fc.estado,
        resposta: fc.resposta ?? null,
        criadoEm: new Date(fc.criadoEm)
      }
    });
  }
  for (const m of db.mural) {
    await prisma.muralAviso.create({
      data: {
        id: m.id,
        titulo: m.titulo,
        texto: str(m.texto),
        publicoAlvo: m.publicoAlvo,
        filtroRegional: m.filtroRegional ?? null,
        filtroAssinatura: m.filtroAssinatura ?? false,
        validade: new Date(m.validade),
        publicadoEm: new Date(m.publicadoEm),
        lidoPor: m.lidoPor ?? [],
        expirado: m.expirado ?? false
      }
    });
  }
  for (const n of db.notificacoes) {
    await prisma.notificacao.create({
      data: {
        id: n.id,
        userId: n.userId,
        evento: n.evento,
        titulo: n.titulo,
        texto: str(n.texto),
        canal: n.canal ?? [],
        lida: n.lida ?? false,
        criadoEm: new Date(n.criadoEm)
      }
    });
  }
  for (const den of db.denuncias) {
    await prisma.denuncia.create({
      data: {
        id: den.id,
        denuncianteId: den.denuncianteId,
        denunciadoId: den.denunciadoId,
        tipo: den.tipo,
        relato: str(den.relato),
        estado: den.estado,
        bloqueioCautelar: den.bloqueioCautelar ?? false,
        resposta: den.resposta ?? null,
        criadoEm: new Date(den.criadoEm)
      }
    });
  }
  for (const le of db.listaEspera) {
    await prisma.listaEspera.create({
      data: { id: le.id, contratanteId: le.contratanteId, resumo: str(le.resumo), criadoEm: new Date(le.criadoEm) }
    });
  }
  for (const f of db.filaConferencia) {
    await prisma.filaConferenciaItem.create({
      data: {
        id: f.id,
        profissionalId: f.profissionalId,
        documentoEnviado: f.documentoEnviado ?? false,
        estado: f.estado,
        motivoRejeicao: f.motivoRejeicao ?? null,
        enviadoEm: new Date(f.enviadoEm),
        prazoAlvo: new Date(f.prazoAlvo),
        responsavel: f.responsavel ?? null
      }
    });
  }
  for (const f of db.filaLicencas) {
    await prisma.filaLicencaItem.create({
      data: {
        id: f.id,
        profissionalId: f.profissionalId,
        servico: f.servico,
        declaracaoHabilitacao: f.declaracaoHabilitacao ?? false,
        documentoEnviado: f.documentoEnviado ?? false,
        estado: f.estado,
        motivoRejeicao: f.motivoRejeicao ?? null,
        enviadoEm: new Date(f.enviadoEm)
      }
    });
  }
  for (const t of db.trilha) {
    await prisma.trilhaAcao.create({
      data: {
        id: t.id,
        autor: t.autor,
        dataHora: new Date(t.dataHora),
        origemRede: t.origemRede,
        alvo: t.alvo,
        estadoAnterior: str(t.estadoAnterior),
        estadoNovo: str(t.estadoNovo),
        motivo: str(t.motivo),
        profissionalId: t.profissionalId ?? null
      }
    });
  }
  for (const i of db.incidentes) {
    await prisma.incidente.create({
      data: {
        id: i.id,
        tipo: i.tipo,
        indicadorZero: i.indicadorZero,
        responsavel: i.responsavel,
        estado: i.estado,
        bloqueiaPublicacao: i.bloqueiaPublicacao ?? false,
        criadoEm: new Date(i.criadoEm),
        descricao: str(i.descricao),
        profissionalId: i.profissionalId ?? null
      }
    });
  }
  for (const disp of db.dispositivos) {
    await prisma.dispositivo.create({
      data: {
        id: disp.id,
        userId: disp.userId,
        nome: disp.nome,
        confiavel: disp.confiavel ?? false,
        ultimoAcesso: new Date(disp.ultimoAcesso)
      }
    });
  }
  let drSeq = 0;
  for (const dr of db.demandaReprimida) {
    drSeq += 1;
    await prisma.demandaReprimida.create({
      data: { id: `dr_${drSeq}`, regiao: dr.regiao, servico: dr.servico, pedidos: dr.pedidos ?? 0 }
    });
  }
  for (const p of db.pedidosAbertos ?? []) {
    await prisma.pedidosAbertos.create({ data: { id: p.id, data: p.data ?? [] } });
  }
  for (const c of db.candidaturas ?? []) {
    await prisma.candidaturas.create({ data: { id: c.id, data: c.data ?? [] } });
  }
  for (const pl of db.planos) {
    await prisma.planoExtra.create({
      data: {
        id: pl.id,
        nome: pl.nome,
        ciclo: str(pl.ciclo) || "mensal",
        preco: str(pl.preco),
        recursos: pl.recursos ?? [],
        estado: str(pl.estado) || "ativo",
        profissionalId: pl.profissionalId ?? null,
        criadoEm: pl.criadoEm ? new Date(pl.criadoEm) : void 0
      }
    });
  }
  for (const cr of db.consultaRegistroProtegido) {
    await prisma.consultaRegistroProtegido.create({
      data: { id: cr.id, autor: cr.autor, dataHora: new Date(cr.dataHora), finalidade: str(cr.finalidade) }
    });
  }
  console.log("Seed PostgreSQL concluído:");
  console.log(`  users: ${await prisma.user.count()}`);
  console.log(`  profissionais: ${await prisma.profissional.count()}`);
  console.log(`  contratantes: ${await prisma.contratante.count()}`);
  console.log(`  adminUsers: ${await prisma.adminUser.count()}`);
  console.log(`  imoveis: ${await prisma.imovel.count()}`);
  console.log(`  solicitacoes: ${await prisma.solicitacao.count()}`);
  console.log(`  acordos: ${await prisma.acordo.count()}`);
  console.log(`  pagamentos: ${await prisma.pagamento.count()}`);
  console.log(`  avaliacoes: ${await prisma.avaliacao.count()}`);
}
main().catch((e) => {
  console.error("Falha no seed:", e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
