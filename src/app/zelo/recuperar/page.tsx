"use client";

// C-10/C-11 — Recuperação de senha do contratante ZELO. Link exclusivo ao e-mail
// confirmado da conta, validade de 15 minutos. O e-mail é o único canal: nunca SMS.
// Demonstração: o "clique no link" é simulado por botão. Espelho da tela
// equivalente da ALIADA, com identidade ZELO.
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HydrationGate } from "@/components/shell";
import { ScreenTitle, Button, Card, Field, Input, Caption, FixedNotice, toast } from "@/components/kit";
import { useApp } from "@/lib/store";
import { K, TXT } from "@/lib/constants";
import { forcaSenha } from "@/lib/utils";

export default function RecuperarPage() {
  return (
      <HydrationGate app="zelo">
        <RecuperarConteudo />
      </HydrationGate>
  );
}

function RecuperarConteudo() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);

  const [etapa, setEtapa] = React.useState<"solicitar" | "enviado" | "definir" | "concluido" | "expirado">("solicitar");
  const [email, setEmail] = React.useState("");
  const [erro, setErro] = React.useState("");
  const [contaId, setContaId] = React.useState<string | null>(null);
  const [senha, setSenha] = React.useState("");
  const [confirma, setConfirma] = React.useState("");

  const solicitar = () => {
    if (!email.trim()) {
      setErro("Informe o e-mail da conta.");
      return;
    }
    const conta = db.contratantes.find((c) => c.email.toLowerCase() === email.trim().toLowerCase());
    if (!conta) {
      setErro("Não encontramos conta de contratante com este e-mail.");
      return;
    }
    setContaId(conta.id);
    setErro("");
    setEtapa("enviado");
  };

  const simularClique = () => {
    setEtapa("definir");
  };

  const forca = forcaSenha(senha);

  const salvar = () => {
    if (senha.length < 8) {
      toast.erro("A senha precisa de ao menos 8 caracteres.");
      return;
    }
    if (senha !== confirma) {
      toast.erro("As duas senhas digitadas não coincidem.");
      return;
    }
    if (contaId) {
      update("contratantes", contaId, { senha, falhasLogin: 0, bloqueadoAte: undefined });
      update("users", contaId, { senha, falhasLogin: 0, bloqueadoAte: undefined });
    }
    setEtapa("concluido");
    toast.sucesso("Senha redefinida. Entre com a nova senha.");
  };

  return (
    <main className="min-h-dvh bg-background px-4 py-10">
      <div className="mx-auto max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <p className="font-heading text-2xl font-bold text-primary">ZELO</p>
          <ScreenTitle>Recuperar senha</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">O link de recuperação vai apenas para o e-mail confirmado da conta.</Caption>
        </div>

        {etapa === "solicitar" && (
          <Card className="space-y-4">
            <Field label="E-mail da conta" required error={erro}>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com.br" autoComplete="email" />
            </Field>
            <Button onClick={solicitar} className="w-full">Solicitar link de recuperação</Button>
            <Caption>
              O link é válido por {K.linkValidadeMin} minutos. Nunca enviamos código de recuperação por SMS — o e-mail
              confirmado é o único canal.
            </Caption>
          </Card>
        )}

        {etapa === "enviado" && (
          <Card className="space-y-4">
            <FixedNotice>
              Demonstração: em produção, um link exclusivo partiu para o seu e-mail. Aqui, o clique no link é simulado
              pelo botão abaixo.
            </FixedNotice>
            <p className="text-sm">
              Enviamos um link exclusivo para <span className="font-semibold">{email}</span>. Ele expira em{" "}
              {K.linkValidadeMin} minutos.
            </p>
            <Button onClick={simularClique} className="w-full">Simular clique no link do e-mail</Button>
            <Caption>Não recebeu? Volte e solicite um novo link — cada solicitação gera um link novo e anula o anterior.</Caption>
            <Button variant="tertiary" onClick={() => setEtapa("expirado")} className="w-full">
              Ver como fica um link expirado
            </Button>
          </Card>
        )}

        {etapa === "expirado" && (
          <Card className="space-y-4">
            <FixedNotice tone="warning">Este link de recuperação expirou. Solicite um novo para redefinir a senha.</FixedNotice>
            <Button onClick={() => setEtapa("solicitar")} className="w-full">Solicitar novo link</Button>
          </Card>
        )}

        {etapa === "definir" && (
          <Card className="space-y-4">
            <Field label="Nova senha" required help={`Força da senha: ${forca.texto}.`}>
              <Input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" />
            </Field>
            <Field label="Repetir a nova senha" required>
              <Input type="password" value={confirma} onChange={(e) => setConfirma(e.target.value)} autoComplete="new-password" />
            </Field>
            <Button onClick={salvar} className="w-full">Redefinir senha</Button>
          </Card>
        )}

        {etapa === "concluido" && (
          <Card className="space-y-4">
            <p className="text-sm">Senha redefinida com sucesso. Entre com a nova senha para voltar à sua conta.</p>
            <Button onClick={() => router.push("/zelo/entrar")} className="w-full">Ir para a entrada</Button>
          </Card>
        )}

        <FixedNotice>{TXT.emergencia}</FixedNotice>

        <Caption>
          <Link href="/zelo/entrar" className="font-semibold text-primary-texto underline">Voltar para a entrada</Link>
        </Caption>
      </div>
    </main>
  );
}
