// /api/carteira/{id} — operações por ID
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const cliente = await repos.carteira.findById(id);
  if (!cliente) return ApiResponse.notFound("Cliente não encontrado");
  return ApiResponse.ok(cliente);
});

export const PUT = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const existing = await repos.carteira.findById(id);
  if (!existing) return ApiResponse.notFound("Cliente não encontrado");
  
  const cliente = await repos.carteira.update(id, data);
  return ApiResponse.ok(cliente);
});

export const DELETE = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  
  const existing = await repos.carteira.findById(id);
  if (!existing) return ApiResponse.notFound("Cliente não encontrado");
  
  await repos.carteira.delete(id);
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "DELETE"] });