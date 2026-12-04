// /api/compromissos/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const compromisso = await repos.compromisso.findById(id);
  if (!compromisso) return ApiResponse.notFound("Compromisso não encontrado");
  return ApiResponse.ok(compromisso);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.compromisso.findById(id);
  if (!existing) return ApiResponse.notFound("Compromisso não encontrado");
  
  const compromisso = await repos.compromisso.update(id, data);
  return ApiResponse.ok(compromisso);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.compromisso.findById(id);
  if (!existing) return ApiResponse.notFound("Compromisso não encontrado");
  
  await repos.compromisso.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });