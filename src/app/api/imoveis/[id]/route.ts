// /api/imoveis/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const imovel = await repos.imovel.findById(id);
  if (!imovel) return ApiResponse.notFound("Imóvel não encontrado");
  return ApiResponse.ok(imovel);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.imovel.findById(id);
  if (!existing) return ApiResponse.notFound("Imóvel não encontrado");
  
  const imovel = await repos.imovel.update(id, data);
  return ApiResponse.ok(imovel);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.imovel.findById(id);
  if (!existing) return ApiResponse.notFound("Imóvel não encontrado");
  
  await repos.imovel.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });