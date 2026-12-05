// Suporte & Admin Repository — ALIADA · ZELO
// Acesso a Fale Conosco, Mural, Notificações, Denúncias, Lista de Espera, etc.

import {
  PrismaClient,
  FaleConoscoMsg,
  MuralAviso,
  Notificacao,
  Denuncia,
  ListaEspera,
  PlanoExtra,
  FilaConferenciaItem,
  FilaLicencaItem,
  TrilhaAcao,
  Incidente,
  ConsultaRegistroProtegido,
  DemandaReprimida,
  PedidosAbertos,
  Candidaturas,
  Prisma,
} from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class FaleConoscoRepository extends BaseRepository<
  FaleConoscoMsg,
  Prisma.FaleConoscoMsgCreateInput,
  Prisma.FaleConoscoMsgUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.FaleConoscoMsgCreateInput): Promise<FaleConoscoMsg> {
    return this.prisma.faleConoscoMsg.create({ data });
  }

  async findById(id: string): Promise<FaleConoscoMsg | null> {
    return this.prisma.faleConoscoMsg.findUnique({ where: { id } });
  }

  async findByProtocolo(protocolo: string): Promise<FaleConoscoMsg | null> {
    return this.prisma.faleConoscoMsg.findUnique({ where: { protocolo } });
  }

  async findByUser(userId: string): Promise<FaleConoscoMsg[]> {
    return this.prisma.faleConoscoMsg.findMany({
      where: { userId },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.FaleConoscoMsgWhereInput, params?: PaginationParams): Promise<FaleConoscoMsg[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.faleConoscoMsg.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.faleConoscoMsg.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.faleConoscoMsg.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.FaleConoscoMsgWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.faleConoscoMsg.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.faleConoscoMsg.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.FaleConoscoMsgUpdateInput): Promise<FaleConoscoMsg> {
    return this.prisma.faleConoscoMsg.update({ where: { id }, data });
  }

  async responder(id: string, resposta: string): Promise<FaleConoscoMsg> {
    return this.prisma.faleConoscoMsg.update({
      where: { id },
      data: { estado: "respondida", resposta },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.faleConoscoMsg.delete({ where: { id } });
  }

  async count(where?: Prisma.FaleConoscoMsgWhereInput): Promise<number> {
    return this.prisma.faleConoscoMsg.count({ where });
  }
}

export class MuralRepository extends BaseRepository<
  MuralAviso,
  Prisma.MuralAvisoCreateInput,
  Prisma.MuralAvisoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.MuralAvisoCreateInput): Promise<MuralAviso> {
    return this.prisma.muralAviso.create({ data });
  }

  async findById(id: string): Promise<MuralAviso | null> {
    return this.prisma.muralAviso.findUnique({ where: { id } });
  }

  async findVigentes(publicoAlvo?: string): Promise<MuralAviso[]> {
    const agora = new Date();
    return this.prisma.muralAviso.findMany({
      where: {
        validade: { gte: agora },
        expirado: false,
        ...(publicoAlvo ? { publicoAlvo: publicoAlvo as any } : {}),
      },
      orderBy: { publicadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.MuralAvisoWhereInput, params?: PaginationParams): Promise<MuralAviso[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.muralAviso.findMany({ ...args, where, orderBy: { publicadoEm: "desc" } }),
        () => this.prisma.muralAviso.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.muralAviso.findMany({ where, orderBy: { publicadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.MuralAvisoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.muralAviso.findMany({ ...args, where, orderBy: { publicadoEm: "desc" } }),
      () => this.prisma.muralAviso.count({ where }),
      params
    );
  }

  async marcarComoLido(id: string, userId: string): Promise<MuralAviso> {
    const aviso = await this.prisma.muralAviso.findUnique({ where: { id } });
    const lidos = aviso?.lidoPor ?? [];
    if (!lidos.includes(userId)) {
      return this.prisma.muralAviso.update({
        where: { id },
        data: { lidoPor: [...lidos, userId] },
      });
    }
    return aviso!;
  }

  async update(id: string, data: Prisma.MuralAvisoUpdateInput): Promise<MuralAviso> {
    return this.prisma.muralAviso.update({ where: { id }, data });
  }

  async expirar(id: string): Promise<MuralAviso> {
    return this.prisma.muralAviso.update({
      where: { id },
      data: { expirado: true },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.muralAviso.delete({ where: { id } });
  }

  async count(where?: Prisma.MuralAvisoWhereInput): Promise<number> {
    return this.prisma.muralAviso.count({ where });
  }
}

export class NotificacaoRepository extends BaseRepository<
  Notificacao,
  Prisma.NotificacaoCreateInput,
  Prisma.NotificacaoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.NotificacaoCreateInput): Promise<Notificacao> {
    return this.prisma.notificacao.create({ data });
  }

  async createMany(data: Prisma.NotificacaoCreateInput[]): Promise<Prisma.BatchPayload> {
    return this.prisma.notificacao.createMany({ data });
  }

  async findById(id: string): Promise<Notificacao | null> {
    return this.prisma.notificacao.findUnique({ where: { id } });
  }

  async findByUser(userId: string, apenasNaoLidas = false): Promise<Notificacao[]> {
    return this.prisma.notificacao.findMany({
      where: {
        userId,
        ...(apenasNaoLidas ? { lida: false } : {}),
      },
      orderBy: { criadoEm: "desc" },
      take: 50,
    });
  }

  async findMany(where?: Prisma.NotificacaoWhereInput, params?: PaginationParams): Promise<Notificacao[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.notificacao.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.notificacao.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.notificacao.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.NotificacaoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.notificacao.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.notificacao.count({ where }),
      params
    );
  }

  async marcarComoLida(id: string): Promise<Notificacao> {
    return this.prisma.notificacao.update({
      where: { id },
      data: { lida: true },
    });
  }

  async marcarTodasComoLidas(userId: string): Promise<Prisma.BatchPayload> {
    return this.prisma.notificacao.updateMany({
      where: { userId, lida: false },
      data: { lida: true },
    });
  }

  async update(id: string, data: Prisma.NotificacaoUpdateInput): Promise<Notificacao> {
    return this.prisma.notificacao.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.notificacao.delete({ where: { id } });
  }

  async count(where?: Prisma.NotificacaoWhereInput): Promise<number> {
    return this.prisma.notificacao.count({ where });
  }

  async contarNaoLidas(userId: string): Promise<number> {
    return this.prisma.notificacao.count({ where: { userId, lida: false } });
  }
}

export class DenunciaRepository extends BaseRepository<
  Denuncia,
  Prisma.DenunciaCreateInput,
  Prisma.DenunciaUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.DenunciaCreateInput): Promise<Denuncia> {
    return this.prisma.denuncia.create({ data });
  }

  async findById(id: string): Promise<Denuncia | null> {
    return this.prisma.denuncia.findUnique({ where: { id } });
  }

  async findMany(where?: Prisma.DenunciaWhereInput, params?: PaginationParams): Promise<Denuncia[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.denuncia.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.denuncia.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.denuncia.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.DenunciaWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.denuncia.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.denuncia.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.DenunciaUpdateInput): Promise<Denuncia> {
    return this.prisma.denuncia.update({ where: { id }, data });
  }

  async responder(id: string, resposta: string, bloqueioCautelar = false): Promise<Denuncia> {
    return this.prisma.denuncia.update({
      where: { id },
      data: { estado: "respondida", resposta, bloqueioCautelar },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.denuncia.delete({ where: { id } });
  }

  async count(where?: Prisma.DenunciaWhereInput): Promise<number> {
    return this.prisma.denuncia.count({ where });
  }
}

export class ListaEsperaRepository extends BaseRepository<
  ListaEspera,
  Prisma.ListaEsperaCreateInput,
  Prisma.ListaEsperaUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.ListaEsperaCreateInput): Promise<ListaEspera> {
    return this.prisma.listaEspera.create({ data });
  }

  async findById(id: string): Promise<ListaEspera | null> {
    return this.prisma.listaEspera.findUnique({ where: { id } });
  }

  async findByContratante(contratanteId: string): Promise<ListaEspera[]> {
    return this.prisma.listaEspera.findMany({
      where: { contratanteId },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.ListaEsperaWhereInput, params?: PaginationParams): Promise<ListaEspera[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.listaEspera.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.listaEspera.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.listaEspera.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.ListaEsperaWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.listaEspera.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.listaEspera.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.ListaEsperaUpdateInput): Promise<ListaEspera> {
    return this.prisma.listaEspera.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.listaEspera.delete({ where: { id } });
  }

  async count(where?: Prisma.ListaEsperaWhereInput): Promise<number> {
    return this.prisma.listaEspera.count({ where });
  }
}

export class PlanoExtraRepository extends BaseRepository<
  PlanoExtra,
  Prisma.PlanoExtraCreateInput,
  Prisma.PlanoExtraUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.PlanoExtraCreateInput): Promise<PlanoExtra> {
    return this.prisma.planoExtra.create({ data });
  }

  async findById(id: string): Promise<PlanoExtra | null> {
    return this.prisma.planoExtra.findUnique({ where: { id } });
  }

  async findAtivos(): Promise<PlanoExtra[]> {
    return this.prisma.planoExtra.findMany({
      where: { estado: "ativo" },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.PlanoExtraWhereInput, params?: PaginationParams): Promise<PlanoExtra[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.planoExtra.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.planoExtra.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.planoExtra.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.PlanoExtraWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.planoExtra.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.planoExtra.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.PlanoExtraUpdateInput): Promise<PlanoExtra> {
    return this.prisma.planoExtra.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.planoExtra.delete({ where: { id } });
  }

  async count(where?: Prisma.PlanoExtraWhereInput): Promise<number> {
    return this.prisma.planoExtra.count({ where });
  }
}

export class FilaConferenciaRepository extends BaseRepository<
  FilaConferenciaItem,
  Prisma.FilaConferenciaItemCreateInput,
  Prisma.FilaConferenciaItemUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.FilaConferenciaItemCreateInput): Promise<FilaConferenciaItem> {
    return this.prisma.filaConferenciaItem.create({ data });
  }

  async findById(id: string): Promise<FilaConferenciaItem | null> {
    return this.prisma.filaConferenciaItem.findUnique({ where: { id } });
  }

  async findByProfissional(profissionalId: string): Promise<FilaConferenciaItem | null> {
    return this.prisma.filaConferenciaItem.findUnique({ where: { profissionalId } });
  }

  async findMany(where?: Prisma.FilaConferenciaItemWhereInput, params?: PaginationParams): Promise<FilaConferenciaItem[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.filaConferenciaItem.findMany({ ...args, where, orderBy: { enviadoEm: "asc" } }),
        () => this.prisma.filaConferenciaItem.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.filaConferenciaItem.findMany({ where, orderBy: { enviadoEm: "asc" } });
  }

  async findManyPaginated(where?: Prisma.FilaConferenciaItemWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.filaConferenciaItem.findMany({ ...args, where, orderBy: { enviadoEm: "asc" } }),
      () => this.prisma.filaConferenciaItem.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.FilaConferenciaItemUpdateInput): Promise<FilaConferenciaItem> {
    return this.prisma.filaConferenciaItem.update({ where: { id }, data });
  }

  async aprovar(id: string, responsavel: string): Promise<FilaConferenciaItem> {
    return this.prisma.filaConferenciaItem.update({
      where: { id },
      data: { estado: "conferida", responsavel },
    });
  }

  async rejeitar(id: string, motivo: string, responsavel: string): Promise<FilaConferenciaItem> {
    return this.prisma.filaConferenciaItem.update({
      where: { id },
      data: { estado: "rejeitada", motivoRejeicao: motivo, responsavel },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.filaConferenciaItem.delete({ where: { id } });
  }

  async count(where?: Prisma.FilaConferenciaItemWhereInput): Promise<number> {
    return this.prisma.filaConferenciaItem.count({ where });
  }
}

export class FilaLicencaRepository extends BaseRepository<
  FilaLicencaItem,
  Prisma.FilaLicencaItemCreateInput,
  Prisma.FilaLicencaItemUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.FilaLicencaItemCreateInput): Promise<FilaLicencaItem> {
    return this.prisma.filaLicencaItem.create({ data });
  }

  async findById(id: string): Promise<FilaLicencaItem | null> {
    return this.prisma.filaLicencaItem.findUnique({ where: { id } });
  }

  async findByProfissional(profissionalId: string): Promise<FilaLicencaItem[]> {
    return this.prisma.filaLicencaItem.findMany({
      where: { profissionalId },
      orderBy: { enviadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.FilaLicencaItemWhereInput, params?: PaginationParams): Promise<FilaLicencaItem[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.filaLicencaItem.findMany({ ...args, where, orderBy: { enviadoEm: "asc" } }),
        () => this.prisma.filaLicencaItem.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.filaLicencaItem.findMany({ where, orderBy: { enviadoEm: "asc" } });
  }

  async findManyPaginated(where?: Prisma.FilaLicencaItemWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.filaLicencaItem.findMany({ ...args, where, orderBy: { enviadoEm: "asc" } }),
      () => this.prisma.filaLicencaItem.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.FilaLicencaItemUpdateInput): Promise<FilaLicencaItem> {
    return this.prisma.filaLicencaItem.update({ where: { id }, data });
  }

  async aprovar(id: string): Promise<FilaLicencaItem> {
    return this.prisma.filaLicencaItem.update({
      where: { id },
      data: { estado: "conferida" },
    });
  }

  async rejeitar(id: string, motivo: string): Promise<FilaLicencaItem> {
    return this.prisma.filaLicencaItem.update({
      where: { id },
      data: { estado: "rejeitada", motivoRejeicao: motivo },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.filaLicencaItem.delete({ where: { id } });
  }

  async count(where?: Prisma.FilaLicencaItemWhereInput): Promise<number> {
    return this.prisma.filaLicencaItem.count({ where });
  }
}

export class TrilhaRepository extends BaseRepository<
  TrilhaAcao,
  Prisma.TrilhaAcaoCreateInput,
  Prisma.TrilhaAcaoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.TrilhaAcaoCreateInput): Promise<TrilhaAcao> {
    return this.prisma.trilhaAcao.create({ data });
  }

  async findById(id: string): Promise<TrilhaAcao | null> {
    return this.prisma.trilhaAcao.findUnique({ where: { id } });
  }

  async findByAlvo(alvo: string): Promise<TrilhaAcao[]> {
    return this.prisma.trilhaAcao.findMany({
      where: { alvo },
      orderBy: { dataHora: "desc" },
    });
  }

  async findByAutor(autor: string): Promise<TrilhaAcao[]> {
    return this.prisma.trilhaAcao.findMany({
      where: { autor },
      orderBy: { dataHora: "desc" },
    });
  }

  async findMany(where?: Prisma.TrilhaAcaoWhereInput, params?: PaginationParams): Promise<TrilhaAcao[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.trilhaAcao.findMany({ ...args, where, orderBy: { dataHora: "desc" } }),
        () => this.prisma.trilhaAcao.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.trilhaAcao.findMany({ where, orderBy: { dataHora: "desc" } });
  }

  async findManyPaginated(where?: Prisma.TrilhaAcaoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.trilhaAcao.findMany({ ...args, where, orderBy: { dataHora: "desc" } }),
      () => this.prisma.trilhaAcao.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.TrilhaAcaoUpdateInput): Promise<TrilhaAcao> {
    return this.prisma.trilhaAcao.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.trilhaAcao.delete({ where: { id } });
  }

  async count(where?: Prisma.TrilhaAcaoWhereInput): Promise<number> {
    return this.prisma.trilhaAcao.count({ where });
  }
}

export class IncidenteRepository extends BaseRepository<
  Incidente,
  Prisma.IncidenteCreateInput,
  Prisma.IncidenteUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.IncidenteCreateInput): Promise<Incidente> {
    return this.prisma.incidente.create({ data });
  }

  async findById(id: string): Promise<Incidente | null> {
    return this.prisma.incidente.findUnique({ where: { id } });
  }

  async findAbertos(): Promise<Incidente[]> {
    return this.prisma.incidente.findMany({
      where: { estado: "aberto" },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByResponsavel(responsavel: string): Promise<Incidente[]> {
    return this.prisma.incidente.findMany({
      where: { responsavel },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.IncidenteWhereInput, params?: PaginationParams): Promise<Incidente[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.incidente.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.incidente.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.incidente.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.IncidenteWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.incidente.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.incidente.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.IncidenteUpdateInput): Promise<Incidente> {
    return this.prisma.incidente.update({ where: { id }, data });
  }

  async resolver(id: string): Promise<Incidente> {
    return this.prisma.incidente.update({
      where: { id },
      data: { estado: "resolvido" },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.incidente.delete({ where: { id } });
  }

  async count(where?: Prisma.IncidenteWhereInput): Promise<number> {
    return this.prisma.incidente.count({ where });
  }
}

// Repositórios simples para as tabelas administrativas restantes
export class ConsultaRegistroProtegidoRepository extends BaseRepository<
  ConsultaRegistroProtegido,
  Prisma.ConsultaRegistroProtegidoCreateInput,
  Prisma.ConsultaRegistroProtegidoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.ConsultaRegistroProtegidoCreateInput): Promise<ConsultaRegistroProtegido> {
    return this.prisma.consultaRegistroProtegido.create({ data });
  }

  async findById(id: string): Promise<ConsultaRegistroProtegido | null> {
    return this.prisma.consultaRegistroProtegido.findUnique({ where: { id } });
  }

  async findMany(where?: Prisma.ConsultaRegistroProtegidoWhereInput, params?: PaginationParams): Promise<ConsultaRegistroProtegido[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.consultaRegistroProtegido.findMany({ ...args, where, orderBy: { dataHora: "desc" } }),
        () => this.prisma.consultaRegistroProtegido.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.consultaRegistroProtegido.findMany({ where, orderBy: { dataHora: "desc" } });
  }

  async findManyPaginated(where?: Prisma.ConsultaRegistroProtegidoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.consultaRegistroProtegido.findMany({ ...args, where, orderBy: { dataHora: "desc" } }),
      () => this.prisma.consultaRegistroProtegido.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.ConsultaRegistroProtegidoUpdateInput): Promise<ConsultaRegistroProtegido> {
    return this.prisma.consultaRegistroProtegido.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.consultaRegistroProtegido.delete({ where: { id } });
  }

  async count(where?: Prisma.ConsultaRegistroProtegidoWhereInput): Promise<number> {
    return this.prisma.consultaRegistroProtegido.count({ where });
  }
}

export class DemandaReprimidaRepository extends BaseRepository<
  DemandaReprimida,
  Prisma.DemandaReprimidaCreateInput,
  Prisma.DemandaReprimidaUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.DemandaReprimidaCreateInput): Promise<DemandaReprimida> {
    return this.prisma.demandaReprimida.create({ data });
  }

  async findById(id: string): Promise<DemandaReprimida | null> {
    return this.prisma.demandaReprimida.findUnique({ where: { id } });
  }

  async findMany(where?: Prisma.DemandaReprimidaWhereInput, params?: PaginationParams): Promise<DemandaReprimida[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.demandaReprimida.findMany({ ...args, where, orderBy: { regiao: "asc" } }),
        () => this.prisma.demandaReprimida.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.demandaReprimida.findMany({ where, orderBy: { regiao: "asc" } });
  }

  async findManyPaginated(where?: Prisma.DemandaReprimidaWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.demandaReprimida.findMany({ ...args, where, orderBy: { regiao: "asc" } }),
      () => this.prisma.demandaReprimida.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.DemandaReprimidaUpdateInput): Promise<DemandaReprimida> {
    return this.prisma.demandaReprimida.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.demandaReprimida.delete({ where: { id } });
  }

  async count(where?: Prisma.DemandaReprimidaWhereInput): Promise<number> {
    return this.prisma.demandaReprimida.count({ where });
  }
}

export class PedidosAbertosRepository extends BaseRepository<
  PedidosAbertos,
  Prisma.PedidosAbertosCreateInput,
  Prisma.PedidosAbertosUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.PedidosAbertosCreateInput): Promise<PedidosAbertos> {
    return this.prisma.pedidosAbertos.create({ data });
  }

  async findById(id: string): Promise<PedidosAbertos | null> {
    return this.prisma.pedidosAbertos.findUnique({ where: { id } });
  }

  async findMany(where?: Prisma.PedidosAbertosWhereInput, params?: PaginationParams): Promise<PedidosAbertos[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.pedidosAbertos.findMany({ ...args, where }),
        () => this.prisma.pedidosAbertos.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.pedidosAbertos.findMany({ where });
  }

  async findManyPaginated(where?: Prisma.PedidosAbertosWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.pedidosAbertos.findMany({ ...args, where }),
      () => this.prisma.pedidosAbertos.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.PedidosAbertosUpdateInput): Promise<PedidosAbertos> {
    return this.prisma.pedidosAbertos.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.pedidosAbertos.delete({ where: { id } });
  }

  async count(where?: Prisma.PedidosAbertosWhereInput): Promise<number> {
    return this.prisma.pedidosAbertos.count({ where });
  }
}

export class CandidaturasRepository extends BaseRepository<
  Candidaturas,
  Prisma.CandidaturasCreateInput,
  Prisma.CandidaturasUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.CandidaturasCreateInput): Promise<Candidaturas> {
    return this.prisma.candidaturas.create({ data });
  }

  async findById(id: string): Promise<Candidaturas | null> {
    return this.prisma.candidaturas.findUnique({ where: { id } });
  }

  async findMany(where?: Prisma.CandidaturasWhereInput, params?: PaginationParams): Promise<Candidaturas[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.candidaturas.findMany({ ...args, where }),
        () => this.prisma.candidaturas.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.candidaturas.findMany({ where });
  }

  async findManyPaginated(where?: Prisma.CandidaturasWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.candidaturas.findMany({ ...args, where }),
      () => this.prisma.candidaturas.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.CandidaturasUpdateInput): Promise<Candidaturas> {
    return this.prisma.candidaturas.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.candidaturas.delete({ where: { id } });
  }

  async count(where?: Prisma.CandidaturasWhereInput): Promise<number> {
    return this.prisma.candidaturas.count({ where });
  }
}
