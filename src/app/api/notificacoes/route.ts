// /api/notificacoes — CRUD de notificações
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("userId")) where.userId = params.get("userId");
  if (params.get("lida") !== null) where.lida = params.get("lida") === "true";

  const result = await repos.notificacao.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const notificacao = await repos.notificacao.create(data);
  return ApiResponse.created(notificacao);
}, { methods: ["GET", "POST"] });