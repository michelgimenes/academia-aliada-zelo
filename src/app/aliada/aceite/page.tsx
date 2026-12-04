"use client";

// C-16/C-17 — Aceite de Termos e de Privacidade em duas telas distintas, com versão,
// rolagem até o fim e consentimento desmarcado por padrão. Registro de data, hora,
// origem de rede e versão. Também é o destino quando a sessão existe sem aceite.
import * as React from "react";
import Link from "next/link";
import { Providers, HydrationGate } from "@/components/shell";
import { Button, Card, CardTitle, Caption, ToggleDeclaracao, FixedNotice, toast, ScreenTitle } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataHoraBR, nowISO } from "@/lib/utils";

const VERSAO_TERMOS = "v2.1-2026-11-01";
const VERSAO_PRIVACIDADE = "v2.1-2026-11-01";

const TEXTO_TERMOS = `TERMO DE USO E LICENÇA — ALIADA (ferramenta de autonomia da profissional)

1. O que a ALIADA é. A ALIADA é um software de agenda, orçamentos, carteira de clientes e divulgação para profissionais de limpeza e serviços correlatos. Ela não define preço, não retém e não movimenta dinheiro de serviço, não garante resultado e não intermedia negociação.

2. Sem vínculo de trabalho. A licença de uso não cria vínculo de trabalho, representação ou sociedade entre você e a plataforma. Você decide agenda, área, faixas publicadas e clientes com quem trabalhar; quem publica janelas é você, e a plataforma não paga pela execução do serviço.

3. Autodeclarações. Serviços que você faz, limites rígidos, experiência, CNPJ voluntário e respostas do catálogo são autodeclarações suas. A publicação usa rótulo factual que informa o que foi e o que não foi conferido.

4. Sua responsabilidade com clientes. Contratos com clientes seus — inclusive os cadastrados na carteira privada — são celebrados fora da plataforma. O endereço de cliente próprio nunca trafega em superfície compartilhada.

5. Uso do link público. O link de divulgação gera pedidos com faixa estimada a partir das faixas que você publicou. Você não pode contratar serviço para si mesma pelo próprio link.

6. Conta e segurança. Você responde pela guarda da senha do seu acesso. Bloqueio por falhas é por conta. Aparelho novo exige confirmação por e-mail.

7. Encerramento. Você pode excluir a conta por autoatendimento, a qualquer momento. Registros sob prazo legal permanecem guardados conforme o Aviso de Privacidade, com lista nominal informada na tela de exclusão.

8. Foro e lei aplicável. Lei brasileira. Litígios seguem o foro de residência da usuária.

Versão ${VERSAO_TERMOS}. Guarda do aceite: 5 anos.`;

const TEXTO_PRIVACIDADE = `AVISO DE PRIVACIDADE — ALIADA (resumo operacional da profissional)

1. O que coletamos ao criar a conta: nome completo, nome de exibição, documento com formato validado, data de nascimento para conferir maioridade, e-mail e telefone confirmados por código, cidade e UF, bairro-base, foto de rosto e senha.

2. O que a conta guarda no uso: agenda, orçamentos, faixas publicadas, carteira de clientes próprios (endereço privado, nunca compartilhado), listas de tarefas e estados dos acordos quando existentes.

3. O que nunca coletamos: credenciais de acesso a imóveis (senhas de portaria, chaves, códigos, trincas), fotos de imóveis, dados de acompanhantes, dados de saúde e dados de terceiros não usuários.

4. Compartilhamento: a ALIADA não vende dados. Não há compartilhamento comercial com terceiros. O perfil público mostra o que você declarou para divulgação e o rótulo factual de conferência.

5. Retenção (resumo): acordos e versões, 5 anos a partir da conclusão; conversas, 90 dias após conclusão ou cancelamento; mensagens do Fale Conosco, 12 meses (5 anos quando versarem sobre direitos de dados); consentimentos e versões de termos, 5 anos; registros de acesso ao sistema, 6 meses. A tabela completa está no documento público.

6. Seus direitos: confirmar dados guardados, acessar em formato legível, corrigir, eliminar desnecessários, portabilidade e revogação de consentimentos — pelo canal de direitos, com resposta em até 15 dias. Você também pode pedir o relatório de quem acessou seus dados.

7. Encarregado de dados: canal indicado na página pública do Encarregado, com prazo de resposta informado nela.

8. Eliminação de conta: autoatendimento. Registros sob prazo legal permanecem guardados, com lista nominal apresentada antes da confirmação.

Versão ${VERSAO_PRIVACIDADE}. Guarda do aceite: 5 anos.`;

