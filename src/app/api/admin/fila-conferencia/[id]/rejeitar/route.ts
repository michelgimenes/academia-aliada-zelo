// /api/admin/fila-conferencia/{id}/rejeitar — rejeitar item da fila
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const POST = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  const motivo = data.motivo ?? "Não especificado";
  const responsavel = data.responsavel ?? "admin";
  
  const existing = await repos.filaConferencia.findById(id);
  if (!existing) return ApiResponse.notFound("Item não encontrado");
  
  const item = await repos.filaConferencia.rejeitar(id, motivo, responsavel);
  return ApiResponse.ok(item);
}, { methods: ["POST"] });