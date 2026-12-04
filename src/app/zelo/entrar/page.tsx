"use client";

// C-02 — Entrar no ZELO (página de autenticação, sem AppShell).
// Sessão por conta (PRD §6): 10 falhas bloqueiam a conta por 30 minutos.
// Nenhum dado do contratante é compartilhado com a ALIADA nem com outras contas.
import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { HydrationGate } from "@/components/shell";
import { ScreenTitle, Button, Card, Field, Input, Caption, FixedNotice, Skeleton, toast } from "@/components/kit";
import { useApp } from "@/lib/store";
import { K } from "@/lib/constants";
import type { Contratante } from "@/lib/types";

export default function EntrarZelo() {
  return (
      <HydrationGate app="zelo">
        <React.Suspense fallback={<Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />}>
          <EntrarConteudo />
        </React.Suspense>
      </HydrationGate>
  );
}

function EntrarConteudo() {
  const router = useRouter();
  const params = useSearchParams();
  const db = useApp((s) => s.db);
  const login = useApp((s) => s.login);
  const update = useApp((s) => s.update);

  const destino = params.get("next") || "/zelo/buscar";
  const contratantes = db.contratantes;

  React.useEffect(() => {
    // Sessão existente de contratante entra direto no destino informado
    if (db.sessao && db.sessao.role === "contratante") router.replace(destino);
  }, [db.sessao, destino, router]);

  const [email, setEmail] = React.useState("");
  const [senha, setSenha] = React.useState("");
  const [erros, setErros] = React.useState<{ email?: string; senha?: string }>({});
  const [enviando, setEnviando] = React.useState(false);

  const autenticar = (mail: string, pass: string) => {
    const conta = contratantes.find((c) => c.email.toLowerCase() === mail.trim().toLowerCase());
    if (!conta) {
      setErros({ email: "Não encontramos conta de contratante com este e-mail." });
      return null;
    }
    if (conta.bloqueadoAte && new Date(conta.bloqueadoAte).getTime() > Date.now()) {
      setErros({ senha: "Conta bloqueada temporariamente após falhas de acesso. Tente novamente mais tarde." });
      return null;
    }
    if (conta.senha !== pass) {
      const falhas = ((conta as Contratante & { falhasLogin?: number }).falhasLogin ?? 0) + 1;
      const patch: Record<string, unknown> = { falhasLogin: falhas };
      if (falhas >= K.bloqueioTentativas) {
        patch.bloqueadoAte = new Date(Date.now() + K.bloqueioDuracaoMin * 60000).toISOString();
        patch.falhasLogin = 0;
        toast.erro("Muitas tentativas. A conta fica bloqueada por 30 minutos.");
      } else {
        setErros({ senha: "Senha incorreta." });
      }
      update("contratantes", conta.id, patch);
      update("users", conta.id, patch);
      return null;
    }
    return conta;
  };

  const entrar = () => {
    const nov: { email?: string; senha?: string } = {};
    if (!email.trim()) nov.email = "Informe o e-mail da conta.";
    if (!senha) nov.senha = "Informe a senha.";
    setErros(nov);
    if (Object.keys(nov).length > 0) return;
    setEnviando(true);
    const conta = autenticar(email, senha);
    if (conta) {
      update("contratantes", conta.id, { falhasLogin: 0 });
      update("users", conta.id, { falhasLogin: 0 });
      login(conta.id, "contratante", "zelo");
      router.replace(destino);
      return;
    }
    setEnviando(false);
  };

  const entrarDemo = (id: string) => {
    const conta = contratantes.find((c) => c.id === id);
    if (!conta) return;
    login(conta.id, "contratante", "zelo");
    router.replace(destino);
  };

  return (
    <main className="min-h-dvh bg-background px-4 py-10">
      <div className="mx-auto max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <p className="font-heading text-2xl font-bold text-primary">ZELO</p>
          <ScreenTitle>Encontre a profissional ideal</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Entre com sua conta de contratante para enviar pedidos e acompanhar atendimentos.</Caption>
        </div>

        <Card className="space-y-4">
          <Field label="E-mail" required error={erros.email}>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com.br" autoComplete="email" />
          </Field>
          <Field label="Senha" required error={erros.senha}>
            <Input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" autoComplete="current-password" />
          </Field>
          <Button onClick={entrar} loading={enviando} className="w-full">
            Entrar
          </Button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link href="/zelo/recuperar" className="min-h-[44px] text-sm font-semibold text-primary-texto underline">
              Esqueci minha senha
            </Link>
            <Link href="/zelo/cadastro" className="min-h-[44px] text-sm font-semibold text-primary-texto underline">
              Criar conta
            </Link>
          </div>
          <Caption>Sua sessão dura 30 dias neste aparelho. A entrada não é compartilhada com a ALIADA nem com outros aparelhos sem confirmação.</Caption>
        </Card>

        <FixedNotice>
          Termos de Uso e Aviso de Privacidade: <Link href="/publica/termos" className="font-semibold underline">Termos</Link>{" "}
          · <Link href="/publica/privacidade" className="font-semibold underline">Privacidade</Link>
        </FixedNotice>

        <Card className="space-y-3">
          <p className="text-sm font-semibold">Contas de demonstração</p>
          <p className="text-sm text-muted-foreground">Um toque para explorar o fluxo do contratante com dados de exemplo.</p>
          <div className="grid gap-2">
            {contratantes.map((c) => (
              <Button key={c.id} variant="secondary" onClick={() => entrarDemo(c.id)}>
                {c.nomeExibicao} — {c.tipoPessoa === "pj" ? "pessoa jurídica" : "pessoa física"}
              </Button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Para explorar a ZELO, entre com <span className="font-semibold">carlos@demo.com.br</span>,{" "}
            <span className="font-semibold">beatriz@demo.com.br</span> ou{" "}
            <span className="font-semibold">contato@solardemo.com.br</span>. Senha:
            <span className="font-semibold"> demo1234</span>.
          </p>
        </Card>

        <Caption className="mt-2">O ZELO é o aplicativo do contratante, com conta e sessão próprias.</Caption>
      </div>
    </main>
  );
}
