"use client";

// Componentes locais do módulo ZELO (K30, K46, K55, K56, K57, K59, K60, K61, K64)
// Criados aqui porque o kit compartilhado não os exporta — AGENTS-CONV permite
// componentes locais por pacote de rotas.
import * as React from "react";
import { Button, Card, Caption, FixedNotice, WarningCard, Textarea, ChipGroup, ToggleDeclaracao, StatusPill, Field } from "@/components/kit";
import { cn, dataHoraBR } from "@/lib/utils";
import type { AceiteEletronico, Pagamento, PagamentoEstado } from "@/lib/types";

/* K30 PropertySummary — retrato físico do imóvel, sem endereço exato */
export function PropertySummary({
  tipoConstrucao,
  areaM2,
  quartos,
  banheiros,
  andar,
  elevador,
  escadas,
  className,
}: {
  tipoConstrucao: string;
  areaM2: number;
  quartos: number;
  banheiros: number;
  andar: number;
  elevador: boolean;
  escadas: string;
  className?: string;
}) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      {tipoConstrucao === "madeira" ? "Construção de madeira" : tipoConstrucao === "mista" ? "Construção mista" : "Alvenaria"} · {areaM2} m² · {quartos} quartos · {banheiros} banheiros · andar {andar} · {elevador ? "com elevador" : "sem elevador"} · escadas {escadas === "ingremes" ? "íngremes" : "normais"}
    </p>
  );
}

/* K46 PartialResultNotice — busca parcial acima do teto de 3 s + refinar */
export function PartialResultNotice({ onRefinar }: { onRefinar: () => void }) {
  return (
    <div className="rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm" role="alert">
      <p className="font-semibold">Busca parcial</p>
      <p className="mt-1">
        A busca ultrapassou o teto de 3 segundos e retornou o melhor conjunto parcial obtido. Parte dos resultados pode não conter a profissional de melhor pontuação global.
      </p>
      {onRefinar && (
        <div className="mt-2">
          <Button variant="secondary" onClick={onRefinar}>
            Refinar busca
          </Button>
        </div>
      )}
    </div>
  );
}

/* K55 AgreementViewer — 13 cláusulas travadas */
export function AgreementViewer({ clausulas }: { clausulas: { numero: number; titulo: string; texto: string }[] }) {
  return (
    <div className="space-y-3">
      {clausulas.map((c) => (
        <div key={c.numero} className="rounded-xl border border-border bg-elevated p-4">
          <p className="font-heading text-sm font-semibold">
            Cláusula {c.numero} — {c.titulo}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-foreground/90">{c.texto}</p>
        </div>
      ))}
    </div>
  );
}

/* K56 VersionDiff — versões anteriores acessíveis */
export function VersionDiff({ versoes }: { versoes: { versao: number; motivo: string; momento: string }[] }) {
  if (versoes.length === 0) return <Caption>Nenhuma versão anterior. Qualquer alteração de escopo, data, valor ou condição gera nova versão e novo aceite bilateral.</Caption>;
  return (
    <div className="space-y-2">
      {versoes.map((v) => (
        <div key={v.versao} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface p-3 text-sm">
          <div>
            <p className="font-semibold">Versão {v.versao}</p>
            <p className="text-muted-foreground">{v.motivo}</p>
          </div>
          <p className="shrink-0 text-muted-foreground">{dataHoraBR(v.momento)}</p>
        </div>
      ))}
    </div>
  );
}

/* K57 ElectronicAcceptSheet */
export function ElectronicAcceptSheet({ aceite }: { aceite?: AceiteEletronico }) {
  if (!aceite)
    return (
      <div className="rounded-xl border border-border bg-surface p-4 text-sm text-muted-foreground">
        Aceite eletrônico ainda não registrado por esta parte.
      </div>
    );
  return (
    <div className="rounded-xl border border-border bg-elevated p-4 text-sm">
      <p className="font-heading font-semibold">Aceite eletrônico — {aceite.parte === "profissional" ? "profissional" : "contratante"}</p>
      <dl className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
        <Registro rotulo="Data e hora" valor={dataHoraBR(aceite.dataHora)} />
        <Registro rotulo="Origem de rede" valor={aceite.origemRede} />
        <Registro rotulo="Aparelho" valor={aceite.aparelho} />
        <Registro rotulo="Versão do documento" valor={aceite.versao} />
        <Registro rotulo="Resumo do conteúdo" valor={aceite.resumo} />
        <Registro rotulo="Código de confirmação" valor={aceite.codigo} />
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">
        O aceite eletrônico não é certificado digital qualificado. A força probatória decorre do aceite mútuo do meio, declarado pelas partes no documento.
      </p>
    </div>
  );
}

