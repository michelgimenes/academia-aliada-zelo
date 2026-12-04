// User Repository — ALIADA · ZELO
// Acesso a usuários, profissionais, contratantes e admin users.

import { PrismaClient, User, Profissional, Contratante, AdminUser, Prisma } from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class UserRepository extends BaseRepository<
  User,
  Prisma.UserCreateInput,
  Prisma.UserUpdateInput
> {
  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByCpf(cpf: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { cpf } });
  }

  async findMany(where?: Prisma.UserWhereInput, params?: PaginationParams): Promise<User[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.user.findMany({ ...args, where }),
        () => this.prisma.user.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.user.findMany({ where });
  }

  async findManyPaginated(where?: Prisma.UserWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.user.findMany({ ...args, where }),
      () => this.prisma.user.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return this.prisma.user.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async count(where?: Prisma.UserWhereInput): Promise<number> {
    return this.prisma.user.count({ where });
  }
}

export class ProfissionalRepository extends BaseRepository<
  Profissional,
  Prisma.ProfissionalCreateInput,
  Prisma.ProfissionalUpdateInput
> {
  async create(data: Prisma.ProfissionalCreateInput): Promise<Profissional> {
    return this.prisma.profissional.create({ data });
  }

  async findById(id: string): Promise<Profissional | null> {
    return this.prisma.profissional.findUnique({
      where: { id },
      include: { user: true },
    });
  }

  async findByUserId(userId: string): Promise<Profissional | null> {
    return this.prisma.profissional.findUnique({ where: { userId } });
  }

  async findBySlug(slug: string): Promise<Profissional | null> {
    return this.prisma.profissional.findUnique({ where: { slugPersonalizado: slug } });
  }

  async findMany(where?: Prisma.ProfissionalWhereInput, params?: PaginationParams): Promise<Profissional[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.profissional.findMany({ ...args, where, include: { user: true } }),
        () => this.prisma.profissional.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.profissional.findMany({ where, include: { user: true } });
  }

  async findManyPaginated(where?: Prisma.ProfissionalWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.profissional.findMany({ ...args, where, include: { user: true } }),
      () => this.prisma.profissional.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.ProfissionalUpdateInput): Promise<Profissional> {
    return this.prisma.profissional.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.profissional.delete({ where: { id } });
  }

  async count(where?: Prisma.ProfissionalWhereInput): Promise<number> {
    return this.prisma.profissional.count({ where });
  }

  async incrementClientesAtendidos(id: string): Promise<Profissional> {
    return this.prisma.profissional.update({
      where: { id },
      data: { clientesAtendidos: { increment: 1 } },
    });
  }

  async updateNotaMedia(id: string, novaNota: number, totalAvaliacoes: number): Promise<Profissional> {
    return this.prisma.profissional.update({
      where: { id },
      data: { notaMedia: novaNota, avaliacoesCount: totalAvaliacoes },
    });
  }
}

export class ContratanteRepository extends BaseRepository<
  Contratante,
  Prisma.ContratanteCreateInput,
  Prisma.ContratanteUpdateInput
> {
  async create(data: Prisma.ContratanteCreateInput): Promise<Contratante> {
    return this.prisma.contratante.create({ data });
  }

  async findById(id: string): Promise<Contratante | null> {
    return this.prisma.contratante.findUnique({
      where: { id },
      include: { user: true },
    });
  }

  async findByUserId(userId: string): Promise<Contratante | null> {
    return this.prisma.contratante.findUnique({ where: { userId } });
  }

  async findMany(where?: Prisma.ContratanteWhereInput, params?: PaginationParams): Promise<Contratante[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.contratante.findMany({ ...args, where, include: { user: true } }),
        () => this.prisma.contratante.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.contratante.findMany({ where, include: { user: true } });
  }

  async findManyPaginated(where?: Prisma.ContratanteWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.contratante.findMany({ ...args, where, include: { user: true } }),
      () => this.prisma.contratante.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.ContratanteUpdateInput): Promise<Contratante> {
    return this.prisma.contratante.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.contratante.delete({ where: { id } });
  }

  async count(where?: Prisma.ContratanteWhereInput): Promise<number> {
    return this.prisma.contratante.count({ where });
  }
}

export class AdminUserRepository extends BaseRepository<
  AdminUser,
  Prisma.AdminUserCreateInput,
  Prisma.AdminUserUpdateInput
> {
  async create(data: Prisma.AdminUserCreateInput): Promise<AdminUser> {
    return this.prisma.adminUser.create({ data });
  }

  async findById(id: string): Promise<AdminUser | null> {
    return this.prisma.adminUser.findUnique({ where: { id } });
  }

  async findByEmail(email: string): Promise<AdminUser | null> {
    return this.prisma.adminUser.findUnique({ where: { email } });
  }

  async findMany(where?: Prisma.AdminUserWhereInput, params?: PaginationParams): Promise<AdminUser[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.adminUser.findMany({ ...args, where }),
        () => this.prisma.adminUser.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.adminUser.findMany({ where });
  }

  async findManyPaginated(where?: Prisma.AdminUserWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.adminUser.findMany({ ...args, where }),
      () => this.prisma.adminUser.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.AdminUserUpdateInput): Promise<AdminUser> {
    return this.prisma.adminUser.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.adminUser.delete({ where: { id } });
  }

  async count(where?: Prisma.AdminUserWhereInput): Promise<number> {
    return this.prisma.adminUser.count({ where });
  }
}