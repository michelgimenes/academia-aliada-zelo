// /api/compromissos — CRUD de compromissos próprios
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");
  if (params.get("clienteId")) where.clienteId = params.get("clienteId");
  if (params.get("estado")) where.estado = params.get("estado");

  const result = await repos.compromisso.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const compromisso = await repos.compromisso.create(data);
  return ApiResponse.created(compromisso);
}, { methods: ["GET", "POST"] });