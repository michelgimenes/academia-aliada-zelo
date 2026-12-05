// /api/consulta-registro-protegido — CRUD de consultaRegistro (PostgreSQL via Prisma)
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

export const GET = createApiHandler(async (request, { repos }) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;
  const where: any = {};

  const result = await repos.consultaRegistro.findManyPaginated(where, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { repos }) => {
  const data = await request.json();
  const created = await repos.consultaRegistro.create(data);
  return ApiResponse.created(created);
}, { methods: ["GET", "POST"] });
