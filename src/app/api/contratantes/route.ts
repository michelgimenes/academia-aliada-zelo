// /api/contratantes — CRUD de contratantes
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  
  const result = await repos.contratante.findManyPaginated({}, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const contratante = await repos.contratante.create(data);
  return ApiResponse.created(contratante);
}, { methods: ["GET", "POST"] });