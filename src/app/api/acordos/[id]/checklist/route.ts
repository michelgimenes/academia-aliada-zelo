// /api/acordos/{id}/checklist — checklist de um acordo
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const acordo = await repos.acordo.findById(id);
  if (!acordo) return ApiResponse.notFound("Acordo não encontrado");
  
  const checklist = await repos.checklistAcordo.findByAcordo(id);
  return ApiResponse.ok(checklist ?? { itens: [], ultimaGravacao: null });
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const acordo = await repos.acordo.findById(id);
  if (!acordo) return ApiResponse.notFound("Acordo não encontrado");
  
  const checklist = await repos.checklistAcordo.upsert(id, data);
  return ApiResponse.ok(checklist);
}, { methods: ["GET", "PUT"] });