// Acordo, Pagamento & Checklist Repository — ALIADA · ZELO
// Acesso a acordos, pagamentos e checklists.

import { PrismaClient, Acordo, Pagamento, ChecklistAcordo, ChecklistPrivado, Prisma } from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class AcordoRepository extends BaseRepository<
  Acordo,
  Prisma.AcordoCreateInput,
  Prisma.AcordoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.AcordoCreateInput): Promise<Acordo> {
    return this.prisma.acordo.create({ data });
  }

  async findById(id: string): Promise<Acordo | null> {
    return this.prisma.acordo.findUnique({
      where: { id },
      include: {
        solicitacao: true,
        contratante: { include: { user: true } },
        profissional: { include: { user: true } },
        imovel: true,
        pagamentos: true,
        checklistAcordo: true,
        avaliacoes: true,
      },
    });
  }

  async findBySolicitacao(solicitacaoId: string): Promise<Acordo | null> {
    return this.prisma.acordo.findUnique({ where: { solicitacaoId } });
  }

  async findMany(where?: Prisma.AcordoWhereInput, params?: PaginationParams): Promise<Acordo[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.acordo.findMany({
          ...args,
          where,
          include: {
            contratante: { include: { user: true } },
            profissional: { include: { user: true } },
            imovel: true,
          },
          orderBy: { data: "desc" },
        }),
        () => this.prisma.acordo.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.acordo.findMany({
      where,
      include: {
        contratante: { include: { user: true } },
        profissional: { include: { user: true } },
        imovel: true,
      },
      orderBy: { data: "desc" },
    });
  }

  async findManyPaginated(where?: Prisma.AcordoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.acordo.findMany({
        ...args,
        where,
        include: {
          contratante: { include: { user: true } },
          profissional: { include: { user: true } },
          imovel: true,
        },
        orderBy: { data: "desc" },
      }),
      () => this.prisma.acordo.count({ where }),
      params
    );
  }

  async findByContratante(contratanteId: string): Promise<Acordo[]> {
    return this.prisma.acordo.findMany({
      where: { contratanteId },
      include: { profissional: { include: { user: true } }, imovel: true },
      orderBy: { data: "desc" },
    });
  }

  async findByProfissional(profissionalId: string): Promise<Acordo[]> {
    return this.prisma.acordo.findMany({
      where: { profissionalId },
      include: { contratante: { include: { user: true } }, imovel: true },
      orderBy: { data: "desc" },
    });
  }

  async findAtivosByProfissional(profissionalId: string): Promise<Acordo[]> {
    return this.prisma.acordo.findMany({
      where: { profissionalId, estado: { in: ["ativo"] } },
      include: { contratante: { include: { user: true } }, imovel: true },
      orderBy: { data: "asc" },
    });
  }

  async update(id: string, data: Prisma.AcordoUpdateInput): Promise<Acordo> {
    return this.prisma.acordo.update({ where: { id }, data });
  }

  async updateEstado(id: string, estado: string, extraData?: Prisma.AcordoUpdateInput): Promise<Acordo> {
    return this.prisma.acordo.update({
      where: { id },
      data: { estado, ...extraData },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.acordo.delete({ where: { id } });
  }

  async count(where?: Prisma.AcordoWhereInput): Promise<number> {
    return this.prisma.acordo.count({ where });
  }
}

export class PagamentoRepository extends BaseRepository<
  Pagamento,
  Prisma.PagamentoCreateInput,
  Prisma.PagamentoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.PagamentoCreateInput): Promise<Pagamento> {
    return this.prisma.pagamento.create({ data });
  }

  async findById(id: string): Promise<Pagamento | null> {
    return this.prisma.pagamento.findUnique({ where: { id } });
  }

  async findByAcordo(acordoId: string): Promise<Pagamento[]> {
    return this.prisma.pagamento.findMany({
      where: { acordoId },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.PagamentoWhereInput, params?: PaginationParams): Promise<Pagamento[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.pagamento.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.pagamento.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.pagamento.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.PagamentoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.pagamento.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.pagamento.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.PagamentoUpdateInput): Promise<Pagamento> {
    return this.prisma.pagamento.update({ where: { id }, data });
  }

  async updateEstado(id: string, estado: string, extraData?: Prisma.PagamentoUpdateInput): Promise<Pagamento> {
    return this.prisma.pagamento.update({
      where: { id },
      data: { estado, ...extraData },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.pagamento.delete({ where: { id } });
  }

  async count(where?: Prisma.PagamentoWhereInput): Promise<number> {
    return this.prisma.pagamento.count({ where });
  }
}

export class ChecklistAcordoRepository extends BaseRepository<
  ChecklistAcordo,
  Prisma.ChecklistAcordoCreateInput,
  Prisma.ChecklistAcordoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.ChecklistAcordoCreateInput): Promise<ChecklistAcordo> {
    return this.prisma.checklistAcordo.create({ data });
  }

  async findById(id: string): Promise<ChecklistAcordo | null> {
    return this.prisma.checklistAcordo.findUnique({ where: { id } });
  }

  async findByAcordo(acordoId: string): Promise<ChecklistAcordo | null> {
    return this.prisma.checklistAcordo.findUnique({ where: { acordoId } });
  }

  async findMany(where?: Prisma.ChecklistAcordoWhereInput, params?: PaginationParams): Promise<ChecklistAcordo[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.checklistAcordo.findMany({ ...args, where }),
        () => this.prisma.checklistAcordo.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.checklistAcordo.findMany({ where });
  }

  async findManyPaginated(where?: Prisma.ChecklistAcordoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.checklistAcordo.findMany({ ...args, where }),
      () => this.prisma.checklistAcordo.count({ where }),
      params
    );
  }

  async upsert(acordoId: string, data: Prisma.ChecklistAcordoCreateInput): Promise<ChecklistAcordo> {
    return this.prisma.checklistAcordo.upsert({
      where: { acordoId },
      create: { acordoId, ...data },
      update: data,
    });
  }

  async update(id: string, data: Prisma.ChecklistAcordoUpdateInput): Promise<ChecklistAcordo> {
    return this.prisma.checklistAcordo.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.checklistAcordo.delete({ where: { id } });
  }

  async count(where?: Prisma.ChecklistAcordoWhereInput): Promise<number> {
    return this.prisma.checklistAcordo.count({ where });
  }
}

