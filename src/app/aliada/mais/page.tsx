"use client";

// /aliada/mais — Menu "Mais" (UI/UX A1.1): grupos fixos nesta ordem, ausência estrutural
// (nunca item desabilitado), pontos de não lido onde permitidos. Sem travessia para o
// ZELO (AD-21: dentro da ALIADA não há incentivo de contratação).

import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Caption, ListRow, ScreenTitle } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import {
  Award, CalendarCheck, CircleUser, ClipboardList, FileDown, FileText, GraduationCap, Handshake, HelpCircle,
  IdCard, LogOut, MapPinned, Megaphone, MessageSquareWarning, Newspaper, Share2,
  ShieldAlert, Sparkles, Star, Tags, UserRoundCheck, Wallet,
} from "lucide-react";

type PontoProps = { ativo: boolean };

function Ponto({ ativo }: PontoProps) {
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
  const me = useProfissionalAtual();
  const router = useRouter();

  if (!me) return null;

  const planoPago = me.plano.id !== "livre";
  const anualPagoComCobranca = me.plano.id === "pro_anual" && me.plano.primeiraCobrancaConfirmada;
  const portaoAberto = db.portaoGranpaz === "aberto";

  const muralNaoLido = db.mural.some((m) => !m.lidoPor.includes(me.id));
  const notificacoesNaoLidas = db.notificacoes.some((n) => n.userId === me.id && !n.lida);
  const solicitacoesNovas = db.solicitacoes.some((s) => s.profissionalId === me.id && s.estado === "enviada");

  const sair = () => {
    logout();
    router.push("/aliada/entrar");
  };

  return (
    <AppShell app="aliada">
        <ScreenTitle>Mais</ScreenTitle>
<Caption className="mt-1.5 mb-6">Todos os destinos da sua conta, agrupados por tema.</Caption>
      <div className="space-y-6">
        <div>
          <p className="font-heading text-xl font-bold">{me.nomeExibicao}</p>
          <Caption>
            Plano {me.plano.id === "livre" ? "LIVRE" : me.plano.id === "pro_mensal" ? "PRO Mensal" : "PRO Anual"} · Nível {me.nivel} · {me.cidade} - {me.uf}
          </Caption>
        </div>

        <Grupo titulo="Perfil e divulgação">
          <ListRow href="/aliada/perfil"><span className="flex items-center gap-3 text-sm font-semibold"><CircleUser className="h-5 w-5 text-primary" aria-hidden /> Perfil público e prévia</span></ListRow>
          <ListRow href="/aliada/perfil/servicos"><span className="flex items-center gap-3 text-sm font-semibold"><ClipboardList className="h-5 w-5 text-primary" aria-hidden /> Serviços e capacidades</span></ListRow>
          <ListRow href="/aliada/perfil/limites"><span className="flex items-center gap-3 text-sm font-semibold"><ClipboardList className="h-5 w-5 text-primary" aria-hidden /> Limites e insumos</span></ListRow>
          <ListRow href="/aliada/perfil/area"><span className="flex items-center gap-3 text-sm font-semibold"><MapPinned className="h-5 w-5 text-primary" aria-hidden /> Área de atendimento</span></ListRow>
          <ListRow href="/aliada/perfil/regulados"><span className="flex items-center gap-3 text-sm font-semibold"><UserRoundCheck className="h-5 w-5 text-primary" aria-hidden /> Serviços regulados</span></ListRow>
          <ListRow href="/aliada/perfil/referencias"><span className="flex items-center gap-3 text-sm font-semibold"><Handshake className="h-5 w-5 text-primary" aria-hidden /> Referências</span></ListRow>
          <ListRow href="/aliada/perfil/pagamento"><span className="flex items-center gap-3 text-sm font-semibold"><Wallet className="h-5 w-5 text-primary" aria-hidden /> Pagamento e condições</span></ListRow>
          <ListRow href="/aliada/perfil/cancelamento"><span className="flex items-center gap-3 text-sm font-semibold"><CalendarCheck className="h-5 w-5 text-primary" aria-hidden /> Política de cancelamento</span></ListRow>
          <ListRow href="/aliada/perfil/faixas"><span className="flex items-center gap-3 text-sm font-semibold"><Tags className="h-5 w-5 text-primary" aria-hidden /> Faixas de valores</span></ListRow>
          <ListRow href="/aliada/link">
            <span className="flex items-center gap-3 text-sm font-semibold"><Share2 className="h-5 w-5 text-primary" aria-hidden /> Link de divulgação</span>
          </ListRow>
        </Grupo>

        <Grupo titulo="Solicitações e reputação">
          <ListRow href="/aliada/solicitacoes">
            <span className="flex items-center gap-3 text-sm font-semibold"><FileText className="h-5 w-5 text-primary" aria-hidden /> Caixa de solicitações</span>
            <Ponto ativo={solicitacoesNovas} />
          </ListRow>
          {/* Academia ALIADA — sala interna de formação (plano de integração); posição no conjunto
              de navegação definida em [2.21.0]/AD-56: abaixo de Solicitações, como na sidebar */}
          <ListRow href="/aliada/academia"><span className="flex items-center gap-3 text-sm font-semibold"><GraduationCap className="h-5 w-5 text-primary" aria-hidden /> Academia</span></ListRow>
          <ListRow href="/aliada/avaliacoes"><span className="flex items-center gap-3 text-sm font-semibold"><Star className="h-5 w-5 text-primary" aria-hidden /> Avaliações</span></ListRow>
        </Grupo>

        <Grupo titulo="Assinatura">
          <ListRow href="/aliada/assinatura"><span className="flex items-center gap-3 text-sm font-semibold"><Sparkles className="h-5 w-5 text-primary" aria-hidden /> Minha Assinatura</span></ListRow>
          {/* [2.26.0]/C162: o item do certificado é garantido no conjunto de navegação
              (paridade sidebar ↔ Mais, padrão AD-14); sem emissão, a página mostra o
              estado factual. */}
          <ListRow href="/aliada/certificado"><span className="flex items-center gap-3 text-sm font-semibold"><Award className="h-5 w-5 text-primary" aria-hidden /> Certificado da Academia</span></ListRow>
          {/* Ausência estrutural: conferência documental só existe para anual pago com primeira cobrança confirmada */}
          {anualPagoComCobranca && (
            <ListRow href="/aliada/conferencia"><span className="flex items-center gap-3 text-sm font-semibold"><UserRoundCheck className="h-5 w-5 text-primary" aria-hidden /> Conferência documental</span></ListRow>
          )}
          {/* Ausência estrutural (AD-17): benefícios Granpaz só existem para PRO Anual com o portão aberto */}
          {portaoAberto && me.plano.id === "pro_anual" && (
            <ListRow href="/aliada/beneficios"><span className="flex items-center gap-3 text-sm font-semibold"><Megaphone className="h-5 w-5 text-primary" aria-hidden /> Benefícios incluídos</span></ListRow>
          )}
        </Grupo>

        <Grupo titulo="Autonomia e dados">
          <ListRow href="/aliada/autonomia"><span className="flex items-center gap-3 text-sm font-semibold"><ClipboardList className="h-5 w-5 text-primary" aria-hidden /> Painel de Autonomia</span></ListRow>
          {/* Relatórios é recurso de plano pago: ausência estrutural no LIVRE */}
          {planoPago && (
            <ListRow href="/aliada/relatorios"><span className="flex items-center gap-3 text-sm font-semibold"><FileText className="h-5 w-5 text-primary" aria-hidden /> Relatórios</span></ListRow>
          )}
          <ListRow href="/aliada/exportar-dados"><span className="flex items-center gap-3 text-sm font-semibold"><FileDown className="h-5 w-5 text-primary" aria-hidden /> Exportação de dados</span></ListRow>
        </Grupo>

        <Grupo titulo="Segurança">
          <ListRow href="/aliada/denuncia"><span className="flex items-center gap-3 text-sm font-semibold"><MessageSquareWarning className="h-5 w-5 text-primary" aria-hidden /> Segurança no atendimento</span></ListRow>
          <ListRow href="/aliada/seguranca-conta"><span className="flex items-center gap-3 text-sm font-semibold"><ShieldAlert className="h-5 w-5 text-primary" aria-hidden /> Segurança da conta</span></ListRow>
          <ListRow href="/aliada/perfil/ocultar"><span className="flex items-center gap-3 text-sm font-semibold"><Share2 className="h-5 w-5 text-primary" aria-hidden /> Ocultar perfil</span></ListRow>
        </Grupo>

        <Grupo titulo="Ajuda e avisos">
          <ListRow href="/aliada/mural">
            <span className="flex items-center gap-3 text-sm font-semibold"><Newspaper className="h-5 w-5 text-primary" aria-hidden /> Mural de Avisos</span>
            <Ponto ativo={muralNaoLido} />
          </ListRow>
          <ListRow href="/aliada/ajuda"><span className="flex items-center gap-3 text-sm font-semibold"><HelpCircle className="h-5 w-5 text-primary" aria-hidden /> Central de ajuda</span></ListRow>
          <ListRow href="/aliada/fale-conosco"><span className="flex items-center gap-3 text-sm font-semibold"><MessageSquareWarning className="h-5 w-5 text-primary" aria-hidden /> Fale Conosco</span></ListRow>
          <ListRow href="/aliada/direitos"><span className="flex items-center gap-3 text-sm font-semibold"><FileText className="h-5 w-5 text-primary" aria-hidden /> Meus dados e direitos</span></ListRow>
        </Grupo>

        <Grupo titulo="Conta">
          <ListRow href="/aliada/notificacoes">
            <span className="flex items-center gap-3 text-sm font-semibold"><Megaphone className="h-5 w-5 text-primary" aria-hidden /> Notificações</span>
            <Ponto ativo={notificacoesNaoLidas} />
          </ListRow>
          <ListRow href="/aliada/cidade-uf"><span className="flex items-center gap-3 text-sm font-semibold"><MapPinned className="h-5 w-5 text-primary" aria-hidden /> Cidade e UF</span></ListRow>
          <ListRow href="/aliada/conta"><span className="flex items-center gap-3 text-sm font-semibold"><IdCard className="h-5 w-5 text-primary" aria-hidden /> Dados da conta</span></ListRow>
          <ListRow onClick={sair}><span className="flex items-center gap-3 text-sm font-semibold"><LogOut className="h-5 w-5 text-primary" aria-hidden /> Sair</span></ListRow>
        </Grupo>
      </div>
    </AppShell>
  );
}
