// /api/acordos/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const acordo = await repos.acordo.findById(id);
  if (!acordo) return ApiResponse.notFound("Acordo não encontrado");
  return ApiResponse.ok(acordo);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.acordo.findById(id);
  if (!existing) return ApiResponse.notFound("Acordo não encontrado");
  
  const acordo = await repos.acordo.update(id, data);
  return ApiResponse.ok(acordo);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.acordo.findById(id);
  if (!existing) return ApiResponse.notFound("Acordo não encontrado");
  
  await repos.acordo.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });