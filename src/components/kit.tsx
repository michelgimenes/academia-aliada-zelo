"use client";

// Kit de componentes ALIADA · ZELO — implementa os padrões K01–K70 da especificação UI/UX
// Regras: cores sólidas (sem degradê), alvo de toque ≥44px, erro em texto abaixo do campo,
// nenhum estado comunicado só por cor, microcopy verbatim.

import * as React from "react";
import Link from "next/link";
import { cn, brl, numBR } from "@/lib/utils";
import { K, JANELAS } from "@/lib/constants";
import { AlertTriangle, CheckCircle2, ChevronLeft, Info, Lock, X } from "lucide-react";
import { toast as sonnerToast } from "sonner";

/* ===================== Botões (6.1) ===================== */
export function Button({
  variant = "primary",
  size = "default",
  className,
  loading,
  children,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "tertiary" | "danger" | "ghost" | "outline";
  size?: "default" | "sm" | "icon";
  loading?: boolean;
}) {
  const variants: Record<string, string> = {
    primary: "bg-primary-forte text-primary-foreground shadow-[0_4px_8px_rgba(107,76,154,0.20)] hover:brightness-90",
    secondary: "bg-transparent text-primary-texto border-2 border-primary hover:bg-primary/10",
    tertiary: "bg-transparent text-primary-texto hover:bg-primary/10",
    danger: "bg-destructive-forte text-white hover:brightness-90",
    ghost: "bg-transparent text-foreground hover:bg-muted",
    outline: "bg-background text-foreground border border-border hover:bg-muted",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[8px] font-heading font-semibold text-[16px] transition-all duration-100 active:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 disabled:pointer-events-none",
        size === "default" && "min-h-[48px] px-4",
        size === "sm" && "min-h-[40px] px-3 text-sm",
        size === "icon" && "h-11 w-11",
        variants[variant],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
      )}
      {children}
    </button>
  );
}

/* ===================== Cartões (6.2) ===================== */
export function Card({
  className,
  highlight,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { highlight?: "amber" | "primary" | "none" }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-elevated p-4",
        // AD-52 — acento base no topo de TODO cartão (2px, marca a 40%,
        // decorativo); os destaques fortes abaixo sobrescrevem largura e cor.
        "border-t-2 border-t-acento-topo",
        "dark:shadow-none shadow-[0_2px_8px_rgba(30,21,42,0.06)]",
        highlight === "amber" && "border-t-[3px] border-t-amber",
        highlight === "primary" && "border-t-[3px] border-t-primary",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ===================== Títulos ===================== */
export function ScreenTitle({ children, className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h1 className={cn("font-heading text-2xl font-bold leading-tight md:text-3xl", className)} {...props}>
      {children}
    </h1>
  );
}
export function SectionTitle({ children, className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2 className={cn("font-heading text-xl font-semibold leading-snug md:text-2xl", className)} {...props}>
      {children}
    </h2>
  );
}
export function CardTitle({ children, className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("font-heading text-lg font-semibold", className)} {...props}>
      {children}
    </h3>
  );
}
export function Caption({ children, className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props}>
      {children}
    </p>
  );
}

