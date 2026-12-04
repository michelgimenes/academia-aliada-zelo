"use client";

// P-07 — Entenda nossos Selos. Página institucional, acessível sem conta, somente
// leitura: não coleta dados, não permite comentário, reação ou interação e não gera
// métrica de comportamento. Sete blocos na ordem do PRD §12, com as formas
// alternativas de negação — nenhum termo do vocabulário vetado, inclusive em negativa.
import { PublicShell } from "@/components/shell";
import { ScreenTitle, LegalFooter, Card, CardTitle, Caption, Badge } from "@/components/kit";
import type { ReactNode } from "react";

const NUNCA_ORDENA = [
  "Volume de recusas",
  "Rapidez ou taxa de retorno às mensagens",
  "Horas conectadas, dias consecutivos ou tempo de execução",
  "Situação do clube de benefícios",
  "Faturamento declarado ou estimado",
  "Quantidade de clientes atendidos",
  "Contagem de recomendações recebidas",
  "Tempo por tarefa registrado em lista",
  "Antiguidade da conta",
  "Gênero, idade, raça, religião ou características físicas",
];

const MOTIVOS_NIVEL_3 = [
  "Reputação consolidada — via histórica: mais de 50 avaliações com média igual ou superior a 4,8",
  "Reputação consolidada — via recente: 30 avaliações ou mais nos últimos 12 meses, com média igual ou superior a 4,8",
  "Tempo de casa: mais de 12 meses de atividade contínua sem ocorrência grave registrada",
  "Parceria estratégica: indicação por parceiro comercial validado, com documentação anexada",
  "Outro: justificativa textual obrigatória, sujeita a auditoria trimestral",
];

