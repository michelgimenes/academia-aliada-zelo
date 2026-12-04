// /api/orcamentos — CRUD de orçamentos
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");
  if (params.get("clienteCarteiraId")) where.clienteCarteiraId = params.get("clienteCarteiraId");
  if (params.get("estado")) where.estado = params.get("estado");

  const result = await repos.orcamento.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const orcamento = await repos.orcamento.create(data);
  return ApiResponse.created(orcamento);
}, { methods: ["GET", "POST"] });