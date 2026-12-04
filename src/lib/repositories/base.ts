// Base Repository — ALIADA · ZELO
// Camada de abstração para acesso ao banco PostgreSQL via Prisma.
// Permite trocar implementação (localStorage ↔ Prisma) sem mudar a aplicação.

import { PrismaClient, Prisma } from "@prisma/client";

export interface Repository<T, TCreate, TUpdate> {
  create(data: TCreate): Promise<T>;
  findById(id: string): Promise<T | null>;
  findMany(where?: Prisma.Args<any, "findMany">["where"]): Promise<T[]>;
  update(id: string, data: TUpdate): Promise<T>;
  delete(id: string): Promise<void>;
  count(where?: Prisma.Args<any, "findMany">["where"]): Promise<number>;
}

export abstract class BaseRepository<T, TCreate, TUpdate> {
  protected prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  abstract create(data: TCreate): Promise<T>;
  abstract findById(id: string): Promise<T | null>;
  abstract findMany(where?: any): Promise<T[]>;
  abstract update(id: string, data: TUpdate): Promise<T>;
  abstract delete(id: string): Promise<void>;
  abstract count(where?: any): Promise<number>;
}

// Tipos de resposta padronizados
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  orderBy?: Record<string, "asc" | "desc">;
}

export function applyPagination<T>(
  query: (args: { skip: number; take: number; orderBy?: any }) => Promise<T[]>,
  countQuery: () => Promise<number>,
  params: PaginationParams = {}
): Promise<PaginatedResult<T>> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 20));
  const skip = (page - 1) * pageSize;

  return Promise.all([
    query({ skip, take: pageSize, orderBy: params.orderBy }),
    countQuery(),
  ]).then(([data, total]) => ({
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }));
}