export default function SelosPage() {
  return (
    <PublicShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <ScreenTitle>Entenda nossos Selos</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Explicação completa, em linguagem comum, do que cada selo significa, de como os resultados são ordenados e
            do que a plataforma faz e não faz. Somente leitura: esta página não coleta dados e não tem comentário,
            reação ou interação.
          </Caption>
        </div>

        <Card className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco 1</p>
          <CardTitle>O que conferimos no cadastro de todas</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Conferência matemática do formato do documento, feita no próprio cadastro, sem consulta a órgãos públicos.</li>
            <li>Unicidade do documento na plataforma: um documento por conta de profissional.</li>
            <li>Maioridade declarada, conferida pela data de nascimento informada.</li>
            <li>Confirmação de e-mail e de telefone por código no cadastro inicial.</li>
          </ul>
          <FixedNoticeLocal>
            Declaração explícita: sem consulta a órgãos públicos, sem envio de documento oficial e sem checagem de
            antecedentes em nenhuma etapa do cadastro.
          </FixedNoticeLocal>
        </Card>

        <Card className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco 2</p>
          <CardTitle>O que a conferência documental acrescenta</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Validação estática de documento oficial com foto, exclusiva do plano anual pago, com emissão de selo.</li>
            <li>O selo informa o que foi conferido (legibilidade do documento e correspondência visual com a foto de rosto) e o que não foi.</li>
          </ul>
          <FixedNoticeLocal>
            Declaração explícita: não há biometria, não há chamada de vídeo, não há checagem de antecedentes e não há
            garantia de conduta futura. O resultado da conferência não expira.
          </FixedNoticeLocal>
        </Card>

        <Card className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco 3</p>
          <CardTitle>Os três níveis de destaque</CardTitle>
          <div className="space-y-3 text-sm text-foreground/90">
            <p>
              <span className="font-semibold">Nível 1 — gratuito.</span> Cadastro básico validado, com rótulo factual
              que informa exatamente o estado de conferência. Publicação imediata ao concluir o cadastro.
            </p>
            <p>
              <span className="font-semibold">Nível 2 — assinatura paga.</span> Atributo do plano, com prioridade de
              plano na ordenação. Não depende de conferência documental.
            </p>
            <p>
              <span className="font-semibold">Nível 3 — mérito ou parceria.</span> Atributo de destaque concedido a
              assinantes que atendam um motivo da lista pré-aprovada:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              {MOTIVOS_NIVEL_3.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <p>
              As duas vias de reputação — histórica e recente — existem para que profissional nova de alto desempenho
              alcance o topo em cerca de 12 meses, sem depender de estoque histórico.
            </p>
          </div>
          <FixedNoticeLocal>
            Nível e conferência documental são atributos independentes: a subida de nível não exige conferência, e a
            conferência não altera nível. Nenhum selo tem prazo de validade, e não existe rebaixamento por decurso de
            prazo de qualquer natureza.
          </FixedNoticeLocal>
        </Card>

        <Card className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco 4</p>
          <CardTitle>Como ordenamos os resultados</CardTitle>
          <p className="text-sm text-foreground/90">Quatro fatores com pesos públicos, aplicados sempre na mesma proporção:</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Plano de destaque — 35% (Nível 1 vale 0,0 · Nível 2 vale 0,7 · Nível 3 vale 1,0)</li>
            <li>Avaliação de atendimentos — 30%</li>
            <li>Perfil completo — 20%</li>
            <li>Distância — 15%</li>
          </ul>
          <FixedNoticeLocal>
            A compatibilidade técnica (limites rígidos declarados, tipo de piso, animais, raio, janela semanal) é
            verificada antes da ordenação e não é negociável: o que não é compatível não entra na lista, em nenhuma
            situação. Os pesos publicados são os mesmos executados, com auditoria trimestral que compara a ordem
            exibida com a fórmula publicada.
          </FixedNoticeLocal>
        </Card>

        <Card className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco 5</p>
          <CardTitle>O que nunca usamos para ordenar</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            {NUNCA_ORDENA.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco 6</p>
          <CardTitle>O que a plataforma não faz</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Não garante qualidade, pontualidade ou resultado de qualquer atendimento.</li>
            <li>Não realiza pagamento por danos ou prejuízos e não compõe ressarcimento entre as partes.</li>
            <li>Não decide quem tem razão em desacordos e não arbitra composição.</li>
            <li>Não retém, não cobra e não movimenta dinheiro de serviço — o pagamento acontece direto entre as partes.</li>
            <li>Não define preço: as faixas publicadas são de cada profissional.</li>
            <li>Não guarda senhas, códigos de portaria, chaves nem qualquer credencial de acesso a imóveis.</li>
            <li>Não armazena fotos de imóveis — não existe etapa de imagens no produto.</li>
            <li>Não confere idoneidade de acompanhantes e não checa antecedentes de ninguém.</li>
          </ul>
        </Card>

        <Card className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco 7</p>
          <CardTitle>Como os dados são tratados</CardTitle>
          <p className="text-sm text-foreground/90">
            Cada conta guarda o que é necessário para a ferramenta funcionar: identificação confirmada, agenda,
            orçamentos e estados dos acordos. Retenção resumida: acordos e suas versões por 5 anos; conversas por 90
            dias após o fim; consentimentos e aceites por 5 anos; registros de acesso por 6 meses. Nada é vendido e
            não há compartilhamento comercial com terceiros.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a href="/publica/privacidade" className="text-sm font-semibold text-primary-texto underline">Aviso de Privacidade completo</a>
            <a href="/publica/encarregado" className="text-sm font-semibold text-primary-texto underline">Canal do encarregado de dados</a>
            <a href="/publica/direitos" className="text-sm font-semibold text-primary-texto underline">Canal de direitos, acessível sem conta</a>
          </div>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Regras que vinculam esta página</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Alteração de pesos exige registro de autor, data e justificativa, parecer jurídico e aviso prévio de 30 dias.</li>
            <li>A página é atualizada no instante exato da entrada em vigor de qualquer mudança — nunca antes nem depois.</li>
            <li>Nenhuma descrição de plano usa vocabulário de garantia, e o plano gratuito não é descrito de forma distinta em confiança.</li>
            <li>Nomes ou fotos de profissionais reais nunca aparecem nesta página como exemplo.</li>
          </ul>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge variant="verificacao">Auditoria trimestral da ordenação</Badge>
            <Caption>Divergência entre a ordem exibida e a fórmula publicada é defeito bloqueante.</Caption>
          </div>
        </Card>
      </div>
      <LegalFooter />
    </PublicShell>
  );
}

// Aviso local com o mesmo padrão do kit, para uso em página pública.
function FixedNoticeLocal({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-border bg-surface p-3 text-sm" role="note">
      <div>{children}</div>
    </div>
  );
}
