// /api/recomendacoes — CRUD de recomendações
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");
  if (params.get("autorId")) where.autorId = params.get("autorId");
  if (params.get("publicada") !== null) where.publicada = params.get("publicada") === "true";

  const result = await repos.recomendacao.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const recomendacao = await repos.recomendacao.create(data);
  return ApiResponse.created(recomendacao);
}, { methods: ["GET", "POST"] });