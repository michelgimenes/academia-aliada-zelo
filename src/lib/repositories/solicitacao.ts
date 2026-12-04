// Solicitação, Conversa & Mensagem Repository — ALIADA · ZELO
// Acesso a solicitações, conversas e mensagens.

import { PrismaClient, Solicitacao, Conversa, Mensagem, Prisma } from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class SolicitacaoRepository extends BaseRepository<
  Solicitacao,
  Prisma.SolicitacaoCreateInput,
  Prisma.SolicitacaoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.SolicitacaoCreateInput): Promise<Solicitacao> {
    return this.prisma.solicitacao.create({ data });
  }

  async findById(id: string): Promise<Solicitacao | null> {
    return this.prisma.solicitacao.findUnique({
      where: { id },
      include: {
        contratante: { include: { user: true } },
        imovel: true,
        profissional: { include: { user: true } },
        conversa: true,
        acordo: true,
      },
    });
  }

  async findMany(where?: Prisma.SolicitacaoWhereInput, params?: PaginationParams): Promise<Solicitacao[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.solicitacao.findMany({
          ...args,
          where,
          include: {
            contratante: { include: { user: true } },
            imovel: true,
            profissional: { include: { user: true } },
          },
          orderBy: { criadoEm: "desc" },
        }),
        () => this.prisma.solicitacao.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.solicitacao.findMany({
      where,
      include: {
        contratante: { include: { user: true } },
        imovel: true,
        profissional: { include: { user: true } },
      },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findManyPaginated(where?: Prisma.SolicitacaoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.solicitacao.findMany({
        ...args,
        where,
        include: {
          contratante: { include: { user: true } },
          imovel: true,
          profissional: { include: { user: true } },
        },
        orderBy: { criadoEm: "desc" },
      }),
      () => this.prisma.solicitacao.count({ where }),
      params
    );
  }

  async findByContratante(contratanteId: string): Promise<Solicitacao[]> {
    return this.prisma.solicitacao.findMany({
      where: { contratanteId },
      include: {
        imovel: true,
        profissional: { include: { user: true } },
      },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByProfissional(profissionalId: string): Promise<Solicitacao[]> {
    return this.prisma.solicitacao.findMany({
      where: { profissionalId },
      include: {
        contratante: { include: { user: true } },
        imovel: true,
      },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findAbertasParaProfissional(profissionalId: string): Promise<Solicitacao[]> {
    return this.prisma.solicitacao.findMany({
      where: {
        profissionalId,
        estado: { in: ["aberta", "respondida", "contraproposta"] },
      },
      include: {
        contratante: { include: { user: true } },
        imovel: true,
      },
      orderBy: { criadoEm: "asc" },
    });
  }

  async update(id: string, data: Prisma.SolicitacaoUpdateInput): Promise<Solicitacao> {
    return this.prisma.solicitacao.update({ where: { id }, data });
  }

  async updateEstado(id: string, estado: string, extraData?: Prisma.SolicitacaoUpdateInput): Promise<Solicitacao> {
    return this.prisma.solicitacao.update({
      where: { id },
      data: { estado, ...extraData },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.solicitacao.delete({ where: { id } });
  }

  async count(where?: Prisma.SolicitacaoWhereInput): Promise<number> {
    return this.prisma.solicitacao.count({ where });
  }

  async contarPorEstado(profissionalId: string): Promise<Record<string, number>> {
    const solicitacoes = await this.prisma.solicitacao.groupBy({
      by: ["estado"],
      where: { profissionalId },
      _count: { estado: true },
    });
    return solicitacoes.reduce((acc, s) => {
      acc[s.estado] = s._count.estado;
      return acc;
    }, {} as Record<string, number>);
  }
}

export class ConversaRepository extends BaseRepository<
  Conversa,
  Prisma.ConversaCreateInput,
  Prisma.ConversaUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.ConversaCreateInput): Promise<Conversa> {
    return this.prisma.conversa.create({ data });
  }

  async findById(id: string): Promise<Conversa | null> {
    return this.prisma.conversa.findUnique({
      where: { id },
      include: { mensagens: { orderBy: { criadoEm: "asc" } } },
    });
  }

  async findBySolicitacao(solicitacaoId: string): Promise<Conversa | null> {
    return this.prisma.conversa.findUnique({ where: { solicitacaoId } });
  }

  async findByAcordo(acordoId: string): Promise<Conversa | null> {
    return this.prisma.conversa.findUnique({ where: { acordoId } });
  }

  async findByPartes(parteA: string, parteB: string): Promise<Conversa[]> {
    return this.prisma.conversa.findMany({
      where: {
        OR: [
          { parteA, parteB },
          { parteA: parteB, parteB: parteA },
        ],
      },
      include: { mensagens: { orderBy: { criadoEm: "asc" } } },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.ConversaWhereInput, params?: PaginationParams): Promise<Conversa[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.conversa.findMany({ ...args, where, include: { mensagens: true } }),
        () => this.prisma.conversa.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.conversa.findMany({ where, include: { mensagens: true } });
  }

  async findManyPaginated(where?: Prisma.ConversaWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.conversa.findMany({ ...args, where, include: { mensagens: true } }),
      () => this.prisma.conversa.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.ConversaUpdateInput): Promise<Conversa> {
    return this.prisma.conversa.update({ where: { id }, data });
  }

  async encerrar(id: string): Promise<Conversa> {
    return this.prisma.conversa.update({
      where: { id },
      data: { encerradaEm: new Date(), somenteLeitura: true },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.conversa.delete({ where: { id } });
  }

  async count(where?: Prisma.ConversaWhereInput): Promise<number> {
    return this.prisma.conversa.count({ where });
  }
}

export class MensagemRepository extends BaseRepository<
  Mensagem,
  Prisma.MensagemCreateInput,
  Prisma.MensagemUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.MensagemCreateInput): Promise<Mensagem> {
    return this.prisma.mensagem.create({ data });
  }

  async findById(id: string): Promise<Mensagem | null> {
    return this.prisma.mensagem.findUnique({ where: { id } });
  }

  async findByConversa(conversaId: string): Promise<Mensagem[]> {
    return this.prisma.mensagem.findMany({
      where: { conversaId },
      orderBy: { criadoEm: "asc" },
    });
  }

  async findMany(where?: Prisma.MensagemWhereInput, params?: PaginationParams): Promise<Mensagem[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.mensagem.findMany({ ...args, where, orderBy: { criadoEm: "asc" } }),
        () => this.prisma.mensagem.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.mensagem.findMany({ where, orderBy: { criadoEm: "asc" } });
  }

  async findManyPaginated(where?: Prisma.MensagemWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.mensagem.findMany({ ...args, where, orderBy: { criadoEm: "asc" } }),
      () => this.prisma.mensagem.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.MensagemUpdateInput): Promise<Mensagem> {
    return this.prisma.mensagem.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.mensagem.delete({ where: { id } });
  }

  async count(where?: Prisma.MensagemWhereInput): Promise<number> {
    return this.prisma.mensagem.count({ where });
  }

  async contarNaoLidas(conversaId: string, usuarioId: string): Promise<number> {
    return this.prisma.mensagem.count({
      where: {
        conversaId,
        autorId: { not: usuarioId },
        sistema: false,
      },
    });
  }
}