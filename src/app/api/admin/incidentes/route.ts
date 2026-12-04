// /api/admin/incidentes — incidentes (admin)
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("estado")) where.estado = params.get("estado");
  if (params.get("responsavel")) where.responsavel = params.get("responsavel");
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");

  const result = await repos.incidente.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
}, { methods: ["GET"] });