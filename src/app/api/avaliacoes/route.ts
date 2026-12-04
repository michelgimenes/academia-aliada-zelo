// /api/avaliacoes — CRUD de avaliações
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");
  if (params.get("contratanteId")) where.contratanteId = params.get("contratanteId");
  if (params.get("acordoId")) where.acordoId = params.get("acordoId");
  if (params.get("publicada") !== null) where.publicadaEm = params.get("publicada") === "true" ? { not: null } : null;

  const result = await repos.avaliacao.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const avaliacao = await repos.avaliacao.create(data);
  return ApiResponse.created(avaliacao);
}, { methods: ["GET", "POST"] });