// API Handler — ALIADA · ZELO
// Wrapper padronizado para API Routes usando repositórios.

import { NextRequest, NextResponse } from "next/server";
import { getRepositories } from "@/lib/repositories/server";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

// Converte strings ISO (completas ou apenas data) em Date antes de chegar ao
// Prisma — o cliente envia datas como texto e o schema usa DateTime.
const ISO_FULL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z?$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseDates(value: unknown): unknown {
  if (typeof value === "string") {
    if (ISO_FULL.test(value) || ISO_DATE.test(value)) {
      const dt = new Date(value);
      return isNaN(dt.getTime()) ? value : dt;
    }
    return value;
  }
  if (Array.isArray(value)) return value.map(parseDates);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = parseDates(v);
    }
    return out;
  }
  return value;
}

export interface ApiHandlerOptions {
  methods?: HttpMethod[];
  requireAuth?: boolean;
  requireAdmin?: boolean;
}

export type ApiHandler = (
  request: NextRequest,
  context: { params: Promise<Record<string, string>>; repos: ReturnType<typeof getRepositories> }
) => Promise<NextResponse>;

export function createApiHandler(
  handler: ApiHandler,
  options: ApiHandlerOptions = {}
) {
  const allowedMethods = options.methods ?? ["GET", "POST", "PUT", "PATCH", "DELETE"];

  return async function apiRoute(
    request: NextRequest,
    context: { params: Promise<Record<string, string>> }
  ) {
    // Verificar método
    if (!allowedMethods.includes(request.method as HttpMethod)) {
      return NextResponse.json(
        { erro: `Método ${request.method} não permitido` },
        { status: 405, headers: { Allow: allowedMethods.join(", ") } }
      );
    }

    // Injetar repositórios
    const repos = getRepositories();
    const params = await context.params;

    // Transparente: request.json() revive strings ISO → Date para o Prisma
    const requestComDatas = Object.create(request);
    requestComDatas.json = async () => parseDates(await request.json());

    try {
      return await handler(requestComDatas, { params, repos });
    } catch (error) {
      console.error(`[API Error] ${request.method} ${request.url}:`, error);
      return NextResponse.json(
        { erro: "Erro interno do servidor" },
        { status: 500 }
      );
    }
  };
}

// Helpers para respostas padronizadas
export const ApiResponse = {
  ok: <T>(data: T, status = 200) => NextResponse.json(data, { status }),
  created: <T>(data: T) => NextResponse.json(data, { status: 201 }),
  noContent: () => new NextResponse(null, { status: 204 }),
  badRequest: (message: string) => NextResponse.json({ erro: message }, { status: 400 }),
  unauthorized: (message = "Não autorizado") => NextResponse.json({ erro: message }, { status: 401 }),
  forbidden: (message = "Acesso negado") => NextResponse.json({ erro: message }, { status: 403 }),
  notFound: (message = "Não encontrado") => NextResponse.json({ erro: message }, { status: 404 }),
  conflict: (message: string) => NextResponse.json({ erro: message }, { status: 409 }),
  serverError: (message: string) => NextResponse.json({ erro: message }, { status: 500 }),
  serviceUnavailable: (message: string) => NextResponse.json({ erro: message }, { status: 503 }),
};

// Validação de query params
export function getQueryParams(request: NextRequest) {
  const url = new URL(request.url);
  const params: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return params;
}

// Paginação padrão
export function getPaginationParams(request: NextRequest) {
  const params = getQueryParams(request);
  return {
    page: Math.max(1, parseInt(params.page ?? "1", 10)),
    pageSize: Math.min(100, Math.max(1, parseInt(params.pageSize ?? "20", 10))),
    orderBy: params.orderBy ? JSON.parse(params.orderBy) : undefined,
  };
}