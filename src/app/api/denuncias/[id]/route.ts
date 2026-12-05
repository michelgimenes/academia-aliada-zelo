// /api/denuncias/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const found = await repos.denuncia.findById(id);
  if (!found) return ApiResponse.notFound("Denúncia não encontrada");
  return ApiResponse.ok(found);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  const existing = await repos.denuncia.findById(id);
  if (!existing) return ApiResponse.notFound("Denúncia não encontrada");
  const updated = await repos.denuncia.update(id, data);
  return ApiResponse.ok(updated);
});

export const PATCH = PUT;

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const existing = await repos.denuncia.findById(id);
  if (!existing) return ApiResponse.notFound("Denúncia não encontrada");
  await repos.denuncia.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "PATCH", "DELETE"] });