/* ===================== Campos (G2) ===================== */
export function Field({
  label,
  help,
  error,
  required,
  children,
  htmlFor,
  className,
}: {
  label: string;
  help?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  htmlFor?: string;
  className?: string;
}) {
  // Associação programática rótulo↔campo (RN-I02): quando o filho é um campo nativo
  // do kit, injeta um id único no campo e o referencia no htmlFor. Em outros filhos
  // (Segmented, ChipGroup, Stepper…), o rótulo fica sem htmlFor — um htmlFor apontando
  // para id inexistente é referência quebrada (WCAG 4.1.2), pior que não associar.
  const idGerado = React.useId();
  const id = htmlFor ?? idGerado.replace(/:/g, "");
  const eCampoNativo = (() => {
    try {
      const unico = React.Children.only(children);
      return React.isValidElement(unico) && (unico.type === Input || unico.type === Textarea || unico.type === Select);
    } catch {
      return false; // children múltiplos
    }
  })();
  const campo = (() => {
    if (!eCampoNativo) return children;
    const unico = React.Children.only(children) as React.ReactElement<{ id?: string }>;
    return React.cloneElement(unico, { id });
  })();
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={eCampoNativo ? id : undefined}
        className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
      >
        {label} {required && (
          <>
            <span aria-hidden>*</span>
            <span className="sr-only"> (obrigatório)</span>
          </>
        )}
      </label>
      {campo}
      {help && !error && <p className="text-sm text-muted-foreground">{help}</p>}
      {error && (
        <p className="flex items-start gap-1.5 text-sm text-destructive-texto" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          "h-12 w-full rounded-lg border border-input bg-elevated px-3 text-base text-foreground placeholder:text-muted-foreground/70",
          "focus-visible:outline-2 focus-visible:outline-2 focus-visible:outline-ring",
          className
        )}
        {...props}
      />
    );
  }
);

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          "min-h-[96px] w-full rounded-lg border border-input bg-elevated px-3 py-2 text-base text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-2 focus-visible:outline-ring",
          className
        )}
        {...props}
      />
    );
  }
);

