// Server-side Repositories Context — ALIADA · ZELO
// Fornece acesso aos repositórios em Server Components e API Routes.
// Usa o Prisma singleton para conexão com PostgreSQL Railway.

import { prisma } from "@/lib/prisma";
import { createRepositories, Repositories } from "./index";

let repositoriesCache: Repositories | null = null;

export function getRepositories(): Repositories {
  if (!repositoriesCache) {
    repositoriesCache = createRepositories(prisma);
  }
  return repositoriesCache;
}

// Helper para obter repositório específico
export function getRepo<K extends keyof Repositories>(key: K): Repositories[K] {
  return getRepositories()[key];
}

// Função auxiliar para transações
export async function withTransaction<T>(
  callback: (repos: Repositories) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    // Criar repositórios com a transação
    const { createRepositories } = await import("./index");
    const txRepos = createRepositories(tx as any);
    return callback(txRepos);
  });
}

// Middleware para injetar repositórios em API routes
export function createRepoContext() {
  return getRepositories();
}