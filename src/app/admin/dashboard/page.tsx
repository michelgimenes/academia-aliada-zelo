"use client";

// AD-03 — Painel do administrador: cards-resumo por área + link rápido por grupo.
// Zero dado individual de prontidão; zero dado de profissional desagregado.
import * as React from "react";
import Link from "next/link";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { Badge, Button, Card, CardTitle, FixedNotice, ScreenTitle, SectionTitle, WarningCard, Caption } from "@/components/kit";
import { useApp } from "@/lib/store";
import { verificarAcessoAdmin } from "@/components/shell";
import { K } from "@/lib/constants";

function CardResumo({ titulo, valor, descricao, href, rotuloAcao }: { titulo: string; valor: string; descricao?: string; href?: string; rotuloAcao?: string }) {
  return (
    <Card className="flex flex-col justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{titulo}</p>
        <p className="mt-1 font-heading text-3xl font-bold">{valor}</p>
        {descricao && <p className="mt-1 text-sm text-muted-foreground">{descricao}</p>}
      </div>
      {href && (
        <Link href={href} className="inline-block">
          <Button variant="secondary" size="sm" className="min-h-[44px]">{rotuloAcao ?? "Abrir"}</Button>
        </Link>
      )}
    </Card>
  );
}

function PainelAdmin() {
  const db = useApp((s) => s.db);
  const admin = useAdminAtual();
  const papel = admin?.papel ?? "";

  const confEmAnalise = db.filaConferencia.filter((i) => i.estado === "em_analise").length;
  const licEmAnalise = db.filaLicencas.filter((i) => i.estado === "em_analise").length;
  const denunciasEmApuracao = db.denuncias.filter((d) => d.estado === "em_apuracao").length;
  const incidentesAbertos = db.incidentes.filter((i) => i.estado === "aberto").length;
  const mensagensAbertas = db.faleConosco.filter((m) => m.estado !== "respondida").length;

  const porPlano = {
    livre: db.profissionais.filter((p) => p.plano.id === "livre").length,
    mensal: db.profissionais.filter((p) => p.plano.id === "pro_mensal").length,
    anual: db.profissionais.filter((p) => p.plano.id === "pro_anual").length,
  };
  const pagantes = porPlano.mensal + porPlano.anual;
  const participacaoAnual = pagantes > 0 ? Math.round((porPlano.anual / pagantes) * 1000) / 10 : 0;
  const acimaAlerta = participacaoAnual >= K.participacaoAnualAlerta;
  const acimaTeto = participacaoAnual >= K.participacaoAnualTeto;

  const grupos: { grupo: string; itens: { href: string; label: string }[] }[] = [
    { grupo: "Fila humana", itens: [
      { href: "/admin/filas/conferencia", label: "Conferência documental" },
      { href: "/admin/filas/licencas", label: "Licenças reguladas" },
    ]},
    { grupo: "Moderação", itens: [
      { href: "/admin/moderacao/denuncias", label: "Denúncias" },
      { href: "/admin/moderacao/avaliacoes", label: "Avaliações e recomendações" },
    ]},
    { grupo: "Atendimento", itens: [
      { href: "/admin/atendimento", label: "Fale Conosco e triagem" },
    ]},
    { grupo: "Catálogo e busca", itens: [
      { href: "/admin/catalogo", label: "Catálogo de serviços" },
      { href: "/admin/coeficientes", label: "Coeficientes de tempo" },
      { href: "/admin/pesos", label: "Pesos de ordenação" },
      { href: "/admin/auditoria-ordenacao", label: "Auditoria de ordenação" },
    ]},
    { grupo: "Comercial", itens: [
      { href: "/admin/planos", label: "Planos e cupons" },
      { href: "/admin/planos/portao", label: "Portão do benefício externo" },
      { href: "/admin/financeiro", label: "Financeiro" },
    ]},
    { grupo: "Conformidade", itens: [
      { href: "/admin/cache", label: "Cache e invalidação" },
      { href: "/admin/autonomia-agregado", label: "Autonomia — agregado" },
      { href: "/admin/trilha", label: "Trilha de ações" },
      { href: "/admin/incidentes", label: "Incidentes" },
      { href: "/admin/registro-protegido", label: "Registro protegido" },
      { href: "/admin/demanda-reprimida", label: "Demanda reprimida" },
    ]},
    { grupo: "Operação", itens: [
      { href: "/admin/mural", label: "Mural" },
      { href: "/admin/nivel-destaque", label: "Nível de destaque" },
      { href: "/admin/administradores", label: "Administradores" },
    ]},
  ];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Painel administrativo</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          {admin ? `${admin.nome} · ${admin.papel}` : "—"} · resumo por área, sem dado individual de prontidão.
        </Caption>
      </div>

      <section aria-label="Resumo por área" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardResumo
          titulo="Fila humana"
          valor={String(confEmAnalise + licEmAnalise)}
          descricao={`${confEmAnalise} em conferência documental · ${licEmAnalise} em licenças reguladas`}
          href="/admin/filas/conferencia"
        />
        <CardResumo
          titulo="Denúncias em apuração"
          valor={String(denunciasEmApuracao)}
          descricao="Resposta em até 24 horas úteis"
          href="/admin/moderacao/denuncias"
        />
        <CardResumo
          titulo="Incidentes abertos"
          valor={String(incidentesAbertos)}
          descricao="Publicação bloqueada até a correção"
          href="/admin/incidentes"
        />
        <CardResumo
          titulo="Assinantes por plano"
          valor={`${porPlano.livre} · ${porPlano.mensal} · ${porPlano.anual}`}
          descricao="Gratuito · Mensal · Anual (seed de demonstração)"
          href="/admin/planos"
        />
        <CardResumo
          titulo="Fale Conosco em aberto"
          valor={String(mensagensAbertas)}
          descricao="Filas por assunto, triagem e resposta"
          href="/admin/atendimento"
        />
        <CardResumo
          titulo="Participação do ciclo anual"
          valor={`${participacaoAnual}%`}
          descricao={`Entre pagantes · alerta em ${K.participacaoAnualAlerta}% · teto ${K.participacaoAnualTeto}%`}
          href="/admin/financeiro"
        />
      </section>

      {acimaAlerta && (
        <WarningCard>
          Participação do ciclo anual em {participacaoAnual}% entre pagantes — acima do alerta de {K.participacaoAnualAlerta}%.
          {acimaTeto
            ? ` Acima do teto de ${K.participacaoAnualTeto}%, a reprecificação do clube ou do ciclo passa a ser exigida para preservar o ponto de equilíbrio.`
            : ""}
        </WarningCard>
      )}

      <section aria-label="Links rápidos por grupo">
        <SectionTitle className="mb-3">Acesso rápido por grupo</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {grupos.map((g) => {
            // Itens sem permissão do papel não são renderizados (ausência estrutural).
            const visiveis = g.itens.filter((i) => verificarAcessoAdmin(i.href, papel));
            if (visiveis.length === 0) return null;
            return (
              <Card key={g.grupo}>
                <CardTitle className="text-base">{g.grupo}</CardTitle>
                <ul className="mt-2 space-y-1">
                  {visiveis.map((i) => (
                    <li key={i.href}>
                      <Link href={i.href} className="flex min-h-[44px] items-center rounded-md px-2 text-sm font-medium text-primary-texto underline-offset-2 hover:underline">
                        {i.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </section>

      <FixedNotice tone="warning">
        Indicadores-zero monitorados: qualquer valor acima de zero abre incidente interno com responsável nomeado e
        bloqueia nova publicação até a correção. Nenhum valor acima de zero é tolerado silenciosamente.
      </FixedNotice>

      <p className="text-sm text-muted-foreground">
        Assinaturas ativas: {db.profissionais.filter((p) => p.plano.status === "ativa").length} de {db.profissionais.length} contas de demonstração.
      </p>
      <div className="flex flex-wrap gap-2">
        <Badge variant="pendente">Painel de resumo</Badge>
        <Badge variant="ativo">Trilha ativa</Badge>
      </div>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <PainelAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
