"use client";

// /publica/validar-certificado — Validação online do certificado da Academia
// ALIADA ([2.25.0]/C158; via API CRUD — [2.26.0]/C161). Página pública, sem
// sessão: qualquer pessoa informa o código único de verificação impresso no
// certificado (formato LV-2026-XXXXXX) e a página consulta a API
// (/api/certificados/{codigo}, banco PostgreSQL) confirmando a emissão com os dados
// do documento (nome completo, curso, data de conclusão, aproveitamento e o CPF
// mascarado). Esta é a ÚNICA via de validação — sem QR Code. Consulta tolerante:
// código inexistente, malformado ou API indisponível recebem mensagem factual,
// nunca erro de aplicação.
import * as React from "react";
import Link from "next/link";
import { PublicShell } from "@/components/shell";
import { Button, Caption, Card, CardTitle, Input, ScreenTitle } from "@/components/kit";
import { cpfMascarado, formatarDataBr, normalizarCodigo, validarCertificadoPorCodigo, type CertPublico } from "@/lib/certificado";
import { BadgeCheck, SearchX, ShieldCheck } from "lucide-react";

export default function ValidarCertificadoPage() {
  return (
    <PublicShell>
      <Conteudo />
    </PublicShell>
  );
}

function Conteudo() {
  const [codigo, setCodigo] = React.useState("");
  const [resultado, setResultado] = React.useState<{ status: "valido" | "invalido"; cert?: CertPublico } | null>(null);
  const [tentado, setTentado] = React.useState("");
  const [consultando, setConsultando] = React.useState(false);

  // [2.26.0]/C161 — a validação consulta a API (banco canônico); o registro não
  // vive no navegador. Falha de rede = mensagem factual, como código inexistente.
  const validar = async (e: React.FormEvent) => {
    e.preventDefault();
    const alvo = normalizarCodigo(codigo);
    setTentado(alvo);
    setConsultando(true);
    try {
      const cert = await validarCertificadoPorCodigo(alvo);
      setResultado(cert ? { status: "valido", cert } : { status: "invalido" });
    } finally {
      setConsultando(false);
    }
  };

  return (
    <div className="space-y-4">
      <ScreenTitle>Validar certificado</ScreenTitle>
      <Caption className="mt-1.5 mb-6">
        Confirme a autenticidade de um certificado emitido pela Academia ALIADA
        (formação Limpeza Visionária) pelo código único de verificação.
      </Caption>

      <Card className="p-4">
        <form onSubmit={validar} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="codigo-certificado" className="mb-1.5 block text-sm font-semibold">
              Código de verificação
            </label>
            <Input
              id="codigo-certificado"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Ex.: LV-2026-AB3D9K"
              autoCapitalize="characters"
              autoComplete="off"
              className="font-mono uppercase"
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              O código está impresso no certificado, junto à data de conclusão.
            </p>
          </div>
          <Button type="submit" className="sm:w-auto" disabled={consultando}>{consultando ? "Consultando…" : "Validar"}</Button>
        </form>
      </Card>

      {resultado?.status === "valido" && resultado.cert && (
        <Card className="border-success-forte p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success-forte text-white" aria-hidden>
              <BadgeCheck className="h-5 w-5" strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1">
              <CardTitle className="flex flex-wrap items-center gap-2">
                Certificado válido
                <span className="inline-flex items-center gap-1 rounded-full bg-success-forte px-2 py-0.5 text-xs font-semibold text-white">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Autêntico
                </span>
              </CardTitle>
              <p className="mt-2 text-sm">
                O código <span className="font-mono font-bold">{resultado.cert.codigo}</span> corresponde
                a um certificado emitido pela Academia ALIADA.
              </p>
              <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nome completo</dt>
                  <dd className="font-semibold">{resultado.cert.nomeCompleto}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">CPF</dt>
                  <dd>{cpfMascarado(resultado.cert.cpf)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Curso</dt>
                  <dd>{resultado.cert.curso}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Data de conclusão</dt>
                  <dd>{formatarDataBr(resultado.cert.dataConclusao)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Aproveitamento</dt>
                  <dd>
                    média {String(resultado.cert.mediaQuizzes).replace(".", ",")} de 10
                    ({resultado.cert.pctAcertos}% de acertos)
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-muted-foreground">
                Por privacidade, o CPF aparece mascarado na validação pública.
              </p>
            </div>
          </div>
        </Card>
      )}

      {resultado?.status === "invalido" && (
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground" aria-hidden>
              <SearchX className="h-5 w-5" strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1">
              <CardTitle>Certificado não encontrado.</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                Nenhum certificado emitido pela Academia ALIADA corresponde ao código
                <span className="mx-1 font-mono font-semibold">{tentado || "—"}</span>.
                Confira o código impresso no documento (letras maiúsculas, sem espaços)
                e tente novamente. Este serviço confirma apenas certificados emitidos
                pela Academia ALIADA — nenhum outro documento.
              </p>
            </div>
          </div>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        Concluiu a formação? O certificado e o código ficam disponíveis na área logada,
        na página <Link href="/aliada/certificado" className="font-semibold text-primary-texto underline underline-offset-2">Certificado de conclusão</Link>.
      </p>
    </div>
  );
}
