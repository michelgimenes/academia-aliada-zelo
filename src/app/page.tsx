"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { Providers, HydrationGate, ThemeToggle } from "@/components/shell";
import { Button, Card, Badge, ScreenTitle, Caption, toast } from "@/components/kit";
import { useApp } from "@/lib/store";
import { LegalFooter } from "@/components/kit";

function Conteudo() {
  const db = useApp((s) => s.db);
  const login = useApp((s) => s.login);
  const resetDemo = useApp((s) => s.resetDemo);
  const router = useRouter();

  const entrarComo = (userId: string, role: "profissional" | "contratante", app: "aliada" | "zelo", destino: string) => {
    login(userId, role, app);
    toast.sucesso("Sessão iniciada em modo de demonstração");
    router.push(destino);
  };

  const marta = db.profissionais.find((p) => p.id === "pro_marta");

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <span className="font-heading text-lg font-bold text-primary-texto">ALIADA · ZELO</span>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 md:py-12">
        <div className="space-y-6 md:space-y-8">
        <div className="rounded-xl border-t-[3px] border-t-amber bg-elevated p-6 shadow-[0_2px_8px_rgba(30,21,42,0.06)] md:p-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-warning-texto">Plataforma de demonstração</p>
          <ScreenTitle>Gestão para profissionais autônomas. Contratação consciente para quem precisa de casa organizada.</ScreenTitle>
          <Caption className="mt-1.5 max-w-2xl">
            A ALIADA é o software de gestão e publicidade para profissionais autônomas de serviços residenciais. O ZELO é o módulo onde contratantes encontram
            essas profissionais e formalizam acordos. A receita provém exclusivamente da assinatura paga pela profissional. A plataforma não recebe, retém,
            intermedia nem processa dinheiro de serviços.
          </Caption>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* ALIADA */}
          <Card highlight="primary" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-primary-texto">ALIADA — Profissional</h2>
              <span className="h-0.5 w-10 rounded bg-primary" aria-hidden />
            </div>
            <Caption>Identidade visual própria, ícone próprio, endereço próprio sob /aliada/ e tela de entrada própria.</Caption>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>Hoje, agenda autônoma e compromissos com clientes próprios</li>
              <li>Calculadora Dual com três regimes de cálculo</li>
              <li>Solicitações, conversa, acordo e quitação declaratória</li>
              <li>Lista privada de tarefas em dois formatos segregados</li>
              <li>Painel de Autonomia exportável</li>
            </ul>
            <div className="mt-auto grid gap-2 sm:grid-cols-2">
              <Button onClick={() => entrarComo("pro_marta", "profissional", "aliada", "/aliada/hoje")}>
                Entrar como Marta (PRO Anual)
              </Button>
              <Button variant="secondary" onClick={() => entrarComo("pro_renata", "profissional", "aliada", "/aliada/hoje")}>
                Entrar como Renata (gratuita)
              </Button>
            </div>
            <Link href="/aliada/entrar" className="text-sm font-semibold text-primary-texto underline">Tela de entrada própria da ALIADA →</Link>
          </Card>

          {/* ZELO */}
          <Card highlight="amber" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold">ZELO — Contratante</h2>
              <span className="h-0.5 w-10 rounded bg-magenta" aria-hidden />
            </div>
            <Caption>Violeta mais claro no mesmo matiz, destaque magenta, cards de 16px e ícones preenchidos. Nunca há troca automática de sessão.</Caption>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>Composer de pedido com motor de busca em três camadas</li>
              <li>Relaxamento progressivo — a busca nunca termina vazia</li>
              <li>Acordo digital com 13 cláusulas travadas</li>
              <li>Quitação declaratória mútua com chave Pix em texto plano</li>
              <li>Favoritos, imóveis (até 10) e avaliação cega</li>
            </ul>
            <div className="mt-auto grid gap-2 sm:grid-cols-2">
              <Button onClick={() => entrarComo("con_carlos", "contratante", "zelo", "/zelo/buscar")}>
                Entrar como Carlos (PF)
              </Button>
              <Button variant="secondary" onClick={() => entrarComo("con_solar", "contratante", "zelo", "/zelo/buscar")}>
                Entrar como Residencial Solar (PJ)
              </Button>
            </div>
            <Link href="/zelo/entrar" className="text-sm font-semibold text-primary-texto underline">Tela de entrada própria do ZELO →</Link>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="flex flex-col gap-3">
            <h3 className="font-heading font-semibold">Superfície pública</h3>
            <Caption>Perfil público em dois estágios: estimativa sem cadastro e solicitação firme.</Caption>
            <div className="mt-auto grid gap-2">
              <Button variant="secondary" onClick={() => router.push(`/zelo/p/${marta ? "marta-oliveira-" : "perfil-"}x7k2?demo=1`)}>Abrir perfil público</Button>
              <Link href="/publica/selos" className="text-sm font-semibold text-primary-texto underline">Entenda nossos Selos →</Link>
            </div>
          </Card>
          <Card className="flex flex-col gap-3">
            <h3 className="font-heading font-semibold">Administração</h3>
            <Caption>7 grupos de navegação, visibilidade por papel e 2FA para topo.</Caption>
            <div className="mt-auto grid gap-2">
              <Button variant="outline" onClick={() => router.push("/admin")}>Abrir painel administrativo</Button>
            </div>
          </Card>
          <Card className="flex flex-col gap-3">
            <h3 className="font-heading font-semibold">Dados de demonstração</h3>
            <Caption>Contas de teste com senha demo1234. Todo o estado é persistido no seu navegador.</Caption>
            <div className="mt-auto grid gap-2">
              <Button variant="outline" onClick={() => { resetDemo(); toast.sucesso("Dados de demonstração recriados"); }}>Recriar dados</Button>
            </div>
          </Card>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 text-sm text-muted-foreground md:p-6">
          <p className="font-semibold text-foreground">Limites desta versão</p>
          <p className="mt-2 leading-relaxed">
            Demonstração funcional completa com persistência local (localStorage): autenticação simulada, notificações exibidas dentro da aplicação,
            comunicação externa (e-mail, SMS, push) representada na tela. Credenciais de acesso ao imóvel, fotos de ambientes, comprovantes e dados de
            terceiros não existem no esquema — ausência estrutural desta demonstração.
          </p>
        </div>
        </div>
      </main>
      <LegalFooter className="mt-auto" />
    </div>
  );
}

export default function Home() {
  return (
    <Providers>
      <HydrationGate>
        <Conteudo />
      </HydrationGate>
    </Providers>
  );
}
