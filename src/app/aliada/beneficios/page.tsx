"use client";

// A-51 — Benefícios incluídos: rota inexistente com o portão do clube fechado
// (404 por ausência estrutural). Cartão Granpaz, botão "Acessar Granpaz" com chave
// de uso único e validade textual (sem contagem animada), quatro estados de
// interface com alternador de demonstração. Zero vocabulário securitário.
import * as React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  FixedNotice,
  ScreenTitle,
  SectionTitle,
  Segmented,
  toast,
} from "@/components/kit";
import { K, TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";

type EstadoClube = "ativo" | "aguardando" | "inativo" | "verificando";

const ROTULO_ESTADO: Record<EstadoClube, string> = {
  ativo: "Ativo",
  aguardando: "Aguardando ativação",
  inativo: "Inativo",
  verificando: "Não foi possível verificar agora",
};

export default function BeneficiosPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();

  const [estado, setEstado] = React.useState<EstadoClube>("ativo");
  const [chave, setChave] = React.useState("");
  const [validade, setValidade] = React.useState("");

  // Interdição estrutural (AD-17): com o portão fechado ou plano não anual,
  // a tela não existe — nem oculta por CSS.
  if (!pro) return null;
  if (db.portaoGranpaz !== "aberto" || pro.plano.id !== "pro_anual") notFound();

  function acessar() {
    const agora = new Date();
    const limite = new Date(agora.getTime() + K.chaveGranpazMin * 60000);
    setChave(`GRZ-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
    setValidade(limite.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    toast.sucesso("Chave de uso único gerada. Ela vale por cinco minutos, uma única utilização.");
  }

  const anual = pro.plano.id === "pro_anual";

  return (
    <div className="space-y-4">
      <ScreenTitle className="mb-6">Benefícios incluídos</ScreenTitle>

      <Card highlight="primary">
        <CardTitle>Clube de benefícios Granpaz</CardTitle>
        <p className="mt-2 text-sm text-foreground">{TXT.portaoClube}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="inline-flex h-8 items-center rounded-full border border-border bg-surface px-3 text-sm font-semibold">
            Estado: {ROTULO_ESTADO[estado]}
          </span>
        </div>
        {estado === "ativo" && anual && (
          <div className="mt-3 space-y-3">
            <Button onClick={acessar}>Acessar Granpaz</Button>
            {chave && (
              <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                <p className="font-semibold">Chave de uso único: {chave}</p>
                <p className="text-muted-foreground">Válida até {validade}. Uso único: uma única utilização dentro do prazo.</p>
              </div>
            )}
            <Caption>
              A abertura acontece na plataforma própria da Granpaz, em nova aba. A adesão, os documentos e o
              atendimento são de responsabilidade exclusiva da Granpaz e de suas parceiras.
            </Caption>
          </div>
        )}
        {estado === "ativo" && !anual && (
          <div className="mt-3 space-y-2">
            <FixedNotice>O clube de benefícios está incluído nas assinaturas anuais. Seu ciclo atual é diferente.</FixedNotice>
            <Caption>Veja os ciclos disponíveis em Minha Assinatura.</Caption>
          </div>
        )}
        {estado === "aguardando" && (
          <Caption className="mt-3">
            A ativação na plataforma da parceira está em curso. O estado aqui reflete apenas o que a parceira devolve.
          </Caption>
        )}
        {estado === "inativo" && (
          <Caption className="mt-3">
            Estado informado pela parceira. Nada na sua conta muda por causa disso: nenhum recurso do aplicativo é
            bloqueado ou alterado.
          </Caption>
        )}
        {estado === "verificando" && (
          <Caption className="mt-3">
            Falha técnica na consulta à parceira. Tente abrir a tela novamente mais tarde; nada no aplicativo é
            bloqueado enquanto isso.
          </Caption>
        )}
      </Card>

      <SectionTitle>Demonstração dos quatro estados</SectionTitle>
      <Card>
        <Caption className="mb-2">
          Alterne entre os quatro estados de interface para conferir o texto de cada condição. Em produção, o estado
          vem da parceira, com consulta de mão única e no máximo uma a cada 24 horas.
        </Caption>
        <Segmented<EstadoClube>
          value={estado}
          onChange={(v) => {
            setEstado(v);
            setChave("");
            setValidade("");
          }}
          options={[
            { value: "ativo", label: "Ativo" },
            { value: "aguardando", label: "Aguardando" },
            { value: "inativo", label: "Inativo" },
            { value: "verificando", label: "Verif. falhou" },
          ]}
        />
      </Card>

      <FixedNotice>
        A consulta à parceira envia apenas um identificador e recebe um estado com a data da última atualização. Nada
        além disso trafega, e a falha da parceira nunca altera plano, agenda ou qualquer função do aplicativo.
      </FixedNotice>
    </div>
  );
}
