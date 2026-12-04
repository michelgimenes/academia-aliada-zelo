// /api/favoritos/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const favorito = await repos.favorito.findById(id);
  if (!favorito) return ApiResponse.notFound("Favorito não encontrado");
  return ApiResponse.ok(favorito);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.favorito.findById(id);
  if (!existing) return ApiResponse.notFound("Favorito não encontrado");
  
  await repos.favorito.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "DELETE"] });