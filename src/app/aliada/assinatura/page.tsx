"use client";

// A-50 — Minha Assinatura: comparativo de planos com o plano atual destacado,
// regra de não restituição exibida antes da contratação e repetida no cancelamento,
// cancelamento em até 3 toques (2 modais), arrependimento em 7 dias, crédito
// proporcional na migração, cortesia D+1/D+3/D+7 e aviso da conferência na experiência.
// Zero linguagem de medo e zero comparação de segurança entre planos.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Badge,
  Button,
  Caption,
  Card,
  CardTitle,
  ConfirmDanger,
  FixedNotice,
  Modal,
  ScreenTitle,
  SectionTitle,
  toast,
} from "@/components/kit";
import { K, PLANOS, TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { addDays, dataBR } from "@/lib/utils";

const ROTULO_STATUS: Record<string, string> = {
  ativa: "Ativa",
  atraso: "Cobrança pendente — em cortesia",
  cortesia: "Cortesia com acesso integral",
  cancelada: "Cancelada",
  contestado: "Cobrança contestada",
};

const TENTATIVAS = ["D+1", "D+3", "D+7"];

export default function AssinaturaPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();
  const update = useApp((s) => s.update);
  const planosExtras = useApp((s) => s.db.planos);

  const [modalMigracao, setModalMigracao] = React.useState(false);
  const [cancelarPasso1, setCancelarPasso1] = React.useState(false);
  const [cancelarPasso2, setCancelarPasso2] = React.useState(false);

  if (!pro) return null;
  const prof = pro;
  const anualConfirmado = prof.plano.id === "pro_anual" && prof.plano.primeiraCobrancaConfirmada;
  // AD-25: comparativo lista a tabela base do PRD + os planos criados na administração que estejam ativos
  const extrasAtivos = planosExtras.filter((p) => p.estado === "ativo");
  const nomeDoPlano = (id: string) => PLANOS.find((p) => p.id === id)?.nome ?? planosExtras.find((p) => p.id === id)?.nome ?? "novo plano";

  function aplicarPlano(id: string, opcoes?: { experiencia?: boolean }) {
    const pago = id !== "livre";
    update("profissionais", prof.id, {
      plano: {
        ...prof.plano,
        id,
        emExperiencia: opcoes?.experiencia ?? false,
        experienciaFim: opcoes?.experiencia ? addDays(new Date().toISOString(), K.experienciaDias) : undefined,
        status: "ativa",
        primeiraCobrancaConfirmada: opcoes?.experiencia ? false : pago ? prof.plano.primeiraCobrancaConfirmada : false,
        canceladoEm: undefined,
      },
      nivel: pago ? Math.max(2, prof.nivel === 3 ? 3 : 2) as 1 | 2 | 3 : 1,
    });
  }

  function trocarPlano(id: string) {
    if (id === prof.plano.id) return;
    if (id === "livre") {
      // Cancelamento em até 3 toques: toque 1 abre o modal; toque 2 confirma; toque 3 fecha a confirmação crítica.
      setCancelarPasso1(true);
      return;
    }
    if (prof.plano.id === "pro_mensal" && id === "pro_anual") {
      setModalMigracao(true);
      return;
    }
    if (prof.plano.id === "pro_anual" && id === "pro_mensal") {
      toast.info("A migração do anual para o mensal produz efeito somente ao fim do ciclo anual de doze meses pagos.");
      return;
    }
    aplicarPlano(id, { experiencia: prof.plano.id === "livre" });
    toast.sucesso(
      prof.plano.id === "livre"
        ? `Plano ${nomeDoPlano(id)} ativado. Você está nos 14 dias de experiência, sem cartão.`
        : `Plano ${nomeDoPlano(id)} ativado.`
    );
  }

  function confirmarMigracaoAnual() {
    aplicarPlano("pro_anual", { experiencia: false });
    setModalMigracao(false);
    toast.sucesso(
      "Migração para o PRO Anual concluída: crédito proporcional dos dias não usados do ciclo mensal, aplicado ao valor do novo ciclo."
    );
  }

  function confirmarCancelamentoPasso1() {
    // Toque 2: abre a confirmação crítica com a regra repetida (toque 3 confirma de vez).
    setCancelarPasso1(false);
    setCancelarPasso2(true);
  }

  function confirmarCancelamento() {
    update("profissionais", prof.id, {
      plano: { ...prof.plano, id: "livre", status: "cancelada", canceladoEm: new Date().toISOString(), emExperiencia: false, experienciaFim: undefined, primeiraCobrancaConfirmada: false },
      nivel: 1,
    });
    setCancelarPasso2(false);
    toast.sucesso("Assinatura cancelada por autoatendimento. Nenhum dado seu é apagado como forma de pressão.");
  }

  function arrependimento() {
    update("profissionais", prof.id, {
      plano: { ...prof.plano, id: "livre", status: "cancelada", canceladoEm: new Date().toISOString(), emExperiencia: false, experienciaFim: undefined, primeiraCobrancaConfirmada: false },
      nivel: 1,
    });
    toast.sucesso("Arrependimento registrado dentro de 7 dias corridos da contratação inicial, com reembolso integral.");
  }

  function simularPrimeiraCobranca() {
    update("profissionais", prof.id, {
      plano: { ...prof.plano, emExperiencia: false, experienciaFim: undefined, status: "ativa", primeiraCobrancaConfirmada: true },
    });
    toast.sucesso("Demonstração: primeira cobrança confirmada. A conferência documental fica disponível no ciclo anual.");
  }

  const atual = PLANOS.find((p) => p.id === prof.plano.id) ?? extrasAtivos.find((p) => p.id === prof.plano.id) ?? planosExtras.find((p) => p.id === prof.plano.id);

  return (
    <div className="space-y-4">
      <ScreenTitle>Minha Assinatura</ScreenTitle>
<Caption className="mt-1.5 mb-6">Seu plano atual, cobrança e benefícios — mude quando quiser.</Caption>

      <Card highlight="primary">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-heading text-lg font-semibold">{atual?.nome}</p>
            <p className="text-sm text-muted-foreground">
              {atual?.preco} · ciclo {atual?.ciclo}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={prof.plano.id === "livre" ? "inativo" : "pro"}>{ROTULO_STATUS[prof.plano.status] ?? prof.plano.status}</Badge>
            <Badge variant="pendente">Nível {prof.nivel}</Badge>
          </div>
        </div>
        {prof.plano.emExperiencia && prof.plano.experienciaFim && (
          <Caption className="mt-2">
            Período de experiência de 14 dias sem cartão, com acesso integral aos recursos automáticos, disponível até {dataBR(prof.plano.experienciaFim)}.
          </Caption>
        )}
        {prof.plano.status === "cancelada" && (
          <Caption className="mt-2">Assinatura cancelada. Seu perfil segue na busca com cadastro básico validado e rótulo factual.</Caption>
        )}
        {!anualConfirmado && (
          <div className="mt-3 space-y-2">
            <FixedNotice>{TXT.conferenciaLivre}</FixedNotice>
            {prof.plano.id === "pro_anual" && !prof.plano.primeiraCobrancaConfirmada && (
              <Button variant="outline" onClick={simularPrimeiraCobranca}>Simular confirmação da primeira cobrança (demo)</Button>
            )}
          </div>
        )}
      </Card>

      {(prof.plano.status === "atraso" || prof.plano.status === "cortesia") && (
        <Card highlight="amber">
          <CardTitle>Situação da cobrança</CardTitle>
          <Caption className="mt-1">
            Novas tentativas em {TENTATIVAS.join(", ")} após a falha. Durante a cortesia de {K.cortesiaDias} dias você
            mantém acesso integral. Depois dela, a conta retorna ao plano gratuito e permanece na busca dentro da cota
            mensal de solicitações. Nenhum dado é apagado.
          </Caption>
        </Card>
      )}

      <SectionTitle>Comparativo de planos</SectionTitle>
      <div className="grid gap-3 md:grid-cols-3">
        {[...PLANOS, ...extrasAtivos].map((p) => {
          const corrente = p.id === prof.plano.id;
          const ehExtra = !PLANOS.some((b) => b.id === p.id);
          return (
            <Card key={p.id} highlight={corrente ? "primary" : "none"} className="flex flex-col gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{p.nome}</CardTitle>
                  {corrente && <Badge variant="pro">Seu plano</Badge>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{p.preco} · {p.ciclo}</p>
                {ehExtra && <p className="mt-1 text-xs text-muted-foreground">Plano criado pela administração</p>}
              </div>
              <ul className="flex-1 space-y-1.5 text-sm text-muted-foreground">
                {p.recursos.map((r) => (
                  <li key={r}>· {r}</li>
                ))}
              </ul>
              {!corrente ? (
                p.id === "livre" ? (
                  <Button variant="outline" onClick={() => trocarPlano("livre")}>Voltar ao gratuito (cancelar)</Button>
                ) : (
                  <Button variant="secondary" onClick={() => trocarPlano(p.id)}>
                    {prof.plano.id === "livre" ? `Assinar ${p.nome}` : `Migrar para ${p.nome}`}
                  </Button>
                )
              ) : (
                <Caption>Plano em uso neste momento.</Caption>
              )}
            </Card>
          );
        })}
      </div>

      <FixedNotice>
        Migração do mensal para o anual: crédito proporcional dos dias não usados, aplicado ao valor do novo ciclo.
        Migração do anual para o mensal: produz efeito somente ao fim do ciclo anual. Ciclo anual com primeira cobrança
        confirmada libera a conferência documental com selo.
      </FixedNotice>

      <Card>
        <CardTitle>Cancelamento e arrependimento — as duas regras, antes de qualquer clique</CardTitle>
        <div className="mt-2 space-y-2 text-sm text-foreground">
          <p>
            <strong>Cancelamento</strong> por autoatendimento em no máximo três toques, sem retenção por telefone e sem
            pesquisa obrigatória.
          </p>
          <p>
            <strong>Arrependimento</strong> em até {K.arrependimentoDias} dias corridos da contratação inicial, com
            reembolso integral, incluindo o ciclo anual.
          </p>
          <p>
            <strong>Não restituição após 7 dias:</strong> cancelar o ciclo anual depois de 7 dias da contratação
            suspende a renovação para o ciclo seguinte, e o acesso permanece ativo até o término dos doze meses pagos.
            Não há restituição de valores residuais, em nenhuma proporção.
          </p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {prof.plano.id !== "livre" && (
            <>
              <Button variant="outline" onClick={() => setCancelarPasso1(true)}>Cancelar assinatura</Button>
              <Button variant="ghost" onClick={arrependimento}>Registrar arrependimento (reembolso integral)</Button>
            </>
          )}
          {prof.plano.id === "livre" && (
            <Caption>Você está no plano gratuito, permanente e sem cobrança. Nada para cancelar aqui.</Caption>
          )}
        </div>
        <Caption className="mt-3">
          Contestação de cobrança no cartão suspende o plano e sinaliza o estado, sem suspender o acesso ao histórico
          nem aos acordos.
        </Caption>
      </Card>

      <Card>
        <CardTitle>Nível e selos — atributos independentes</CardTitle>
        <Caption className="mt-1">
          A assinatura paga ativa coloca você no Nível 2. Voltar ao gratuito retorna ao Nível 1. Nível e conferência
          documental são independentes entre si.
        </Caption>
        <div className="mt-3">
          <Link href="/aliada/nivel">
            <Button variant="secondary">Ver nível e selos</Button>
          </Link>
        </div>
      </Card>

      {/* C81 — PRD §12: página “Entenda nossos Selos” linkada a partir da tela de assinatura */}
      <p className="text-center text-xs text-muted-foreground">
        <Link href="/publica/selos" className="underline hover:text-foreground">Entenda nossos Selos</Link>
      </p>

      {/* Cancelamento em até 3 toques com 2 modais: toque 1 abre, toque 2 avança, toque 3 confirma */}
      <Modal
        open={cancelarPasso1}
        onClose={() => setCancelarPasso1(false)}
        titulo="Cancelar assinatura — toque 1 de no máximo 3"
        actions={
          <div className="flex flex-col gap-2">
            <Button variant="danger" onClick={confirmarCancelamentoPasso1}>Continuar cancelamento</Button>
            <Button variant="secondary" onClick={() => setCancelarPasso1(false)}>Manter assinatura</Button>
          </div>
        }
      >
        <p className="text-sm text-foreground">
          Cancelar suspende a renovação. No ciclo anual pago há mais de 7 dias, o acesso permanece até o término dos
          doze meses pagos e não há restituição de valores residuais, em nenhuma proporção.
        </p>
        <Caption className="mt-2">
          Nenhum dado é apagado: acordos, carteira, agenda, compromissos com clientes próprios e histórico permanecem.
          O retorno ao gratuito restringe apenas a visibilidade do histórico a 90 dias.
        </Caption>
      </Modal>

      {/* Migração mensal → anual com crédito proporcional */}
      <Modal
        open={modalMigracao}
        onClose={() => setModalMigracao(false)}
        titulo="Migrar para o PRO Anual"
        actions={
          <div className="flex flex-col gap-2">
            <Button onClick={confirmarMigracaoAnual}>Confirmar migração</Button>
            <Button variant="secondary" onClick={() => setModalMigracao(false)}>Agora não</Button>
          </div>
        }
      >
        <p className="text-sm text-foreground">
          O crédito proporcional dos dias não usados do ciclo mensal é aplicado ao valor do novo ciclo anual, com doze
          meses pelo preço de dez (R$ 41,58/mês equivalente).
        </p>
        <Caption className="mt-2">
          A conferência documental com selo fica disponível após a confirmação da primeira cobrança do ciclo anual.
        </Caption>
      </Modal>

      <ConfirmDanger
        open={cancelarPasso2}
        onClose={() => setCancelarPasso2(false)}
        onConfirm={confirmarCancelamento}
        titulo="Última confirmação — toque 3 de 3"
        texto="Regra repetida antes da confirmação final: no ciclo anual pago há mais de 7 dias da contratação, não há restituição de valores residuais, em nenhuma proporção. Confirma o cancelamento?"
        botaoConfirmar="Cancelar de vez"
      />
    </div>
  );
}
