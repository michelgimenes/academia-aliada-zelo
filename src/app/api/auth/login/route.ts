// /api/auth/login — autenticação contra o PostgreSQL
// Valida e-mail + senha no servidor (fonte canônica). Retorna o usuário no
// formato flat usado pelo cliente, permitindo também entrada demo em produção.
// NOTA: senhas de demonstração permanecem em texto plano (política atual do
// projeto demo); migração para hash (bcrypt/argon2) fica como follow-up.
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";
import { prisma } from "@/lib/prisma";
import { mergeUser } from "@/lib/api/user-shape";

export const POST = createApiHandler(async (request) => {
  const { email, senha } = await request.json();

  if (!email || !senha) {
    return ApiResponse.badRequest("Informe e-mail e senha.");
  }

  const user = await prisma.user.findUnique({
    where: { email: String(email).toLowerCase().trim() },
    include: { profissional: true, contratante: true },
  });

  if (!user || user.senha !== senha) {
    return ApiResponse.unauthorized("E-mail ou senha incorretos.");
  }

  if (user.bloqueadoAte && new Date(user.bloqueadoAte).getTime() > Date.now()) {
    return ApiResponse.forbidden(
      "Conta bloqueada temporariamente após falhas de acesso. Tente novamente mais tarde."
    );
  }

  return ApiResponse.ok({ ok: true, user: mergeUser(user) });
}, { methods: ["POST"] });
