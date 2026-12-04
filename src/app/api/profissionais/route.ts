// /api/profissionais — CRUD de profissionais
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("conferencia")) where.conferencia = params.get("conferencia");
  if (params.get("nivel")) where.nivel = parseInt(params.get("nivel")!);
  if (params.get("oculto") !== null) where.oculto = params.get("oculto") === "true";
  if (params.get("search")) {
    where.OR = [
      { user: { nomeCompleto: { contains: params.get("search")!, mode: "insensitive" } } },
      { user: { nomeExibicao: { contains: params.get("search")!, mode: "insensitive" } } },
      { user: { email: { contains: params.get("search")!, mode: "insensitive" } } },
    ];
  }

  const result = await repos.profissional.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const profissional = await repos.profissional.create(data);
  return ApiResponse.created(profissional);
}, { methods: ["GET", "POST"] });