"use client";

// AD-19 — Administradores (SuperAdmin/Admin): lista com papel e 2FA, criação de
// administrador. Apenas SuperAdmin cria conta de topo, e a criação de topo exige
// aprovação conjunta de duas contas de topo (K68 TwoPersonApproval).
// Admin não modera; Gestor não cria plano; Suporte não altera nível; Financeiro não modera.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { MotiveRequiredSelect, type MotivoOpcao } from "@/app/admin/_admin/motive-required-select";
import { TwoPersonApproval, aprovacaoConjuntaValida } from "@/app/admin/_admin/two-person-approval";
import { Badge, Button, Card, Field, FixedNotice, Input, Modal, ScreenTitle, SectionTitle, Select, ToggleDeclaracao, toast, Caption } from "@/components/kit";
import { useApp, useCollection, useApiMutations } from "@/lib/store";
import { validarEmail } from "@/lib/utils";
import { dataHoraBR } from "@/lib/utils";
import type { AdminUser } from "@/lib/types";

type PapelNovo = AdminUser["papel"];

const MOTIVOS_ESTADO: MotivoOpcao[] = [
  { value: "desligamento", label: "Desligamento da equipe", ajuda: "A conta sai da operação; os registros da trilha permanecem." },
  { value: "ausencia_prolongada", label: "Ausência prolongada", ajuda: "Acesso suspenso por tempo determinado, com registro na trilha." },
  { value: "seguranca", label: "Motivo de segurança", ajuda: "Suspeita de comprometimento da conta; bloqueio imediato de novas sessões." },
  { value: "outro", label: "Outro", ajuda: "Exige justificativa textual de no mínimo 10 caracteres, sujeita a auditoria trimestral." },
];

