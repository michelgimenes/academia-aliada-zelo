"use client";

// C-01 + C-03 — Entrada ALIADA (página de autenticação de profissional, sem AppShell).
// Bloqueio por conta após 10 falhas, por 30 minutos (user.bloqueadoAte). O contador
// de falhas não é exibido. Nunca há troca automática de sessão entre ALIADA e ZELO.
import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Providers, HydrationGate } from "@/components/shell";
import { ScreenTitle, Button, Card, Field, Input, Caption, FixedNotice, Skeleton, toast } from "@/components/kit";
import { useApp } from "@/lib/store";
import { K, PLANOS } from "@/lib/constants";
import type { Profissional } from "@/lib/types";

export default function EntrarAliada() {
  return (
    <Providers>
      <HydrationGate app="aliada">
        <React.Suspense fallback={<Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />}>
          <EntrarConteudo />
        </React.Suspense>
      </HydrationGate>
    </Providers>
  );
}

function EntrarConteudo() {
  const router = useRouter();
  const params = useSearchParams();
  const db = useApp((s) => s.db);
  const login = useApp((s) => s.login);
  const update = useApp((s) => s.update);

  const destino = params.get("next") || "/aliada/hoje";
  const profissionais = db.profissionais;
  const nomePlano = (id: string) => PLANOS.find((p) => p.id === id)?.nome ?? "plano";

  React.useEffect(() => {
    // Sessão existente de profissional entra direto no destino informado.
    // Sessão de outro papel nunca é trocada automaticamente — a tela informa o caminho.
    if (db.sessao && db.sessao.role === "profissional") router.replace(destino);
  }, [db.sessao, destino, router]);

  const [email, setEmail] = React.useState("");
  const [senha, setSenha] = React.useState("");
  const [erros, setErros] = React.useState<{ email?: string; senha?: string }>({});
  const [enviando, setEnviando] = React.useState(false);

  const autenticar = (mail: string, pass: string) => {
    const conta = profissionais.find((p) => p.email.toLowerCase() === mail.trim().toLowerCase());
    if (!conta) {
      setErros({ email: "Não encontramos conta de profissional com este e-mail." });
      return null;
    }
    if (conta.bloqueadoAte && new Date(conta.bloqueadoAte).getTime() > Date.now()) {
      setErros({ senha: "Conta bloqueada temporariamente após falhas de acesso. Tente novamente mais tarde." });
      return null;
    }
    if (conta.senha !== pass) {
      const falhas = ((conta as Profissional & { falhasLogin?: number }).falhasLogin ?? 0) + 1;
      const patch: Record<string, unknown> = { falhasLogin: falhas };
      if (falhas >= K.bloqueioTentativas) {
        patch.bloqueadoAte = new Date(Date.now() + K.bloqueioDuracaoMin * 60000).toISOString();
        patch.falhasLogin = 0;
        toast.erro("Muitas tentativas. A conta fica bloqueada por 30 minutos.");
      } else {
        setErros({ senha: "Senha incorreta." });
      }
      update("profissionais", conta.id, patch);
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
      update("profissionais", conta.id, { falhasLogin: 0 });
      update("users", conta.id, { falhasLogin: 0 });
      login(conta.id, "profissional", "aliada");
      router.replace(destino);
      return;
    }
    setEnviando(false);
  };

  const entrarDemo = (id: string) => {
    const conta = profissionais.find((p) => p.id === id);
    if (!conta) return;
    login(conta.id, "profissional", "aliada");
    router.replace(destino);
  };

  return (
    <main className="min-h-dvh bg-background px-4 py-10">
      <div className="mx-auto max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <p className="font-heading text-2xl font-bold text-primary">ALIADA</p>
          <ScreenTitle>Gerencie sua agenda, clientes e orçamentos</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Entre com sua conta de profissional para organizar o dia, responder solicitações e divulgar seu trabalho.
          </Caption>
        </div>

        <Card className="space-y-4">
          <Field label="E-mail" required error={erros.email}>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com.br" autoComplete="email" />
          </Field>
          <Field label="Senha" required error={erros.senha}>
            <Input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" autoComplete="current-password" />
          </Field>
          <Button onClick={entrar} loading={enviando} className="w-full">Entrar</Button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link href="/aliada/recuperar" className="min-h-[44px] text-sm font-semibold text-primary-texto underline">
              Esqueci minha senha
            </Link>
            <Link href="/aliada/cadastro" className="min-h-[44px] text-sm font-semibold text-primary-texto underline">
              Criar conta
            </Link>
          </div>
          <Caption>
            Sua sessão dura 30 dias neste aparelho, quando marcado como confiável. Aparelho novo exige confirmação
            por e-mail antes de liberar o acesso. A entrada não é compartilhada com o ZELO nem com outros aparelhos.
          </Caption>
        </Card>

        <FixedNotice>
          Termos de Uso e Aviso de Privacidade: <Link href="/publica/termos" className="font-semibold underline">Termos</Link>{" "}
          · <Link href="/publica/privacidade" className="font-semibold underline">Privacidade</Link>
        </FixedNotice>

        <Card className="space-y-3">
          <p className="text-sm font-semibold">Contas de demonstração</p>
          <p className="text-sm text-muted-foreground">Um toque para explorar o fluxo do profissional com dados de exemplo.</p>
          <div className="grid gap-2">
            {profissionais.map((p) => (
              <Button key={p.id} variant="secondary" onClick={() => entrarDemo(p.id)}>
                {p.nomeExibicao} — {nomePlano(p.plano.id)}
              </Button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Para explorar a ALIADA, entre com <span className="font-semibold">marta@demo.com.br</span>,{" "}
            <span className="font-semibold">renata@demo.com.br</span>, <span className="font-semibold">ana@demo.com.br</span> ou{" "}
            <span className="font-semibold">juliana@demo.com.br</span>. Senha:
            <span className="font-semibold"> demo1234</span>.
          </p>
        </Card>

        <Caption className="mt-2">A ALIADA é o aplicativo dos prestadores de serviços residenciais, com conta e sessão próprias.</Caption>
      </div>
    </main>
  );
}
