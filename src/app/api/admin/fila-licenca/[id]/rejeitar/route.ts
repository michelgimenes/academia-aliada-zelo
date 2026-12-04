// /api/admin/fila-licenca/{id}/rejeitar — rejeitar item da fila
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const POST = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  const motivo = data.motivo ?? "Não especificado";
  
  const existing = await repos.filaLicenca.findById(id);
  if (!existing) return ApiResponse.notFound("Item não encontrado");
  
  const item = await repos.filaLicenca.rejeitar(id, motivo);
  return ApiResponse.ok(item);
}, { methods: ["POST"] });