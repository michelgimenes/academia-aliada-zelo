// /api/dispositivos/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const found = await repos.dispositivo.findById(id);
  if (!found) return ApiResponse.notFound("Dispositivo não encontrado");
  return ApiResponse.ok(found);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  const existing = await repos.dispositivo.findById(id);
  if (!existing) return ApiResponse.notFound("Dispositivo não encontrado");
  const updated = await repos.dispositivo.update(id, data);
  return ApiResponse.ok(updated);
});

export const PATCH = PUT;

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const existing = await repos.dispositivo.findById(id);
  if (!existing) return ApiResponse.notFound("Dispositivo não encontrado");
  await repos.dispositivo.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "PATCH", "DELETE"] });
