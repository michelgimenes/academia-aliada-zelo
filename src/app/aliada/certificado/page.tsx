"use client";

// /aliada/certificado — Certificado de conclusão da Academia ALIADA
// ([2.25.0]/C158; dados via API CRUD — [2.26.0]/C161). Página formal do
// certificado emitido pela conclusão da formação Limpeza Visionária: nome
// completo, CPF, código de verificação único, data de conclusão e média — com o
// botão de download em PDF (jsPDF, A4 paisagem, gerado no próprio aparelho;
// nada é enviado para a internet). O registro vem do BANCO pela API
// (/api/certificados?profissionalId=…) — não é dado local. O certificado é
// emitido dentro do curso (página de parabéns da Academia); esta tela é o
// documento formal, acessível pelo item "Certificado da Academia" do menu
// (sempre presente; sem emissão mostra o estado factual).
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { Button, Caption, Card, CardTitle, ScreenTitle, SectionTitle } from "@/components/kit";
import { useProfissionalAtual } from "@/lib/store";
import { formatarCpf, formatarDataBr, listarCertificados, type CertPublico } from "@/lib/certificado";
import { Award, Download, GraduationCap } from "lucide-react";

export default function CertificadoPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();
  // [2.26.0]/C161 — o registro vem do banco pela API CRUD; nada de base local.
  const [cert, setCert] = React.useState<CertPublico | null | undefined>(undefined); // undefined = carregando
  const [gerando, setGerando] = React.useState(false);

  React.useEffect(() => {
    if (!pro) return;
    let vivo = true;
    listarCertificados(pro.id).then((lista) => {
      if (vivo) setCert(lista[0] ?? null);
    });
    return () => { vivo = false; };
  }, [pro]);

  if (!pro || cert === undefined) {
    return (
      <div className="space-y-4">
        <ScreenTitle>Certificado de conclusão</ScreenTitle>
        <Caption className="mt-1.5 mb-6">
          Emitido automaticamente ao concluir a formação dentro dos critérios oficiais.
        </Caption>
        <Card className="p-6">
          <div className="mx-auto h-12 w-12 animate-pulse rounded-lg bg-muted" aria-hidden />
          <p className="mt-3 text-center text-sm text-muted-foreground">Consultando o registro do certificado…</p>
        </Card>
      </div>
    );
  }

  if (!cert) {
    return (
      <div className="space-y-4">
        <ScreenTitle>Certificado de conclusão</ScreenTitle>
        <Caption className="mt-1.5 mb-6">
          Emitido automaticamente ao concluir a formação dentro dos critérios oficiais.
        </Caption>
        <Card className="p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary-soft text-primary" aria-hidden>
            <GraduationCap className="h-6 w-6" strokeWidth={1.5} />
          </span>
          <CardTitle className="mt-3">Nenhum certificado emitido ainda.</CardTitle>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Conclua a formação na Academia — todos os tópicos lidos, flashcards virados,
            simuladores resolvidos e os quizzes com no mínimo 90% de acertos e média acima
            de 7 — para receber o certificado com código único de verificação.
          </p>
          <Link href="/aliada/academia" className="mt-4 inline-block">
            <Button variant="secondary">Abrir a Academia</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const baixarPdf = async () => {
    setGerando(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const W = 297, H = 210;
      const VIOLETA: [number, number, number] = [107, 76, 154];
      const AMBAR: [number, number, number] = [232, 184, 106];
      const INK: [number, number, number] = [30, 21, 42];
      const CINZA: [number, number, number] = [111, 98, 118];

      // Moldura dupla — violeta sólida externa, âmbar interna (marca v2.0, sem degradê)
      doc.setDrawColor(...VIOLETA); doc.setLineWidth(1.6); doc.rect(8, 8, W - 16, H - 16);
      doc.setDrawColor(...AMBAR); doc.setLineWidth(0.5); doc.rect(12, 12, W - 24, H - 24);

      doc.setTextColor(...VIOLETA);
      doc.setFont("helvetica", "bold"); doc.setFontSize(13);
      doc.text("ALIADA  ·  ACADEMIA", W / 2, 30, { align: "center" });

      doc.setTextColor(...INK);
      doc.setFontSize(27);
      doc.text("Certificado de Conclusão", W / 2, 46, { align: "center" });

      doc.setTextColor(...CINZA); doc.setFont("helvetica", "normal"); doc.setFontSize(11.5);
      doc.text("Certificamos que", W / 2, 62, { align: "center" });

      doc.setTextColor(...INK); doc.setFont("helvetica", "bold"); doc.setFontSize(20);
      doc.text(cert.nomeCompleto, W / 2, 74, { align: "center" });

      doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(...CINZA);
      doc.text("CPF " + formatarCpf(cert.cpf), W / 2, 82, { align: "center" });

      doc.setTextColor(...INK); doc.setFontSize(11.5);
      const corpo = doc.splitTextToSize(
        "concluiu com aproveitamento a formação " + cert.curso +
        " — 7 módulos e 37 tópicos com leitura, flashcards, simuladores de cenário e quizzes avaliativos completos.",
        200,
      );
      doc.text(corpo, W / 2, 95, { align: "center" });

      doc.setFontSize(11);
      doc.text(
        `Aproveitamento: média ${String(cert.mediaQuizzes).replace(".", ",")} de 10 (${cert.pctAcertos}% de acertos nas questões)`,
        W / 2, 111, { align: "center" },
      );

      // Linhas de assinatura + dados centrais
      doc.setDrawColor(...AMBAR); doc.setLineWidth(0.4);
      doc.line(40, 128, 150, 128); doc.line(W - 150, 128, W - 40, 128);

      doc.setFontSize(10.5); doc.setTextColor(...CINZA); doc.setFont("helvetica", "normal");
      doc.text("Data de conclusão", 62, 140, { align: "center" });
      doc.text("Código de verificação", W - 62, 140, { align: "center" });
      doc.setTextColor(...INK); doc.setFont("helvetica", "bold"); doc.setFontSize(12.5);
      doc.text(formatarDataBr(cert.dataConclusao), 62, 148, { align: "center" });
      doc.text(cert.codigo, W - 62, 148, { align: "center" });

      // Selo da Academia (direita)
      doc.setDrawColor(...VIOLETA); doc.setLineWidth(0.8);
      doc.roundedRect(W - 52, 158, 34, 24, 3, 3);
      doc.setTextColor(...VIOLETA); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
      doc.text("ALIADA", W - 35, 167, { align: "center" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.5);
      doc.text("Formação Limpeza Visionária", W - 35, 172, { align: "center" });
      doc.text("Academia ALIADA", W - 35, 176, { align: "center" });

      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...CINZA);
      doc.text(
        "Validação online: informe o código de verificação na página pública \u201cValidar certificado\u201d da ALIADA.",
        W / 2, 193, { align: "center" },
      );

      doc.save(`certificado-limpeza-visionaria-${cert.codigo}.pdf`);
    } finally {
      setGerando(false);
    }
  };

  return (
    <div className="space-y-4">
      <ScreenTitle>Certificado de conclusão</ScreenTitle>
      <Caption className="mt-1.5 mb-6">
        Documento formal da formação Limpeza Visionária — o código de verificação permite
        validar o certificado na página pública da ALIADA.
      </Caption>

      {/* Prévia do documento — a mesma composição gerada no PDF (A4 paisagem) */}
      <div className="rounded-xl border-2 border-primary p-1.5" role="img" aria-label={`Certificado de ${cert.nomeCompleto}, código ${cert.codigo}`}>
        <div className="rounded-lg border border-amber p-6 text-center md:p-8">
          <p className="font-heading text-sm font-bold tracking-wide text-primary-texto">ALIADA · ACADEMIA</p>
          <h2 className="mt-3 font-heading text-2xl font-bold md:text-3xl">Certificado de Conclusão</h2>
          <p className="mt-4 text-sm text-muted-foreground">Certificamos que</p>
          <p className="mt-1 font-heading text-xl font-bold md:text-2xl">{cert.nomeCompleto}</p>
          <p className="mt-1 text-sm text-muted-foreground">CPF {formatarCpf(cert.cpf)}</p>
          <p className="mx-auto mt-4 max-w-xl text-sm">
            concluiu com aproveitamento a formação <strong>{cert.curso}</strong> — 7 módulos e
            37 tópicos com leitura, flashcards, simuladores de cenário e quizzes avaliativos completos.
          </p>
          <p className="mt-2 text-sm">
            Aproveitamento: média <strong>{String(cert.mediaQuizzes).replace(".", ",")}</strong> de 10
            ({cert.pctAcertos}% de acertos nas questões)
          </p>
          <div className="mx-auto mt-6 grid max-w-lg grid-cols-2 gap-4">
            <div className="border-t border-amber pt-3">
              <p className="text-xs text-muted-foreground">Data de conclusão</p>
              <p className="font-heading text-base font-bold">{formatarDataBr(cert.dataConclusao)}</p>
            </div>
            <div className="border-t border-amber pt-3">
              <p className="text-xs text-muted-foreground">Código de verificação</p>
              <p className="font-heading text-base font-bold tracking-wider text-primary-texto">{cert.codigo}</p>
            </div>
          </div>
        </div>
      </div>

      <SectionTitle className="pt-2">Dados do certificado</SectionTitle>
      <Card className="p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary" aria-hidden>
            <Award className="h-5 w-5" strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <p><span className="font-semibold">Curso:</span> {cert.curso}</p>
            <p className="mt-1"><span className="font-semibold">Código de verificação:</span> <span className="font-mono font-bold text-primary-texto">{cert.codigo}</span></p>
            <p className="mt-1"><span className="font-semibold">Emitido em:</span> {formatarDataBr(cert.emitidoEm)}</p>
            <p className="mt-1 text-muted-foreground">
              A emissão também registrou a promoção do seu cadastro para o Nível 3 — Destaque Premium.
            </p>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={baixarPdf} disabled={gerando}>
          <Download className="h-5 w-5" aria-hidden strokeWidth={1.5} />
          {gerando ? "Gerando PDF…" : "Baixar certificado em PDF"}
        </Button>
        <Link href="/aliada/academia">
          <Button variant="secondary">Voltar à Academia</Button>
        </Link>
      </div>
      <p className="text-xs text-muted-foreground">
        O PDF é gerado no próprio aparelho (A4 paisagem) — nada é enviado para a internet.
        Qualquer pessoa pode confirmar este certificado na página pública
        <Link href="/publica/validar-certificado" className="ml-1 font-semibold text-primary-texto underline underline-offset-2">
          Validar certificado
        </Link>
        , informando o código de verificação.
      </p>
    </div>
  );
}