export function Select({
  options,
  className,
  placeholder,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <select
      className={cn("h-12 w-full rounded-lg border border-input bg-elevated px-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-ring", className)}
      {...props}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/* K15 SegmentedControl — AD-15: o controle nunca transborda nem corta rótulos.
   Mecanismo: linhas flexíveis com largura mínima do próprio conteúdo e
   crescimento igualitário — linha única com larguras iguais quando cabe,
   múltiplas linhas sem corte quando não cabe. A propriedade `wrap` (AD-4)
   permanece na API por compatibilidade, com o mesmo comportamento. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  wrap,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  className?: string;
  wrap?: boolean;
  label?: string;
}) {
  // AD-28 — radiogroup com um único ponto de parada no Tab (roving tabindex)
  // e navegação por setas: ←/→/Home/End movem e selecionam.
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const aoTeclar = (e: React.KeyboardEvent, idx: number) => {
    let alvo: number | null = null;
    if (e.key === "ArrowRight") alvo = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft") alvo = (idx - 1 + options.length) % options.length;
    else if (e.key === "Home") alvo = 0;
    else if (e.key === "End") alvo = options.length - 1;
    if (alvo === null) return;
    e.preventDefault();
    onChange(options[alvo].value);
    refs.current[alvo]?.focus();
  };
  return (
    <div
      className={cn("flex flex-wrap gap-1 rounded-lg border border-border bg-surface p-1", className)}
      role="radiogroup"
      aria-label={label}
    >
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => { refs.current[i] = el; }}
          role="radio"
          aria-checked={value === o.value}
          tabIndex={value === o.value ? 0 : -1}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => aoTeclar(e, i)}
          className={cn(
            "min-h-[44px] min-w-fit flex-grow basis-0 rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            value === o.value ? "bg-primary-forte text-primary-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* K16 ChipGroup — estados "faz"/"não faz"/"não respondido" */
export function ChipGroup({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  className?: string;
}) {
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => toggle(o.value)}
          aria-pressed={value.includes(o.value)}
          className={cn(
            "min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            value.includes(o.value) ? "border-primary-forte bg-primary-forte text-primary-foreground" : "border-border bg-elevated text-foreground hover:bg-surface"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* Declaração de serviço com três estados (K23/K16 domínio) */
export function TriStatePicker({
  value,
  onChange,
  label,
  hint,
}: {
  value: "faz" | "nao_faz" | "nao_respondido";
  onChange: (v: "faz" | "nao_faz" | "nao_respondido") => void;
  label: string;
  hint?: string;
}) {
  const opts: { id: "faz" | "nao_faz" | "nao_respondido"; label: string }[] = [
    { id: "faz", label: "Faz" },
    { id: "nao_faz", label: "Não faz" },
    { id: "nao_respondido", label: "Sem resposta" },
  ];
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-elevated p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold">{label}</p>
      </div>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <div className="grid grid-cols-3 gap-1" role="group" aria-label={label}>
        {opts.map((o) => (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            aria-pressed={value === o.id}
            className={cn(
              "min-h-[44px] rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              value === o.id
                ? o.id === "faz"
                  ? "bg-success-forte text-on-success" // AD-50 — confirmação: verde sólido com texto claro
                  : o.id === "nao_faz"
                    ? "bg-destructive-forte text-white"
                    : "bg-muted-foreground text-on-muted"
                : "bg-surface text-muted-foreground hover:text-foreground"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* K17 Toggle com declaração textual */
export function ToggleDeclaracao({
  checked,
  onChange,
  titulo,
  texto,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  titulo: string;
  texto?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-elevated p-4">
      <div>
        <p className="text-sm font-semibold">{titulo}</p>
        {texto && <p className="mt-1 text-sm text-muted-foreground">{texto}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={titulo}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-ring",
          checked ? "bg-primary-forte" : "bg-border"
        )}
      >
        <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-6" : "left-1")} />
      </button>
    </div>
  );
}

/* K18 Stepper 0–99 */
export function Stepper({ value, onChange, min = 0, max = 99, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="inline-flex items-center gap-2" role="group" aria-label={label}>
      <button onClick={() => onChange(Math.max(min, value - 1))} aria-label={`Diminuir ${label}`} className="h-11 w-11 rounded-lg border border-border bg-elevated text-lg font-bold focus-visible:outline-2 focus-visible:outline-ring">−</button>
      <span className="min-w-[2.5rem] text-center text-base font-semibold" aria-live="polite">{value}</span>
      <button onClick={() => onChange(Math.min(max, value + 1))} aria-label={`Aumentar ${label}`} className="h-11 w-11 rounded-lg border border-border bg-elevated text-lg font-bold focus-visible:outline-2 focus-visible:outline-ring">+</button>
    </div>
  );
}

/* K19 DualMoneyRange — sempre faixa, nunca valor único */
export function DualMoneyRange({
  min,
  max,
  onMin,
  onMax,
  labelMin = "Mínimo",
  labelMax = "Máximo",
}: {
  min: number | undefined;
  max: number | undefined;
  onMin: (v: number | undefined) => void;
  onMax: (v: number | undefined) => void;
  labelMin?: string;
  labelMax?: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label={labelMin}>
        <Input inputMode="numeric" type="number" min={0} step={0.01} value={min ?? ""} onChange={(e) => onMin(e.target.value === "" ? undefined : Number(e.target.value))} aria-label={labelMin} />
      </Field>
      <Field label={labelMax}>
        <Input inputMode="numeric" type="number" min={0} step={0.01} value={max ?? ""} onChange={(e) => onMax(e.target.value === "" ? undefined : Number(e.target.value))} aria-label={labelMax} />
      </Field>
    </div>
  );
}

/* K20 DatePicker — primeira data válida destacada */
export function DatePicker({ value, onChange, min }: { value: string; onChange: (v: string) => void; min?: string }) {
  return <Input type="date" value={value} min={min} onChange={(e) => onChange(e.target.value)} />;
}

/* K21 WindowPicker */
export function WindowPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Segmented
      value={value}
      onChange={onChange}
      options={JANELAS.map((j) => ({ value: j.id, label: j.nome }))}
    />
  );
}

/* ===================== Selos, badges, rótulos ===================== */
export type PillEstado = string;

export function StatusPill({ estado, className }: { estado: PillEstado; className?: string }) {
  // AD-29 — texto sobre fill: ink sobre âmbar/aviso/sucesso (fills médios claros),
  // on-muted sobre muted-foreground, branco sobre primary-forte/destructive-forte.
  const mapa: Record<string, { label: string; classe: string }> = {
    enviada: { label: "Enviada", classe: "bg-primary-forte text-primary-foreground" },
    em_conversa: { label: "Em conversa", classe: "bg-primary-forte text-primary-foreground" },
    respondida: { label: "Respondida", classe: "bg-warning text-ink" },
    aceita: { label: "Aceita", classe: "bg-warning text-ink" },
    confirmada: { label: "Confirmada", classe: "bg-success-forte text-on-success" },
    convertida: { label: "Convertida em acordo", classe: "bg-success-forte text-on-success" },
    recusada: { label: "Recusada", classe: "bg-muted-foreground text-on-muted" },
    expirada: { label: "Expirada", classe: "bg-muted-foreground text-on-muted" },
    liberada: { label: "Liberada", classe: "bg-muted-foreground text-on-muted" },
    desistida: { label: "Desistida", classe: "bg-muted-foreground text-on-muted" },
    retirada: { label: "Retirada", classe: "bg-muted-foreground text-on-muted" },
    confirmado: { label: "Confirmado", classe: "bg-success-forte text-on-success" },
    em_execucao: { label: "Em execução", classe: "bg-warning text-ink" },
    concluido: { label: "Concluído", classe: "bg-success-forte text-on-success" },
    avaliado: { label: "Avaliado", classe: "bg-success-forte text-on-success" },
    cancelado_antes: { label: "Cancelado antes da sessão", classe: "bg-destructive-forte text-white" },
    cancelado_janela: { label: "Cancelado após início da janela", classe: "bg-destructive-forte text-white" },
    nao_comparecimento: { label: "Não comparecimento", classe: "bg-muted-foreground text-on-muted" },
    agendado: { label: "Agendado", classe: "bg-primary-forte text-primary-foreground" },
    cancelado: { label: "Cancelado", classe: "bg-muted-foreground text-on-muted" },
    rascunho: { label: "Rascunho", classe: "bg-muted-foreground text-on-muted" },
    enviado: { label: "Enviado", classe: "bg-primary-forte text-primary-foreground" },
    arquivado: { label: "Arquivado", classe: "bg-muted-foreground text-on-muted" },
    aguardando: { label: "Aguardando", classe: "bg-warning text-ink" },
    realizado_contratante: { label: "Contratante marcou realizado", classe: "bg-warning text-ink" },
    confirmado_profissional: { label: "Profissional marcou confirmado", classe: "bg-warning text-ink" },
    confirmado_ambos: { label: "Confirmado por ambos", classe: "bg-success-forte text-on-success" },
    divergencia: { label: "Divergência declaratória", classe: "bg-destructive-forte text-white" },
    ativa: { label: "Ativa", classe: "bg-success-forte text-on-success" },
    atraso: { label: "Em atraso", classe: "bg-warning text-ink" },
    cortesia: { label: "Cortesia", classe: "bg-warning text-ink" },
    cancelada: { label: "Cancelada", classe: "bg-muted-foreground text-on-muted" },
    contestado: { label: "Contestado", classe: "bg-warning text-ink" },
    nao_conferida: { label: "Não conferida", classe: "bg-muted-foreground text-on-muted" },
    em_analise: { label: "Em análise", classe: "bg-warning text-ink" },
    conferida: { label: "Conferida", classe: "bg-success-forte text-on-success" },
  };
  const m = mapa[estado] ?? { label: estado, classe: "bg-muted-foreground text-on-muted" };
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2 text-xs font-semibold", m.classe, className)}>
      {m.label}
    </span>
  );
}

/* Badge de verificação / status (6.5)
   AD-50 — padrão semântico dos fills sólidos: fato confirmado → verde sólido com
   texto claro (bg-success-forte text-on-success); fato não confirmado/erro →
   vermelho sólido com texto branco; pendência/atenção → âmbar com texto ink
   (meio-tom claro → texto escuro). O acento de marca (âmbar/rosado) fica para
   selos informativos ("verificacao"), nunca para confirmação de identidade. */
export function Badge({ variant = "verificacao", children, className }: { variant?: "verificacao" | "confirmado" | "ativo" | "pendente" | "inativo" | "erro" | "pro"; children: React.ReactNode; className?: string }) {
  // AD-29 — cores com contraste AA (texto ink sobre meios-tons claros)
  const classes = {
    verificacao: "bg-amber text-ink",
    confirmado: "bg-success-forte text-on-success",
    ativo: "bg-success-forte text-on-success",
    pendente: "bg-warning text-ink",
    inativo: "bg-muted-foreground text-on-muted",
    erro: "bg-destructive-forte text-white",
    pro: "bg-primary-forte text-primary-foreground",
  }[variant];
  return <span className={cn("inline-flex h-6 items-center rounded-full px-2 text-xs font-semibold", classes, className)}>{children}</span>;
}

/* K31 FactualLabel — AD-50: fato confirmado em verde sólido com texto claro;
   identidade não confirmada em vermelho sólido com texto branco; conferência em
   análise em âmbar com texto ink. O parágrafo factual permanece como legenda
   honesta do que foi (e não foi) conferido. */
export function FactualLabel({ estado, className }: { estado: "nao_conferida" | "em_analise" | "conferida"; className?: string }) {
  const TXT_NAO = "Cadastro com formato de CPF validado e e-mail confirmado; sem conferência de documento oficial ou titularidade.";
  if (estado === "conferida")
    return (
      <div className={cn("inline-flex items-center gap-2", className)}>
        <Badge variant="confirmado">Identidade confirmada</Badge>
      </div>
    );
  return (
    <div className={cn("space-y-1.5", className)}>
      {estado === "em_analise" ? (
        <Badge variant="pendente">Conferência em análise</Badge>
      ) : (
        <Badge variant="erro">Identidade não confirmada</Badge>
      )}
      <p className="text-sm text-muted-foreground">
        {TXT_NAO}
        {estado === "em_analise" && " Conferência de documento em análise."}
      </p>
    </div>
  );
}

/* K32 DocumentSeal — explicação em um toque do que foi e não foi conferido (revelação com aria-expanded, AD-31) */
export function DocumentSeal() {
  const [open, setOpen] = React.useState(false);
  const idNota = React.useId();
  return (
    <div className="space-y-2">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={idNota}
        className="inline-flex items-center gap-1.5 rounded-full bg-success-forte px-3 py-1.5 text-sm font-semibold text-on-success focus-visible:outline-2 focus-visible:outline-ring"
      >
        Identidade confirmada
        <Info className="h-4 w-4" aria-hidden />
      </button>
      {open && (
        <div id={idNota} className="rounded-lg border border-border bg-surface p-3 text-sm text-muted-foreground" role="note">
          <p className="font-semibold text-foreground">O que foi conferido:</p>
          <p>Legibilidade do documento oficial com foto e correspondência visual com a foto de rosto cadastrada. Exclusivo do plano anual pago.</p>
          <p className="mt-2 font-semibold text-foreground">O que não foi conferido:</p>
          <p>Não há checagem de antecedentes, não há biometria, não há conferência de idoneidade de terceiros, e a conferência documental não garante conduta futura. O resultado não expira.</p>
        </div>
      )}
    </div>
  );
}

/* K33 LevelContainer — Níveis 2 e 3 com o mesmo contorno; Nível 3 acresce selo textual */
export function LevelContainer({ nivel, children, className }: { nivel: 1 | 2 | 3; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-elevated",
        nivel === 1 ? "border-border" : "border-primary/40 bg-primary-soft/40",
        className
      )}
    >
      {nivel === 3 && (
        <div className="rounded-t-xl border-b border-primary/40 bg-primary-forte px-3 py-1.5 text-xs font-semibold text-primary-foreground">
          Qualidade Comprovada
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
}

/* K34 RatingSummary — média só com ≥3 avaliações */
export function RatingSummary({ media, contagem }: { media?: number; contagem: number }) {
  if (contagem < K.limiarAvaliacoes || media === undefined)
    return <p className="text-sm text-muted-foreground">Ainda sem avaliações suficientes</p>;
  return (
    <p className="text-sm font-semibold" aria-label={`Nota média ${media} de 5, ${contagem} avaliações`}>
      ★ {numBR(media, 1)} <span className="font-normal text-muted-foreground">({contagem} avaliações)</span>
    </p>
  );
}

/* K35 ClientCounter — informativo, nunca meta */
export function ClientCounter({ n }: { n: number }) {
  return (
    <p className="text-sm text-muted-foreground">
      <span className="font-semibold text-foreground">{n}</span> {n === 1 ? "cliente atendido" : "clientes atendidos"} pelo ZELO
    </p>
  );
}

/* K36 ReferenceCounter */
export function ReferenceCounter({ n }: { n: number }) {
  return <p className="text-sm text-muted-foreground">{n} referências informadas</p>;
}

/* K38 StateTimeline — só eventos de ciclo */
export function StateTimeline({ eventos }: { eventos: { rotulo: string; quando?: string }[] }) {
  return (
    <ol className="space-y-3">
      {eventos.map((ev, i) => (
        <li key={i} className="flex items-start gap-3">
          <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", ev.quando ? "bg-success" : "bg-border")} aria-hidden />
          <div>
            <p className="text-sm font-semibold">{ev.rotulo}</p>
            {ev.quando && <p className="text-sm text-muted-foreground">{ev.quando}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* K58 MoneyHighlight — ≥24pt (32px) negrito, imediatamente acima da chave */
export function MoneyHighlight({ children }: { children: React.ReactNode }) {
  return <p className="font-heading text-[32px] font-bold leading-tight tracking-tight">{children}</p>;
}

/* ===================== Estados e avisos ===================== */
/* K42 EmptyState */
export function EmptyState({ titulo, texto, acao, icone }: { titulo: string; texto: string; acao?: { href?: string; onClick?: () => void; label: string }; icone?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-surface p-8 text-center">
      {icone ?? <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary-texto" aria-hidden><Info className="h-8 w-8" /></div>}
      <div>
        <p className="font-heading font-semibold">{titulo}</p>
        <p className="mt-1 text-sm text-muted-foreground">{texto}</p>
      </div>
      {acao && (acao.href ? <Link href={acao.href}><Button>{acao.label}</Button></Link> : <Button onClick={acao.onClick}>{acao.label}</Button>)}
    </div>
  );
}

/* K39 FixedNotice — persistente no topo */
export function FixedNotice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "warning" }) {
  return (
    <div className={cn(
      "flex items-start gap-2 rounded-lg border p-3 text-sm",
      tone === "warning" ? "border-warning/40 bg-amber-soft text-foreground" : "border-border bg-surface text-foreground"
    )} role="note">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

/* K40 WarningCard — divergência avisável: fato + consequência prática */
export function WarningCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2 rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm", className)}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-texto" aria-hidden />
      <div className="text-foreground">{children}</div>
    </div>
  );
}

/* K41 RigidBlockAlert — motivo em linguagem comum + busca alternativa */
export function RigidBlockAlert({ motivo }: { motivo: string }) {
  return (
    <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3">
      <p className="flex items-start gap-2 text-sm text-foreground">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-destructive-texto" aria-hidden />
        <span>{motivo}</span>
      </p>
    </div>
  );
}

/* K44 QuotaNotice — aviso neutro de teto */
export function QuotaNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3 text-sm text-foreground" role="note">
      {children}
    </div>
  );
}

/* K45 UpsellNotice — texto padrão neutro */
export function UpsellNotice({ lista }: { lista: string[] }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3 text-sm">
      Você pode continuar no plano gratuito. O plano pago adiciona {lista.join(", ")}.
    </div>
  );
}

/* K50 NetworkStateBanner */
export function NetworkBanner({ offline }: { offline: boolean }) {
  if (!offline) return null;
  return (
    <div className="rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm font-semibold" role="alert">
      Sem conexão com a internet. Conecte-se para continuar.
    </div>
  );
}

/* Skeleton */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton-pulse rounded-lg", className)} aria-hidden />;
}

/* ===================== Estrutura (G1) ===================== */
export function WizardProgress({ passo, total }: { passo: number; total: number }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold" aria-live="polite">Passo {passo} de {total}</p>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(passo / total) * 100}%` }} />
      </div>
    </div>
  );
}

/* K06 BackGuard */
export function BackGuard({ open, onSalvar, onDescartar, onContinuar }: { open: boolean; onSalvar: () => void; onDescartar: () => void; onContinuar: () => void }) {
  if (!open) return null;
  return (
    <Modal open={open} onClose={onContinuar} titulo="Alterações não salvas">
      <p className="text-sm text-muted-foreground">Você alterou dados nesta tela. O rascunho vive apenas na memória desta tela.</p>
      <div className="mt-4 grid gap-2">
        <Button onClick={onSalvar}>Salvar</Button>
        <Button variant="secondary" onClick={onDescartar}>Descartar</Button>
        <Button variant="tertiary" onClick={onContinuar}>Continuar editando</Button>
      </div>
    </Modal>
  );
}

/* Modal acessível com suporte completo de teclado (AD-27 — padrão WAI-ARIA de diálogo):
   ao abrir, o foco entra no primeiro elemento focável; Tab/Shift+Tab circulam apenas
   dentro do diálogo (prisão de foco); Escape fecha (equivale a cancelar — sempre
   seguro); ao fechar, o foco retorna ao elemento que abriu; a rolagem do fundo fica
   bloqueada enquanto aberto. ConfirmDanger e BackGuard herdam via reutilização. */
export function Modal({ open, onClose, titulo, children, actions, size = "md" }: { open: boolean; onClose: () => void; titulo: string; children?: React.ReactNode; actions?: React.ReactNode; size?: "md" | "lg" }) {
  const refCaixa = React.useRef<HTMLDivElement | null>(null);
  const refGatilho = React.useRef<HTMLElement | null>(null);
  const refFechar = React.useRef(onClose);
  React.useEffect(() => {
    refFechar.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    if (!open) return;
    refGatilho.current = (document.activeElement as HTMLElement | null) ?? null;
    const rolagemAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const seletor =
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focaveis = () =>
      Array.from(refCaixa.current?.querySelectorAll<HTMLElement>(seletor) ?? []);
    const timer = window.setTimeout(() => {
      const lista = focaveis();
      (lista[0] ?? refCaixa.current)?.focus();
    }, 0);
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        refFechar.current();
        return;
      }
      if (e.key !== "Tab" || !refCaixa.current) return;
      const lista = focaveis();
      const ativo = document.activeElement as HTMLElement | null;
      if (lista.length === 0) {
        e.preventDefault();
        refCaixa.current.focus();
        return;
      }
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      if (!refCaixa.current.contains(ativo)) {
        e.preventDefault();
        (e.shiftKey ? ultimo : primeiro).focus();
      } else if (e.shiftKey && ativo === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && ativo === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener("keydown", aoTeclar, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", aoTeclar, true);
      document.body.style.overflow = rolagemAnterior;
      refGatilho.current?.focus?.();
      refGatilho.current = null;
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={titulo}>
      <button className="absolute inset-0 bg-black/50" onClick={() => refFechar.current()} aria-label="Fechar" tabIndex={-1} />
      <div
        ref={refCaixa}
        tabIndex={-1}
        className={cn(
          "relative z-10 w-full rounded-t-2xl border border-border bg-elevated p-4 sm:rounded-2xl",
          size === "md" ? "sm:max-w-md" : "sm:max-w-2xl",
          "max-h-[85vh] overflow-y-auto focus-visible:outline-none"
        )}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">{titulo}</h2>
          <button onClick={() => refFechar.current()} aria-label="Fechar" className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {children}
        {actions && <div className="mt-4 flex flex-col gap-2">{actions}</div>}
      </div>
    </div>
  );
}

/* Confirmação crítica (UI/UX 8.5) — Cancelar à esquerda, Excluir à direita */
export function ConfirmDanger({ open, onClose, onConfirm, titulo, texto, botaoConfirmar = "Excluir" }: { open: boolean; onClose: () => void; onConfirm: () => void; titulo: string; texto: string; botaoConfirmar?: string }) {
  return (
    <Modal open={open} onClose={onClose} titulo={titulo}>
      <p className="text-sm text-muted-foreground">{texto}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button variant="danger" onClick={onConfirm}>{botaoConfirmar}</Button>
      </div>
    </Modal>
  );
}

/* K07 ContextSessionHeader — sticky, identifica cliente e imóvel em duas linhas */
export function ContextSessionHeader({ origem, cliente, imovel }: { origem: "Cliente ZELO" | "Cliente próprio — fora do ZELO"; cliente: string; imovel: string }) {
  return (
    <div className="sticky top-[58px] z-20 -mx-4 mb-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
      <p className={cn("text-xs font-semibold uppercase tracking-wide", origem.startsWith("Cliente ZELO") ? "text-primary-texto" : "text-muted-foreground")}>{origem}</p>
      <p className="mt-0.5 text-base font-semibold">{cliente}</p>
      <p className="text-sm text-muted-foreground">{imovel}</p>
    </div>
  );
}

/* K08 LegalFooter — presente em todas as telas públicas */
export function LegalFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("mt-8 border-t border-border px-4 py-6", className)}>
      <nav className="mx-auto flex max-w-3xl flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground" aria-label="Links institucionais">
        <Link href="/publica/selos" className="hover:text-foreground">Entenda nossos Selos</Link>
        <Link href="/publica/privacidade" className="hover:text-foreground">Aviso de Privacidade</Link>
        <Link href="/publica/termos" className="hover:text-foreground">Termos</Link>
        <Link href="/publica/direitos" className="hover:text-foreground">Canal de direitos sem conta</Link>
        <Link href="/publica/encarregado" className="hover:text-foreground">Encarregado nomeado</Link>
        <Link href="/ajuda" className="hover:text-foreground">Central de ajuda</Link>
      </nav>
      <p className="mx-auto mt-3 max-w-3xl text-xs text-muted-foreground">
        ALIADA e ZELO são fornecedoras de software. Não custodiamos valores, não definimos preços e não garantimos resultado. Pagamento, execução e combinados acontecem direto entre as partes.
      </p>
    </footer>
  );
}

/* Toast helpers — sucesso/erro (UI/UX 8.5) */
export const toast = {
  sucesso: (msg: string) => sonnerToast.success(msg, { icon: <CheckCircle2 className="h-4 w-4 text-success-texto" /> }),
  erro: (msg: string) => sonnerToast.error(msg, { duration: 5000 }),
  info: (msg: string) => sonnerToast(msg),
  aviso: (msg: string) => sonnerToast.warning(msg, { duration: 8000 }),
};

/* Linha de lista padrão (44–48px de toque) */
export function ListRow({
  href,
  onClick,
  children,
  className,
}: { href?: string; onClick?: () => void; children: React.ReactNode; className?: string }) {
  const cls = cn(
    "flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-border bg-elevated px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-ring",
    className
  );
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  if (onClick) return <button onClick={onClick} className={cn(cls, "w-full")}>{children}</button>;
  return <div className={cls}>{children}</div>;
}

/* K47/K48 Checklist */
export function ChecklistItemRow({ item, onToggle, disabled }: { item: { id: string; descricao: string; secao: string; marcado: boolean }; onToggle: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={item.marcado}
      className={cn(
        "flex min-h-[48px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-ring",
        item.secao === "alertas" && "cursor-not-allowed opacity-90"
      )}
    >
      <span className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded border-2",
        item.marcado ? "border-primary-forte bg-primary-forte text-primary-foreground" : "border-border bg-elevated"
      )} aria-hidden>
        {item.marcado && <CheckCircle2 className="h-4 w-4" />}
      </span>
      <span className={cn("text-base", item.marcado && "text-muted-foreground line-through")}>{item.descricao}</span>
    </button>
  );
}

/* K49 PendingMarksBadge */
export function PendingMarksBadge({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <div className="border-t border-border bg-surface px-4 py-2 text-sm font-semibold" aria-live="polite">
      Marcações ainda não salvas: {n}
    </div>
  );
}

/* Avatar com foto de rosto ou iniciais */
export function Avatar({ nome, foto, size = 48 }: { nome: string; foto?: string; size?: number }) {
  const [falhou, setFalhou] = React.useState(false);
  const iniciais = nome.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const mostrarFoto = !!foto && !falhou;
  return mostrarFoto ? (
    <img
      src={foto}
      alt={`Foto de rosto de ${nome}`}
      width={size}
      height={size}
      className="rounded-full object-cover"
      style={{ width: size, height: size }}
      onError={() => setFalhou(true)}
    />
  ) : (
    <span className="flex items-center justify-center rounded-full bg-primary-soft font-heading font-semibold text-primary" style={{ width: size, height: size }} aria-hidden>
      {iniciais}
    </span>
  );
}

export { ChevronLeft, AlertTriangle, Info };
