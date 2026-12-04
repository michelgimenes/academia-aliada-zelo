"use client";

// Z-menu — Mais (contratante ZELO). Grupos fixos: Perfil e conta, Segurança,
// Recomendações (fase 2), Pedidos em aberto (fase 2), Ajuda e avisos, Conta.
// AD-50 — atalho "Sou profissional (ir para a ALIADA)" removido (paridade com a
// correção C33/AD-21 na ALIADA): nenhum ambiente convida a abrir o outro; a
// separação de contas segue informada de modo factual na tela de entrada.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Caption, ListRow, ScreenTitle } from "@/components/kit";
import { useApp, useContratanteAtual } from "@/lib/store";
import {
  Building2, CircleUser, FileText, HelpCircle, HeartHandshake, IdCard, ListChecks,
  LogOut, MapPinned, Megaphone, MessageSquareWarning, Newspaper, ShieldAlert,
} from "lucide-react";

function Ponto({ ativo }: { ativo: boolean }) {
  if (!ativo) return null;
  return <span className="h-2 w-2 shrink-0 rounded-full bg-magenta" aria-label="Há itens não lidos" />;
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section aria-label={titulo} className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{titulo}</p>
      {children}
    </section>
  );
}

export default function MaisPage() {
  const db = useApp((s) => s.db);
  const logout = useApp((s) => s.logout);
  const me = useContratanteAtual();
  const router = useRouter();

  if (!me) return null;

  const muralNaoLido = db.mural.some((m) => !m.lidoPor.includes(me.id));
  const notificacoesNaoLidas = db.notificacoes.some((n) => n.userId === me.id && !n.lida);
  const recomendacoesCount = db.recomendacoes.filter((r) => r.autorId === me.id && !r.revogada).length;

  const sair = () => {
    logout();
    router.push("/zelo/entrar");
  };

  return (
    <AppShell app="zelo">
        <ScreenTitle>Mais</ScreenTitle>
<Caption className="mt-1.5 mb-6">Todos os destinos da sua conta, agrupados por tema.</Caption>
      <div className="space-y-6">
        <div>
          <p className="font-heading text-xl font-bold">{me.nomeExibicao}</p>
          <Caption>{me.tipoPessoa === "pj" ? "Pessoa jurídica" : "Pessoa física"} · {me.cidade} - {me.uf}</Caption>
        </div>

        <Grupo titulo="Perfil e conta">
          <ListRow href="/zelo/perfil"><span className="flex items-center gap-3 text-sm font-semibold"><CircleUser className="h-5 w-5 text-primary" aria-hidden /> Meu perfil</span></ListRow>
          <ListRow href="/zelo/cidade-uf"><span className="flex items-center gap-3 text-sm font-semibold"><MapPinned className="h-5 w-5 text-primary" aria-hidden /> Cidade e UF</span></ListRow>
          <ListRow href="/zelo/conta"><span className="flex items-center gap-3 text-sm font-semibold"><IdCard className="h-5 w-5 text-primary" aria-hidden /> Dados da conta</span></ListRow>
          <ListRow href="/zelo/notificacoes">
            <span className="flex items-center gap-3 text-sm font-semibold"><Megaphone className="h-5 w-5 text-primary" aria-hidden /> Notificações</span>
            <Ponto ativo={notificacoesNaoLidas} />
          </ListRow>
        </Grupo>

        <Grupo titulo="Segurança">
          <ListRow href="/zelo/denuncia"><span className="flex items-center gap-3 text-sm font-semibold"><MessageSquareWarning className="h-5 w-5 text-primary" aria-hidden /> Denúncia de conduta abusiva</span></ListRow>
          <ListRow href="/zelo/seguranca-conta"><span className="flex items-center gap-3 text-sm font-semibold"><ShieldAlert className="h-5 w-5 text-primary" aria-hidden /> Segurança da conta</span></ListRow>
        </Grupo>

        <Grupo titulo="Reputação e pedidos">
          <ListRow href="/zelo/recomendacoes">
            <span className="flex items-center gap-3 text-sm font-semibold"><HeartHandshake className="h-5 w-5 text-primary" aria-hidden /> Minhas Recomendações{recomendacoesCount > 0 ? ` (${recomendacoesCount})` : ""}</span>
          </ListRow>
          <ListRow href="/zelo/pedidos-abertos">
            <span className="flex items-center gap-3 text-sm font-semibold"><ListChecks className="h-5 w-5 text-primary" aria-hidden /> Pedidos em aberto</span>
          </ListRow>
          <ListRow href="/zelo/imoveis"><span className="flex items-center gap-3 text-sm font-semibold"><Building2 className="h-5 w-5 text-primary" aria-hidden /> Meus imóveis</span></ListRow>
        </Grupo>

        <Grupo titulo="Ajuda e avisos">
          <ListRow href="/zelo/mural">
            <span className="flex items-center gap-3 text-sm font-semibold"><Newspaper className="h-5 w-5 text-primary" aria-hidden /> Mural de Avisos</span>
            <Ponto ativo={muralNaoLido} />
          </ListRow>
          <ListRow href="/zelo/ajuda"><span className="flex items-center gap-3 text-sm font-semibold"><HelpCircle className="h-5 w-5 text-primary" aria-hidden /> Ajuda</span></ListRow>
          <ListRow href="/zelo/fale-conosco"><span className="flex items-center gap-3 text-sm font-semibold"><MessageSquareWarning className="h-5 w-5 text-primary" aria-hidden /> Fale Conosco</span></ListRow>
          <ListRow href="/zelo/direitos"><span className="flex items-center gap-3 text-sm font-semibold"><FileText className="h-5 w-5 text-primary" aria-hidden /> Meus dados e direitos</span></ListRow>
        </Grupo>

        <Grupo titulo="Conta">
          <ListRow onClick={sair}><span className="flex items-center gap-3 text-sm font-semibold"><LogOut className="h-5 w-5 text-primary" aria-hidden /> Sair</span></ListRow>
        </Grupo>
      </div>
    </AppShell>
  );
}
