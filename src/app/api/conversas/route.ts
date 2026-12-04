// /api/conversas — CRUD de conversas
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  
  const where: any = {};
  if (params.get("solicitacaoId")) where.solicitacaoId = params.get("solicitacaoId");
  if (params.get("acordoId")) where.acordoId = params.get("acordoId");
  if (params.get("parteA")) where.parteA = params.get("parteA");
  if (params.get("parteB")) where.parteB = params.get("parteB");

  const result = await repos.conversa.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const conversa = await repos.conversa.create(data);
  return ApiResponse.created(conversa);
}, { methods: ["GET", "POST"] });