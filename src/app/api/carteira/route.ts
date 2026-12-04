// /api/carteira — CRUD de carteira de clientes próprios
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");
  if (params.get("arquivado") !== null) where.arquivado = params.get("arquivado") === "true";

  const result = await repos.carteira.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const cliente = await repos.carteira.create(data);
  return ApiResponse.created(cliente);
}, { methods: ["GET", "POST"] });