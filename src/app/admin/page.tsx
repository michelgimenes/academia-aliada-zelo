"use client";

// AD-01 — Entrada da administração: seleção da conta + código do segundo fator (2FA).
// A demo exibe o código no próprio painel. Provisionamento inicial criou exatamente
// 2 contas fundadoras (AD-02), com segundo fator obrigatório no primeiro acesso.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/shell";
import { Button, Card, Caption, Field, FixedNotice, Input, ScreenTitle, Select, toast } from "@/components/kit";
import { useApp } from "@/lib/store";
import { gravarTrilha, rotuloAutor, useAdminAtual } from "@/app/admin/_admin/guard";

function EntradaAdmin() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const loginAdmin = useApp((s) => s.loginAdmin);
  const resetDemo = useApp((s) => s.resetDemo);
  const adminAtual = useAdminAtual();

  // Provisionamento inicial: navegador sem base semeada recebe o seed completo
  // (as 6 contas administrativas, filas, denúncias e demais coleções da demonstração).
  React.useEffect(() => {
    if (db.adminUsers.length === 0) resetDemo();
  }, [db.adminUsers.length, resetDemo]);

  const [adminId, setAdminId] = React.useState("");
  const [codigo, setCodigo] = React.useState("");
  const [codigoDemo, setCodigoDemo] = React.useState("");
  const [erros, setErros] = React.useState<{ adminId?: string; codigo?: string }>({});
  const [enviando, setEnviando] = React.useState(false);

  React.useEffect(() => {
    if (db.adminSessao) router.replace("/admin/dashboard");
  }, [db.adminSessao, router]);

  const selecionar = (id: string) => {
    setAdminId(id);
    setCodigo("");
    setErros({});
    // Código de demonstração visível no próprio painel (2FA simulado).
    setCodigoDemo(String(Math.floor(100000 + Math.random() * 900000)));
  };

  const entrar = () => {
    const nov: { adminId?: string; codigo?: string } = {};
    if (!adminId) nov.adminId = "Selecione a conta administrativa.";
    if (!codigo.trim()) nov.codigo = "Informe o código do segundo fator.";
    setErros(nov);
    if (Object.keys(nov).length > 0) return;
    setEnviando(true);
    if (codigo.trim() !== codigoDemo) {
      setErros({ codigo: "Código do segundo fator incorreto. Confira o código de demonstração." });
      setEnviando(false);
      return;
    }
    const conta = db.adminUsers.find((a) => a.id === adminId);
    if (!conta) {
      setErros({ adminId: "Conta não encontrada." });
      setEnviando(false);
      return;
    }
    // AD-24: conta desativada não inicia nova sessão
    if (conta.ativa === false) {
      setErros({ adminId: "Conta desativada. Procure uma conta de topo ativa para reativar o acesso." });
      setEnviando(false);
      return;
    }
    loginAdmin(conta.id);
    gravarTrilha(
      add,
      `${conta.nome} (${conta.papel})`,
      "Sessão administrativa",
      "sem sessão",
      "sessão iniciada",
      conta.twoFA
        ? "Entrada com segundo fator confirmado (conta com 2FA obrigatório)."
        : "Entrada com segundo fator confirmado (demo)."
    );
    toast.sucesso("Sessão administrativa iniciada.");
    router.replace("/admin/dashboard");
  };

  return (
    <main className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-md space-y-6">
        <div className="space-y-2">
          <ScreenTitle>Entrada da administração</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Acesso interno com papel definido (SuperAdmin, Admin, Gestor, Suporte, Financeiro) e segundo fator.
          </Caption>
        </div>

        <Card className="space-y-4">
          <Field label="Conta administrativa" required error={erros.adminId}>
            <Select
              value={adminId}
              onChange={(e) => selecionar(e.target.value)}
              placeholder="Selecione a conta do seed"
              options={db.adminUsers.map((a) => ({ value: a.id, label: `${a.nome} — ${a.papel}${a.twoFA ? " · 2FA" : ""}` }))}
            />
          </Field>

          {adminId && (
            <>
              <FixedNotice>
                Código do segundo fator (demonstração): <span className="font-heading text-base font-bold tracking-widest">{codigoDemo}</span>
                {db.adminUsers.find((a) => a.id === adminId)?.twoFA
                  ? " — conta com segundo fator obrigatório."
                  : " — em produção, o código chega por e-mail."}
              </FixedNotice>
              <Field label="Código do segundo fator (2FA)" required error={erros.codigo}>
                <Input
                  inputMode="numeric"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="6 dígitos"
                  autoComplete="one-time-code"
                />
              </Field>
            </>
          )}

          <Button onClick={entrar} loading={enviando} className="w-full">Entrar no painel</Button>
        </Card>

        <FixedNotice>
          Provisionamento inicial: criou exatamente 2 contas fundadoras de topo — Ana Paula Ribeiro e Regina
          Melo — com segundo fator obrigatório no primeiro acesso e registro auditado da operação. A criação de novo
          administrador de topo exige aprovação conjunta de duas contas de topo.
        </FixedNotice>

        {adminAtual && (
          <p className="text-xs text-muted-foreground">Sessão atual: {rotuloAutor(adminAtual)}</p>
        )}
      </div>
    </main>
  );
}

export default function AdminEntrada() {
  return (
      <AdminShell>
        <EntradaAdmin />
      </AdminShell>
  );
}
