// /api/conversas/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const conversa = await repos.conversa.findById(id);
  if (!conversa) return ApiResponse.notFound("Conversa não encontrada");
  return ApiResponse.ok(conversa);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.conversa.findById(id);
  if (!existing) return ApiResponse.notFound("Conversa não encontrada");
  
  const conversa = await repos.conversa.update(id, data);
  return ApiResponse.ok(conversa);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.conversa.findById(id);
  if (!existing) return ApiResponse.notFound("Conversa não encontrada");
  
  await repos.conversa.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });