// Seed PostgreSQL — ALIADA · ZELO
// Replica o seed canônico (src/lib/seed.ts, versão 9) no banco real, com os
// MESMOS IDs (pro_marta, con_carlos, imo_1, sol_1, ac_1...) para que as contas
// de demonstração funcionem em produção, conforme política do projeto.
//
// Uso:
//   npx prisma db seed           → insere apenas se o banco estiver vazio
//   npx tsx prisma/seed.ts --force → apaga tudo e reinsere (reset de demo)
//
// Ajustes de integridade referencial documentados (dados legados do seed):
//   1. Acordo ac_3 não tinha solicitação (solicitacaoId é obrigatório e único
//      no schema) → criada a solicitação sintética "sol_ac3".
//   2. Avaliações av_4/av_5 referenciavam acordos inexistentes ("ac_x"/"ac_y")
//      → remapeadas para acordos reais do seed.
//   3. Administradores (ad_1..ad_6) ganham contas User (role "admin") porque
//      AdminUser.userId é obrigatório e único no schema.

import { PrismaClient } from "@prisma/client";
import { seedDB } from "../src/lib/seed";

const prisma = new PrismaClient();
const force = process.argv.includes("--force");

const d = (v?: string | null): Date | null => (v ? new Date(v) : null);
const ds = (v?: string | null): Date | undefined => (v ? new Date(v) : undefined);
const str = (v: unknown): string => (v === undefined || v === null ? "" : String(v));

