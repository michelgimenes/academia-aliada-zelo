// /api/favoritos — CRUD de favoritos
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("contratanteId")) where.contratanteId = params.get("contratanteId");
  if (params.get("profissionalId")) where.profissionalId = params.get("profissionalId");

  const result = await repos.favorito.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const favorito = await repos.favorito.create(data);
  return ApiResponse.created(favorito);
}, { methods: ["GET", "POST"] });