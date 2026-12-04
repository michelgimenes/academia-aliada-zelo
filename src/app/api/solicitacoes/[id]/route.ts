// /api/solicitacoes/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const solicitacao = await repos.solicitacao.findById(id);
  if (!solicitacao) return ApiResponse.notFound("Solicitação não encontrada");
  return ApiResponse.ok(solicitacao);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.solicitacao.findById(id);
  if (!existing) return ApiResponse.notFound("Solicitação não encontrada");
  
  const solicitacao = await repos.solicitacao.update(id, data);
  return ApiResponse.ok(solicitacao);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.solicitacao.findById(id);
  if (!existing) return ApiResponse.notFound("Solicitação não encontrada");
  
  await repos.solicitacao.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });