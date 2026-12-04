// /api/profissionais/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const profissional = await repos.profissional.findById(id);
  if (!profissional) return ApiResponse.notFound("Profissional não encontrado");
  return ApiResponse.ok(profissional);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.profissional.findById(id);
  if (!existing) return ApiResponse.notFound("Profissional não encontrado");
  
  const profissional = await repos.profissional.update(id, data);
  return ApiResponse.ok(profissional);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.profissional.findById(id);
  if (!existing) return ApiResponse.notFound("Profissional não encontrado");
  
  await repos.profissional.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });