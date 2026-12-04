// Reputação Repository — ALIADA · ZELO
// Acesso a avaliações, favoritos e recomendações.

import { PrismaClient, Avaliacao, Favorito, Recomendacao, Prisma } from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class AvaliacaoRepository extends BaseRepository<
  Avaliacao,
  Prisma.AvaliacaoCreateInput,
  Prisma.AvaliacaoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.AvaliacaoCreateInput): Promise<Avaliacao> {
    return this.prisma.avaliacao.create({ data });
  }

  async findById(id: string): Promise<Avaliacao | null> {
    return this.prisma.avaliacao.findUnique({
      where: { id },
      include: { acordo: true, profissional: { include: { user: true } }, contratante: { include: { user: true } } },
    });
  }

  async findByAcordo(acordoId: string): Promise<Avaliacao[]> {
    return this.prisma.avaliacao.findMany({
      where: { acordoId },
      include: { profissional: { include: { user: true } }, contratante: { include: { user: true } } },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByProfissional(profissionalId: string, apenasPublicadas = true): Promise<Avaliacao[]> {
    return this.prisma.avaliacao.findMany({
      where: {
        profissionalId,
        ...(apenasPublicadas ? { publicadaEm: { not: null } } : {}),
      },
      include: { autorContratante: { include: { user: true } }, autorProfissional: { include: { user: true } } },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByContratante(contratanteId: string, apenasPublicadas = true): Promise<Avaliacao[]> {
    return this.prisma.avaliacao.findMany({
      where: {
        contratanteId,
        ...(apenasPublicadas ? { publicadaEm: { not: null } } : {}),
      },
      include: { autorContratante: { include: { user: true } }, autorProfissional: { include: { user: true } } },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.AvaliacaoWhereInput, params?: PaginationParams): Promise<Avaliacao[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.avaliacao.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.avaliacao.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.avaliacao.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.AvaliacaoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.avaliacao.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.avaliacao.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.AvaliacaoUpdateInput): Promise<Avaliacao> {
    return this.prisma.avaliacao.update({ where: { id }, data });
  }

  async publicar(id: string): Promise<Avaliacao> {
    return this.prisma.avaliacao.update({
      where: { id },
      data: { publicadaEm: new Date() },
    });
  }

  async moderar(id: string, moderada: boolean, motivo?: string): Promise<Avaliacao> {
    return this.prisma.avaliacao.update({
      where: { id },
      data: { moderada, motivoModeracao: motivo ?? null },
    });
  }

  async responder(id: string, resposta: string): Promise<Avaliacao> {
    return this.prisma.avaliacao.update({
      where: { id },
      data: { resposta },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.avaliacao.delete({ where: { id } });
  }

  async count(where?: Prisma.AvaliacaoWhereInput): Promise<number> {
    return this.prisma.avaliacao.count({ where });
  }

  async mediaPorProfissional(profissionalId: string): Promise<{ media: number; total: number }> {
    const result = await this.prisma.avaliacao.aggregate({
      where: { profissionalId, publicadaEm: { not: null } },
      _avg: { pontualidade: true, qualidade: true, comunicacao: true },
      _count: { id: true },
    });
    const media = (
      (result._avg.pontualidade ?? 0) +
      (result._avg.qualidade ?? 0) +
      (result._avg.comunicacao ?? 0)
    ) / 3;
    return { media: Number(media.toFixed(1)), total: result._count.id };
  }
}

export class FavoritoRepository extends BaseRepository<
  Favorito,
  Prisma.FavoritoCreateInput,
  Prisma.FavoritoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.FavoritoCreateInput): Promise<Favorito> {
    return this.prisma.favorito.create({ data });
  }

  async findById(id: string): Promise<Favorito | null> {
    return this.prisma.favorito.findUnique({ where: { id } });
  }

  async findByContratanteProfissional(contratanteId: string, profissionalId: string): Promise<Favorito | null> {
    return this.prisma.favorito.findUnique({
      where: { contratanteId_profissionalId: { contratanteId, profissionalId } },
    });
  }

  async findByContratante(contratanteId: string): Promise<Favorito[]> {
    return this.prisma.favorito.findMany({
      where: { contratanteId },
      include: { profissional: { include: { user: true } } },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByProfissional(profissionalId: string): Promise<Favorito[]> {
    return this.prisma.favorito.findMany({
      where: { profissionalId },
      include: { contratante: { include: { user: true } } },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.FavoritoWhereInput, params?: PaginationParams): Promise<Favorito[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.favorito.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.favorito.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.favorito.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.FavoritoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.favorito.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.favorito.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.FavoritoUpdateInput): Promise<Favorito> {
    return this.prisma.favorito.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.favorito.delete({ where: { id } });
  }

  async remover(contratanteId: string, profissionalId: string): Promise<void> {
    await this.prisma.favorito.delete({
      where: { contratanteId_profissionalId: { contratanteId, profissionalId } },
    });
  }

  async count(where?: Prisma.FavoritoWhereInput): Promise<number> {
    return this.prisma.favorito.count({ where });
  }

  async isFavorito(contratanteId: string, profissionalId: string): Promise<boolean> {
    const fav = await this.findByContratanteProfissional(contratanteId, profissionalId);
    return fav !== null;
  }
}

export class RecomendacaoRepository extends BaseRepository<
  Recomendacao,
  Prisma.RecomendacaoCreateInput,
  Prisma.RecomendacaoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.RecomendacaoCreateInput): Promise<Recomendacao> {
    return this.prisma.recomendacao.create({ data });
  }

  async findById(id: string): Promise<Recomendacao | null> {
    return this.prisma.recomendacao.findUnique({
      where: { id },
      include: { profissional: { include: { user: true } } },
    });
  }

  async findByProfissional(profissionalId: string, apenasPublicadas = true): Promise<Recomendacao[]> {
    return this.prisma.recomendacao.findMany({
      where: {
        profissionalId,
        ...(apenasPublicadas ? { publicada: true, revogada: false } : {}),
      },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findByAutor(autorId: string): Promise<Recomendacao[]> {
    return this.prisma.recomendacao.findMany({
      where: { autorId },
      orderBy: { criadoEm: "desc" },
    });
  }

  async findMany(where?: Prisma.RecomendacaoWhereInput, params?: PaginationParams): Promise<Recomendacao[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.recomendacao.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
        () => this.prisma.recomendacao.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.recomendacao.findMany({ where, orderBy: { criadoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.RecomendacaoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.recomendacao.findMany({ ...args, where, orderBy: { criadoEm: "desc" } }),
      () => this.prisma.recomendacao.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.RecomendacaoUpdateInput): Promise<Recomendacao> {
    return this.prisma.recomendacao.update({ where: { id }, data });
  }

  async publicar(id: string): Promise<Recomendacao> {
    return this.prisma.recomendacao.update({
      where: { id },
      data: { publicada: true },
    });
  }

  async revogar(id: string): Promise<Recomendacao> {
    return this.prisma.recomendacao.update({
      where: { id },
      data: { revogada: true, publicada: false },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.recomendacao.delete({ where: { id } });
  }

  async count(where?: Prisma.RecomendacaoWhereInput): Promise<number> {
    return this.prisma.recomendacao.count({ where });
  }
}