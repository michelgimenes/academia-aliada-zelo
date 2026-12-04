// /api/contratantes/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const contratante = await repos.contratante.findById(id);
  if (!contratante) return ApiResponse.notFound("Contratante não encontrado");
  return ApiResponse.ok(contratante);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.contratante.findById(id);
  if (!existing) return ApiResponse.notFound("Contratante não encontrado");
  
  const contratante = await repos.contratante.update(id, data);
  return ApiResponse.ok(contratante);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.contratante.findById(id);
  if (!existing) return ApiResponse.notFound("Contratante não encontrado");
  
  await repos.contratante.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });