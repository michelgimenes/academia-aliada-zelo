// /api/admin/fila-conferencia/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const item = await repos.filaConferencia.findById(id);
  if (!item) return ApiResponse.notFound("Item não encontrado");
  return ApiResponse.ok(item);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.filaConferencia.findById(id);
  if (!existing) return ApiResponse.notFound("Item não encontrado");
  
  const item = await repos.filaConferencia.update(id, data);
  return ApiResponse.ok(item);
}, { methods: ["GET", "PUT"] });