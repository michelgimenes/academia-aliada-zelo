"use client";

// Shells de aplicação: AppShell (ALIADA/ZELO com TabBar mobile + sidebar desktop),
// AdminShell (navegação lateral com visibilidade por papel), guards de rota.
import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useApp, useHydrated, getDB } from "@/lib/store";
import { Skeleton, ChevronLeft, toast } from "@/components/kit";
import { Toaster } from "sonner";
import type { AppId } from "@/lib/types";
import {
  House, CalendarDays, Calculator, Users, Ellipsis, Search, ListChecks,
  Star, Building2, Moon, Sun, LogOut, Megaphone, Share2, ShieldAlert,
  CircleUser, ClipboardList, MapPinned, UserRoundCheck, Handshake, Wallet,
  CalendarCheck, Tags, FileDown, MessageSquareWarning, Newspaper, HelpCircle,
  FileText, TriangleAlert, HeartHandshake, Sparkles, IdCard, Award,
  GraduationCap, Menu, X,
} from "lucide-react";

const AUTH_PATHS = ["/aliada/entrar", "/aliada/cadastro", "/aliada/aceite", "/aliada/recuperar",
  "/zelo/entrar", "/zelo/cadastro", "/zelo/aceite", "/zelo/recuperar", "/admin"];

/* ---------- Skip link (AD-30 — WCAG 2.4.1) ----------
   Primeiro elemento focável de cada shell; visível apenas ao receber foco. */
function SkipLink() {
  return (
    <a
      href="#conteudo"
      className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-primary-forte focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
    >
      Pular para o conteúdo
    </a>
  );
}