function Registro({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{rotulo}</dt>
      <dd className="font-medium">{valor}</dd>
    </div>
  );
}

/* K59 DeclaratoryPaymentPanel — 5 estados declaratórios */
const ESTADOS_PAGAMENTO: { estado: PagamentoEstado; rotulo: string }[] = [
  { estado: "aguardando", rotulo: "Aguardando — nenhuma das partes declarou" },
  { estado: "realizado_contratante", rotulo: "Contratante marcou realizado" },
  { estado: "confirmado_profissional", rotulo: "Profissional marcou confirmado" },
  { estado: "confirmado_ambos", rotulo: "Confirmado por ambos" },
  { estado: "divergencia", rotulo: "Divergência declaratória" },
];

export function DeclaratoryPaymentPanel({ pagamento }: { pagamento?: Pagamento }) {
  const atual = pagamento?.estado;
  return (
    <Card className="space-y-2">
      <p className="font-heading font-semibold">Painel declaratório do pagamento</p>
      <ul className="space-y-2">
        {ESTADOS_PAGAMENTO.map((e) => (
          <li key={e.estado} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm">
            <span>{e.rotulo}</span>
            {atual === e.estado && <StatusPill estado={e.estado} />}
          </li>
        ))}
      </ul>
      <Caption>A confirmação é integralmente declaratória. Não há verificação bancária, conciliação ou conferência de comprovante. A plataforma não sabe se o dinheiro chegou e não afirma que sabe.</Caption>
    </Card>
  );
}

/* K60 DivergenceComposer — aviso após 48 h, prazo de composição 5 dias, desfecho opcional */
export function DivergenceComposer({
  pagamento,
  desfecho,
  onDesfecho,
  onRegistrarDivergencia,
}: {
  pagamento?: Pagamento;
  desfecho: string;
  onDesfecho: (v: string) => void;
  onRegistrarDivergencia?: () => void;
}) {
  const aberta = pagamento?.estado === "divergencia";
  return (
    <div className="space-y-3">
      <Card className="space-y-2">
        <p className="font-heading font-semibold">Divergência declaratória</p>
        {!aberta && (
          <p className="text-sm text-muted-foreground">
            Divergência é o estado em que uma parte afirma ter pago (ou ter recebido) e a outra nega. Ela é registrada aqui, comunicada às duas partes e mantida apenas pelo prazo de composição.
          </p>
        )}
        {aberta && (
          <>
            <WarningCard>
              Aviso após 48 horas de divergência mantida, com orientação de composição direta entre as partes e prazo de {5} dias para registro do desfecho, se quiserem.
            </WarningCard>
            <Field label="Registro opcional de desfecho" help="Se quiserem registrar o combinado. A plataforma não audita valores nem confere comprovantes.">
              <Textarea value={desfecho} onChange={(e) => onDesfecho(e.target.value)} placeholder="Ex.: Combinamos que a diferença será ajustada na próxima sessão." maxLength={300} />
            </Field>
            <Caption>
              Este registro é transitório, serve apenas à comunicação entre as partes e é eliminado após o encerramento do prazo de composição, salvo denúncia formal registrada.
            </Caption>
          </>
        )}
        {!aberta && onRegistrarDivergencia && (
          <div>
            <Button variant="outline" onClick={onRegistrarDivergencia}>
              Registrar divergência declaratória (demonstração)
            </Button>
          </div>
        )}
      </Card>
      <Card className="space-y-2">
        <p className="font-heading font-semibold">O que a plataforma faz — e nunca faz</p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
          <li>Comunica a divergência às duas partes e mantém o registro transitório pelo prazo de composição.</li>
          <li>Não abre chamado de pendência de pagamento, não audita comprovante, não confere valor.</li>
          <li>Não bloqueia, não restringe e não suspende conta de contratante por inadimplência declarada. Não existe restrição de novas solicitações por inadimplência alegada.</li>
          <li>Não decide quem tem razão e não cobra em nome da profissional.</li>
        </ul>
      </Card>
      {pagamento?.estado && <p className="text-sm text-muted-foreground">Estado atual do pagamento: <StatusPill estado={pagamento.estado} /></p>}
    </div>
  );
}

