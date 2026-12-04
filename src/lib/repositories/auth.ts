// Auth Repository — ALIADA · ZELO
// Acesso a dispositivos e sessões.

import { PrismaClient, Dispositivo, Sessao, Prisma } from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class DispositivoRepository extends BaseRepository<
  Dispositivo,
  Prisma.DispositivoCreateInput,
  Prisma.DispositivoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.DispositivoCreateInput): Promise<Dispositivo> {
    return this.prisma.dispositivo.create({ data });
  }

  async findById(id: string): Promise<Dispositivo | null> {
    return this.prisma.dispositivo.findUnique({ where: { id } });
  }

  async findByUser(userId: string): Promise<Dispositivo[]> {
    return this.prisma.dispositivo.findMany({
      where: { userId },
      orderBy: { ultimoAcesso: "desc" },
    });
  }

  async findByUserENome(userId: string, nome: string): Promise<Dispositivo | null> {
    return this.prisma.dispositivo.findFirst({
      where: { userId, nome },
    });
  }

  async findMany(where?: Prisma.DispositivoWhereInput, params?: PaginationParams): Promise<Dispositivo[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.dispositivo.findMany({ ...args, where, orderBy: { ultimoAcesso: "desc" } }),
        () => this.prisma.dispositivo.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.dispositivo.findMany({ where, orderBy: { ultimoAcesso: "desc" } });
  }

  async findManyPaginated(where?: Prisma.DispositivoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.dispositivo.findMany({ ...args, where, orderBy: { ultimoAcesso: "desc" } }),
      () => this.prisma.dispositivo.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.DispositivoUpdateInput): Promise<Dispositivo> {
    return this.prisma.dispositivo.update({ where: { id }, data });
  }

  async atualizarAcesso(id: string): Promise<Dispositivo> {
    return this.prisma.dispositivo.update({
      where: { id },
      data: { ultimoAcesso: new Date() },
    });
  }

  async marcarConfiavel(id: string, confiavel: boolean): Promise<Dispositivo> {
    return this.prisma.dispositivo.update({
      where: { id },
      data: { confiavel },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.dispositivo.delete({ where: { id } });
  }

  async count(where?: Prisma.DispositivoWhereInput): Promise<number> {
    return this.prisma.dispositivo.count({ where });
  }
}

export class SessaoRepository extends BaseRepository<
  Sessao,
  Prisma.SessaoCreateInput,
  Prisma.SessaoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.SessaoCreateInput): Promise<Sessao> {
    return this.prisma.sessao.create({ data });
  }

  async findById(id: string): Promise<Sessao | null> {
    return this.prisma.sessao.findUnique({ where: { id } });
  }

  async findByUser(userId: string): Promise<Sessao[]> {
    return this.prisma.sessao.findMany({
      where: { userId },
      include: { dispositivo: true },
      orderBy: { iniciadaEm: "desc" },
    });
  }

  async findByDispositivo(dispositivoId: string): Promise<Sessao[]> {
    return this.prisma.sessao.findMany({
      where: { dispositivoId },
      orderBy: { iniciadaEm: "desc" },
    });
  }

  async findMany(where?: Prisma.SessaoWhereInput, params?: PaginationParams): Promise<Sessao[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.sessao.findMany({ ...args, where, include: { dispositivo: true }, orderBy: { iniciadaEm: "desc" } }),
        () => this.prisma.sessao.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.sessao.findMany({ where, include: { dispositivo: true }, orderBy: { iniciadaEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.SessaoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.sessao.findMany({ ...args, where, include: { dispositivo: true }, orderBy: { iniciadaEm: "desc" } }),
      () => this.prisma.sessao.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.SessaoUpdateInput): Promise<Sessao> {
    return this.prisma.sessao.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.sessao.delete({ where: { id } });
  }

  async deletarPorUser(userId: string): Promise<Prisma.BatchPayload> {
    return this.prisma.sessao.deleteMany({ where: { userId } });
  }

  async count(where?: Prisma.SessaoWhereInput): Promise<number> {
    return this.prisma.sessao.count({ where });
  }
}