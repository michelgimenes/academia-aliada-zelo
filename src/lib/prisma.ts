// Cliente Prisma (singleton) — [2.26.0]/C161.
// O certificado da Academia ALIADA é o ÚNICO dado canônico fora do localStorage:
// a emissão e a validação passam pela API CRUD (/api/certificados) gravando no
// banco SQLite (db/custom.db). O padrão de singleton evita abrir novas conexões
// a cada recarga em desenvolvimento.
import { PrismaClient } from "@prisma/client";

const globalPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalPrisma.prisma = prisma;
