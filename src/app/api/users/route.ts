// /api/users — coleção canônica de usuários no PostgreSQL
// Retorna o formato "flat" usado pelo cliente (User do types.ts): os campos
// de perfil (profissional/contratante) vêm mesclados na raiz do objeto, como
// no seed canônico — preserva a compatibilidade de todas as páginas.
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse, getPaginationParams } from "@/lib/api/handler";
import { prisma } from "@/lib/prisma";
import { USER_FIELDS, PROF_FIELDS, CONTR_FIELDS, mergeUser } from "@/lib/api/user-shape";

export const GET = createApiHandler(async (request) => {
  const { page, pageSize, orderBy } = getPaginationParams(request);
  const params = new URL(request.url).searchParams;

  const where: any = {};
  if (params.get("role")) where.role = params.get("role");
  if (params.get("search")) {
    where.OR = [
      { nomeCompleto: { contains: params.get("search")!, mode: "insensitive" } },
      { nomeExibicao: { contains: params.get("search")!, mode: "insensitive" } },
      { email: { contains: params.get("search")!, mode: "insensitive" } },
    ];
  }

  const skip = (page - 1) * pageSize;
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: { profissional: true, contratante: true },
      skip,
      take: pageSize,
      orderBy: orderBy ?? { criadoEm: "asc" },
    }),
    prisma.user.count({ where }),
  ]);

  return ApiResponse.ok({
    data: users.map((u) => mergeUser(u)),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
});

export const POST = createApiHandler(async (request) => {
  const payload = await request.json();

  const userFields: any = {};
  for (const f of USER_FIELDS) {
    if (payload[f] !== undefined) userFields[f] = payload[f];
  }
  if (!userFields.role || !userFields.email || !userFields.cpf) {
    return ApiResponse.badRequest("Campos obrigatórios ausentes: role, email, cpf");
  }
  if (userFields.termos === undefined) userFields.termos = {};

  const role = userFields.role;

  if (role === "profissional") {
    const profFields: any = {};
    for (const f of PROF_FIELDS) if (payload[f] !== undefined) profFields[f] = payload[f];
    // Defaults dos campos obrigatórios do modelo Profissional
    profFields.descricao = profFields.descricao ?? "";
    profFields.experiencia = profFields.experiencia ?? 0;
    profFields.servicos = profFields.servicos ?? {};
    profFields.capacidades = profFields.capacidades ?? {};
    profFields.limites = profFields.limites ?? {};
    profFields.insumos = profFields.insumos ?? {};
    profFields.animais = profFields.animais ?? "livre";
    profFields.tiposPiso = profFields.tiposPiso ?? [];
    profFields.area = profFields.area ?? {};
    profFields.agenda = profFields.agenda ?? {};
    profFields.faixas = profFields.faixas ?? [];
    profFields.pagamento = profFields.pagamento ?? {};
    profFields.politicaCancelamento = profFields.politicaCancelamento ?? "Combinado entre as partes.";
    profFields.conferencia = profFields.conferencia ?? "nao_conferida";
    profFields.nivel = profFields.nivel ?? 1;
    profFields.plano = profFields.plano ?? { id: "livre" };
    profFields.notificacoesPrefs = profFields.notificacoesPrefs ?? {};

    const created = await prisma.user.create({
      data: { ...userFields, profissional: { create: { id: userFields.id, ...profFields } } },
      include: { profissional: true, contratante: true },
    });
    return ApiResponse.created(mergeUser(created));
  }

  if (role === "contratante") {
    const contrFields: any = {};
    for (const f of CONTR_FIELDS) if (payload[f] !== undefined) contrFields[f] = payload[f];
    contrFields.formaPagamentoHabitual = contrFields.formaPagamentoHabitual ?? "Pix";
    contrFields.insumosPref = contrFields.insumosPref ?? "contratante";
    contrFields.convivenciaCriancaIdoso = contrFields.convivenciaCriancaIdoso ?? false;

    const created = await prisma.user.create({
      data: { ...userFields, contratante: { create: { id: userFields.id, ...contrFields } } },
      include: { profissional: true, contratante: true },
    });
    return ApiResponse.created(mergeUser(created));
  }

  const created = await prisma.user.create({
    data: userFields,
    include: { profissional: true, contratante: true },
  });
  return ApiResponse.created(mergeUser(created));
});
