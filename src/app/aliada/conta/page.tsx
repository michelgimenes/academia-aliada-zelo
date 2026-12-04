"use client";

// C-18a — Dados da conta (profissional) — AD-23.
// Gestão da própria conta: alteração de e-mail e telefone de contato, com confirmação
// pendente após cada alteração, e atalhos para Plano (A-50) e Segurança da conta (C-18).
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Badge, Button, Card, CardTitle, Caption, Field, FixedNotice, Input, ScreenTitle, toast,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { PLANOS } from "@/lib/constants";
import { formatarCPF, validarEmail } from "@/lib/utils";
import { Trash2 } from "lucide-react";

function rotuloConfirmado(confirmado: boolean): string {
  return confirmado ? "Confirmado" : "Confirmação pendente";
}

export default function ContaAliadaPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const pro = useProfissionalAtual();

  const [emailAberto, setEmailAberto] = React.useState(false);
  const [novoEmail, setNovoEmail] = React.useState("");
  const [confirmaEmail, setConfirmaEmail] = React.useState("");
  const [errosEmail, setErrosEmail] = React.useState<{ novo?: string; confirma?: string }>({});

  const [telefoneAberto, setTelefoneAberto] = React.useState(false);
  const [novoTelefone, setNovoTelefone] = React.useState("");
  const [confirmaTelefone, setConfirmaTelefone] = React.useState("");
  const [errosTelefone, setErrosTelefone] = React.useState<{ novo?: string; confirma?: string }>({});

  if (!pro) return null;

  const planoBase = PLANOS.find((p) => p.id === pro.plano.id);
  const planoExtra = db.planos.find((p) => p.id === pro.plano.id);
  const planoNome = planoBase?.nome ?? planoExtra?.nome ?? "Plano";

  const salvarEmail = () => {
    const nov: typeof errosEmail = {};
    const mail = novoEmail.trim().toLowerCase();
    if (!mail) nov.novo = "Informe o novo e-mail.";
    else if (!validarEmail(mail)) nov.novo = "E-mail inválido.";
    else if (mail === pro.email.toLowerCase()) nov.novo = "O novo e-mail deve ser diferente do atual.";
    if (!confirmaEmail.trim()) nov.confirma = "Repita o novo e-mail para confirmar.";
    else if (confirmaEmail.trim().toLowerCase() !== mail) nov.confirma = "Os e-mails não coincidem.";
    setErrosEmail(nov);
    if (Object.keys(nov).length > 0) return;
    // A alteração replica nos dois registros da mesma conta (users e profissionais)
    update("profissionais", pro.id, { email: mail, emailConfirmado: false });
    update("users", pro.id, { email: mail, emailConfirmado: false });
    setEmailAberto(false);
    setNovoEmail("");
    setConfirmaEmail("");
    setErrosEmail({});
    toast.sucesso("E-mail alterado. Confirmação enviada para o novo endereço — a conta fica pendente até confirmar.");
  };

  const salvarTelefone = () => {
    const nov: typeof errosTelefone = {};
    const tel = novoTelefone.trim();
    if (!tel) nov.novo = "Informe o novo telefone.";
    else if (tel.replace(/\D/g, "").length < 10) nov.novo = "Telefone inválido — informe DDD + número.";
    else if (tel === pro.telefone) nov.novo = "O novo telefone deve ser diferente do atual.";
    if (!confirmaTelefone.trim()) nov.confirma = "Repita o novo telefone para confirmar.";
    else if (confirmaTelefone.trim() !== tel) nov.confirma = "Os telefones não coincidem.";
    setErrosTelefone(nov);
    if (Object.keys(nov).length > 0) return;
    update("profissionais", pro.id, { telefone: tel, telefoneConfirmado: false });
    update("users", pro.id, { telefone: tel, telefoneConfirmado: false });
    setTelefoneAberto(false);
    setNovoTelefone("");
    setConfirmaTelefone("");
    setErrosTelefone({});
    toast.sucesso("Telefone alterado. Confirmação enviada para o novo número — a conta fica pendente até confirmar.");
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <ScreenTitle>Dados da conta</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          E-mail e telefone de contato da conta, plano e atalhos de segurança.
        </Caption>

        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>E-mail de contato</CardTitle>
            <Badge variant={pro.emailConfirmado ? "ativo" : "pendente"}>{rotuloConfirmado(pro.emailConfirmado)}</Badge>
          </div>
          <p className="text-sm">{pro.email}</p>
          {!emailAberto ? (
            <Button variant="secondary" onClick={() => { setEmailAberto(true); setNovoEmail(""); setConfirmaEmail(""); setErrosEmail({}); }}>
              Alterar e-mail
            </Button>
          ) : (
            <div className="space-y-3">
              <Field label="Novo e-mail" required error={errosEmail.novo}>
                <Input type="email" value={novoEmail} onChange={(e) => setNovoEmail(e.target.value)} aria-label="Novo e-mail" autoComplete="email" />
              </Field>
              <Field label="Repita o novo e-mail" required error={errosEmail.confirma}>
                <Input type="email" value={confirmaEmail} onChange={(e) => setConfirmaEmail(e.target.value)} aria-label="Repita o novo e-mail" autoComplete="email" />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button onClick={salvarEmail}>Salvar e-mail</Button>
                <Button variant="ghost" onClick={() => setEmailAberto(false)}>Cancelar</Button>
              </div>
              <Caption>A confirmação é enviada ao novo endereço. Até confirmar, o e-mail fica pendente e o acesso segue pelo endereço atual.</Caption>
            </div>
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Telefone de contato</CardTitle>
            <Badge variant={pro.telefoneConfirmado ? "ativo" : "pendente"}>{rotuloConfirmado(pro.telefoneConfirmado)}</Badge>
          </div>
          <p className="text-sm">{pro.telefone}</p>
          {!telefoneAberto ? (
            <Button variant="secondary" onClick={() => { setTelefoneAberto(true); setNovoTelefone(""); setConfirmaTelefone(""); setErrosTelefone({}); }}>
              Alterar telefone
            </Button>
          ) : (
            <div className="space-y-3">
              <Field label="Novo telefone (com DDD)" required error={errosTelefone.novo}>
                <Input type="tel" value={novoTelefone} onChange={(e) => setNovoTelefone(e.target.value)} aria-label="Novo telefone" autoComplete="tel" />
              </Field>
              <Field label="Repita o novo telefone" required error={errosTelefone.confirma}>
                <Input type="tel" value={confirmaTelefone} onChange={(e) => setConfirmaTelefone(e.target.value)} aria-label="Repita o novo telefone" autoComplete="tel" />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button onClick={salvarTelefone}>Salvar telefone</Button>
                <Button variant="ghost" onClick={() => setTelefoneAberto(false)}>Cancelar</Button>
              </div>
              <Caption>A confirmação é enviada ao novo número. Até confirmar, o telefone fica pendente.</Caption>
            </div>
          )}
        </Card>

        <Card className="space-y-2">
          <CardTitle>CPF da conta</CardTitle>
          <p className="text-sm font-semibold" aria-label="CPF cadastrado na conta">{formatarCPF(pro.cpf)}</p>
          <Caption>
            Seu número completo aparece só nas telas da sua própria conta e nunca é compartilhado com contratantes;
            para as outras partes ele aparece sempre mascarado.
          </Caption>
        </Card>

        <Card className="space-y-3" highlight="primary">
          <CardTitle>Plano e cobrança</CardTitle>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">{planoNome}</p>
              <p className="text-sm text-muted-foreground">{planoBase?.preco ?? planoExtra?.preco ?? "—"} · ciclo {planoBase?.ciclo ?? planoExtra?.ciclo ?? "—"}</p>
            </div>
            <Link href="/aliada/assinatura">
              <Button variant="secondary">Gerenciar assinatura</Button>
            </Link>
          </div>
          <FixedNotice>
            Upgrade, downgrade e cancelamento por autoatendimento ficam em Minha Assinatura: migração com crédito
            proporcional, cancelamento em até três toques e arrependimento em 7 dias.
          </FixedNotice>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Segurança da conta</CardTitle>
          <p className="text-sm text-muted-foreground">
            Aparelhos confiáveis, encerramento remoto de sessões e regras de bloqueio ficam na Segurança da conta.
          </p>
          <Link href="/aliada/seguranca-conta">
            <Button variant="outline">Abrir Segurança da conta</Button>
          </Link>
        </Card>

        {/* [2.24.0]/C152 — o item "Excluir conta" saiu dos menus (lateral e "Mais") e
            vive aqui, na página "Dados da conta" (C-18a). O fluxo C-19 não muda. */}
        <Card className="space-y-2">
          <CardTitle>Excluir conta</CardTitle>
          <p className="text-sm text-muted-foreground">
            O pedido registra protocolo, tira o perfil da busca imediatamente e informa o que
            permanece guardado e por quanto tempo, antes da confirmação final por e-mail.
          </p>
          <Link href="/aliada/excluir-conta">
            <Button variant="outline" className="text-destructive-texto">
              <Trash2 className="h-4 w-4" aria-hidden /> Excluir conta
            </Button>
          </Link>
        </Card>
      </div>
    </AppShell>
  );
}
