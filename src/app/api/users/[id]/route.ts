// /api/users/{id} — operações por ID no formato flat
import { NextRequest } from "next/server";
import { createApiHandler, ApiResponse } from "@/lib/api/handler";
import { prisma } from "@/lib/prisma";
import { mergeUser, splitFlatPatch } from "@/lib/api/user-shape";

type Params = { params: Promise<{ id: string }> };

export const GET = createApiHandler(async (_request, { params }) => {
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: { profissional: true, contratante: true },
  });
  if (!user) return ApiResponse.notFound("Usuário não encontrado");
  return ApiResponse.ok(mergeUser(user));
});

export const PUT = createApiHandler(async (request, { params }) => {
  const { id } = await params;
  const patch = await request.json();

  const existing = await prisma.user.findUnique({
    where: { id },
    include: { profissional: true, contratante: true },
  });
  if (!existing) return ApiResponse.notFound("Usuário não encontrado");

  const { userPatch, profPatch, contrPatch } = splitFlatPatch(patch);

  const updated = await prisma.$transaction(async (tx) => {
    if (Object.keys(userPatch).length > 0) {
      await tx.user.update({ where: { id }, data: userPatch });
    }
    if (Object.keys(profPatch).length > 0) {
      if (existing.profissional) {
        await tx.profissional.update({ where: { userId: id }, data: profPatch });
      } else if (existing.role === "profissional") {
        await tx.profissional.create({ data: { userId: id, ...profPatch } as any });
      }
    }
    if (Object.keys(contrPatch).length > 0) {
      if (existing.contratante) {
        await tx.contratante.update({ where: { userId: id }, data: contrPatch });
      } else if (existing.role === "contratante") {
        await tx.contratante.create({ data: { userId: id, ...contrPatch } as any });
      }
    }
    return tx.user.findUnique({
      where: { id },
      include: { profissional: true, contratante: true },
    });
  });

  return ApiResponse.ok(mergeUser(updated!));
});

export const PATCH = PUT;

export const DELETE = createApiHandler(async (_request, { params }) => {
  const { id } = await params;
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return ApiResponse.notFound("Usuário não encontrado");
  // ON DELETE CASCADE remove Profissional/Contratante e dados dependentes
  await prisma.user.delete({ where: { id } });
  return ApiResponse.noContent();
}, { methods: ["GET", "PUT", "PATCH", "DELETE"] });
