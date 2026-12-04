-- This migration transforms the existing schema to the full ALIADA·ZELO schema
-- It drops the old template User/Post tables and creates the complete schema

-- Drop old template tables first
DROP TABLE IF EXISTS "Post" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('profissional', 'contratante', 'admin');
CREATE TYPE "SolicitacaoEstado" AS ENUM ('aberta', 'respondida', 'contraproposta', 'aceita', 'recusada', 'expirada', 'cancelada', 'convertida');
CREATE TYPE "AcordoEstado" AS ENUM ('ativo', 'concluido', 'cancelado', 'nao_compareceu');
CREATE TYPE "PagamentoEstado" AS ENUM ('pendente', 'pago', 'divergente', 'reembolsado');
CREATE TYPE "ConferenciaEstado" AS ENUM ('nao_conferida', 'em_analise', 'conferida');
CREATE TYPE "Nivel" AS ENUM ('1', '2', '3');
CREATE TYPE "Janela" AS ENUM ('manha', 'tarde', 'dia_inteiro', 'noite');
CREATE TYPE "ServicoResposta" AS ENUM ('faz', 'nao_faz', 'nao_respondido');
CREATE TYPE "PlanoId" AS ENUM ('livre', 'pro_mensal', 'pro_anual');
CREATE TYPE "AdminPapel" AS ENUM ('SuperAdmin', 'Admin', 'Gestor', 'Suporte', 'Financeiro');
CREATE TYPE "FilaConferenciaEstado" AS ENUM ('em_analise', 'conferida', 'rejeitada');
CREATE TYPE "FilaLicencaEstado" AS ENUM ('em_analise', 'conferida', 'rejeitada');
CREATE TYPE "IncidenteEstado" AS ENUM ('aberto', 'resolvido');
CREATE TYPE "DenunciaTipo" AS ENUM ('assedio', 'ameaca', 'carcere', 'conduta_abusiva');
CREATE TYPE "DenunciaEstado" AS ENUM ('registrada', 'em_apuracao', 'respondida');
CREATE TYPE "FaleConoscoEstado" AS ENUM ('enviada', 'em_analise', 'respondida');
CREATE TYPE "MuralPublicoAlvo" AS ENUM ('todas', 'profissionais', 'contratantes');
CREATE TYPE "OrcamentoModo" AS ENUM ('simplificado', 'detalhado');
CREATE TYPE "OrcamentoRegime" AS ENUM ('calculado', 'misto', 'manual_puro');
CREATE TYPE "OrcamentoEstado" AS ENUM ('rascunho', 'enviado', 'convertido', 'arquivado');
CREATE TYPE "CompromissoEstado" AS ENUM ('agendado', 'em_execucao', 'concluido', 'cancelado', 'nao_compareceu');
CREATE TYPE "CarteiraOrigem" AS ENUM ('proprio', 'captado_link', 'zelo');
CREATE TYPE "PlanoExtraEstado" AS ENUM ('ativo', 'inativo', 'descontinuado');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "nomeCompleto" TEXT NOT NULL,
    "nomeExibicao" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailConfirmado" BOOLEAN NOT NULL DEFAULT false,
    "telefone" TEXT NOT NULL,
    "telefoneConfirmado" BOOLEAN NOT NULL DEFAULT false,
    "cpf" VARCHAR(14) NOT NULL,
    "nascimento" TIMESTAMP(3) NOT NULL,
    "cidade" TEXT NOT NULL,
    "uf" TEXT NOT NULL,
    "bairroBase" TEXT,
    "senha" TEXT NOT NULL,
    "fotoRosto" TEXT,
    "termos" JSONB NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "origemCadastro" TEXT,
    "profissionalDeOrigem" VARCHAR(255),
    "canalEntrada" TEXT,
    "bloqueadoAte" TIMESTAMP(3),
    "tipoPessoa" TEXT,
    "razaoSocial" TEXT,
    "cnpjEmpresa" TEXT,
    "cpfResponsavel" TEXT,
    "nascimentoResponsavel" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profissional" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "experiencia" INTEGER NOT NULL,
    "cnpj" TEXT,
    "servicos" JSONB NOT NULL,
    "capacidades" JSONB NOT NULL,
    "D2AceiteRisco" BOOLEAN,
    "limites" JSONB NOT NULL,
    "insumos" JSONB NOT NULL,
    "animais" TEXT NOT NULL,
    "condominioRegra" BOOLEAN NOT NULL DEFAULT false,
    "vagaExigida" BOOLEAN NOT NULL DEFAULT false,
    "veiculoProprio" BOOLEAN NOT NULL DEFAULT false,
    "tiposPiso" TEXT[] NOT NULL,
    "area" JSONB NOT NULL,
    "agenda" JSONB NOT NULL,
    "faixas" JSONB NOT NULL,
    "pagamento" JSONB NOT NULL,
    "politicaCancelamento" TEXT NOT NULL,
    "referenciasCount" INTEGER NOT NULL DEFAULT 0,
    "conferencia" "ConferenciaEstado" NOT NULL,
    "nivel" "Nivel" NOT NULL,
    "nivelMotivo" TEXT,
    "oculto" BOOLEAN NOT NULL DEFAULT false,
    "clientesAtendidos" INTEGER NOT NULL DEFAULT 0,
    "notaMedia" DOUBLE PRECISION,
    "avaliacoesCount" INTEGER NOT NULL DEFAULT 0,
    "plano" JSONB NOT NULL,
    "notificacoesPrefs" JSONB NOT NULL,
    "slugPersonalizado" TEXT,

    CONSTRAINT "Profissional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contratante" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "formaPagamentoHabitual" TEXT NOT NULL,
    "insumosPref" TEXT NOT NULL,
    "convivenciaCriancaIdoso" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Contratante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Imovel" (
    "id" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "profissionalId" TEXT,
    "apelido" TEXT NOT NULL,
    "cep" TEXT NOT NULL,
    "enderecoCompleto" TEXT NOT NULL,
    "tipoConstrucao" TEXT NOT NULL,
    "areaM2" INTEGER NOT NULL,
    "quartos" INTEGER NOT NULL,
    "banheiros" INTEGER NOT NULL,
    "lavabos" INTEGER NOT NULL DEFAULT 0,
    "pavimentos" INTEGER NOT NULL DEFAULT 1,
    "andar" INTEGER NOT NULL DEFAULT 0,
    "elevador" BOOLEAN NOT NULL DEFAULT false,
    "escadas" TEXT NOT NULL,
    "pisoPredominante" TEXT NOT NULL,
    "forro" TEXT NOT NULL,
    "vidrosJanelas" INTEGER NOT NULL DEFAULT 0,
    "boxesBlindex" INTEGER NOT NULL DEFAULT 0,
    "ilha" BOOLEAN NOT NULL DEFAULT false,
    "coifa" BOOLEAN NOT NULL DEFAULT false,
    "churrasqueiraInterna" BOOLEAN NOT NULL DEFAULT false,
    "areasExternas" TEXT[] NOT NULL,
    "guardasRoupas" INTEGER NOT NULL DEFAULT 0,
    "condominioRegraAcesso" BOOLEAN NOT NULL DEFAULT false,
    "vagaEstacionamento" BOOLEAN NOT NULL DEFAULT false,
    "equipamentosImovel" TEXT[] NOT NULL,
    "observacoes" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Imovel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Solicitacao" (
    "id" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "imovelId" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "origem" TEXT NOT NULL,
    "estado" "SolicitacaoEstado" NOT NULL,
    "servicoA" TEXT,
    "extrasB" JSONB NOT NULL,
    "extrasC" JSONB NOT NULL,
    "servicosE" JSONB NOT NULL,
    "prioridades" JSONB NOT NULL,
    "aceitePrioridades" BOOLEAN NOT NULL DEFAULT false,
    "data" TIMESTAMP(3) NOT NULL,
    "janela" "Janela" NOT NULL,
    "duracaoPretendida" INTEGER NOT NULL,
    "datasAlternativas" TIMESTAMP(3)[] NOT NULL,
    "faixaPretendidaMin" DOUBLE PRECISION NOT NULL,
    "faixaPretendidaMax" DOUBLE PRECISION NOT NULL,
    "aceitaDeslocamento" BOOLEAN NOT NULL DEFAULT false,
    "retrato" JSONB NOT NULL,
    "convivencia" JSONB NOT NULL,
    "rodadasContraproposta" INTEGER NOT NULL DEFAULT 0,
    "primeiroAvisoElegivel" TIMESTAMP(3),
    "inicioPrazo" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "encerradoEm" TIMESTAMP(3),

    CONSTRAINT "Solicitacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conversa" (
    "id" TEXT NOT NULL,
    "solicitacaoId" TEXT,
    "acordoId" TEXT,
    "parteA" TEXT NOT NULL,
    "parteB" TEXT NOT NULL,
    "somenteLeitura" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "encerradaEm" TIMESTAMP(3),

    CONSTRAINT "Conversa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mensagem" (
    "id" TEXT NOT NULL,
    "conversaId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sistema" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Mensagem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Acordo" (
    "id" TEXT NOT NULL,
    "solicitacaoId" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "imovelId" TEXT NOT NULL,
    "versao" INTEGER NOT NULL DEFAULT 1,
    "estado" "AcordoEstado" NOT NULL,
    "clausula2Descricao" TEXT NOT NULL,
    "clausula6Texto" TEXT NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "janela" "Janela" NOT NULL,
    "duracaoEstimada" INTEGER NOT NULL,
    "valorTotalMin" DOUBLE PRECISION NOT NULL,
    "valorTotalMax" DOUBLE PRECISION NOT NULL,
    "meioPagamento" TEXT NOT NULL,
    "escopo" JSONB NOT NULL,
    "prioridades" JSONB NOT NULL,
    "aceiteProfissional" JSONB,
    "aceiteContratante" JSONB,
    "declaracaoConclusao" JSONB NOT NULL,
    "recorrencia" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cancelamento" JSONB,
    "naoComparecimento" JSONB,
    "historicoVersoes" JSONB NOT NULL,

    CONSTRAINT "Acordo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pagamento" (
    "id" TEXT NOT NULL,
    "acordoId" TEXT NOT NULL,
    "estado" "PagamentoEstado" NOT NULL,
    "valorMin" DOUBLE PRECISION NOT NULL,
    "valorMax" DOUBLE PRECISION NOT NULL,
    "chavePix" TEXT NOT NULL,
    "meioPagamento" TEXT NOT NULL,
    "desfechoDivergencia" TEXT,
    "aviso48h" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pagamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChecklistAcordo" (
    "id" TEXT NOT NULL,
    "acordoId" TEXT NOT NULL,
    "itens" JSONB NOT NULL,
    "ultimaGravacao" TIMESTAMP(3),

    CONSTRAINT "ChecklistAcordo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChecklistPrivado" (
    "id" TEXT NOT NULL,
    "compromissoId" TEXT NOT NULL,
    "itens" JSONB NOT NULL,
    "ultimaGravacao" TIMESTAMP(3),

    CONSTRAINT "ChecklistPrivado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarteiraCliente" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "nomeCompleto" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "bairro" TEXT NOT NULL,
    "origem" "CarteiraOrigem" NOT NULL,
    "preferido" BOOLEAN NOT NULL DEFAULT false,
    "observacoes" TEXT NOT NULL,
    "arquivado" BOOLEAN NOT NULL DEFAULT false,
    "arquivadoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CarteiraCliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompromissoProprio" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "janela" "Janela" NOT NULL,
    "inicioPreferida" TEXT NOT NULL,
    "duracaoEstimada" INTEGER NOT NULL,
    "escopo" JSONB NOT NULL,
    "valorMin" DOUBLE PRECISION NOT NULL,
    "valorMax" DOUBLE PRECISION NOT NULL,
    "meioPagamento" TEXT NOT NULL,
    "observacoes" TEXT NOT NULL,
    "estado" "CompromissoEstado" NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompromissoProprio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Orcamento" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "clienteCarteiraId" TEXT,
    "modo" "OrcamentoModo" NOT NULL,
    "regime" "OrcamentoRegime" NOT NULL,
    "estado" "OrcamentoEstado" NOT NULL,
    "servicoA" TEXT,
    "extrasB" JSONB NOT NULL,
    "extrasC" JSONB NOT NULL,
    "servicosE" JSONB NOT NULL,
    "retrato" JSONB NOT NULL,
    "custos" JSONB NOT NULL,
    "horasPiso" DOUBLE PRECISION NOT NULL,
    "horasTeto" DOUBLE PRECISION NOT NULL,
    "faixaSugeridaMin" DOUBLE PRECISION,
    "faixaSugeridaMax" DOUBLE PRECISION,
    "faixaFinalMin" DOUBLE PRECISION NOT NULL,
    "faixaFinalMax" DOUBLE PRECISION NOT NULL,
    "diferencaMin" TEXT NOT NULL,
    "diferencaMax" TEXT NOT NULL,
    "observacoes" TEXT NOT NULL,
    "clonadoDe" TEXT,
    "trilha" JSONB NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Orcamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Avaliacao" (
    "id" TEXT NOT NULL,
    "acordoId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "autorRole" TEXT NOT NULL,
    "alvoId" TEXT NOT NULL,
    "profissionalId" TEXT,
    "contratanteId" TEXT,
    "autorProfissionalId" TEXT,
    "autorContratanteId" TEXT,
    "pontualidade" INTEGER NOT NULL,
    "qualidade" INTEGER NOT NULL,
    "comunicacao" INTEGER NOT NULL,
    "clarezaEscopo" INTEGER,
    "respeito" INTEGER,
    "cumprimentoPagamento" INTEGER,
    "comentario" TEXT NOT NULL,
    "resposta" TEXT,
    "moderada" BOOLEAN NOT NULL DEFAULT false,
    "motivoModeracao" TEXT,
    "publicadaEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Avaliacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Favorito" (
    "id" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Favorito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recomendacao" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "etiquetas" TEXT[] NOT NULL,
    "texto" TEXT NOT NULL,
    "autorizacaoNominal" BOOLEAN NOT NULL DEFAULT false,
    "revogada" BOOLEAN NOT NULL DEFAULT false,
    "publicada" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recomendacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FaleConoscoMsg" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "assunto" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "anexos" INTEGER NOT NULL DEFAULT 0,
    "protocolo" TEXT NOT NULL,
    "estado" "FaleConoscoEstado" NOT NULL,
    "resposta" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FaleConoscoMsg_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MuralAviso" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "publicoAlvo" "MuralPublicoAlvo" NOT NULL,
    "filtroRegional" TEXT,
    "filtroAssinatura" BOOLEAN NOT NULL DEFAULT false,
    "validade" TIMESTAMP(3) NOT NULL,
    "publicadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lidoPor" TEXT[] NOT NULL,
    "expirado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "MuralAviso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notificacao" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "evento" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "canal" TEXT[] NOT NULL,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notificacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Denuncia" (
    "id" TEXT NOT NULL,
    "denuncianteId" TEXT NOT NULL,
    "denunciadoId" TEXT NOT NULL,
    "tipo" "DenunciaTipo" NOT NULL,
    "relato" TEXT NOT NULL,
    "estado" "DenunciaEstado" NOT NULL,
    "bloqueioCautelar" BOOLEAN NOT NULL DEFAULT false,
    "resposta" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Denuncia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ListaEspera" (
    "id" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "resumo" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ListaEspera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "papel" "AdminPapel" NOT NULL,
    "twoFA" BOOLEAN NOT NULL DEFAULT true,
    "ativa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanoExtra" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "ciclo" TEXT NOT NULL,
    "preco" TEXT NOT NULL,
    "recursos" TEXT[] NOT NULL,
    "estado" "PlanoExtraEstado" NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "profissionalId" TEXT,

    CONSTRAINT "PlanoExtra_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FilaConferenciaItem" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "documentoEnviado" BOOLEAN NOT NULL DEFAULT false,
    "estado" "FilaConferenciaEstado" NOT NULL,
    "motivoRejeicao" TEXT,
    "enviadoEm" TIMESTAMP(3) NOT NULL,
    "prazoAlvo" TIMESTAMP(3) NOT NULL,
    "responsavel" TEXT,

    CONSTRAINT "FilaConferenciaItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FilaLicencaItem" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "servico" TEXT NOT NULL,
    "declaracaoHabilitacao" BOOLEAN NOT NULL DEFAULT false,
    "documentoEnviado" BOOLEAN NOT NULL DEFAULT false,
    "estado" "FilaLicencaEstado" NOT NULL,
    "motivoRejeicao" TEXT,
    "enviadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FilaLicencaItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrilhaAcao" (
    "id" TEXT NOT NULL,
    "autor" TEXT NOT NULL,
    "dataHora" TIMESTAMP(3) NOT NULL,
    "origemRede" TEXT NOT NULL,
    "alvo" TEXT NOT NULL,
    "estadoAnterior" TEXT NOT NULL,
    "estadoNovo" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "profissionalId" TEXT,

    CONSTRAINT "TrilhaAcao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Incidente" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "indicadorZero" TEXT NOT NULL,
    "responsavel" TEXT NOT NULL,
    "estado" "IncidenteEstado" NOT NULL,
    "bloqueiaPublicacao" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "descricao" TEXT NOT NULL,
    "profissionalId" TEXT,

    CONSTRAINT "Incidente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dispositivo" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "confiavel" BOOLEAN NOT NULL DEFAULT false,
    "ultimoAcesso" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Dispositivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sessao" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "app" TEXT NOT NULL,
    "dispositivoId" TEXT NOT NULL,
    "iniciadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confiavel" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Sessao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certificado" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "nomeCompleto" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "curso" TEXT NOT NULL,
    "mediaQuizzes" DOUBLE PRECISION NOT NULL,
    "pctAcertos" INTEGER NOT NULL,
    "dataConclusao" TIMESTAMP(3) NOT NULL,
    "emitidoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Certificado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultaRegistroProtegido" (
    "id" TEXT NOT NULL,
    "autor" TEXT NOT NULL,
    "dataHora" TIMESTAMP(3) NOT NULL,
    "finalidade" TEXT NOT NULL,

    CONSTRAINT "ConsultaRegistroProtegido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DemandaReprimida" (
    "id" TEXT NOT NULL,
    "regiao" TEXT NOT NULL,
    "servico" TEXT NOT NULL,
    "pedidos" INTEGER NOT NULL,

    CONSTRAINT "DemandaReprimida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PedidosAbertos" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "PedidosAbertos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Candidaturas" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "Candidaturas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_email_idx" ON "User"("email");
CREATE INDEX "User_cpf_idx" ON "User"("cpf");
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Profissional_userId_key" ON "Profissional"("userId");
CREATE UNIQUE INDEX "Profissional_slugPersonalizado_key" ON "Profissional"("slugPersonalizado");
CREATE INDEX "Profissional_conferencia_idx" ON "Profissional"("conferencia");
CREATE INDEX "Profissional_nivel_idx" ON "Profissional"("nivel");
CREATE INDEX "Profissional_oculto_idx" ON "Profissional"("oculto");
CREATE INDEX "Profissional_userId_idx" ON "Profissional"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Contratante_userId_key" ON "Contratante"("userId");
CREATE INDEX "Contratante_userId_idx" ON "Contratante"("userId");

-- CreateIndex
CREATE INDEX "Imovel_contratanteId_idx" ON "Imovel"("contratanteId");
CREATE INDEX "Imovel_profissionalId_idx" ON "Imovel"("profissionalId");
CREATE INDEX "Imovel_ativo_idx" ON "Imovel"("ativo");

-- CreateIndex
CREATE INDEX "Solicitacao_contratanteId_idx" ON "Solicitacao"("contratanteId");
CREATE INDEX "Solicitacao_profissionalId_idx" ON "Solicitacao"("profissionalId");
CREATE INDEX "Solicitacao_imovelId_idx" ON "Solicitacao"("imovelId");
CREATE INDEX "Solicitacao_estado_idx" ON "Solicitacao"("estado");
CREATE INDEX "Solicitacao_criadoEm_idx" ON "Solicitacao"("criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "Conversa_solicitacaoId_key" ON "Conversa"("solicitacaoId");
CREATE UNIQUE INDEX "Conversa_acordoId_key" ON "Conversa"("acordoId");
CREATE INDEX "Conversa_parteA_idx" ON "Conversa"("parteA");
CREATE INDEX "Conversa_parteB_idx" ON "Conversa"("parteB");

-- CreateIndex
CREATE INDEX "Mensagem_conversaId_idx" ON "Mensagem"("conversaId");
CREATE INDEX "Mensagem_autorId_idx" ON "Mensagem"("autorId");
CREATE INDEX "Mensagem_criadoEm_idx" ON "Mensagem"("criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "Acordo_solicitacaoId_key" ON "Acordo"("solicitacaoId");
CREATE INDEX "Acordo_contratanteId_idx" ON "Acordo"("contratanteId");
CREATE INDEX "Acordo_profissionalId_idx" ON "Acordo"("profissionalId");
CREATE INDEX "Acordo_imovelId_idx" ON "Acordo"("imovelId");
CREATE INDEX "Acordo_estado_idx" ON "Acordo"("estado");
CREATE INDEX "Acordo_data_idx" ON "Acordo"("data");

-- CreateIndex
CREATE INDEX "Pagamento_acordoId_idx" ON "Pagamento"("acordoId");
CREATE INDEX "Pagamento_estado_idx" ON "Pagamento"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "ChecklistAcordo_acordoId_key" ON "ChecklistAcordo"("acordoId");
CREATE INDEX "ChecklistAcordo_acordoId_idx" ON "ChecklistAcordo"("acordoId");

-- CreateIndex
CREATE UNIQUE INDEX "ChecklistPrivado_compromissoId_key" ON "ChecklistPrivado"("compromissoId");
CREATE INDEX "ChecklistPrivado_compromissoId_idx" ON "ChecklistPrivado"("compromissoId");

-- CreateIndex
CREATE INDEX "CarteiraCliente_profissionalId_idx" ON "CarteiraCliente"("profissionalId");
CREATE INDEX "CarteiraCliente_bairro_idx" ON "CarteiraCliente"("bairro");
CREATE INDEX "CarteiraCliente_arquivado_idx" ON "CarteiraCliente"("arquivado");

-- CreateIndex
CREATE INDEX "CompromissoProprio_profissionalId_idx" ON "CompromissoProprio"("profissionalId");
CREATE INDEX "CompromissoProprio_clienteId_idx" ON "CompromissoProprio"("clienteId");
CREATE INDEX "CompromissoProprio_data_idx" ON "CompromissoProprio"("data");
CREATE INDEX "CompromissoProprio_estado_idx" ON "CompromissoProprio"("estado");

-- CreateIndex
CREATE INDEX "Orcamento_profissionalId_idx" ON "Orcamento"("profissionalId");
CREATE INDEX "Orcamento_clienteCarteiraId_idx" ON "Orcamento"("clienteCarteiraId");
CREATE INDEX "Orcamento_estado_idx" ON "Orcamento"("estado");
CREATE INDEX "Orcamento_criadoEm_idx" ON "Orcamento"("criadoEm");

-- CreateIndex
CREATE INDEX "Avaliacao_acordoId_idx" ON "Avaliacao"("acordoId");
CREATE INDEX "Avaliacao_autorId_idx" ON "Avaliacao"("autorId");
CREATE INDEX "Avaliacao_alvoId_idx" ON "Avaliacao"("alvoId");
CREATE INDEX "Avaliacao_profissionalId_idx" ON "Avaliacao"("profissionalId");
CREATE INDEX "Avaliacao_contratanteId_idx" ON "Avaliacao"("contratanteId");
CREATE INDEX "Avaliacao_autorProfissionalId_idx" ON "Avaliacao"("autorProfissionalId");
CREATE INDEX "Avaliacao_autorContratanteId_idx" ON "Avaliacao"("autorContratanteId");

-- CreateIndex
CREATE UNIQUE INDEX "Favorito_contratanteId_profissionalId_key" ON "Favorito"("contratanteId", "profissionalId");
CREATE INDEX "Favorito_contratanteId_idx" ON "Favorito"("contratanteId");
CREATE INDEX "Favorito_profissionalId_idx" ON "Favorito"("profissionalId");

-- CreateIndex
CREATE INDEX "Recomendacao_profissionalId_idx" ON "Recomendacao"("profissionalId");
CREATE INDEX "Recomendacao_autorId_idx" ON "Recomendacao"("autorId");
CREATE INDEX "Recomendacao_publicada_idx" ON "Recomendacao"("publicada");

-- CreateIndex
CREATE INDEX "FaleConoscoMsg_userId_idx" ON "FaleConoscoMsg"("userId");
CREATE INDEX "FaleConoscoMsg_estado_idx" ON "FaleConoscoMsg"("estado");
CREATE UNIQUE INDEX "FaleConoscoMsg_protocolo_key" ON "FaleConoscoMsg"("protocolo");
CREATE INDEX "FaleConoscoMsg_protocolo_idx" ON "FaleConoscoMsg"("protocolo");

-- CreateIndex
CREATE INDEX "MuralAviso_publicoAlvo_idx" ON "MuralAviso"("publicoAlvo");
CREATE INDEX "MuralAviso_validade_idx" ON "MuralAviso"("validade");
CREATE INDEX "MuralAviso_expirado_idx" ON "MuralAviso"("expirado");

-- CreateIndex
CREATE INDEX "Notificacao_userId_idx" ON "Notificacao"("userId");
CREATE INDEX "Notificacao_lida_idx" ON "Notificacao"("lida");
CREATE INDEX "Notificacao_criadoEm_idx" ON "Notificacao"("criadoEm");

-- CreateIndex
CREATE INDEX "Denuncia_denuncianteId_idx" ON "Denuncia"("denuncianteId");
CREATE INDEX "Denuncia_denunciadoId_idx" ON "Denuncia"("denunciadoId");
CREATE INDEX "Denuncia_estado_idx" ON "Denuncia"("estado");

-- CreateIndex
CREATE INDEX "ListaEspera_contratanteId_idx" ON "ListaEspera"("contratanteId");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_userId_key" ON "AdminUser"("userId");
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");
CREATE INDEX "AdminUser_email_idx" ON "AdminUser"("email");
CREATE INDEX "AdminUser_papel_idx" ON "AdminUser"("papel");

-- CreateIndex
CREATE INDEX "PlanoExtra_estado_idx" ON "PlanoExtra"("estado");

-- CreateIndex
CREATE INDEX "FilaConferenciaItem_profissionalId_idx" ON "FilaConferenciaItem"("profissionalId");
CREATE INDEX "FilaConferenciaItem_estado_idx" ON "FilaConferenciaItem"("estado");

-- CreateIndex
CREATE INDEX "FilaLicencaItem_profissionalId_idx" ON "FilaLicencaItem"("profissionalId");
CREATE INDEX "FilaLicencaItem_estado_idx" ON "FilaLicencaItem"("estado");

-- CreateIndex
CREATE INDEX "TrilhaAcao_autor_idx" ON "TrilhaAcao"("autor");
CREATE INDEX "TrilhaAcao_dataHora_idx" ON "TrilhaAcao"("dataHora");
CREATE INDEX "TrilhaAcao_alvo_idx" ON "TrilhaAcao"("alvo");

-- CreateIndex
CREATE INDEX "Incidente_estado_idx" ON "Incidente"("estado");
CREATE INDEX "Incidente_responsavel_idx" ON "Incidente"("responsavel");

-- CreateIndex
CREATE INDEX "Dispositivo_userId_idx" ON "Dispositivo"("userId");

-- CreateIndex
CREATE INDEX "Sessao_userId_idx" ON "Sessao"("userId");
CREATE INDEX "Sessao_dispositivoId_idx" ON "Sessao"("dispositivoId");

-- CreateIndex
CREATE UNIQUE INDEX "Certificado_codigo_key" ON "Certificado"("codigo");
CREATE UNIQUE INDEX "Certificado_profissionalId_key" ON "Certificado"("profissionalId");
CREATE INDEX "Certificado_profissionalId_idx" ON "Certificado"("profissionalId");
CREATE INDEX "Certificado_codigo_idx" ON "Certificado"("codigo");

-- AddForeignKey
ALTER TABLE "Profissional" ADD CONSTRAINT "Profissional_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contratante" ADD CONSTRAINT "Contratante_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Imovel" ADD CONSTRAINT "Imovel_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Imovel" ADD CONSTRAINT "Imovel_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Solicitacao" ADD CONSTRAINT "Solicitacao_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Solicitacao" ADD CONSTRAINT "Solicitacao_imovelId_fkey" FOREIGN KEY ("imovelId") REFERENCES "Imovel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Solicitacao" ADD CONSTRAINT "Solicitacao_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversa" ADD CONSTRAINT "Conversa_solicitacaoId_fkey" FOREIGN KEY ("solicitacaoId") REFERENCES "Solicitacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Conversa" ADD CONSTRAINT "Conversa_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mensagem" ADD CONSTRAINT "Mensagem_conversaId_fkey" FOREIGN KEY ("conversaId") REFERENCES "Conversa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Acordo" ADD CONSTRAINT "Acordo_solicitacaoId_fkey" FOREIGN KEY ("solicitacaoId") REFERENCES "Solicitacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Acordo" ADD CONSTRAINT "Acordo_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Acordo" ADD CONSTRAINT "Acordo_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Acordo" ADD CONSTRAINT "Acordo_imovelId_fkey" FOREIGN KEY ("imovelId") REFERENCES "Imovel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pagamento" ADD CONSTRAINT "Pagamento_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChecklistAcordo" ADD CONSTRAINT "ChecklistAcordo_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChecklistPrivado" ADD CONSTRAINT "ChecklistPrivado_compromissoId_fkey" FOREIGN KEY ("compromissoId") REFERENCES "CompromissoProprio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarteiraCliente" ADD CONSTRAINT "CarteiraCliente_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompromissoProprio" ADD CONSTRAINT "CompromissoProprio_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CompromissoProprio" ADD CONSTRAINT "CompromissoProprio_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "CarteiraCliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Orcamento" ADD CONSTRAINT "Orcamento_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Orcamento" ADD CONSTRAINT "Orcamento_clienteCarteiraId_fkey" FOREIGN KEY ("clienteCarteiraId") REFERENCES "CarteiraCliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_autorProfissionalId_fkey" FOREIGN KEY ("autorProfissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_autorContratanteId_fkey" FOREIGN KEY ("autorContratanteId") REFERENCES "Contratante"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favorito" ADD CONSTRAINT "Favorito_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Favorito" ADD CONSTRAINT "Favorito_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recomendacao" ADD CONSTRAINT "Recomendacao_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminUser" ADD CONSTRAINT "AdminUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanoExtra" ADD CONSTRAINT "PlanoExtra_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilaConferenciaItem" ADD CONSTRAINT "FilaConferenciaItem_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilaLicencaItem" ADD CONSTRAINT "FilaLicencaItem_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrilhaAcao" ADD CONSTRAINT "TrilhaAcao_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incidente" ADD CONSTRAINT "Incidente_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dispositivo" ADD CONSTRAINT "Dispositivo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sessao" ADD CONSTRAINT "Sessao_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Sessao" ADD CONSTRAINT "Sessao_dispositivoId_fkey" FOREIGN KEY ("dispositivoId") REFERENCES "Dispositivo"("id") ON DELETE CASCADE ON UPDATE CASCADE;