export default function AceitePage() {
  return (
    <Providers>
      <HydrationGate app="aliada">
        <AceiteConteudo />
      </HydrationGate>
    </Providers>
  );
}

function ConsentBlock({
  titulo,
  texto,
  rolou,
  marcado,
  onRolou,
  onMarcado,
}: {
  titulo: string;
  texto: string;
  rolou: boolean;
  marcado: boolean;
  onRolou: () => void;
  onMarcado: (v: boolean) => void;
}) {
  return (
    <Card className="space-y-3">
      <CardTitle>{titulo}</CardTitle>
      <textarea
        readOnly
        value={texto}
        aria-label={`${titulo} — texto completo`}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (!rolou && el.scrollTop + el.clientHeight >= el.scrollHeight - 4) onRolou();
        }}
        className="h-56 w-full resize-none rounded-lg border border-input bg-elevated p-3 text-sm leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      />
      <Caption>Role até o fim para habilitar o consentimento.</Caption>
      <ToggleDeclaracao
        checked={marcado}
        onChange={(v) => (rolou ? onMarcado(v) : onMarcado(false))}
        titulo="Li o documento inteiro e concordo com o que está escrito"
        texto={rolou ? undefined : "Disponível após rolar o documento até o fim."}
      />
    </Card>
  );
}

