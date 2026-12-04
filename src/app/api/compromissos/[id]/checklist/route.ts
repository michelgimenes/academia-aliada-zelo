// /api/compromissos/{id}/checklist — checklist privado de um compromisso
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const compromisso = await repos.compromisso.findById(id);
  if (!compromisso) return ApiResponse.notFound("Compromisso não encontrado");
  
  const checklist = await repos.checklistPrivado.findByCompromisso(id);
  return ApiResponse.ok(checklist ?? { itens: [], ultimaGravacao: null });
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const compromisso = await repos.compromisso.findById(id);
  if (!compromisso) return ApiResponse.notFound("Compromisso não encontrado");
  
  const checklist = await repos.checklistPrivado.upsert(id, data);
  return ApiResponse.ok(checklist);
}, { methods: ["GET", "PUT"] });