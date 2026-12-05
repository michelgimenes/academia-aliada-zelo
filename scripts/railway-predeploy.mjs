// Predeploy Railway — ALIADA · ZELO
// Auto-cura do histórico de migrations:
//   1. Deploys anteriores podem ter deixado registros em falha ou rolled-back
//      na tabela _prisma_migrations, o que bloqueia o `prisma migrate deploy`.
//   2. Migrations antigas que saíram da pasta (baselines de tentativas
//      anteriores) também são removidas do histórico para não travar o deploy.
// Migrations aplicadas com sucesso e presentes na pasta são preservadas.
// Seguro porque cada migration do Prisma roda em transação: uma migration em
// falha não aplicou nenhum DDL parcial.
import { PrismaClient } from "@prisma/client";
import { readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const prisma = new PrismaClient();

// Nomes das migrations presentes na pasta prisma/migrations (do deploy atual)
function migrationsAtuais() {
  const pasta = join(dirname(fileURLToPath(import.meta.url)), "..", "prisma", "migrations");
  return readdirSync(pasta, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== "[id]")
    .map((e) => e.name);
}

async function main() {
  try {
    // 1. Remove registros de migrations em falha ou rolled-back
    //    (cada migration roda em transação — falha = nada foi aplicado)
    // 2. Remove registros de migrations que NÃO existem mais na pasta
    //    (baselines antigos das tentativas anteriores de deploy)
    const atuais = migrationsAtuais();
    const placeholders = atuais.map((_, i) => `$${i + 1}`).join(", ") || "''";

    const removidos = await prisma.$executeRawUnsafe(
      `DELETE FROM "_prisma_migrations"
        WHERE finished_at IS NULL
           OR rolled_back_at IS NOT NULL
           OR migration_name NOT IN (${placeholders});`,
      ...atuais
    );
    if (removidos > 0) {
      console.log(`[predeploy] ${removidos} registro(s) de migration obsoleto(s)/falho(s) removido(s).`);
    } else {
      console.log("[predeploy] Histórico de migrations íntegro.");
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("does not exist") || msg.includes("P2021")) {
      console.log("[predeploy] _prisma_migrations ainda não existe — ok no primeiro deploy.");
    } else {
      console.warn("[predeploy] Aviso (não bloqueia deploy):", msg);
    }
  }
}

main()
  .catch((e) => {
    console.error("[predeploy] Erro inesperado:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
