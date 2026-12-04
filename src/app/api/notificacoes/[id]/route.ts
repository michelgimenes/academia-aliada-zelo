// /api/notificacoes/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const notificacao = await repos.notificacao.findById(id);
  if (!notificacao) return ApiResponse.notFound("Notificação não encontrada");
  return ApiResponse.ok(notificacao);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.notificacao.findById(id);
  if (!existing) return ApiResponse.notFound("Notificação não encontrada");
  
  const notificacao = await repos.notificacao.update(id, data);
  return ApiResponse.ok(notificacao);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.notificacao.findById(id);
  if (!existing) return ApiResponse.notFound("Notificação não encontrada");
  
  await repos.notificacao.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });