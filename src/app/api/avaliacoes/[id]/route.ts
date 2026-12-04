// /api/avaliacoes/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const avaliacao = await repos.avaliacao.findById(id);
  if (!avaliacao) return ApiResponse.notFound("Avaliação não encontrada");
  return ApiResponse.ok(avaliacao);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.avaliacao.findById(id);
  if (!existing) return ApiResponse.notFound("Avaliação não encontrada");
  
  const avaliacao = await repos.avaliacao.update(id, data);
  return ApiResponse.ok(avaliacao);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.avaliacao.findById(id);
  if (!existing) return ApiResponse.notFound("Avaliação não encontrada");
  
  await repos.avaliacao.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });