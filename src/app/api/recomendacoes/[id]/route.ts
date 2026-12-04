// /api/recomendacoes/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const recomendacao = await repos.recomendacao.findById(id);
  if (!recomendacao) return ApiResponse.notFound("Recomendação não encontrada");
  return ApiResponse.ok(recomendacao);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.recomendacao.findById(id);
  if (!existing) return ApiResponse.notFound("Recomendação não encontrada");
  
  const recomendacao = await repos.recomendacao.update(id, data);
  return ApiResponse.ok(recomendacao);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.recomendacao.findById(id);
  if (!existing) return ApiResponse.notFound("Recomendação não encontrada");
  
  await repos.recomendacao.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });