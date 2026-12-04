// /api/admin/incidentes/{id}/resolver — resolver incidente
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const POST = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.incidente.findById(id);
  if (!existing) return ApiResponse.notFound("Incidente não encontrado");
  
  const incidente = await repos.incidente.resolver(id);
  return ApiResponse.ok(incidente);
}, { methods: ["POST"] });