function AdministradoresAdmin() {
  const adminUsers = useCollection("adminUsers");
  const { add, update, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const ehSuperAdmin = admin?.papel === "SuperAdmin";
  const ehAdmin = admin?.papel === "Admin" || ehSuperAdmin;

  const [nome, setNome] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [papel, setPapel] = React.useState<"" | PapelNovo>("");
  const [twoFA, setTwoFA] = React.useState(false);
  const [aprovador1, setAprovador1] = React.useState("");
  const [aprovador2, setAprovador2] = React.useState("");
  const [erros, setErros] = React.useState<{ nome?: string; email?: string; papel?: string; permissao?: string }>({});

  // AD-24 — desativação/reativação de contas administrativas
  const [estadoAlvo, setEstadoAlvo] = React.useState<{ admin: AdminUser; novoAtivo: boolean } | null>(null);
  const [topoAberto, setTopoAberto] = React.useState(false);
  const [aprovTopo1, setAprovTopo1] = React.useState("");
  const [aprovTopo2, setAprovTopo2] = React.useState("");

  const papelDeTopo = papel === "SuperAdmin";
  const precisaAprovacao = papelDeTopo;
  const aprovacaoOk = aprovacaoConjuntaValida(adminUsers, aprovador1, aprovador2);

  const iniciarMudancaEstado = (alvo: AdminUser, novoAtivo: boolean) => {
    if (alvo.id === admin?.id) {
      toast.erro("A própria conta não se desativa — peça a outra conta de topo.");
      return;
    }
    // Desativação de conta de topo exige aprovação conjunta (K68) antes do motivo
    if (alvo.papel === "SuperAdmin" && !novoAtivo) {
      setAprovTopo1("");
      setAprovTopo2("");
      setTopoAberto(true);
      setEstadoAlvo({ admin: alvo, novoAtivo });
      return;
    }
    setEstadoAlvo({ admin: alvo, novoAtivo });
  };

  const confirmarMudancaEstado = async (motivo: string, justificativa: string) => {
    if (!estadoAlvo || !admin) return;
    const { admin: alvo, novoAtivo } = estadoAlvo;
    const rotuloMotivo = MOTIVOS_ESTADO.find((m) => m.value === motivo)?.label ?? motivo;
    const motivoCompleto = justificativa ? `${rotuloMotivo} — ${justificativa}` : rotuloMotivo;
    const topoDesativacao = alvo.papel === "SuperAdmin" && !novoAtivo;
    await update("adminUsers", alvo.id, { ativa: novoAtivo });
    gravarTrilha(
      update,
      autor,
      `Administrador ${alvo.nome} (${alvo.papel})`,
      alvo.ativa === false ? "desativada" : "ativa",
      novoAtivo ? "ativa" : "desativada",
      `${novoAtivo ? "Reativação" : "Desativação"} de conta administrativa. Motivo: ${motivoCompleto}.${topoDesativacao ? ` Aprovação conjunta de topo: ${adminUsers.find((a) => a.id === aprovTopo1)?.nome} e ${adminUsers.find((a) => a.id === aprovTopo2)?.nome}.` : ""}`
    );
    toast.sucesso(novoAtivo ? "Conta reativada com registro na trilha." : "Conta desativada. Novas entradas com esta conta são recusadas.");
    setEstadoAlvo(null);
    setAprovTopo1("");
    setAprovTopo2("");
  };

  const opcoesPapel: { value: PapelNovo; label: string }[] = ehSuperAdmin
    ? [
        { value: "SuperAdmin", label: "SuperAdmin (de topo)" },
        { value: "Admin", label: "Admin — infraestrutura" },
        { value: "Gestor", label: "Gestor — operações" },
        { value: "Suporte", label: "Suporte — atendimento" },
        { value: "Financeiro", label: "Financeiro — conciliação" },
      ]
    : [
        // Admin cadastra administradores exceto os de topo
        { value: "Admin", label: "Admin — infraestrutura" },
        { value: "Gestor", label: "Gestor — operações" },
        { value: "Suporte", label: "Suporte — atendimento" },
        { value: "Financeiro", label: "Financeiro — conciliação" },
      ];

  const criar = async () => {
    if (!ehAdmin) {
      setErros({ permissao: "Somente SuperAdmin e Admin cadastram administradores." });
      return;
    }
    const nov: typeof erros = {};
    if (!nome.trim()) nov.nome = "Informe o nome da nova administradora.";
    if (!email.trim()) nov.email = "Informe o e-mail institucional.";
    else if (!validarEmail(email.trim())) nov.email = "E-mail inválido.";
    if (!papel) nov.papel = "Selecione o papel.";
    if (papelDeTopo && !ehSuperAdmin) nov.papel = "Apenas SuperAdmin cria conta de topo.";
    setErros(nov);
    if (Object.keys(nov).length > 0) return;

    if (precisaAprovacao && !aprovacaoOk) {
      toast.erro("Aprovação conjunta incompleta: duas contas de topo distintas precisam aprovar.");
      return;
    }

    const duasFases = papelDeTopo || papel === "Admin";
    await add("adminUsers", {
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      papel,
      twoFA: papelDeTopo ? true : twoFA,
    });
    gravarTrilha(
      add,
      autor,
      `Administrador ${nome.trim()} (${papel})`,
      "inexistente",
      "criada",
      `Criação de conta administrativa${papelDeTopo ? " de topo" : ""}.${precisaAprovacao
        ? ` Aprovação conjunta de topo: ${adminUsers.find((a) => a.id === aprovador1)?.nome} e ${adminUsers.find((a) => a.id === aprovador2)?.nome}.`
        : ""} Segundo fator: ${papelDeTopo || twoFA ? "obrigatório" : "não habilitado"}.`
    );
    toast.sucesso(duasFases ? "Conta criada com registro auditado." : "Conta criada.");
    setNome("");
    setEmail("");
    setPapel("");
    setTwoFA(false);
    setAprovador1("");
    setAprovador2("");
    setErros({});
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Administradores</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Papéis, segundo fator e criação de contas. O provisionamento inicial criou exatamente 2 contas fundadoras de topo.
        </Caption>
      </div>

      <FixedNotice tone="warning">
        Matriz de restrições: Admin não modera conteúdo; Gestor não cria nem edita plano; Suporte não altera nível;
        Financeiro não modera conteúdo e não cadastra usuários. A criação de administrador de topo exige aprovação
        conjunta de duas contas de topo existentes.
      </FixedNotice>

      <section aria-label="Contas administrativas">
        <SectionTitle className="mb-2">Contas administrativas ({adminUsers.length})</SectionTitle>
        <AdminTable
          ariaLabel="Contas administrativas"
          ordenacaoInicial={{ key: "nome", dir: "asc" }}
          colunas={[
            { key: "nome", label: "Nome" },
            { key: "email", label: "E-mail" },
            { key: "papel", label: "Papel" },
            { key: "twoFA", label: "Segundo fator", valor: (r) => (r.twoFA ? 1 : 0), render: (r) => (r.twoFA ? <Badge variant="ativo">2FA obrigatório</Badge> : <Badge variant="inativo">Sem 2FA</Badge>) },
            { key: "ativa", label: "Estado", valor: (r) => (r.ativa === false ? 0 : 1), render: (r) => (r.ativa === false ? <Badge variant="inativo">Desativada</Badge> : <Badge variant="ativo">Ativa</Badge>) },
            { key: "acoes", label: "Ações", render: (r) => (
              ehAdmin ? (
                <div className="flex flex-wrap gap-1 py-1">
                  {r.ativa === false ? (
                    <Button size="sm" variant="secondary" className="min-h-[44px]" onClick={() => iniciarMudancaEstado(r, true)} disabled={isLoading("adminUsers", r.id)}>Reativar</Button>
                  ) : (
                    <Button size="sm" variant="outline" className="min-h-[44px]" onClick={() => iniciarMudancaEstado(r, false)} disabled={isLoading("adminUsers", r.id)}>Desativar</Button>
                  )}
                </div>
              ) : null
            ) },
          ]}
          linhas={adminUsers}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Conta desativada não inicia nova sessão. A própria conta não se desativa; desativar conta de topo exige aprovação conjunta de duas contas de topo.
        </p>
      </section>

      <Card highlight="primary">
        <div className="space-y-4">
          <p className="font-heading text-lg font-semibold">Criar administrador</p>
          {!ehAdmin && (
            <FixedNotice tone="warning">
              Seu papel ({admin?.papel ?? "—"}) não cadastra administradores. Apenas SuperAdmin e Admin têm esta
              permissão — e o Admin não pode criar conta de topo.
            </FixedNotice>
          )}
          {ehAdmin && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nome completo" required error={erros.nome}>
                  <Input value={nome} onChange={(e) => setNome(e.target.value)} aria-label="Nome completo" />
                </Field>
                <Field label="E-mail institucional" required error={erros.email}>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="E-mail institucional" />
                </Field>
              </div>
              <Field label="Papel" required error={erros.papel ?? erros.permissao}>
                <Select
                  value={papel}
                  onChange={(e) => {
                    const v = e.target.value as "" | PapelNovo;
                    setPapel(v);
                    if (v === "SuperAdmin") setTwoFA(true);
                  }}
                  placeholder="Selecione o papel"
                  options={opcoesPapel}
                  aria-label="Papel da nova conta"
                />
              </Field>
              {papelDeTopo && (
                <TwoPersonApproval admins={adminUsers} aprovador1={aprovador1} aprovador2={aprovador2} onChange={(a1, a2) => { setAprovador1(a1); setAprovador2(a2); }} />
              )}
              {!papelDeTopo && (
                <ToggleDeclaracao
                  checked={twoFA}
                  onChange={setTwoFA}
                  titulo="Segundo fator obrigatório (2FA)"
                  texto="Contas de topo têm segundo fator obrigatório por padrão. Recomendado para todos os papéis."
                />
              )}
              <Button onClick={criar} disabled={precisaAprovacao && !aprovacaoOk || isLoading("adminUsers")}>
                {precisaAprovacao ? "Criar com aprovação conjunta" : "Criar conta"}
              </Button>
              {precisaAprovacao && !aprovacaoOk && (
                <p className="text-sm text-destructive-texto" role="alert">
                  Botão bloqueado até a aprovação conjunta de duas contas de topo distintas ser completada.
                </p>
              )}
            </>
          )}
        </div>
      </Card>

      <section aria-label="Histórico de contas">
        <SectionTitle className="mb-2">Histórico na trilha</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de criações de administradores"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          colunas={[
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "alvo", label: "Alvo" },
            { key: "estadoNovo", label: "Resultado" },
            { key: "motivo", label: "Motivo" },
          ]}
          linhas={db.trilha.filter((t) => t.alvo.startsWith("Administrador") || t.alvo === "Sessão administrativa")}
        />
      </section>

      <RodapeInterdicoes />

      {/* AD-24 — desativação/reativação com motivo obrigatório */}
      <MotiveRequiredSelect
        open={estadoAlvo !== null && !topoAberto}
        onClose={() => setEstadoAlvo(null)}
        titulo={estadoAlvo ? (estadoAlvo.novoAtivo ? `Reativar conta ${estadoAlvo.admin.nome}` : `Desativar conta ${estadoAlvo.admin.nome}`) : ""}
        descricao="Mudança de estado da conta administrativa, registrada na trilha imutável."
        motivos={MOTIVOS_ESTADO}
        exigirJustificativaSeOutro
        rotuloConfirmar={estadoAlvo?.novoAtivo ? "Reativar" : "Desativar"}
        onConfirmar={confirmarMudancaEstado}
      />

      {/* K68 — aprovação conjunta antes da desativação de conta de topo */}
      <Modal
        open={topoAberto && estadoAlvo !== null}
        onClose={() => { setTopoAberto(false); setEstadoAlvo(null); }}
        titulo={`Desativar conta de topo — ${estadoAlvo?.admin.nome ?? ""}`}
        actions={
          <div className="flex flex-col gap-2">
            <Button
              disabled={!aprovacaoConjuntaValida(adminUsers.filter((a) => a.id !== estadoAlvo?.admin.id), aprovTopo1, aprovTopo2)}
              onClick={() => setTopoAberto(false)}
            >
              Continuar para o motivo
            </Button>
            <Button variant="secondary" onClick={() => { setTopoAberto(false); setEstadoAlvo(null); }}>Cancelar</Button>
          </div>
        }
      >
        <TwoPersonApproval
          admins={adminUsers.filter((a) => a.id !== estadoAlvo?.admin.id)}
          aprovador1={aprovTopo1}
          aprovador2={aprovTopo2}
          onChange={(a1, a2) => { setAprovTopo1(a1); setAprovTopo2(a2); }}
        />
      </Modal>
    </div>
  );
}

export default function AdminAdministradores() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <AdministradoresAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}