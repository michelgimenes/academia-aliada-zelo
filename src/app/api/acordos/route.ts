// /api/acordos — CRUD de acordos
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("contratanteId")) where.contratanteId = params.get("contratanteId");
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");
  if (params.get("imovelId")) where.imovelId = params.get("imovelId");
  if (params.get("estado")) where.estado = params.get("estado");
  if (params.get("solicitacaoId")) where.solicitacaoId = params.get("solicitacaoId");

  const result = await repos.acordo.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const acordo = await repos.acordo.create(data);
  return ApiResponse.created(acordo);
}, { methods: ["GET", "POST"] });