async function wipe() {
  // Ordem respeita as FKs (filhos antes dos pais)
  const modelos = [
    "sessao", "dispositivo", "mensagem", "conversa",
    "checklistPrivado", "checklistAcordo", "pagamento", "avaliacao",
    "favorito", "recomendacao", "notificacao", "muralAviso", "denuncia", "listaEspera",
    "faleConoscoMsg", "trilhaAcao", "incidente", "consultaRegistroProtegido",
    "demandaReprimida", "pedidosAbertos", "candidaturas", "planoExtra",
    "filaConferenciaItem", "filaLicencaItem", "certificado",
    "compromissoProprio", "orcamento", "carteiraCliente",
    "acordo", "solicitacao", "imovel", "contratante", "profissional",
    "adminUser", "user",
  ];
  for (const m of modelos) {
    await (prisma as any)[m].deleteMany({});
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

  // ---------- Users + Profissionais + Contratantes (nested create) ----------
  // Contas User dos administradores (AdminUser.userId é obrigatório no schema)
  const adminUserRows = db.adminUsers.map((a: any) => ({
    id: a.id,
    role: "admin",
    nomeCompleto: a.nome,
    nomeExibicao: a.nome,
    email: a.email,
    emailConfirmado: true,
    telefone: "",
    telefoneConfirmado: false,
    cpf: `adm-${a.id}`, // admins não possuem CPF no seed; identificador único
    nascimento: new Date("1970-01-01"),
    cidade: "São Paulo",
    uf: "SP",
    senha: "demo1234",
    termos: {},
    criadoEm: new Date(),
  }));
  for (const u of adminUserRows) {
    await prisma.user.create({ data: u });
  }

  const profDefaults = (p: any) => ({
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
    slugPersonalizado: p.slugPersonalizado ?? null,
  });

  const contrDefaults = (c: any) => ({
    formaPagamentoHabitual: str(c.formaPagamentoHabitual) || "Pix",
    insumosPref: str(c.insumosPref) || "contratante",
    convivenciaCriancaIdoso: c.convivenciaCriancaIdoso ?? false,
  });

  const userPayload = (u: any) => ({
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
    nascimentoResponsavel: u.nascimentoResponsavel ? new Date(u.nascimentoResponsavel) : null,
  });

  for (const u of db.users as any[]) {
    await prisma.user.create({
      data:
        u.role === "profissional"
          ? { ...userPayload(u), profissional: { create: { id: u.id, ...profDefaults(u) } } }
          : { ...userPayload(u), contratante: { create: { id: u.id, ...contrDefaults(u) } } },
    });
  }

  // Profissionais do seed (marta, renata, ana, juliana) também são usuários flat
  for (const p of db.profissionais as any[]) {
    const existe = await prisma.profissional.findUnique({ where: { id: p.id } });
    if (existe) continue; // já criado no loop acima (mesmo id)
    await prisma.user.create({
      data: { ...userPayload(p), profissional: { create: { id: p.id, ...profDefaults(p) } } },
    });
  }

  // ---------- AdminUsers ----------
  for (const a of db.adminUsers as any[]) {
    await prisma.adminUser.create({
      data: {
        id: a.id,
        userId: a.id,
        nome: a.nome,
        email: a.email,
        papel: a.papel,
        twoFA: a.twoFA ?? true,
        ativa: true,
      },
    });
  }

  // ---------- Imóveis ----------
  for (const im of db.imoveis as any[]) {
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
        criadoEm: new Date(im.criadoEm),
      },
    });
  }

  // ---------- Solicitações ----------
  // 1. Acordo ac_3 não tinha solicitação → cria a sintética "sol_ac3"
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
      data: new Date(),
      janela: "manha",
      duracaoPretendida: 4,
      datasAlternativas: [],
      faixaPretendidaMin: 200,
      faixaPretendidaMax: 280,
      aceitaDeslocamento: false,
      retrato: {},
      convivencia: {},
      rodadasContraproposta: 0,
      criadoEm: new Date(),
    },
  });

  for (const s of db.solicitacoes as any[]) {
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
        datasAlternativas: (s.datasAlternativas ?? []).map((x: string) => new Date(x)),
        faixaPretendidaMin: s.faixaPretendidaMin ?? 0,
        faixaPretendidaMax: s.faixaPretendidaMax ?? 0,
        aceitaDeslocamento: s.aceitaDeslocamento ?? false,
        retrato: s.retrato ?? {},
        convivencia: s.convivencia ?? {},
        rodadasContraproposta: s.rodadasContraproposta ?? 0,
        primeiroAvisoElegivel: d(s.primeiroAvisoElegivel),
        inicioPrazo: d(s.inicioPrazo),
        criadoEm: new Date(s.criadoEm),
        encerradoEm: d(s.encerradoEm),
      },
    });
  }

  // ---------- Acordos ----------
  for (const a of db.acordos as any[]) {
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
        historicoVersoes: a.historicoVersoes ?? [],
      },
    });
  }

  // ---------- Conversas + Mensagens ----------
  for (const c of db.conversas as any[]) {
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
        encerradaEm: d(conversa.encerradaEm),
      },
    });
    for (const m of mensagens ?? []) {
      await prisma.mensagem.create({
        data: {
          id: m.id,
          conversaId: m.conversaId ?? conversa.id,
          autorId: m.autorId,
          texto: m.texto,
          criadoEm: new Date(m.criadoEm),
          sistema: m.sistema ?? false,
        },
      });
    }
  }

  // ---------- Pagamentos ----------
  for (const p of db.pagamentos as any[]) {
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
        criadoEm: new Date(p.criadoEm),
      },
    });
  }

  // ---------- Checklists (o privado depende dos compromissos, criado adiante) ----------
  for (const c of db.checklistAcordo as any[]) {
    await prisma.checklistAcordo.create({
      data: {
        id: c.id,
        acordoId: c.acordoId,
        itens: c.itens ?? [],
        ultimaGravacao: d(c.ultimaGravacao),
      },
    });
  }

  // ---------- Carteira + Compromissos + Orçamentos ----------
  for (const cli of db.carteira as any[]) {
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
        criadoEm: new Date(cli.criadoEm),
      },
    });
  }
  for (const comp of db.compromissos as any[]) {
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
        criadoEm: new Date(comp.criadoEm),
      },
    });
  }

  // Checklist privado DEPOIS dos compromissos (FK compromissoId)
  for (const c of db.checklistPrivado as any[]) {
    await prisma.checklistPrivado.create({
      data: {
        id: c.id,
        compromissoId: c.compromissoId,
        itens: c.itens ?? [],
        ultimaGravacao: d(c.ultimaGravacao),
      },
    });
  }
  for (const o of db.orcamentos as any[]) {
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
        atualizadoEm: ds(o.atualizadoEm),
      },
    });
  }

  // ---------- Avaliações (com remapeamento de acordos inexistentes) ----------
  const remapAcordo: Record<string, string> = { ac_x: "ac_2", ac_y: "ac_3" }; // av_4/av_5 (legado)
  for (const av of db.avaliacoes as any[]) {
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
        criadoEm: new Date(av.criadoEm),
      },
    });
  }

  // ---------- Favoritos / Recomendações ----------
  for (const f of db.favoritos as any[]) {
    await prisma.favorito.create({
      data: { id: f.id, contratanteId: f.contratanteId, profissionalId: f.profissionalId, criadoEm: new Date(f.criadoEm) },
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
        criadoEm: new Date(r.criadoEm),
      },
    });
  }

  // ---------- Suporte, mural, notificações, denúncias, lista de espera ----------
  for (const fc of db.faleConosco as any[]) {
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
        criadoEm: new Date(fc.criadoEm),
      },
    });
  }
  for (const m of db.mural as any[]) {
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
        expirado: m.expirado ?? false,
      },
    });
  }
  for (const n of db.notificacoes as any[]) {
    await prisma.notificacao.create({
      data: {
        id: n.id,
        userId: n.userId,
        evento: n.evento,
        titulo: n.titulo,
        texto: str(n.texto),
        canal: n.canal ?? [],
        lida: n.lida ?? false,
        criadoEm: new Date(n.criadoEm),
      },
    });
  }
  for (const den of db.denuncias as any[]) {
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
        criadoEm: new Date(den.criadoEm),
      },
    });
  }
  for (const le of db.listaEspera as any[]) {
    await prisma.listaEspera.create({
      data: { id: le.id, contratanteId: le.contratanteId, resumo: str(le.resumo), criadoEm: new Date(le.criadoEm) },
    });
  }

  // ---------- Filas administrativas, trilha, incidentes, dispositivos ----------
  for (const f of db.filaConferencia as any[]) {
    await prisma.filaConferenciaItem.create({
      data: {
        id: f.id,
        profissionalId: f.profissionalId,
        documentoEnviado: f.documentoEnviado ?? false,
        estado: f.estado,
        motivoRejeicao: f.motivoRejeicao ?? null,
        enviadoEm: new Date(f.enviadoEm),
        prazoAlvo: new Date(f.prazoAlvo),
        responsavel: f.responsavel ?? null,
      },
    });
  }
  for (const f of db.filaLicencas as any[]) {
    await prisma.filaLicencaItem.create({
      data: {
        id: f.id,
        profissionalId: f.profissionalId,
        servico: f.servico,
        declaracaoHabilitacao: f.declaracaoHabilitacao ?? false,
        documentoEnviado: f.documentoEnviado ?? false,
        estado: f.estado,
        motivoRejeicao: f.motivoRejeicao ?? null,
        enviadoEm: new Date(f.enviadoEm),
      },
    });
  }
  for (const t of db.trilha as any[]) {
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
        profissionalId: t.profissionalId ?? null,
      },
    });
  }
  for (const i of db.incidentes as any[]) {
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
        profissionalId: i.profissionalId ?? null,
      },
    });
  }
  for (const disp of db.dispositivos as any[]) {
    await prisma.dispositivo.create({
      data: {
        id: disp.id,
        userId: disp.userId,
        nome: disp.nome,
        confiavel: disp.confiavel ?? false,
        ultimoAcesso: new Date(disp.ultimoAcesso),
      },
    });
  }

  // ---------- Demanda reprimida (seed sem ids → ids gerados) ----------
  let drSeq = 0;
  for (const dr of db.demandaReprimida as any[]) {
    drSeq += 1;
    await prisma.demandaReprimida.create({
      data: { id: `dr_${drSeq}`, regiao: dr.regiao, servico: dr.servico, pedidos: dr.pedidos ?? 0 },
    });
  }

  // ---------- PedidosAbertos / Candidaturas / Planos / Consultas ----------
  for (const p of (db.pedidosAbertos ?? []) as any[]) {
    await prisma.pedidosAbertos.create({ data: { id: p.id, data: p.data ?? [] } });
  }
  for (const c of (db.candidaturas ?? []) as any[]) {
    await prisma.candidaturas.create({ data: { id: c.id, data: c.data ?? [] } });
  }
  for (const pl of db.planos as any[]) {
    await prisma.planoExtra.create({
      data: {
        id: pl.id,
        nome: pl.nome,
        ciclo: str(pl.ciclo) || "mensal",
        preco: str(pl.preco),
        recursos: pl.recursos ?? [],
        estado: str(pl.estado) || "ativo",
        profissionalId: pl.profissionalId ?? null,
        criadoEm: pl.criadoEm ? new Date(pl.criadoEm) : undefined,
      },
    });
  }
  for (const cr of db.consultaRegistroProtegido as any[]) {
    await prisma.consultaRegistroProtegido.create({
      data: { id: cr.id, autor: cr.autor, dataHora: new Date(cr.dataHora), finalidade: str(cr.finalidade) },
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

main()
  .catch((e) => {
    console.error("Falha no seed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
