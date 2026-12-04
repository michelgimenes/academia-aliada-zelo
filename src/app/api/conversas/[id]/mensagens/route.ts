// /api/conversas/{id}/mensagens — mensagens de uma conversa
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const { page, pageSize, orderBy } = getPaginationParams(_request);
  
  const conversa = await repos.conversa.findById(id);
  if (!conversa) return ApiResponse.notFound("Conversa não encontrada");
  
  const result = await repos.mensagem.findManyPaginated({ conversaId: id }, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const conversa = await repos.conversa.findById(id);
  if (!conversa) return ApiResponse.notFound("Conversa não encontrada");
  
  const mensagem = await repos.mensagem.create({ ...data, conversaId: id });
  return ApiResponse.created(mensagem);
}, { methods: ["GET", "POST"] });