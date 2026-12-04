// /api/orcamentos/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const orcamento = await repos.orcamento.findById(id);
  if (!orcamento) return ApiResponse.notFound("Orçamento não encontrado");
  return ApiResponse.ok(orcamento);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.orcamento.findById(id);
  if (!existing) return ApiResponse.notFound("Orçamento não encontrado");
  
  const orcamento = await repos.orcamento.update(id, data);
  return ApiResponse.ok(orcamento);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.orcamento.findById(id);
  if (!existing) return ApiResponse.notFound("Orçamento não encontrado");
  
  await repos.orcamento.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });