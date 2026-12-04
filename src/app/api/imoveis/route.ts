// /api/imoveis — CRUD de imóveis
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("contratanteId")) where.contratanteId = params.get("contratanteId");
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");
  if (params.get("ativo") !== null) where.ativo = params.get("ativo") === "true";

  const result = await repos.imovel.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const imovel = await repos.imovel.create(data);
  return ApiResponse.created(imovel);
}, { methods: ["GET", "POST"] });