export class ChecklistPrivadoRepository extends BaseRepository<
  ChecklistPrivado,
  Prisma.ChecklistPrivadoCreateInput,
  Prisma.ChecklistPrivadoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.ChecklistPrivadoCreateInput): Promise<ChecklistPrivado> {
    return this.prisma.checklistPrivado.create({ data });
  }

  async findById(id: string): Promise<ChecklistPrivado | null> {
    return this.prisma.checklistPrivado.findUnique({ where: { id } });
  }

  async findByCompromisso(compromissoId: string): Promise<ChecklistPrivado | null> {
    return this.prisma.checklistPrivado.findUnique({ where: { compromissoId } });
  }

  async findMany(where?: Prisma.ChecklistPrivadoWhereInput, params?: PaginationParams): Promise<ChecklistPrivado[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.checklistPrivado.findMany({ ...args, where }),
        () => this.prisma.checklistPrivado.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.checklistPrivado.findMany({ where });
  }

  async findManyPaginated(where?: Prisma.ChecklistPrivadoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.checklistPrivado.findMany({ ...args, where }),
      () => this.prisma.checklistPrivado.count({ where }),
      params
    );
  }

  async upsert(compromissoId: string, data: Prisma.ChecklistPrivadoCreateInput): Promise<ChecklistPrivado> {
    return this.prisma.checklistPrivado.upsert({
      where: { compromissoId },
      create: { compromissoId, ...data },
      update: data,
    });
  }

  async update(id: string, data: Prisma.ChecklistPrivadoUpdateInput): Promise<ChecklistPrivado> {
    return this.prisma.checklistPrivado.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.checklistPrivado.delete({ where: { id } });
  }

  async count(where?: Prisma.ChecklistPrivadoWhereInput): Promise<number> {
    return this.prisma.checklistPrivado.count({ where });
  }
}