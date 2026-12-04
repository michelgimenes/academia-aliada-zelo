"use client";

// Z-06 — Critérios aplicados (folha/modal). Fatores e pesos lidos de catalog.PESOS
// (mesma configuração versionada do motor). Travas rígidas inajustáveis (cadeado).
// Filtro opcional desativado por padrão; persistido em sessionStorage.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, ToggleDeclaracao, toast } from "@/components/kit";
import { Lock } from "lucide-react";
import { PESOS, PESOS_VERSAO } from "@/lib/catalog";
import { salvarFiltroConferidas, lerFiltroConferidas, lerPedido } from "@/app/zelo/_components/pedido";

const TRAVAS = [
  { titulo: "Capacidades técnicas", texto: "Casa de madeira, trabalho acima de 2 metros, equipamento de piso e pós-obra exigem declaração da profissional. Inajustável." },
  { titulo: "Compatibilidade química e física de piso", texto: "Nos serviços de piso, o tipo declarado e a existência de máquina por uma das duas vias são exigidos. Inajustável." },
  { titulo: "Restrição de produtos e insumos", texto: "Se um produto que você exige coincide com um que ela não usa, a profissional não aparece. Inajustável." },
  { titulo: "Habilitação para serviços regulados", texto: "Dedetização e limpeza de fossa exigem declaração de habilitação e licença conferida. Inajustável." },
  { titulo: "Limites físicos declarados", texto: "Área máxima, máximo de banheiros e quartos, andar sem elevador, escadas íngremes, altura e peso por item. Inajustável." },
  { titulo: "Política de animais, condomínio e vaga", texto: "Animais circulando livremente, regra de acesso de condomínio e vaga de estacionamento seguem o que cada profissional declarou. Inajustável." },
  { titulo: "Raio de atendimento e regiões excluídas", texto: "Fora do raio declarado ou em região excluída, a profissional não aparece. Inajustável." },
  { titulo: "Janela semanal declarada", texto: "A janela semanal declarada pela profissional nunca é alargada. O que se move é a data procurada. Inajustável." },
];

export default function CriteriosPage() {
  const [filtro, setFiltro] = React.useState(false);
  const pedido = React.useMemo(() => lerPedido(), []);

  React.useEffect(() => {
    setFiltro(lerFiltroConferidas());
  }, []);

  const alternarFiltro = (v: boolean) => {
    setFiltro(v);
    salvarFiltroConferidas(v);
    toast.info(v ? "Filtro ativado: apenas profissionais com documento oficial conferido." : "Filtro desativado: todas as profissionais elegíveis aparecem.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Critérios aplicados nesta busca</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Pesos publicados na versão {PESOS_VERSAO}, executados exatamente pelo motor da busca.</Caption>
        </div>

        <Card className="space-y-3">
          <CardTitle>Ordenação — fatores e pesos</CardTitle>
          <ul className="space-y-2">
            {[
              { fator: "Nível de Destaque", peso: PESOS.nivel, desc: "Nível 1 vale 0,0 · Nível 2 vale 0,7 · Nível 3 vale 1,0" },
              { fator: "Avaliação", peso: PESOS.avaliacao, desc: "Média menos 1, dividida por 4; com menos de três avaliações, valor neutro de 0,5" },
              { fator: "Perfil completo", peso: PESOS.perfilCompleto, desc: "Proporção de campos públicos e técnicos preenchidos" },
              { fator: "Distância", peso: PESOS.distancia, desc: "Um menos o quociente entre a distância e o raio declarado" },
            ].map((x) => (
              <li key={x.fator} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface p-3">
                <div>
                  <p className="text-sm font-semibold">{x.fator}</p>
                  <p className="text-sm text-muted-foreground">{x.desc}</p>
                </div>
                <span className="shrink-0 rounded-full bg-primary-forte px-3 py-1 text-sm font-bold text-primary-foreground">{x.peso}%</span>
              </li>
            ))}
          </ul>
          <Caption>Desempate por menor distância, depois por número de avaliações válidas. Nunca por recusas, resposta rápida, horas conectadas ou antiguidade de conta.</Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Bloqueios rígidos ativos</CardTitle>
          <Caption>Estes critérios removem da busca quem não declarou compatibilidade. Não podem ser ajustados — protegem condições de segurança física e legal.</Caption>
          <ul className="space-y-2">
            {TRAVAS.map((t) => (
              <li key={t.titulo} className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-destructive-texto" aria-label="Inajustável" />
                <div>
                  <p className="text-sm font-semibold">{t.titulo}</p>
                  <p className="text-sm text-muted-foreground">{t.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Filtro opcional</CardTitle>
          <ToggleDeclaracao
            checked={filtro}
            onChange={alternarFiltro}
            titulo="Exibir apenas profissionais com documento oficial conferido"
            texto="Desativado por padrão. O filtro não altera pesos, não cria categoria de qualidade e não remove o rótulo factual dos demais perfis."
          />
          <Caption>
            {pedido?.servicoA ? `Pedido atual: ${pedido.servicoA} em ${pedido.cidade || "sua cidade"}.` : "O filtro se aplica à próxima execução desta busca."}
          </Caption>
        </Card>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => window.history.back()}>Voltar aos resultados</Button>
        </div>
      </div>
    </AppShell>
  );
}
