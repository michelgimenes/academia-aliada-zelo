// Imóvel Repository — ALIADA · ZELO
// Acesso a imóveis.

import { PrismaClient, Imovel, Prisma } from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class ImovelRepository extends BaseRepository<
  Imovel,
  Prisma.ImovelCreateInput,
  Prisma.ImovelUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.ImovelCreateInput): Promise<Imovel> {
    return this.prisma.imovel.create({ data });
  }

  async findById(id: string): Promise<Imovel | null> {
    return this.prisma.imovel.findUnique({ where: { id } });
  }

  async findMany(where?: Prisma.ImovelWhereInput, params?: PaginationParams): Promise<Imovel[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.imovel.findMany({ ...args, where }),
        () => this.prisma.imovel.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.imovel.findMany({ where });
  }

  async findManyPaginated(where?: Prisma.ImovelWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.imovel.findMany({ ...args, where }),
      () => this.prisma.imovel.count({ where }),
      params
    );
  }

  async findByContratante(contratanteId: string): Promise<Imovel[]> {
    return this.prisma.imovel.findMany({
      where: { contratanteId, ativo: true },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByProfissional(profissionalId: string): Promise<Imovel[]> {
    return this.prisma.imovel.findMany({
      where: { profissionalId, ativo: true },
      orderBy: { criadoEm: "desc" },
    });
  }

  async update(id: string, data: Prisma.ImovelUpdateInput): Promise<Imovel> {
    return this.prisma.imovel.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.imovel.delete({ where: { id } });
  }

  async count(where?: Prisma.ImovelWhereInput): Promise<number> {
    return this.prisma.imovel.count({ where });
  }
}