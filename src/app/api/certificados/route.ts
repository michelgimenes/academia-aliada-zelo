// /api/certificados — API CRUD do certificado da Academia ALIADA ([2.26.0]/C161).
// O código único de conclusão é um dado canônico: nasce, vive e é validado
// NO BANCO (PostgreSQL via Prisma) — nunca no localStorage do navegador junto com
// os dados de progressão do curso (pedido explícito do produto).
//
//   GET    /api/certificados?profissionalId=…   → lista os certificados da conta
//   GET    /api/certificados?codigo=LV-…        → busca por código (validação)
//   POST   /api/certificados                    → emite (idempotente por conta)
//   PUT    /api/certificados/{codigo}           → atualiza registro existente
//   DELETE /api/certificados/{codigo}           → remove registro (revogação)
//
// A emissão é ÚNICA por conta: se a profissional já tem certificado, o POST
// devolve o registro existente sem gerar novo código nem nova data — reenvio do
// quadro, reimportação de progresso ou dupla requisição não duplicam nada.
// O código é gerado AQUI (servidor), com unicidade conferida no banco.
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizarCodigo, gerarCodigoUnico, formatarCpf } from "@/lib/certificado";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const codigo = url.searchParams.get("codigo");
  const profissionalId = url.searchParams.get("profissionalId");
  try {
    if (codigo) {
      const cert = await prisma.certificado.findUnique({ where: { codigo: normalizarCodigo(codigo) } });
      return NextResponse.json({ certificados: cert ? [cert] : [] });
    }
    if (profissionalId) {
      const lista = await prisma.certificado.findMany({
        where: { profissionalId },
        orderBy: { emitidoEm: "desc" },
      });
      return NextResponse.json({ certificados: lista });
    }
    const lista = await prisma.certificado.findMany({ orderBy: { emitidoEm: "desc" } });
    return NextResponse.json({ certificados: lista });
  } catch {
    // Banco indisponível: resposta factual vazia — a UI exibe estado vazio, nunca erro de aplicação.
    return NextResponse.json({ certificados: [] }, { status: 200 });
  }
}

export async function POST(request: Request) {
  let corpo: Record<string, unknown> | null = null;
  try { corpo = await request.json(); } catch { corpo = null; }
  const profissionalId = String(corpo?.profissionalId ?? "").trim();
  const nomeCompleto = String(corpo?.nomeCompleto ?? "").trim();
  const cpf = String(corpo?.cpf ?? "").trim();
  const curso = String(corpo?.curso ?? "").trim();
  const mediaQuizzes = Number(corpo?.mediaQuizzes);
  const pctAcertos = Math.round(Number(corpo?.pctAcertos));
  const dataConclusao = String(corpo?.dataConclusao ?? "").trim();

  if (!profissionalId || !nomeCompleto || !cpf || !curso ||
    !Number.isFinite(mediaQuizzes) || !Number.isFinite(pctAcertos) ||
    isNaN(new Date(dataConclusao).getTime())) {
    return NextResponse.json({ erro: "Dados incompletos para emissão do certificado." }, { status: 400 });
  }

  try {
    // Emissão única por conta: registro existente é devolvido intacto.
    const existente = await prisma.certificado.findUnique({ where: { profissionalId } });
    if (existente) return NextResponse.json({ certificado: existente, jaEmitido: true });

    // Código único gerado no SERVIDOR, com unicidade conferida no banco
    // (alfabeto sem I/O/0/1 — seguro para ler, ditar e digitar).
    let codigo = "";
    for (let tentativa = 0; tentativa < 60; tentativa++) {
      const candidato = gerarCodigoUnico();
      const colisao = await prisma.certificado.findUnique({ where: { codigo: candidato } });
      if (!colisao) { codigo = candidato; break; }
    }
    if (!codigo) {
      return NextResponse.json({ erro: "Não foi possível gerar um código único agora." }, { status: 503 });
    }
    const cert = await prisma.certificado.create({
      data: {
        codigo,
        profissionalId,
        nomeCompleto,
        cpf: formatarCpf(cpf), // armazenado formatado 000.000.000-00 (exibição)
        curso,
        mediaQuizzes: Math.round(mediaQuizzes * 10) / 10,
        pctAcertos,
        dataConclusao: new Date(dataConclusao),
      },
    });
    return NextResponse.json({ certificado: cert }, { status: 201 });
  } catch {
    return NextResponse.json({ erro: "Registro do certificado indisponível neste momento." }, { status: 503 });
  }
}