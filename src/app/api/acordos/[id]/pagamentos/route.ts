// /api/acordos/{id}/pagamentos — pagamentos de um acordo
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params, repos }) => {
  const { id } = await params;
  const { page, pageSize, orderBy } = getPaginationParams(_request);
  
  const acordo = await repos.acordo.findById(id);
  if (!acordo) return ApiResponse.notFound("Acordo não encontrado");
  
  const result = await repos.pagamento.findManyPaginated({ acordoId: id }, { page, pageSize, orderBy });
  return ApiResponse.ok(result);
});

export const POST = createApiHandler(async (request, { params, repos }) => {
  const { id } = await params;
  const data = await request.json();
  
  const acordo = await repos.acordo.findById(id);
  if (!acordo) return ApiResponse.notFound("Acordo não encontrado");
  
  const pagamento = await repos.pagamento.create({ ...data, acordoId: id });
  return ApiResponse.created(pagamento);
}, { methods: ["GET", "POST"] });