/* K61 BlindReviewForm — contratante → profissional */
export function BlindReviewForm({
  pontualidade,
  qualidade,
  comunicacao,
  comentario,
  onNota,
  onComentario,
  onEnviar,
  enviando,
}: {
  pontualidade: number;
  qualidade: number;
  comunicacao: number;
  comentario: string;
  onNota: (campo: "pontualidade" | "qualidade" | "comunicacao", v: number) => void;
  onComentario: (v: string) => void;
  onEnviar: () => void;
  enviando?: boolean;
}) {
  const [mostrarOrientacao, setMostrarOrientacao] = React.useState(true);
  const estrelas = (campo: "pontualidade" | "qualidade" | "comunicacao", rotulo: string, valor: number) => (
    <div role="group" aria-label={rotulo} className="space-y-1">
      <p className="text-sm font-semibold">{rotulo}</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onNota(campo, n)}
            aria-label={`${n} de 5`}
            aria-pressed={valor === n}
            className={cn(
              "h-11 w-11 rounded-lg border text-lg font-bold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              valor >= n ? "border-warning bg-amber text-ink" : "border-border bg-elevated text-muted-foreground"
            )}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-4">
      <FixedNotice>
        Avaliação cega: o que você escrever só se torna público quando as duas partes avaliarem, ou após {7} dias. Nenhum dado seu é mostrado antes disso.
      </FixedNotice>
      {estrelas("pontualidade", "Pontualidade", pontualidade)}
      {estrelas("qualidade", "Qualidade", qualidade)}
      {estrelas("comunicacao", "Comunicação", comunicacao)}
      <Field label="Comentário (opcional)" help="Visível apenas após a publicação cega.">
        <Textarea value={comentario} onChange={(e) => onComentario(e.target.value)} maxLength={400} placeholder="Como foi o atendimento?" />
      </Field>
      {mostrarOrientacao ? (
        <div className="rounded-lg border border-border bg-surface p-3 text-sm">
          <p className="font-semibold">Sobre atrasos</p>
          <p className="mt-1 text-muted-foreground">
            Atrasos causados por portaria, espera de elevador ou trânsito não alteram o sentido da nota de pontualidade: eles têm causas comuns em deslocamento urbano. Avalie o combinado e a comunicação sobre o horário.
          </p>
          <button className="mt-2 text-sm font-semibold text-primary-texto underline" onClick={() => setMostrarOrientacao(false)}>
            Entendi — ocultar esta orientação
          </button>
        </div>
      ) : null}
      <Button onClick={onEnviar} loading={enviando}>
        Enviar avaliação
      </Button>
    </div>
  );
}

/* K64 RecommendationComposer — fase 2 */
export const ETIQUETAS_RECOMENDACAO = ["Pontual", "Cuidadosa", "Comunica bem", "Bom com animais", "Organizada"];

export function RecommendationComposer({
  etiquetas,
  texto,
  autorizacao,
  onEtiquetas,
  onTexto,
  onAutorizacao,
  onEnviar,
}: {
  etiquetas: string[];
  texto: string;
  autorizacao: boolean;
  onEtiquetas: (v: string[]) => void;
  onTexto: (v: string) => void;
  onAutorizacao: (v: boolean) => void;
  onEnviar: () => void;
}) {
  return (
    <div className="space-y-4">
      <Field label="Etiquetas de lista fechada">
        <ChipGroup options={ETIQUETAS_RECOMENDACAO.map((e) => ({ value: e, label: e }))} value={etiquetas} onChange={onEtiquetas} />
      </Field>
      <Field label={`Texto de recomendação (${texto.length}/200 caracteres)`} help="Sem dados de terceiros. A publicação é condicionada à avaliação cega e à moderação.">
        <Textarea value={texto} onChange={(e) => onTexto(e.target.value.slice(0, 200))} maxLength={200} />
      </Field>
      {/* K43 ConsentBlock — caixa desmarcada por padrão */}
      <ToggleDeclaracao
        checked={autorizacao}
        onChange={onAutorizacao}
        titulo="Autorizo o uso do meu nome de exibição nesta recomendação"
        texto="Sem esta autorização, a recomendação aparece apenas como contagem e etiquetas agregadas, sem identificação."
      />
      <Button onClick={onEnviar} disabled={etiquetas.length === 0 && texto.trim().length === 0}>
        Registrar recomendação
      </Button>
    </div>
  );
}

/* Bloco de texto de chave pix em texto plano (Z-20) */
export function ChavePixTextoPlano({ meio, chave }: { meio: string; chave: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{meio} — chave em texto plano</p>
      <p className="break-all rounded-lg border border-border bg-surface px-3 py-2 font-mono text-base" aria-live="polite">
        {chave}
      </p>
    </div>
  );
}
