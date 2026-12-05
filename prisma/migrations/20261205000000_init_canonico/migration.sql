-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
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
CREATE TABLE IF NOT EXISTS "Profissional" (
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
    "tiposPiso" TEXT[],
    "area" JSONB NOT NULL,
    "agenda" JSONB NOT NULL,
    "faixas" JSONB NOT NULL,
    "pagamento" JSONB NOT NULL,
    "politicaCancelamento" TEXT NOT NULL,
    "referenciasCount" INTEGER NOT NULL DEFAULT 0,
    "conferencia" TEXT NOT NULL,
    "nivel" INTEGER NOT NULL,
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
CREATE TABLE IF NOT EXISTS "Contratante" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "formaPagamentoHabitual" TEXT NOT NULL,
    "insumosPref" TEXT NOT NULL,
    "convivenciaCriancaIdoso" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Contratante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Imovel" (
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
    "areasExternas" TEXT[],
    "guardasRoupas" INTEGER NOT NULL DEFAULT 0,
    "condominioRegraAcesso" BOOLEAN NOT NULL DEFAULT false,
    "vagaEstacionamento" BOOLEAN NOT NULL DEFAULT false,
    "equipamentosImovel" TEXT[],
    "observacoes" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Imovel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Solicitacao" (
    "id" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "imovelId" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "origem" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "servicoA" TEXT,
    "extrasB" JSONB NOT NULL,
    "extrasC" JSONB NOT NULL,
    "servicosE" JSONB NOT NULL,
    "prioridades" JSONB NOT NULL,
    "aceitePrioridades" BOOLEAN NOT NULL DEFAULT false,
    "data" TIMESTAMP(3) NOT NULL,
    "janela" TEXT NOT NULL,
    "duracaoPretendida" INTEGER NOT NULL,
    "datasAlternativas" TIMESTAMP(3)[],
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
CREATE TABLE IF NOT EXISTS "Conversa" (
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
CREATE TABLE IF NOT EXISTS "Mensagem" (
    "id" TEXT NOT NULL,
    "conversaId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sistema" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Mensagem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Acordo" (
    "id" TEXT NOT NULL,
    "solicitacaoId" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "imovelId" TEXT NOT NULL,
    "versao" INTEGER NOT NULL DEFAULT 1,
    "estado" TEXT NOT NULL,
    "clausula2Descricao" TEXT NOT NULL,
    "clausula6Texto" TEXT NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "janela" TEXT NOT NULL,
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
CREATE TABLE IF NOT EXISTS "Pagamento" (
    "id" TEXT NOT NULL,
    "acordoId" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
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
CREATE TABLE IF NOT EXISTS "ChecklistAcordo" (
    "id" TEXT NOT NULL,
    "acordoId" TEXT NOT NULL,
    "itens" JSONB NOT NULL,
    "ultimaGravacao" TIMESTAMP(3),

    CONSTRAINT "ChecklistAcordo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "ChecklistPrivado" (
    "id" TEXT NOT NULL,
    "compromissoId" TEXT NOT NULL,
    "itens" JSONB NOT NULL,
    "ultimaGravacao" TIMESTAMP(3),

    CONSTRAINT "ChecklistPrivado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "CarteiraCliente" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "nomeCompleto" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "bairro" TEXT NOT NULL,
    "origem" TEXT NOT NULL,
    "preferido" BOOLEAN NOT NULL DEFAULT false,
    "observacoes" TEXT NOT NULL,
    "arquivado" BOOLEAN NOT NULL DEFAULT false,
    "arquivadoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CarteiraCliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "CompromissoProprio" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "janela" TEXT NOT NULL,
    "inicioPreferida" TEXT NOT NULL,
    "duracaoEstimada" INTEGER NOT NULL,
    "escopo" JSONB NOT NULL,
    "valorMin" DOUBLE PRECISION NOT NULL,
    "valorMax" DOUBLE PRECISION NOT NULL,
    "meioPagamento" TEXT NOT NULL,
    "observacoes" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompromissoProprio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Orcamento" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "clienteCarteiraId" TEXT,
    "modo" TEXT NOT NULL,
    "regime" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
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
CREATE TABLE IF NOT EXISTS "Avaliacao" (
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
CREATE TABLE IF NOT EXISTS "Favorito" (
    "id" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Favorito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Recomendacao" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "etiquetas" TEXT[],
    "texto" TEXT NOT NULL,
    "autorizacaoNominal" BOOLEAN NOT NULL DEFAULT false,
    "revogada" BOOLEAN NOT NULL DEFAULT false,
    "publicada" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recomendacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "FaleConoscoMsg" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "assunto" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "anexos" INTEGER NOT NULL DEFAULT 0,
    "protocolo" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "resposta" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FaleConoscoMsg_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "MuralAviso" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "publicoAlvo" TEXT NOT NULL,
    "filtroRegional" TEXT,
    "filtroAssinatura" BOOLEAN NOT NULL DEFAULT false,
    "validade" TIMESTAMP(3) NOT NULL,
    "publicadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lidoPor" TEXT[],
    "expirado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "MuralAviso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Notificacao" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "evento" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "canal" TEXT[],
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notificacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Denuncia" (
    "id" TEXT NOT NULL,
    "denuncianteId" TEXT NOT NULL,
    "denunciadoId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "relato" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "bloqueioCautelar" BOOLEAN NOT NULL DEFAULT false,
    "resposta" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Denuncia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "ListaEspera" (
    "id" TEXT NOT NULL,
    "contratanteId" TEXT NOT NULL,
    "resumo" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ListaEspera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "AdminUser" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "papel" TEXT NOT NULL,
    "twoFA" BOOLEAN NOT NULL DEFAULT true,
    "ativa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "PlanoExtra" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "ciclo" TEXT NOT NULL,
    "preco" TEXT NOT NULL,
    "recursos" TEXT[],
    "estado" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "profissionalId" TEXT,

    CONSTRAINT "PlanoExtra_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "FilaConferenciaItem" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "documentoEnviado" BOOLEAN NOT NULL DEFAULT false,
    "estado" TEXT NOT NULL,
    "motivoRejeicao" TEXT,
    "enviadoEm" TIMESTAMP(3) NOT NULL,
    "prazoAlvo" TIMESTAMP(3) NOT NULL,
    "responsavel" TEXT,

    CONSTRAINT "FilaConferenciaItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "FilaLicencaItem" (
    "id" TEXT NOT NULL,
    "profissionalId" TEXT NOT NULL,
    "servico" TEXT NOT NULL,
    "declaracaoHabilitacao" BOOLEAN NOT NULL DEFAULT false,
    "documentoEnviado" BOOLEAN NOT NULL DEFAULT false,
    "estado" TEXT NOT NULL,
    "motivoRejeicao" TEXT,
    "enviadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FilaLicencaItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TrilhaAcao" (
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
CREATE TABLE IF NOT EXISTS "Incidente" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "indicadorZero" TEXT NOT NULL,
    "responsavel" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "bloqueiaPublicacao" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "descricao" TEXT NOT NULL,
    "profissionalId" TEXT,

    CONSTRAINT "Incidente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Dispositivo" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "confiavel" BOOLEAN NOT NULL DEFAULT false,
    "ultimoAcesso" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Dispositivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Sessao" (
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
CREATE TABLE IF NOT EXISTS "Certificado" (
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
CREATE TABLE IF NOT EXISTS "ConsultaRegistroProtegido" (
    "id" TEXT NOT NULL,
    "autor" TEXT NOT NULL,
    "dataHora" TIMESTAMP(3) NOT NULL,
    "finalidade" TEXT NOT NULL,

    CONSTRAINT "ConsultaRegistroProtegido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "DemandaReprimida" (
    "id" TEXT NOT NULL,
    "regiao" TEXT NOT NULL,
    "servico" TEXT NOT NULL,
    "pedidos" INTEGER NOT NULL,

    CONSTRAINT "DemandaReprimida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "PedidosAbertos" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "PedidosAbertos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Candidaturas" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "Candidaturas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "User_cpf_key" ON "User"("cpf");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "User_cpf_idx" ON "User"("cpf");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Profissional_userId_key" ON "Profissional"("userId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Profissional_slugPersonalizado_key" ON "Profissional"("slugPersonalizado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Profissional_conferencia_idx" ON "Profissional"("conferencia");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Profissional_nivel_idx" ON "Profissional"("nivel");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Profissional_oculto_idx" ON "Profissional"("oculto");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Profissional_userId_idx" ON "Profissional"("userId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Contratante_userId_key" ON "Contratante"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Contratante_userId_idx" ON "Contratante"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Imovel_contratanteId_idx" ON "Imovel"("contratanteId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Imovel_profissionalId_idx" ON "Imovel"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Imovel_ativo_idx" ON "Imovel"("ativo");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Solicitacao_contratanteId_idx" ON "Solicitacao"("contratanteId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Solicitacao_profissionalId_idx" ON "Solicitacao"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Solicitacao_imovelId_idx" ON "Solicitacao"("imovelId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Solicitacao_estado_idx" ON "Solicitacao"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Solicitacao_criadoEm_idx" ON "Solicitacao"("criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Conversa_solicitacaoId_key" ON "Conversa"("solicitacaoId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Conversa_acordoId_key" ON "Conversa"("acordoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Conversa_parteA_idx" ON "Conversa"("parteA");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Conversa_parteB_idx" ON "Conversa"("parteB");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Mensagem_conversaId_idx" ON "Mensagem"("conversaId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Mensagem_autorId_idx" ON "Mensagem"("autorId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Mensagem_criadoEm_idx" ON "Mensagem"("criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Acordo_solicitacaoId_key" ON "Acordo"("solicitacaoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Acordo_contratanteId_idx" ON "Acordo"("contratanteId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Acordo_profissionalId_idx" ON "Acordo"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Acordo_imovelId_idx" ON "Acordo"("imovelId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Acordo_estado_idx" ON "Acordo"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Acordo_data_idx" ON "Acordo"("data");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Pagamento_acordoId_idx" ON "Pagamento"("acordoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Pagamento_estado_idx" ON "Pagamento"("estado");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "ChecklistAcordo_acordoId_key" ON "ChecklistAcordo"("acordoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ChecklistAcordo_acordoId_idx" ON "ChecklistAcordo"("acordoId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "ChecklistPrivado_compromissoId_key" ON "ChecklistPrivado"("compromissoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ChecklistPrivado_compromissoId_idx" ON "ChecklistPrivado"("compromissoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CarteiraCliente_profissionalId_idx" ON "CarteiraCliente"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CarteiraCliente_bairro_idx" ON "CarteiraCliente"("bairro");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CarteiraCliente_arquivado_idx" ON "CarteiraCliente"("arquivado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CompromissoProprio_profissionalId_idx" ON "CompromissoProprio"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CompromissoProprio_clienteId_idx" ON "CompromissoProprio"("clienteId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CompromissoProprio_data_idx" ON "CompromissoProprio"("data");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CompromissoProprio_estado_idx" ON "CompromissoProprio"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Orcamento_profissionalId_idx" ON "Orcamento"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Orcamento_clienteCarteiraId_idx" ON "Orcamento"("clienteCarteiraId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Orcamento_estado_idx" ON "Orcamento"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Orcamento_criadoEm_idx" ON "Orcamento"("criadoEm");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Avaliacao_acordoId_idx" ON "Avaliacao"("acordoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Avaliacao_autorId_idx" ON "Avaliacao"("autorId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Avaliacao_alvoId_idx" ON "Avaliacao"("alvoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Avaliacao_profissionalId_idx" ON "Avaliacao"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Avaliacao_contratanteId_idx" ON "Avaliacao"("contratanteId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Avaliacao_autorProfissionalId_idx" ON "Avaliacao"("autorProfissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Avaliacao_autorContratanteId_idx" ON "Avaliacao"("autorContratanteId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Favorito_contratanteId_idx" ON "Favorito"("contratanteId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Favorito_profissionalId_idx" ON "Favorito"("profissionalId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Favorito_contratanteId_profissionalId_key" ON "Favorito"("contratanteId", "profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Recomendacao_profissionalId_idx" ON "Recomendacao"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Recomendacao_autorId_idx" ON "Recomendacao"("autorId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Recomendacao_publicada_idx" ON "Recomendacao"("publicada");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "FaleConoscoMsg_protocolo_key" ON "FaleConoscoMsg"("protocolo");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FaleConoscoMsg_userId_idx" ON "FaleConoscoMsg"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FaleConoscoMsg_estado_idx" ON "FaleConoscoMsg"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FaleConoscoMsg_protocolo_idx" ON "FaleConoscoMsg"("protocolo");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "MuralAviso_publicoAlvo_idx" ON "MuralAviso"("publicoAlvo");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "MuralAviso_validade_idx" ON "MuralAviso"("validade");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "MuralAviso_expirado_idx" ON "MuralAviso"("expirado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Notificacao_userId_idx" ON "Notificacao"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Notificacao_lida_idx" ON "Notificacao"("lida");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Notificacao_criadoEm_idx" ON "Notificacao"("criadoEm");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Denuncia_denuncianteId_idx" ON "Denuncia"("denuncianteId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Denuncia_denunciadoId_idx" ON "Denuncia"("denunciadoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Denuncia_estado_idx" ON "Denuncia"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ListaEspera_contratanteId_idx" ON "ListaEspera"("contratanteId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "AdminUser_userId_key" ON "AdminUser"("userId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AdminUser_email_idx" ON "AdminUser"("email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AdminUser_papel_idx" ON "AdminUser"("papel");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "PlanoExtra_estado_idx" ON "PlanoExtra"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FilaConferenciaItem_profissionalId_idx" ON "FilaConferenciaItem"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FilaConferenciaItem_estado_idx" ON "FilaConferenciaItem"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FilaLicencaItem_profissionalId_idx" ON "FilaLicencaItem"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FilaLicencaItem_estado_idx" ON "FilaLicencaItem"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TrilhaAcao_autor_idx" ON "TrilhaAcao"("autor");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TrilhaAcao_dataHora_idx" ON "TrilhaAcao"("dataHora");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "TrilhaAcao_alvo_idx" ON "TrilhaAcao"("alvo");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Incidente_estado_idx" ON "Incidente"("estado");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Incidente_responsavel_idx" ON "Incidente"("responsavel");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Dispositivo_userId_idx" ON "Dispositivo"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Sessao_userId_idx" ON "Sessao"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Sessao_dispositivoId_idx" ON "Sessao"("dispositivoId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Certificado_codigo_key" ON "Certificado"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Certificado_profissionalId_key" ON "Certificado"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Certificado_profissionalId_idx" ON "Certificado"("profissionalId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Certificado_codigo_idx" ON "Certificado"("codigo");

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Profissional" ADD CONSTRAINT "Profissional_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Profissional
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Contratante" ADD CONSTRAINT "Contratante_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Contratante
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Imovel" ADD CONSTRAINT "Imovel_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Imovel
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Imovel" ADD CONSTRAINT "Imovel_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Imovel
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Solicitacao" ADD CONSTRAINT "Solicitacao_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Solicitacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Solicitacao" ADD CONSTRAINT "Solicitacao_imovelId_fkey" FOREIGN KEY ("imovelId") REFERENCES "Imovel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Solicitacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Solicitacao" ADD CONSTRAINT "Solicitacao_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Solicitacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Conversa" ADD CONSTRAINT "Conversa_solicitacaoId_fkey" FOREIGN KEY ("solicitacaoId") REFERENCES "Solicitacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Conversa
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Conversa" ADD CONSTRAINT "Conversa_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Conversa
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Mensagem" ADD CONSTRAINT "Mensagem_conversaId_fkey" FOREIGN KEY ("conversaId") REFERENCES "Conversa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Mensagem
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Acordo" ADD CONSTRAINT "Acordo_solicitacaoId_fkey" FOREIGN KEY ("solicitacaoId") REFERENCES "Solicitacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Acordo
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Acordo" ADD CONSTRAINT "Acordo_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Acordo
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Acordo" ADD CONSTRAINT "Acordo_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Acordo
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Acordo" ADD CONSTRAINT "Acordo_imovelId_fkey" FOREIGN KEY ("imovelId") REFERENCES "Imovel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Acordo
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Pagamento" ADD CONSTRAINT "Pagamento_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Pagamento
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "ChecklistAcordo" ADD CONSTRAINT "ChecklistAcordo_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em ChecklistAcordo
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "ChecklistPrivado" ADD CONSTRAINT "ChecklistPrivado_compromissoId_fkey" FOREIGN KEY ("compromissoId") REFERENCES "CompromissoProprio"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em ChecklistPrivado
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "CarteiraCliente" ADD CONSTRAINT "CarteiraCliente_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em CarteiraCliente
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "CompromissoProprio" ADD CONSTRAINT "CompromissoProprio_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em CompromissoProprio
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "CompromissoProprio" ADD CONSTRAINT "CompromissoProprio_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "CarteiraCliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em CompromissoProprio
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Orcamento" ADD CONSTRAINT "Orcamento_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Orcamento
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Orcamento" ADD CONSTRAINT "Orcamento_clienteCarteiraId_fkey" FOREIGN KEY ("clienteCarteiraId") REFERENCES "CarteiraCliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Orcamento
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Avaliacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Avaliacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Avaliacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_autorProfissionalId_fkey" FOREIGN KEY ("autorProfissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Avaliacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Avaliacao" ADD CONSTRAINT "Avaliacao_autorContratanteId_fkey" FOREIGN KEY ("autorContratanteId") REFERENCES "Contratante"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Avaliacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Favorito" ADD CONSTRAINT "Favorito_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Favorito
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Favorito" ADD CONSTRAINT "Favorito_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Favorito
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Recomendacao" ADD CONSTRAINT "Recomendacao_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Recomendacao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "ListaEspera" ADD CONSTRAINT "ListaEspera_contratanteId_fkey" FOREIGN KEY ("contratanteId") REFERENCES "Contratante"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em ListaEspera
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "AdminUser" ADD CONSTRAINT "AdminUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em AdminUser
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "PlanoExtra" ADD CONSTRAINT "PlanoExtra_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em PlanoExtra
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "FilaConferenciaItem" ADD CONSTRAINT "FilaConferenciaItem_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em FilaConferenciaItem
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "FilaLicencaItem" ADD CONSTRAINT "FilaLicencaItem_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em FilaLicencaItem
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "TrilhaAcao" ADD CONSTRAINT "TrilhaAcao_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em TrilhaAcao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Incidente" ADD CONSTRAINT "Incidente_profissionalId_fkey" FOREIGN KEY ("profissionalId") REFERENCES "Profissional"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Incidente
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Dispositivo" ADD CONSTRAINT "Dispositivo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Dispositivo
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Sessao" ADD CONSTRAINT "Sessao_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Sessao
END $fk$;

-- AddForeignKey
DO $fk$ BEGIN
  ALTER TABLE "Sessao" ADD CONSTRAINT "Sessao_dispositivoId_fkey" FOREIGN KEY ("dispositivoId") REFERENCES "Dispositivo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL; -- FK já existe em Sessao
END $fk$;
