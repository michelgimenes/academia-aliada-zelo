"use client";

// A-10 — Aceite eletrônico (K57 ElectronicAcceptSheet):
// data, hora, origem de rede (simulada), identificador do aparelho, versão do documento,
// resumo criptográfico, código de confirmação de 6 dígitos (demonstração) e
// declaração de que não é certificado digital qualificado.

import * as React from "react";
import { useRouter } from "next/navigation";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, Field, FixedNotice, Input, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataBR, horaBR, nowISO } from "@/lib/utils";
import { hashSimples } from "@/components/aliada-blocos";

export default function AceiteEletronicoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Aceite eletrônico</ScreenTitle>
<Caption className="mt-1.5 mb-6">Seu aceite eletrônico: data, origem de rede, aparelho e código.</Caption>
      <AceiteEletronicoInner />
    </AppShell>
  );
}

function AceiteEletronicoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();
  const router = useRouter();

  const acordo = db.acordos.find((a) => a.id === id && a.profissionalId === me?.id);
  if (!me || !acordo) notFound();

  const [codigo, setCodigo] = React.useState("");
  const [salvando, setSalvando] = React.useState(false);
  const [aparelho, setAparelho] = React.useState("Navegador do aparelho");
  const [codigoSimulado, setCodigoSimulado] = React.useState("");

  React.useEffect(() => {
    const ua = navigator.userAgent;
    if (/android/i.test(ua)) setAparelho("Navegador — Android");
    else if (/iphone|ipad/i.test(ua)) setAparelho("Navegador — iPhone/iPad");
    else if (/windows/i.test(ua)) setAparelho("Navegador — Windows");
    else if (/mac/i.test(ua)) setAparelho("Navegador — macOS");
    else setAparelho("Navegador do aparelho");
    // Demonstração: em produção o código parte do servidor para o telefone confirmado.
    setCodigoSimulado(String(Math.floor(100000 + Math.random() * 900000)));
  }, []);

  const agora = new Date();
  const resumo = hashSimples(
    JSON.stringify({ id: acordo.id, versao: acordo.versao, escopo: acordo.escopo, data: acordo.data, valor: [acordo.valorTotalMin, acordo.valorTotalMax], clausula2: acordo.clausula2Descricao, clausula6: acordo.clausula6Texto })
  );

  const erroCodigo = codigo.length > 0 && !/^\d{6}$/.test(codigo)
    ? "Digite o código de 6 dígitos."
    : codigo.length === 6 && codigoSimulado && codigo !== codigoSimulado
      ? "O código digitado não corresponde ao enviado."
      : undefined;

  const confirmar = () => {
    if (!/^\d{6}$/.test(codigo) || (codigoSimulado && codigo !== codigoSimulado)) return;
    setSalvando(true);
    update("acordos", acordo.id, {
      aceiteProfissional: {
        parte: "profissional",
        dataHora: nowISO(),
        origemRede: "192.168.0.10",
        aparelho,
        versao: `v${acordo.versao}`,
        resumo,
        codigo,
      },
      estado: "confirmado",
    });
    toast.sucesso("Aceite eletrônico registrado nesta versão do acordo.");
    router.push(`/aliada/acordo/${acordo.id}`);
  };

  return (
    <div className="space-y-4">
        <Card highlight="amber" className="space-y-3">
          <CardTitle>Registro do aceite eletrônico</CardTitle>
          <p className="text-sm">Você declara aceitar o acordo digital na versão v{acordo.versao}, gerado a partir da proposta aceita entre você e o contratante.</p>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Data</dt><dd>{dataBR(agora.toISOString())}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Hora</dt><dd>{horaBR(agora.toISOString())}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Origem de rede</dt><dd>192.168.0.10</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Identificador do aparelho</dt><dd className="text-right">{aparelho}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Versão do documento</dt><dd>v{acordo.versao}</dd></div>
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-3"><dt className="text-muted-foreground">Resumo criptográfico</dt><dd className="break-all text-right font-mono text-xs">{resumo}</dd></div>
          </dl>
        </Card>

        <Card className="space-y-3">
          <Field
            label="Código de confirmação"
            help="Em produção, o código é enviado ao telefone confirmado da conta."
            error={erroCodigo}
          >
            <Input
              inputMode="numeric"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              aria-label="Código de confirmação de 6 dígitos"
            />
          </Field>
          <p className="text-sm text-muted-foreground">Código enviado ao telefone confirmado.</p>
          {codigoSimulado && (
            <p className="text-sm text-muted-foreground" role="note">
              Demonstração: nenhum SMS é enviado. Código simulado para esta sessão: <span className="font-mono font-semibold text-foreground">{codigoSimulado}</span>
            </p>
          )}
          <Button className="w-full" onClick={confirmar} loading={salvando} disabled={!/^\d{6}$/.test(codigo)}>
            Registrar meu aceite
          </Button>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Natureza deste meio</CardTitle>
          <p className="text-sm text-muted-foreground">
            Este aceite não é certificado digital qualificado. A força probatória decorre do aceite mútuo deste meio, declarado expressamente pelas partes no próprio documento, em linguagem comum.
          </p>
          <Caption>Os dados acima (data, hora, origem de rede, aparelho, versão e resumo do conteúdo) integram o registro do aceite.</Caption>
        </Card>

        <FixedNotice>
          Qualquer alteração de escopo, data, valor ou condição gera nova versão do acordo e exige novo aceite bilateral das duas partes.
        </FixedNotice>
    </div>
  );
}