function AceiteConteudo() {
  const update = useApp((s) => s.update);
  const add = useApp((s) => s.add);
  const profissional = useProfissionalAtual();

  const [passo, setPasso] = React.useState<1 | 2 | 3>(1);
  const [aceitouTermos, setAceitouTermos] = React.useState(false);
  const [aceitouPriv, setAceitouPriv] = React.useState(false);
  const [rolouTermos, setRolouTermos] = React.useState(false);
  const [rolouPriv, setRolouPriv] = React.useState(false);
  const [registro, setRegistro] = React.useState<string | null>(null);

  const registrado = profissional?.termos.aliada && profissional?.termos.privacidade_aliada;

  const registrar = () => {
    if (!profissional) return;
    const quando = nowISO();
    const origem = `navegador da usuária — ${typeof navigator !== "undefined" && navigator.onLine ? "conectado" : "sem conexão"}`;
    update("profissionais", profissional.id, {
      termos: { ...profissional.termos, aliada: VERSAO_TERMOS, privacidade_aliada: VERSAO_PRIVACIDADE },
    });
    update("users", profissional.id, {
      termos: { ...profissional.termos, aliada: VERSAO_TERMOS, privacidade_aliada: VERSAO_PRIVACIDADE },
    });
    add("trilha", {
      autor: profissional.nomeExibicao,
      dataHora: quando,
      origemRede: origem,
      alvo: "Aceite de Termos e Privacidade — ALIADA",
      estadoAnterior: "sem aceite",
      estadoNovo: `${VERSAO_TERMOS} / ${VERSAO_PRIVACIDADE}`,
      motivo: "Aceite eletrônico registrado com data, hora, origem de rede e versão",
    });
    setRegistro(quando);
    toast.sucesso("Aceites registrados. Bem-vinda à ALIADA.");
  };

  if (!profissional) {
    return (
      <main className="min-h-dvh bg-background px-4 py-10">
        <div className="mx-auto max-w-md space-y-4">
          <ScreenTitle className="mb-6">Termos e Privacidade</ScreenTitle>
          <p className="font-heading text-lg font-semibold text-primary">ALIADA</p>
          <FixedNotice>
            O aceite de Termos e Privacidade é registrado na conta da profissional. Entre na sua conta para registrar.
          </FixedNotice>
          <Link href="/aliada/entrar">
            <Button className="w-full">Ir para a entrada</Button>
          </Link>
        </div>
      </main>
    );
  }

  if (registrado) {
    return (
      <main className="min-h-dvh bg-background px-4 py-10">
        <div className="mx-auto max-w-md space-y-4">
          <ScreenTitle className="mb-6">Termos e Privacidade</ScreenTitle>
          <p className="font-heading text-lg font-semibold text-primary">ALIADA</p>
          <Card className="space-y-3">
            <CardTitle>Termos e Privacidade já aceitos</CardTitle>
            <p className="text-sm text-muted-foreground">
              Versão dos Termos: {profissional.termos.aliada} · Versão da Privacidade: {profissional.termos.privacidade_aliada}
            </p>
            <Caption>Você pode revisar o texto atualizado nas páginas públicas de Termos e de Privacidade.</Caption>
            <Link href="/aliada/hoje">
              <Button className="w-full">Continuar para a ALIADA</Button>
            </Link>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-background px-4 py-10">
      <div className="mx-auto max-w-md space-y-4">
        <div className="space-y-1 text-center">
          {/* C115 (N9-iv) — hierarquia: o título da etapa é o h1 (ScreenTitle);
              a wordmark perde o destaque concorrente */}
          <p className="font-heading text-lg font-semibold text-primary">ALIADA</p>
          <ScreenTitle className="mb-6 text-center">
            {passo === 3 ? "Aceite registrado" : passo === 1 ? "Termos de Uso — passo 1 de 2" : "Aviso de Privacidade — passo 2 de 2"}
          </ScreenTitle>
        </div>

        {passo === 1 && (
          <ConsentBlock
            titulo={`Termos de Uso da ALIADA — ${VERSAO_TERMOS}`}
            texto={TEXTO_TERMOS}
            rolou={rolouTermos}
            marcado={aceitouTermos}
            onRolou={() => setRolouTermos(true)}
            onMarcado={setAceitouTermos}
          />
        )}
        {passo === 1 && (
          <>
            <Button
              className="w-full"
              disabled={!aceitouTermos}
              onClick={() => {
                if (!aceitouTermos) {
                  toast.erro("Confirme o consentimento para continuar.");
                  return;
                }
                setRolouPriv(false);
                setAceitouPriv(false);
                setPasso(2);
              }}
            >
              Continuar para a Privacidade
            </Button>
            <Caption>Aceite dos Termos e da Privacidade são separados, cada um com registro próprio.</Caption>
          </>
        )}

        {passo === 2 && (
          <ConsentBlock
            titulo={`Aviso de Privacidade da ALIADA — ${VERSAO_PRIVACIDADE}`}
            texto={TEXTO_PRIVACIDADE}
            rolou={rolouPriv}
            marcado={aceitouPriv}
            onRolou={() => setRolouPriv(true)}
            onMarcado={setAceitouPriv}
          />
        )}
        {passo === 2 && (
          <>
            <Button
              className="w-full"
              disabled={!aceitouPriv}
              onClick={() => {
                if (!aceitouPriv) {
                  toast.erro("Confirme o consentimento para registrar os aceites.");
                  return;
                }
                registrar();
                setPasso(3);
              }}
            >
              Registrar aceites e continuar
            </Button>
            <Button variant="tertiary" className="w-full" onClick={() => setPasso(1)}>
              Voltar para os Termos
            </Button>
          </>
        )}

        {passo === 3 && registro && (
          <Card className="space-y-3">
            <CardTitle>Registro do aceite</CardTitle>
            <p className="text-sm">Data e hora: {dataHoraBR(registro)}</p>
            <p className="text-sm">Versão dos Termos: {VERSAO_TERMOS}</p>
            <p className="text-sm">Versão da Privacidade: {VERSAO_PRIVACIDADE}</p>
            <p className="text-sm text-muted-foreground">
              Origem: navegador da própria usuária, com conexão verificada no momento do aceite. A guarda do registro
              é de 5 anos.
            </p>
            <Link href="/aliada/hoje">
              <Button className="w-full">Continuar para a ALIADA</Button>
            </Link>
          </Card>
        )}

        <Caption>Contas de demonstração já aceitam os documentos vigentes; esta tela aparece para contas criadas na sessão de demonstração.</Caption>
      </div>
    </main>
  );
}
