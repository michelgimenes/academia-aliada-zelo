// /api/certificados/{codigo} — leitura, atualização e revogação por código
// ([2.26.0]/C161). O GET é a via da VALIDAÇÃO ONLINE pública
// (/publica/validar-certificado): sem sessão, qualquer pessoa consulta o código
// único impresso no certificado — a única forma de validação (sem QR Code).
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizarCodigo } from "@/lib/certificado";

type Params = { params: Promise<{ codigo: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { codigo } = await params;
  try {
    const cert = await prisma.certificado.findUnique({ where: { codigo: normalizarCodigo(codigo) } });
    return NextResponse.json({ certificado: cert ?? null });
  } catch {
    return NextResponse.json({ certificado: null });
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { codigo } = await params;
  let corpo: Record<string, unknown> | null = null;
  try { corpo = await request.json(); } catch { corpo = null; }
  const c = corpo ?? {};
  const dados: Record<string, unknown> = {};
  if (typeof c.nomeCompleto === "string" && c.nomeCompleto.trim()) dados.nomeCompleto = c.nomeCompleto.trim();
  if (typeof c.cpf === "string" && c.cpf.trim()) dados.cpf = c.cpf.trim();
  if (typeof c.curso === "string" && c.curso.trim()) dados.curso = c.curso.trim();
  if (Number.isFinite(Number(c.mediaQuizzes))) dados.mediaQuizzes = Math.round(Number(c.mediaQuizzes) * 10) / 10;
  if (Number.isFinite(Number(c.pctAcertos))) dados.pctAcertos = Math.round(Number(c.pctAcertos));
  if (typeof c.dataConclusao === "string" && !isNaN(new Date(c.dataConclusao).getTime())) {
    dados.dataConclusao = new Date(c.dataConclusao);
  }
  if (Object.keys(dados).length === 0) {
    return NextResponse.json({ erro: "Nada para atualizar." }, { status: 400 });
  }
  try {
    const cert = await prisma.certificado.update({ where: { codigo: normalizarCodigo(codigo) }, data: dados });
    return NextResponse.json({ certificado: cert });
  } catch {
    return NextResponse.json({ erro: "Certificado não encontrado." }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { codigo } = await params;
  try {
    await prisma.certificado.delete({ where: { codigo: normalizarCodigo(codigo) } });
    return NextResponse.json({ removido: true });
  } catch {
    return NextResponse.json({ removido: false, erro: "Certificado não encontrado." }, { status: 404 });
  }
}
