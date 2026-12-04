"use client";

// A-18 — Compartilhar chegada (K53 NativeShareTrigger):
// prévia do texto gerado (endereço da sessão + horário previsto) + botão único que abre
// navigator.share (fallback: clipboard). Nenhum contato é guardado; o seletor nativo abre
// do zero a cada acionamento; zero lista de contatos.
// Para compromissos próprios, usa o endereço privado da ficha do cliente (?tipo=compromisso).

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Button, Caption, Card, CardTitle, FixedNotice, ListRow, toast, ScreenTitle } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataBR } from "@/lib/utils";
import { inicioJanela, nomeJanela } from "@/components/aliada-blocos";
import { ChevronRight } from "lucide-react";

export default function CompartilharChegadaPage() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const me = useProfissionalAtual();
  const [tipo, setTipo] = React.useState<"acordo" | "compromisso">("acordo");
  const [pronto, setPronto] = React.useState(false);

  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tipo") === "compromisso") setTipo("compromisso");
    setPronto(true);
  }, []);

  const acordo = pronto && tipo === "acordo" ? db.acordos.find((a) => a.id === id && a.profissionalId === me?.id) : undefined;
  const compromisso = pronto && tipo === "compromisso" ? db.compromissos.find((c) => c.id === id && c.profissionalId === me?.id) : undefined;
  if (!pronto) return null;
  if (!me || (!acordo && !compromisso)) notFound();

  const endereco = acordo
    ? db.imoveis.find((i) => i.id === acordo.imovelId)?.enderecoCompleto ?? ""
    : db.carteira.find((c) => c.id === compromisso?.clienteId)?.endereco ?? "";
  const dataSessao = acordo?.data ?? compromisso?.data ?? "";
  const janelaSessao = acordo?.janela ?? compromisso?.janela ?? "manha";
  const horaPrevista = acordo
    ? inicioJanela(me, acordo.data, acordo.janela)
    : compromisso?.inicioPreferida || inicioJanela(me, compromisso?.data ?? "", compromisso?.janela ?? "manha");

  const textoPrevio = `Vou atender no endereço: ${endereco}. Data prevista: ${dataBR(dataSessao)}, pela ${nomeJanela(janelaSessao).toLowerCase()} a partir das ${horaPrevista}.`;

  const compartilhar = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Combinado de chegada", text: textoPrevio });
        toast.sucesso("Mensagem entregue ao seletor nativo do aparelho.");
      } catch {
        // cancelamento do usuário não é erro
      }
    } else {
      try {
        await navigator.clipboard.writeText(textoPrevio);
        toast.sucesso("Texto copiado. Cole no aplicativo de mensagem de sua preferência.");
      } catch {
        toast.erro("Não foi possível copiar agora. Selecione o texto e copie manualmente.");
      }
    }
  };

  return (
    <AppShell app="aliada">
        <ScreenTitle>Compartilhar chegada</ScreenTitle>
<Caption className="mt-1.5 mb-6">Texto pronto para avisar o contratante da sua chegada.</Caption>
      <div className="space-y-4">
        <Card highlight="primary" className="space-y-2">
          <Caption>
            {tipo === "acordo"
              ? "Sessão de acordo ZELO"
              : "Sessão com cliente próprio — o endereço vem da ficha privada da carteira e é apenas referenciado aqui"}
          </Caption>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Prévia do texto gerado</CardTitle>
          <p className="whitespace-pre-wrap text-sm">{textoPrevio}</p>
          <Caption>O conteúdo é apenas o endereço da sessão e o horário previsto. Nenhum dado da lista de tarefas, de recomendações, de carteira ou de terceiros entra nesta mensagem.</Caption>
        </Card>

        <div className="grid gap-2">
          <Button className="w-full" onClick={compartilhar}>
            Compartilhar pelo aparelho
          </Button>
        </div>

        <FixedNotice tone="warning">
          Nenhum contato é cadastrado, armazenado, importado ou lembrado pela plataforma. Não existe lista, campo, agenda ou histórico de destinatários: o seletor nativo do aparelho abre do zero a cada acionamento.
        </FixedNotice>

        <Card className="space-y-2">
          <CardTitle>Limites declarados</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• O envio é sempre manual: você aciona, escolhe o destinatário no seletor nativo e confirma no aplicativo de mensagem.</li>
            <li>• Não existe rastreamento contínuo, cerca virtual ou atualização de posição.</li>
            <li>• Não é canal de socorro. Em caso de emergência, acione diretamente a Polícia Militar (190) ou o SAMU (192).</li>
          </ul>
        </Card>

        {acordo && (
          <ListRow href={`/aliada/atendimento/${acordo.id}`}>
            <span className="text-sm font-semibold">Voltar ao atendimento</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
        )}
        {compromisso && (
          <ListRow href={`/aliada/agenda/compromisso/${compromisso.id}`}>
            <span className="text-sm font-semibold">Voltar ao compromisso</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
        )}
      </div>
    </AppShell>
  );
}
