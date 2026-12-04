// /api/admin/incidentes/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const incidente = await repos.incidente.findById(id);
  if (!incidente) return ApiResponse.notFound("Incidente não encontrado");
  return ApiResponse.ok(incidente);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.incidente.findById(id);
  if (!existing) return ApiResponse.notFound("Incidente não encontrado");
  
  const incidente = await repos.incidente.update(id, data);
  return ApiResponse.ok(incidente);
}, { methods: ["GET", "PUT"] });