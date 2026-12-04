// Carteira, Compromisso & Orçamento Repository — ALIADA · ZELO
// Acesso a carteira de clientes próprios, compromissos e orçamentos.

import { PrismaClient, CarteiraCliente, CompromissoProprio, Orcamento, Prisma } from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class CarteiraClienteRepository extends BaseRepository<
  CarteiraCliente,
  Prisma.CarteiraClienteCreateInput,
  Prisma.CarteiraClienteUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.CarteiraClienteCreateInput): Promise<CarteiraCliente> {
    return this.prisma.carteiraCliente.create({ data });
  }

  async findById(id: string): Promise<CarteiraCliente | null> {
    return this.prisma.carteiraCliente.findUnique({ where: { id } });
  }

  async findMany(where?: Prisma.CarteiraClienteWhereInput, params?: PaginationParams): Promise<CarteiraCliente[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.carteiraCliente.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.carteiraCliente.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.carteiraCliente.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.CarteiraClienteWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.carteiraCliente.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.carteiraCliente.count({ where }),
      params
    );
  }

  async findByProfissional(profissionalId: string, incluirArquivados = false): Promise<CarteiraCliente[]> {
    return this.prisma.carteiraCliente.findMany({
      where: {
        profissionalId,
        arquivado: incluirArquivados ? undefined : false,
      },
      orderBy: { nomeCompleto: "asc" },
    });
  }

  async findPreferidos(profissionalId: string): Promise<CarteiraCliente[]> {
    return this.prisma.carteiraCliente.findMany({
      where: { profissionalId, preferido: true, arquivado: false },
      orderBy: { nomeCompleto: "asc" },
    });
  }

  async update(id: string, data: Prisma.CarteiraClienteUpdateInput): Promise<CarteiraCliente> {
    return this.prisma.carteiraCliente.update({ where: { id }, data });
  }

  async arquivar(id: string): Promise<CarteiraCliente> {
    return this.prisma.carteiraCliente.update({
      where: { id },
      data: { arquivado: true, arquivadoEm: new Date() },
    });
  }

  async desarquivar(id: string): Promise<CarteiraCliente> {
    return this.prisma.carteiraCliente.update({
      where: { id },
      data: { arquivado: false, arquivadoEm: null },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.carteiraCliente.delete({ where: { id } });
  }

  async count(where?: Prisma.CarteiraClienteWhereInput): Promise<number> {
    return this.prisma.carteiraCliente.count({ where });
  }
}

export class CompromissoProprioRepository extends BaseRepository<
  CompromissoProprio,
  Prisma.CompromissoProprioCreateInput,
  Prisma.CompromissoProprioUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.CompromissoProprioCreateInput): Promise<CompromissoProprio> {
    return this.prisma.compromissoProprio.create({ data });
  }

  async findById(id: string): Promise<CompromissoProprio | null> {
    return this.prisma.compromissoProprio.findUnique({
      where: { id },
      include: { cliente: true, checklistPrivado: true },
    });
  }

  async findMany(where?: Prisma.CompromissoProprioWhereInput, params?: PaginationParams): Promise<CompromissoProprio[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.compromissoProprio.findMany({
          ...args,
          where,
          include: { cliente: true },
          orderBy: { data: "asc" },
        }),
        () => this.prisma.compromissoProprio.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.compromissoProprio.findMany({
      where,
      include: { cliente: true },
      orderBy: { data: "asc" },
    });
  }

  async findManyPaginated(where?: Prisma.CompromissoProprioWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.compromissoProprio.findMany({
        ...args,
        where,
        include: { cliente: true },
        orderBy: { data: "asc" },
      }),
      () => this.prisma.compromissoProprio.count({ where }),
      params
    );
  }

  async findByProfissional(profissionalId: string): Promise<CompromissoProprio[]> {
    return this.prisma.compromissoProprio.findMany({
      where: { profissionalId },
      include: { cliente: true },
      orderBy: { data: "asc" },
    });
  }

  async findByProfissionalData(profissionalId: string, dataInicio: Date, dataFim: Date): Promise<CompromissoProprio[]> {
    return this.prisma.compromissoProprio.findMany({
      where: {
        profissionalId,
        data: { gte: dataInicio, lte: dataFim },
      },
      include: { cliente: true },
      orderBy: { data: "asc" },
    });
  }

  async findByCliente(clienteId: string): Promise<CompromissoProprio[]> {
    return this.prisma.compromissoProprio.findMany({
      where: { clienteId },
      orderBy: { data: "desc" },
    });
  }

  async findByEstado(estado: string): Promise<CompromissoProprio[]> {
    return this.prisma.compromissoProprio.findMany({
      where: { estado },
      include: { cliente: true, profissional: { include: { user: true } } },
      orderBy: { data: "asc" },
    });
  }

  async update(id: string, data: Prisma.CompromissoProprioUpdateInput): Promise<CompromissoProprio> {
    return this.prisma.compromissoProprio.update({ where: { id }, data });
  }

  async updateEstado(id: string, estado: string): Promise<CompromissoProprio> {
    return this.prisma.compromissoProprio.update({
      where: { id },
      data: { estado },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.compromissoProprio.delete({ where: { id } });
  }

  async count(where?: Prisma.CompromissoProprioWhereInput): Promise<number> {
    return this.prisma.compromissoProprio.count({ where });
  }
}

export class OrcamentoRepository extends BaseRepository<
  Orcamento,
  Prisma.OrcamentoCreateInput,
  Prisma.OrcamentoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.OrcamentoCreateInput): Promise<Orcamento> {
    return this.prisma.orcamento.create({ data });
  }

  async findById(id: string): Promise<Orcamento | null> {
    return this.prisma.orcamento.findUnique({
      where: { id },
      include: { clienteCarteira: true },
    });
  }

  async findMany(where?: Prisma.OrcamentoWhereInput, params?: PaginationParams): Promise<Orcamento[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.orcamento.findMany({
          ...args,
          where,
          include: { clienteCarteira: true },
          orderBy: { criadoEm: "desc" },
        }),
        () => this.prisma.orcamento.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.orcamento.findMany({
      where,
      include: { clienteCarteira: true },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findManyPaginated(where?: Prisma.OrcamentoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.orcamento.findMany({
        ...args,
        where,
        include: { clienteCarteira: true },
        orderBy: { criadoEm: "desc" },
      }),
      () => this.prisma.orcamento.count({ where }),
      params
    );
  }

  async findByProfissional(profissionalId: string): Promise<Orcamento[]> {
    return this.prisma.orcamento.findMany({
      where: { profissionalId },
      include: { clienteCarteira: true },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByClienteCarteira(clienteCarteiraId: string): Promise<Orcamento[]> {
    return this.prisma.orcamento.findMany({
      where: { clienteCarteiraId },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByEstado(estado: string): Promise<Orcamento[]> {
    return this.prisma.orcamento.findMany({
      where: { estado },
      include: { profissional: { include: { user: true } }, clienteCarteira: true },
      orderBy: { criadoEm: "desc" },
    });
  }

  async update(id: string, data: Prisma.OrcamentoUpdateInput): Promise<Orcamento> {
    return this.prisma.orcamento.update({ where: { id }, data });
  }

  async updateEstado(id: string, estado: string): Promise<Orcamento> {
    return this.prisma.orcamento.update({
      where: { id },
      data: { estado, atualizadoEm: new Date() },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.orcamento.delete({ where: { id } });
  }

  async count(where?: Prisma.OrcamentoWhereInput): Promise<number> {
    return this.prisma.orcamento.count({ where });
  }
}