/* ---------- Tema: aplica modo escuro + identidade do app ---------- */
function useThemeSync(app: AppId | "publica" | "none") {
  React.useEffect(() => {
    const html = document.documentElement;
    html.dataset.app = app === "none" ? "publica" : app;
    const pref = localStorage.getItem("aliada_theme_preference");
    if (pref === "dark" || pref === "light") {
      html.classList.toggle("dark", pref === "dark");
    } else {
      html.classList.toggle("dark", window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
  }, [app]);
}

export function ThemeToggle() {
  const [dark, setDark] = React.useState(false);
  React.useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const novo = !dark;
    setDark(novo);
    document.documentElement.classList.toggle("dark", novo);
    localStorage.setItem("aliada_theme_preference", novo ? "dark" : "light");
  };
  return (
    <button onClick={toggle} aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"}
      className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

/* ---------- Toaster ---------- */
export function Providers({ children }: { children: React.ReactNode }) {
  // C106 — storage cheio/indisponível (§10/E09): aviso canônico uma vez por janela de 15 s
  // (o throttling está no adaptador de storage do store, que emite o evento).
  React.useEffect(() => {
    const onStorageIndisponivel = () => {
      toast.aviso("Armazenamento local cheio ou indisponível: as alterações ficam ativas apenas nesta sessão e podem se perder ao recarregar.");
    };
    window.addEventListener("aliada:storage-indisponivel", onStorageIndisponivel);
    return () => window.removeEventListener("aliada:storage-indisponivel", onStorageIndisponivel);
  }, []);
  return (
    <>
      {children}
      <Toaster position="top-center" richColors={false} toastOptions={{
        style: { background: "var(--elevated)", color: "var(--foreground)", border: "1px solid var(--border)" },
      }} />
    </>
  );
}

/* ---------- Portão de hidratação ---------- */
export function HydrationGate({ children, app }: { children: React.ReactNode; app?: AppId | "publica" }) {
  const hydrated = useHydrated();
  useThemeSync((app as AppId) ?? "none");
  if (!hydrated) {
    return (
      <div className="min-h-dvh bg-background px-4 py-8">
        <Skeleton className="mx-auto h-8 w-48" />
        <div className="mx-auto mt-6 max-w-md space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

/* ---------- Guard de sessão ---------- */
export function RequireAuth({ app, children }: { app: "aliada" | "zelo"; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const db = useApp((s) => s.db);
  const hydrated = useHydrated();
  const pronto = useApp((s) => s._bootstrapConcluido);
  React.useEffect(() => {
    if (!hydrated || !pronto) return;
    if (AUTH_PATHS.some((p) => pathname.startsWith(p))) return;
    const s = db.sessao;
    if (!s) { router.replace(`/${app}/entrar?next=${encodeURIComponent(pathname)}`); return; }
    const esperado = app === "aliada" ? "profissional" : "contratante";
    if (s.role !== esperado) {
      // Nunca troca de aplicação automaticamente — manda para a entrada correta do papel
      router.replace(s.role === "profissional" ? "/aliada/entrar" : "/zelo/entrar");
      return;
    }
    const user = db.users.find((u) => u.id === s.userId);
    const termos = app === "aliada" ? user?.termos.aliada : user?.termos.zelo;
    if (!termos && pathname !== `/${app}/aceite`) router.replace(`/${app}/aceite`);
  }, [db.sessao, db.users, pathname, app, router, hydrated, pronto]);

  const authPath = AUTH_PATHS.some((p) => pathname.startsWith(p));
  if (authPath) return <>{children}</>;
  if (!hydrated || !pronto) return null; // aguarda hidratação + bootstrap de dados
  const s = db.sessao;
  if (!s || s.role !== (app === "aliada" ? "profissional" : "contratante")) return null; // aguarda redirecionamento do guard
  return <>{children}</>;
}

/* ---------- TabBar ---------- */
function TabBar({ app }: { app: "aliada" | "zelo" }) {
  const pathname = usePathname();
  const db = useApp((s) => s.db);
  const me = db.sessao?.userId;
  const naoLidas = db.notificacoes.filter((n) => n.userId === me && !n.lida).length > 0;
  const muralNaoLido = db.mural.filter((m) => !m.lidoPor.includes(me ?? "")).length > 0;

  const itens = app === "aliada"
    ? [
        { href: "/aliada/hoje", label: "Hoje", icono: House, badge: false },
        { href: "/aliada/agenda", label: "Agenda", icono: CalendarDays, badge: false },
        { href: "/aliada/orcamentos", label: "Orçamentos", icono: Calculator, badge: false },
        { href: "/aliada/carteira", label: "Clientes", icono: Users, badge: false },
        { href: "/aliada/mais", label: "Mais", icono: Ellipsis, badge: muralNaoLido },
      ]
    : [
        { href: "/zelo/buscar", label: "Buscar", icono: Search, badge: false },
        { href: "/zelo/solicitacoes", label: "Pedidos", icono: ListChecks, badge: false },
        { href: "/zelo/favoritos", label: "Favoritos", icono: Star, badge: false },
        { href: "/zelo/imoveis", label: "Imóveis", icono: Building2, badge: false },
        { href: "/zelo/mais", label: "Mais", icono: Ellipsis, badge: naoLidas },
      ];
  return (
    <nav aria-label={`Navegação ${app === "aliada" ? "ALIADA" : "ZELO"}`} className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-elevated safe-bottom lg:hidden">
      <ul className="grid grid-cols-5">
        {itens.map((it) => {
          const ativo = pathname === it.href || pathname.startsWith(it.href + "/");
          return (
            <li key={it.href}>
              <Link href={it.href} className={cn(
                "flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-ring",
                ativo ? "text-primary-texto" : "text-muted-foreground"
              )}>
                <it.icono className="h-5 w-5" aria-hidden strokeWidth={1.5} />
                <span>{it.label}</span>
                {/* AD-31: o estado "não lido" é anunciado por texto dentro do link;
                    o ponto magenta é decorativo */}
                {it.badge && (
                  <>
                    <span className="absolute mt-[-30px] ml-6 h-2 w-2 rounded-full bg-magenta" aria-hidden />
                    <span className="sr-only">— com itens não lidos</span>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------- AppHeader ---------- */
// C116 ([2.12.0]): o título único visível é o ScreenTitle (h1) do conteúdo — padrão
// já adotado na Administração (C31) e princípio AD-8 ("nada se repete visualmente").
// O header exibe marca (mobile) + ações + tema, sem repetir o título da rota.
// AD-7: em ≥1024px a marca fica só na sidebar.
// [2.26.0]/C163: cabeçalho idêntico ao topo da ACADEMIA — linha de 56 px com
// faixa de 2 px como BORDA inferior direta (sem filete cinza de
// 1 px acima), total 58 px = --altura-topo da ACADEMIA; a faixa do cabeçalho e a
// do cabeçalho da lateral ficam na mesma linha horizontal. O hambúrguer alterna
// a gaveta (mesma mecânica do botão-menu da ACADEMIA: abre/fecha, aria-expanded).
// [2.27.0]/C166: a faixa é ÚNICA nos três ambientes — var(--faixa-menu), âmbar
// #e8b86a também no ZELO (antes rosado), emenda do produto ao AD-22/AD-61 para
// os menus ficarem 100% idênticos (diferença restante: só os itens de navegação).
export function AppHeader({ app, voltar, acoes, onMenuAbrir, menuAberto }: { app: "aliada" | "zelo"; voltar?: boolean; acoes?: React.ReactNode; onMenuAbrir?: () => void; menuAberto?: boolean }) {
  const router = useRouter();
  const raiz = app === "aliada" ? "/aliada/hoje" : "/zelo/buscar";
  const marca = app === "aliada" ? "ALIADA" : "ZELO";
  return (
    <header className="sticky top-0 z-40 bg-background" style={{ borderBottom: "2px solid var(--faixa-menu)" }}>
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4">
        {/* [2.25.0]/C157 + [2.26.0]/C163: hambúrguer no mobile (abaixo de 1024px)
            abre a gaveta do menu lateral — mesma lista da sidebar, mesma mecânica
            da gaveta da ACADEMIA (botão alterna, cortina fecha, Esc fecha). */}
        {onMenuAbrir && (
          <button onClick={onMenuAbrir} aria-label="Abrir menu de navegação" aria-expanded={menuAberto} aria-controls="gaveta-nav" className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden focus-visible:outline-2 focus-visible:outline-ring">
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        )}
        {voltar ? (
          <button onClick={() => router.back()} aria-label="Voltar" className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-muted">
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
        ) : (
          <Link href={raiz} className="flex h-11 items-center rounded-lg px-1 font-heading text-lg font-bold text-primary lg:hidden">
            {marca}
          </Link>
        )}
        <div className="min-w-0 flex-1" />
        <div className="flex items-center gap-1">{acoes}<ThemeToggle /></div>
      </div>
    </header>
  );
}

/* ---------- Menu lateral desktop (AD-14) ----------
   Ocupa a altura inteira da tela (fixed inset-y-0) e exibe TODOS os destinos de
   navegação, agrupados como no menu "Mais" — sem depender de uma segunda página
   para navegar. "Mais" permanece como tela do TabBar no mobile. */
type ItemNav = {
  href?: string;
  onClick?: () => void;
  label: string;
  icono: React.ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean | "true" | "false" }>;
  badge?: boolean;
  destrutivo?: boolean;
};

type GrupoNav = { titulo?: string; itens: ItemNav[] };

function PontoNav({ ativo }: { ativo: boolean }) {
  if (!ativo) return null;
  return (
    <>
      {/* AD-31: ponto decorativo + anúncio por texto dentro do link */}
      <span className="h-2 w-2 shrink-0 rounded-full bg-magenta" aria-hidden />
      <span className="sr-only">— com itens não lidos</span>
    </>
  );
}

/* ---------- Grupos de navegação (sidebar desktop + gaveta mobile) ----------
   Fonte única dos destinos: a mesma lista alimenta a sidebar de ≥1024px e a
   gaveta do hambúrguer no mobile ([2.25.0]/C157) — badges, ausências
   estruturais e estado ativo idênticos nos dois caminhos. */
function useGruposNav(app: "aliada" | "zelo"): GrupoNav[] {
  const db = useApp((s) => s.db);
  const logout = useApp((s) => s.logout);
  const router = useRouter();

  const userId = db.sessao?.userId ?? "";
  const pro = app === "aliada" ? db.profissionais.find((p) => p.id === userId) : undefined;

  const muralNaoLido = db.mural.some((m) => !m.lidoPor.includes(userId));
  const notificacoesNaoLidas = db.notificacoes.some((n) => n.userId === userId && !n.lida);
  const solicitacoesNovas = db.solicitacoes.some((s) => s.profissionalId === userId && s.estado === "enviada");

  const planoPago = !!pro && pro.plano.id !== "livre";
  const anualPagoComCobranca = pro?.plano.id === "pro_anual" && pro.plano.primeiraCobrancaConfirmada;
  const portaoAberto = db.portaoGranpaz === "aberto";

  const sair = () => {
    logout();
    router.push(app === "aliada" ? "/aliada/entrar" : "/zelo/entrar");
  };

  const grupos: GrupoNav[] = app === "aliada"
    ? [
        { titulo: "Núcleo", itens: [
          { href: "/aliada/hoje", label: "Hoje", icono: House },
          { href: "/aliada/agenda", label: "Agenda", icono: CalendarDays },
          { href: "/aliada/orcamentos", label: "Orçamentos", icono: Calculator },
          { href: "/aliada/carteira", label: "Clientes", icono: Users },
          { href: "/aliada/solicitacoes", label: "Solicitações", icono: FileText, badge: solicitacoesNovas },
          // Academia ALIADA — sala interna de formação (plano de integração; posição
          // no conjunto de navegação definida em [2.21.0]/AD-56: abaixo de Solicitações).
          { href: "/aliada/academia", label: "Academia", icono: GraduationCap },
        ]},
        { titulo: "Perfil e divulgação", itens: [
          { href: "/aliada/perfil", label: "Perfil público e prévia", icono: CircleUser },
          { href: "/aliada/perfil/servicos", label: "Serviços e capacidades", icono: ClipboardList },
          { href: "/aliada/perfil/limites", label: "Limites e insumos", icono: ClipboardList },
          { href: "/aliada/perfil/area", label: "Área de atendimento", icono: MapPinned },
          { href: "/aliada/perfil/regulados", label: "Serviços regulados", icono: UserRoundCheck },
          { href: "/aliada/perfil/referencias", label: "Referências", icono: Handshake },
          { href: "/aliada/perfil/pagamento", label: "Pagamento e condições", icono: Wallet },
          { href: "/aliada/perfil/cancelamento", label: "Política de cancelamento", icono: CalendarCheck },
          { href: "/aliada/perfil/faixas", label: "Faixas de valores", icono: Tags },
          { href: "/aliada/link", label: "Link de divulgação", icono: Share2 },
        ]},
        { titulo: "Assinatura", itens: [
          { href: "/aliada/assinatura", label: "Minha Assinatura", icono: Sparkles },
          // [2.26.0]/C162: o item do certificado é GARANTIDO na navegação — sempre
          // presente (sem emissão, a página mostra o estado factual). O certificado
          // é emitido pela conclusão da formação na Academia (uma única vez por
          // conta) e o registro vive no banco, via API CRUD.
          { href: "/aliada/certificado", label: "Certificado da Academia", icono: Award },
          // Ausência estrutural: conferência documental só existe para anual pago com primeira cobrança confirmada
          ...(anualPagoComCobranca ? [{ href: "/aliada/conferencia", label: "Conferência documental", icono: UserRoundCheck }] : []),
          // Ausência estrutural (AD-17): benefícios Granpaz só existem para PRO Anual com o portão aberto
          ...(portaoAberto && pro?.plano.id === "pro_anual" ? [{ href: "/aliada/beneficios", label: "Benefícios incluídos", icono: Megaphone }] : []),
        ]},
        { titulo: "Autonomia e dados", itens: [
          { href: "/aliada/autonomia", label: "Painel de Autonomia", icono: ClipboardList },
          // Relatórios é recurso de plano pago: ausência estrutural no LIVRE
          ...(planoPago ? [{ href: "/aliada/relatorios", label: "Relatórios", icono: FileText }] : []),
          { href: "/aliada/exportar-dados", label: "Exportação de dados", icono: FileDown },
        ]},
        { titulo: "Segurança", itens: [
          { href: "/aliada/denuncia", label: "Segurança no atendimento", icono: MessageSquareWarning },
          { href: "/aliada/emergencia", label: "Emergência", icono: TriangleAlert },
          { href: "/aliada/seguranca-conta", label: "Segurança da conta", icono: ShieldAlert },
          { href: "/aliada/perfil/ocultar", label: "Ocultar perfil", icono: Share2 },
        ]},
        { titulo: "Ajuda e avisos", itens: [
          { href: "/aliada/mural", label: "Mural de Avisos", icono: Newspaper, badge: muralNaoLido },
          { href: "/aliada/ajuda", label: "Central de ajuda", icono: HelpCircle },
          { href: "/aliada/fale-conosco", label: "Fale Conosco", icono: MessageSquareWarning },
          { href: "/aliada/direitos", label: "Meus dados e direitos", icono: FileText },
        ]},
        { titulo: "Conta", itens: [
          { href: "/aliada/notificacoes", label: "Notificações", icono: Megaphone, badge: notificacoesNaoLidas },
          { href: "/aliada/cidade-uf", label: "Cidade e UF", icono: MapPinned },
          { href: "/aliada/conta", label: "Dados da conta", icono: IdCard },
          { onClick: sair, label: "Sair", icono: LogOut },
          // [2.24.0]/C152: "Excluir conta" saiu dos menus (lateral e "Mais") e passa a
          // viver na página "Dados da conta" (C-18a) — fluxo C-19 inalterado.
        ]},
      ]
    : [
        { titulo: "Núcleo", itens: [
          { href: "/zelo/buscar", label: "Buscar", icono: Search },
          { href: "/zelo/solicitacoes", label: "Pedidos", icono: ListChecks },
          { href: "/zelo/favoritos", label: "Favoritos", icono: Star },
          { href: "/zelo/imoveis", label: "Meus imóveis", icono: Building2 },
        ]},
        { titulo: "Perfil e conta", itens: [
          { href: "/zelo/perfil", label: "Meu perfil", icono: CircleUser },
          { href: "/zelo/cidade-uf", label: "Cidade e UF", icono: MapPinned },
          { href: "/zelo/conta", label: "Dados da conta", icono: IdCard },
          { href: "/zelo/notificacoes", label: "Notificações", icono: Megaphone, badge: notificacoesNaoLidas },
        ]},
        { titulo: "Segurança", itens: [
          { href: "/zelo/denuncia", label: "Denúncia de conduta abusiva", icono: MessageSquareWarning },
          { href: "/zelo/seguranca-conta", label: "Segurança da conta", icono: ShieldAlert },
        ]},
        { titulo: "Reputação e pedidos", itens: [
          { href: "/zelo/recomendacoes", label: "Minhas Recomendações", icono: HeartHandshake },
          { href: "/zelo/pedidos-abertos", label: "Pedidos em aberto", icono: ListChecks },
        ]},
        { titulo: "Ajuda e avisos", itens: [
          { href: "/zelo/mural", label: "Mural de Avisos", icono: Newspaper, badge: muralNaoLido },
          { href: "/zelo/ajuda", label: "Ajuda", icono: HelpCircle },
          { href: "/zelo/fale-conosco", label: "Fale Conosco", icono: MessageSquareWarning },
          { href: "/zelo/direitos", label: "Meus dados e direitos", icono: FileText },
        ]},
        { titulo: "Conta", itens: [
          { onClick: sair, label: "Sair", icono: LogOut },
          // [2.24.0]/C152: "Excluir conta" saiu dos menus (lateral e "Mais") e passa a
          // viver na página "Dados da conta" (C-18a) — fluxo C-19 inalterado.
        ]},
      ];

  return grupos;
}

/* ---------- Lista de navegação (compartilhada: sidebar desktop + gaveta mobile) ----------
   Fonte única dos destinos: a mesma lista alimenta a sidebar de ≥1024px e a
   gaveta do hambúrguer no mobile. [2.26.0]/C163 — os ITENS replicam as medidas
   exatas do menu lateral da ACADEMIA (.lateral-item/.lateral-secao): altura
   mínima 48 px, raio 8 px, texto de 15 px semibold, ícone de 22 px com traço
   1.8, hover na cor da superfície (na gaveta, sobre o fundo elevado, fica
   visível — mesmo comportamento da ACADEMIA nos dois contextos), item ativo em
   pílula suave (--menu-ativo) com texto primário no claro e âmbar no escuro;
   títulos de grupo com 12 px/600/caixa alta/espaçamento 0.06em e ritmo de 16 px
   entre grupos, itens empilhados sem folga vertical (como na ACADEMIA). */
function ListaNav({ grupos, pathname, aoEscolher }: { grupos: GrupoNav[]; pathname: string; aoEscolher?: () => void }) {
  return (
    <>
      {grupos.map((g, gi) => (
        <section key={g.titulo ?? `grupo-${gi}`} aria-label={g.titulo}>
          {g.titulo && (
            <p className={cn("px-3 pb-1 text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground", gi > 0 && "pt-4")}>{g.titulo}</p>
          )}
          <ul>
            {g.itens.map((it) => {
              const ativo = it.href ? (pathname === it.href || pathname.startsWith(it.href + "/")) : false;
              const conteudo = (
                <>
                  <it.icono className="h-[22px] w-[22px] shrink-0" aria-hidden strokeWidth={1.8} />
                  <span className="min-w-0 flex-1 truncate">{it.label}</span>
                  <PontoNav ativo={!!it.badge} />
                </>
              );
              return (
                <li key={it.href ?? it.label}>
                  {it.href ? (
                    <Link
                      href={it.href}
                      onClick={aoEscolher}
                      aria-current={ativo ? "page" : undefined}
                      className={cn(
                        "flex min-h-[48px] items-center gap-3 rounded-[8px] px-3 py-3 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-ring",
                        it.destrutivo
                          ? "text-destructive-texto hover:bg-surface"
                          : ativo
                            ? "bg-menu-ativo text-primary dark:text-amber"
                            : "text-foreground hover:bg-surface hover:text-foreground"
                      )}
                    >
                      {conteudo}
                    </Link>
                  ) : (
                    <button
                      onClick={() => { it.onClick?.(); aoEscolher?.(); }}
                      className={cn(
                        "flex min-h-[48px] w-full items-center gap-3 rounded-[8px] px-3 py-3 text-left text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-ring",
                        it.destrutivo ? "text-destructive-texto hover:bg-surface" : "text-foreground hover:bg-surface hover:text-foreground"
                      )}
                    >
                      {conteudo}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {/* AD-50 — travessia removida também do lado ZELO (paridade com a correção
          C33/AD-21 na ALIADA): nenhum ambiente convida a abrir o outro. A
          separação de contas continua informada, factual, nas telas de entrada. */}
    </>
  );
}

/* ---------- Sidebar desktop (AD-14) ----------
   Ocupa a altura inteira da tela (fixed inset-y-0) e exibe TODOS os destinos de
   navegação, agrupados como no menu "Mais" — sem depender de uma segunda página
   para navegar. "Mais" permanece como tela do TabBar no mobile. */
function Sidebar({ app }: { app: "aliada" | "zelo" }) {
  const pathname = usePathname();
  const grupos = useGruposNav(app);

  return (
    <nav
      aria-label={`Navegação lateral ${app === "aliada" ? "ALIADA" : "ZELO"}`}
      className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col lg:w-[264px] lg:border-r lg:border-border lg:bg-surface"
    >
      {/* [2.26.0]/C163 — lateral IDÊNTICA à da ACADEMIA: largura 264 px
          (--largura-lateral), cabeçalho da marca com 58 px totais (linha de
          56 px + faixa de 2 px como borda inferior direta —
          mesmo padrão do cabeçalho do conteúdo, na mesma linha horizontal) e
          rolagem com o mesmo ritmo (16 px/12 px/24 px). Os itens e títulos
          seguem as medidas exatas de .lateral-item/.lateral-secao (ListaNav).
          [2.27.0]/C166 — faixa âmbar única nos três ambientes (--faixa-menu). */}
      <div className="flex h-[58px] shrink-0 items-center bg-background px-4" style={{ borderBottom: "2px solid var(--faixa-menu)" }}>
        <p className="font-heading text-xl font-bold text-primary">{app === "aliada" ? "ALIADA" : "ZELO"}</p>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-6 pt-4">
        <ListaNav grupos={grupos} pathname={pathname} />
      </div>
    </nav>
  );
}

/* ---------- Gaveta do menu lateral no mobile ([2.25.0]/C157 + [2.26.0]/C163) ----------
   Idêntica à gaveta da ACADEMIA: desliza da esquerda (transform 200 ms), abaixo
   do cabeçalho fixo (topo 58 px), com 320 px (85vw no máximo), fundo elevado,
   borda direita e a mesma cortina violeta translúcida. Fecha na cortina, no Esc
   ou ao escolher um destino; o hambúrguer do cabeçalho alterna (abre/fecha),
   como o botão-menu da ACADEMIA. Sem cabeçalho próprio e sem botão de fechar —
   exatamente como na ACADEMIA, o cabeçalho fixo continua visível acima. O foco
   entra no primeiro item e volta ao hambúrguer ao fechar; Tab fica preso na
   gaveta (mesma armadilha de foco da ACADEMIA). O menu do rodapé (TabBar)
   permanece inalterado, e as páginas não mudam de composição. */
function GavetaMobile({ app, aberto, aoFechar }: { app: "aliada" | "zelo"; aberto: boolean; aoFechar: () => void }) {
  const pathname = usePathname();
  const grupos = useGruposNav(app);
  const refGaveta = React.useRef<HTMLDivElement | null>(null);

  // Entrada do foco: primeiro item focável da gaveta (mesmo comportamento da
  // ACADEMIA ao abrir). O retorno ao hambúrguer fica no AppShell (fecharMenu).
  React.useEffect(() => {
    if (!aberto) return;
    const primeiro = refGaveta.current?.querySelector<HTMLElement>("a[href], button:not([disabled])");
    primeiro?.focus();
  }, [aberto]);

  // Armadilha de foco (Tab) — igual a prenderFoco da ACADEMIA.
  const aoTecla = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !aberto) return;
    const caixa = refGaveta.current;
    if (!caixa) return;
    const focaveis = Array.from(caixa.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    const ativo = document.activeElement as HTMLElement | null;
    if (e.shiftKey && (ativo === primeiro || !caixa.contains(ativo))) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && (ativo === ultimo || !caixa.contains(ativo))) {
      e.preventDefault();
      primeiro.focus();
    }
  };

  return (
    <div
      className={cn("fixed inset-0 z-50 lg:hidden", !aberto && "pointer-events-none")}
      aria-hidden={!aberto}
      onKeyDown={aoTecla}
    >
      {/* Cortina idêntica à da ACADEMIA: violeta translúcido rgba(30,21,42,0.5),
          abaixo do cabeçalho (topo 58 px). Aparece/desaparece instantânea, como lá. */}
      <button
        className={cn("absolute inset-x-0 bottom-0 top-[58px] bg-[rgba(30,21,42,0.5)]", aberto ? "pointer-events-auto" : "pointer-events-none")}
        onClick={aoFechar}
        aria-label="Fechar menu de navegação"
        tabIndex={aberto ? 0 : -1}
      />
      <div
        ref={refGaveta}
        id="gaveta-nav"
        role="dialog"
        aria-modal="true"
        aria-label={`Menu de navegação ${app === "aliada" ? "ALIADA" : "ZELO"}`}
        inert={!aberto}
        className="absolute bottom-0 left-0 top-[58px] flex w-[min(320px,85vw)] flex-col border-r border-border bg-elevated duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] transition-transform"
        style={{ transform: aberto ? "translateX(0)" : "translateX(-105%)" }}
      >
        {/* Sem cabeçalho interno e sem botão de fechar: igual à gaveta da ACADEMIA,
            o cabeçalho fixo permanece visível acima (a gaveta começa nos itens).
            Rolagem com o mesmo ritmo da lateral da ACADEMIA no mobile (16/12 px,
            folga na base para o TabBar — análogo ao espelho do rodapé do curso). */}
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-20 pt-4">
          <ListaNav grupos={grupos} pathname={pathname} aoEscolher={aoFechar} />
        </div>
      </div>
    </div>
  );
}

/* ---------- AppShell completo ----------
   Desktop (≥1024px): sidebar fixa em altura integral à esquerda (AD-14); o header
   e o conteúdo ocupam a coluna restante. Mobile: header + conteúdo + TabBar. */
export function AppShell({ app, children, wide }: { app: "aliada" | "zelo"; children: React.ReactNode; wide?: boolean }) {
  // [2.25.0]/C157 + [2.26.0]/C163 — gaveta do hambúrguer (mobile): mesma lista da
  // sidebar, mesma mecânica da gaveta da ACADEMIA (o hambúrguer alterna; cortina,
  // Esc e escolha de destino fecham; foco entra no primeiro item e volta ao
  // hambúrguer). A gaveta fica MONTADA para deslizar (transform 200 ms). O
  // TabBar do rodapé segue igual.
  const [menuAberto, setMenuAberto] = React.useState(false);
  const fecharMenu = React.useCallback(() => {
    setMenuAberto(false);
    // Devolve o foco ao hambúrguer — exceto quando a navegação já reposicionou
    // o foco (escolha de um destino): mesmo critério da ACADEMIA.
    requestAnimationFrame(() => {
      const ativo = document.activeElement;
      const gaveta = document.getElementById("gaveta-nav");
      if (!ativo || ativo === document.body || (gaveta && gaveta.contains(ativo))) {
        document.querySelector<HTMLButtonElement>('button[aria-controls="gaveta-nav"]')?.focus();
      }
    });
  }, []);
  React.useEffect(() => {
    if (!menuAberto) return;
    const aoTecla = (e: KeyboardEvent) => { if (e.key === "Escape") fecharMenu(); };
    window.addEventListener("keydown", aoTecla);
    return () => window.removeEventListener("keydown", aoTecla);
  }, [menuAberto, fecharMenu]);
  return (
    <HydrationGate app={app}>
      <RequireAuth app={app}>
        <div className="min-h-dvh bg-background">
          <SkipLink />
          <Sidebar app={app} />
          <div className="flex min-h-dvh flex-col lg:ml-[264px]">
            <AppHeader app={app} menuAberto={menuAberto} onMenuAbrir={() => (menuAberto ? fecharMenu() : setMenuAberto(true))} />
            <main id="conteudo" tabIndex={-1} className={cn("w-full flex-1 px-4 pb-24 pt-4 focus-visible:outline-none lg:pb-8", wide ? "max-w-none" : "mx-auto max-w-5xl")}>
              {children}
            </main>
          </div>
          <TabBar app={app} />
          <GavetaMobile app={app} aberto={menuAberto} aoFechar={fecharMenu} />
        </div>
      </RequireAuth>
    </HydrationGate>
  );
}

/* ---------- Shell público (sem sessão) ---------- */
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <HydrationGate app="publica">
      <div className="flex min-h-dvh flex-col bg-background">
        <SkipLink />
        {/* C116 ([2.12.0]): título único é o ScreenTitle do conteúdo; header só marca + tema */}
        <header className="sticky top-0 z-40 border-b border-border bg-background">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
            <Link href="/" className="font-heading text-lg font-bold text-primary-texto">ALIADA · ZELO</Link>
            <div className="flex items-center gap-1"><ThemeToggle /></div>
          </div>
        </header>
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 focus-visible:outline-none">{children}</main>
        <footer className="mt-auto border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
          <Link href="/publica/selos" className="mx-2 hover:text-foreground">Selos</Link>
          <Link href="/publica/validar-certificado" className="mx-2 hover:text-foreground">Validar certificado</Link>
          <Link href="/publica/privacidade" className="mx-2 hover:text-foreground">Privacidade</Link>
          <Link href="/publica/termos" className="mx-2 hover:text-foreground">Termos</Link>
        </footer>
      </div>
    </HydrationGate>
  );
}

/* ---------- AdminShell ---------- */
const AD_GRUPOS: { grupo: string; itens: { href: string; label: string; papeis: string[] }[] }[] = [
  { grupo: "Fila humana", itens: [
    { href: "/admin/filas/conferencia", label: "Conferência documental", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/filas/licencas", label: "Licenças reguladas", papeis: ["Gestor", "SuperAdmin"] },
  ]},
  { grupo: "Moderação", itens: [
    { href: "/admin/moderacao/denuncias", label: "Denúncias", papeis: ["Suporte", "SuperAdmin"] },
    { href: "/admin/moderacao/avaliacoes", label: "Avaliações e recomendações", papeis: ["Suporte", "SuperAdmin"] },
  ]},
  { grupo: "Atendimento", itens: [
    { href: "/admin/atendimento", label: "Fale Conosco e triagem", papeis: ["Suporte", "Gestor", "Admin", "SuperAdmin", "Financeiro"] },
  ]},
  { grupo: "Catálogo e busca", itens: [
    { href: "/admin/catalogo", label: "Catálogo de serviços", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/coeficientes", label: "Coeficientes de tempo", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/pesos", label: "Pesos de ordenação", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/auditoria-ordenacao", label: "Auditoria de ordenação", papeis: ["Gestor", "SuperAdmin"] },
  ]},
  { grupo: "Comercial", itens: [
    { href: "/admin/planos", label: "Planos e cupons", papeis: ["Admin", "SuperAdmin"] },
    { href: "/admin/planos/portao", label: "Portão do benefício externo", papeis: ["Admin", "SuperAdmin"] },
    { href: "/admin/financeiro", label: "Financeiro", papeis: ["Financeiro", "SuperAdmin"] },
  ]},
  { grupo: "Conformidade", itens: [
    { href: "/admin/cache", label: "Cache e invalidação", papeis: ["Admin", "SuperAdmin"] },
    { href: "/admin/autonomia-agregado", label: "Autonomia — agregado", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/trilha", label: "Trilha de ações", papeis: ["Gestor", "SuperAdmin", "Admin", "Financeiro", "Suporte"] },
    { href: "/admin/incidentes", label: "Incidentes", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/registro-protegido", label: "Registro protegido", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/demanda-reprimida", label: "Demanda reprimida", papeis: ["Gestor", "SuperAdmin"] },
  ]},
  { grupo: "Operação", itens: [
    { href: "/admin/mural", label: "Mural", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/nivel-destaque", label: "Nível de destaque", papeis: ["Gestor", "SuperAdmin"] },
    { href: "/admin/administradores", label: "Administradores", papeis: ["SuperAdmin", "Admin"] },
  ]},
];

/* ---------- Lista de rotas da Administração ([2.21.0]/C146) ----------
   Fonte única usada pela sidebar desktop e pelo menu hambúrguer mobile — mesma
   visibilidade por papel (itens sem permissão não são renderizados; a rota
   responde 404, §A1.3) e mesmo padrão de link/estado ativo. */
function AdminListaRotas({ pathname, papel, aoEscolher }: { pathname: string; papel: string; aoEscolher?: () => void }) {
  return (
    <>
      <div className="mb-4">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Painel</p>
        <ul className="space-y-0.5">
          <li>
            <Link href="/admin/dashboard" onClick={aoEscolher} aria-current={pathname === "/admin/dashboard" ? "page" : undefined} className={cn(
              "flex min-h-[40px] items-center rounded-md px-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring",
              pathname === "/admin/dashboard" ? "bg-primary-forte text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}>Painel</Link>
          </li>
        </ul>
      </div>
      {AD_GRUPOS.map((g) => {
        const visiveis = g.itens.filter((i) => i.papeis.includes(papel));
        if (visiveis.length === 0) return null; // itens sem permissão NÃO são renderizados (404 na rota)
        return (
          <div key={g.grupo} className="mb-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{g.grupo}</p>
            <ul className="space-y-0.5">
              {visiveis.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} onClick={aoEscolher} aria-current={pathname === i.href ? "page" : undefined} className={cn(
                    "flex min-h-[40px] items-center rounded-md px-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring",
                    pathname === i.href ? "bg-primary-forte text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}>{i.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const db = useApp((s) => s.db);
  const logout = useApp((s) => s.logout);
  const router = useRouter();
  const pronto = useApp((s) => s._bootstrapConcluido);
  const auth = db.adminSessao && AUTH_PATHS.includes("/admin");
  const admin = db.adminUsers.find((a) => a.id === db.adminSessao);
  const papel = admin?.papel ?? "";
  // [2.21.0]/C146 — menu hambúrguer (mobile): gaveta com todas as rotas visíveis
  // ao papel; o menu do rodapé permanece inalterado.
  const [menuAberto, setMenuAberto] = React.useState(false);
  const fecharMenu = React.useCallback(() => setMenuAberto(false), []);
  const sair = () => { logout(); router.push("/"); };

  const hydrated = useHydrated();
  React.useEffect(() => {
    if (!hydrated) return;
    if (pathname === "/admin") return;
    if (!db.adminSessao) router.replace("/admin");
  }, [db.adminSessao, pathname, router, hydrated]);

  // Esc fecha a gaveta (acessibilidade — padrão do Modal do kit).
  React.useEffect(() => {
    if (!menuAberto) return;
    const aoTecla = (e: KeyboardEvent) => { if (e.key === "Escape") fecharMenu(); };
    window.addEventListener("keydown", aoTecla);
    return () => window.removeEventListener("keydown", aoTecla);
  }, [menuAberto, fecharMenu]);

  // Aguarda o bootstrap de dados (PostgreSQL) — evita 404 estrutural do AdminGuard
  // e o resetDemo do /admin disparar com adminUsers vazio durante a carga.
  if (!pronto) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background" aria-busy="true">
        <p className="text-sm text-muted-foreground">Carregando dados…</p>
      </div>
    );
  }

  return (
    <HydrationGate app="admin">
      <div className="flex min-h-dvh bg-background">
        <SkipLink />
        {/* [2.21.0]/C145: menu lateral fixo em altura integral (padrão AD-14 dos demais
            shells) — rolar a página não leva o cabeçalho "Administração" para fora da
            tela; a lista de rotas rola internamente. */}
        <aside className="hidden w-64 shrink-0 border-r border-border bg-elevated md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:flex-col">
          {/* AD-22: cabeçalho da marca com o mesmo padrão do cabeçalho do conteúdo */}
          <div className="flex h-14 shrink-0 items-center border-b border-border bg-background px-4">
            <p className="font-heading text-lg font-bold">Administração</p>
          </div>
          <div className="h-0.5 w-full shrink-0" aria-hidden style={{ backgroundColor: "var(--primary)" }} />
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <p className="mb-4 text-xs text-muted-foreground">{admin?.nome} · {papel}</p>
            <AdminListaRotas pathname={pathname} papel={papel} />
            <button onClick={sair} className="mt-4 flex min-h-[44px] w-full items-center gap-2 rounded-md px-2.5 text-sm font-semibold text-destructive-texto hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
              <LogOut className="h-4 w-4" aria-hidden /> Sair
            </button>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col md:ml-64">
          {/* C31: título único visível é o h1 do conteúdo; o header fica só com ações */}
          <header className="sticky top-0 z-40 border-b border-border bg-background">
            <div className="flex h-14 items-center justify-between px-4">
              <button onClick={() => setMenuAberto(true)} aria-label="Abrir menu de navegação" aria-expanded={menuAberto} aria-controls="menu-admin-mobile" className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted md:hidden focus-visible:outline-2 focus-visible:outline-ring">
                <Menu className="h-5 w-5" aria-hidden />
              </button>
              <div className="flex items-center gap-1"><ThemeToggle />
                <button onClick={sair} className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted md:hidden focus-visible:outline-2 focus-visible:outline-ring" aria-label="Sair"><LogOut className="h-5 w-5" /></button>
              </div>
            </div>
            <div className="h-0.5 w-full" aria-hidden style={{ backgroundColor: "var(--primary)" }} />
          </header>
          <main id="conteudo" tabIndex={-1} className="flex-1 px-4 py-4 focus-visible:outline-none md:px-6">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
        {/* Gaveta de navegação ([2.21.0]/C146) — mesmo padrão de cortina do Modal do kit;
            fecha ao escolher um destino, no Esc ou na cortina. Não substitui nem remove
            o menu do rodapé. */}
        {menuAberto && (
          <div className="fixed inset-0 z-50 md:hidden">
            <button className="absolute inset-0 bg-black/50" onClick={fecharMenu} aria-label="Fechar menu de navegação" tabIndex={-1} />
            <div id="menu-admin-mobile" role="dialog" aria-modal="true" aria-label="Menu de navegação da Administração" className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col border-r border-border bg-elevated">
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4">
                <p className="font-heading text-lg font-bold">Administração</p>
                <button onClick={fecharMenu} aria-label="Fechar menu" className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
              <div className="h-0.5 w-full shrink-0" aria-hidden style={{ backgroundColor: "var(--primary)" }} />
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <p className="mb-4 text-xs text-muted-foreground">{admin?.nome} · {papel}</p>
                <AdminListaRotas pathname={pathname} papel={papel} aoEscolher={fecharMenu} />
                <button onClick={sair} className="mt-4 flex min-h-[44px] w-full items-center gap-2 rounded-md px-2.5 text-sm font-semibold text-destructive-texto hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
                  <LogOut className="h-4 w-4" aria-hidden /> Sair
                </button>
              </div>
            </div>
          </div>
        )}
        {/* navegação mobile admin */}
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-elevated safe-bottom md:hidden" aria-label="Administração">
          {[
            { href: "/admin/dashboard", label: "Painel", icono: Megaphone },
            { href: "/admin/filas/conferencia", label: "Filas", icono: ListChecks },
            { href: "/admin/atendimento", label: "Atend.", icono: ShieldAlert },
            { href: "/admin/trilha", label: "Trilha", icono: CalendarDays },
            { href: "/admin/planos", label: "Comercial", icono: Star },
          ].map((i) => (
            <Link key={i.href} href={i.href} className={cn("flex min-h-[56px] flex-col items-center justify-center gap-0.5 py-2 text-xs font-semibold", pathname.startsWith(i.href) ? "text-primary-texto" : "text-muted-foreground")}>
              <i.icono className="h-5 w-5" aria-hidden strokeWidth={1.5} />
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="hidden">{auth ? "" : ""}</div>
      </div>
    </HydrationGate>
  );
}

export function verificarAcessoAdmin(pathname: string, papel: string): boolean {
  if (pathname === "/admin" || pathname === "/admin/dashboard") return true;
  for (const g of AD_GRUPOS) for (const i of g.itens) if (pathname.startsWith(i.href)) return i.papeis.includes(papel);
  return true;
}

export { toast };
