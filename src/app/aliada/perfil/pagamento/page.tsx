"use client";

// A-43 — Pagamento e condições: meios aceitos, chave em texto (mascarada na prévia),
// momento único "ao término da sessão", observações ≤150 e aceita negociar.
import * as React from "react";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  ChipGroup,
  Field,
  FixedNotice,
  Input,
  ScreenTitle,
  Segmented,
  Textarea,
  toast,
} from "@/components/kit";
import { TXT, K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { mascararChave } from "@/lib/utils";
import { ContadorCaracteres } from "../../_kit4b/compartilhado";

const MEIOS = [
  { value: "pix", label: "Pix" },
  { value: "dinheiro", label: "Dinheiro" },
  { value: "transferencia", label: "Transferência" },
  { value: "maquininha", label: "Maquininha própria" },
];

export default function PagamentoPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();

  const [meios, setMeios] = React.useState<string[]>([]);
  const [chave, setChave] = React.useState("");
  const [observacoes, setObservacoes] = React.useState("");
  const [aceitaNegociar, setAceitaNegociar] = React.useState(false);
  const carregado = React.useRef(false);

  React.useEffect(() => {
    if (pro && !carregado.current) {
      setMeios([...pro.pagamento.meios]);
      setChave(pro.pagamento.chave);
      setObservacoes(pro.pagamento.observacoes);
      setAceitaNegociar(pro.pagamento.aceitaNegociar);
      carregado.current = true;
    }
  }, [pro]);

  if (!pro) return null;
  const proN = pro;

  function salvar() {
    if (observacoes.length > K.obsPagamentoMax) {
      toast.erro(`As observações têm limite de ${K.obsPagamentoMax} caracteres.`);
      return;
    }
    useApp.getState().update("profissionais", proN.id, {
      pagamento: { meios, chave: chave.trim(), observacoes, aceitaNegociar },
    });
    toast.sucesso("Pagamento e condições atualizados.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Pagamento e condições</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Condições exibidas no seu perfil e na minuta do acordo. O valor sempre circula direto entre as partes.</Caption>

      <Card>
        <CardTitle>Meios aceitos</CardTitle>
        <div className="mt-3">
          <ChipGroup options={MEIOS} value={meios} onChange={setMeios} />
        </div>
        <Field label="Chave de pagamento (texto informativo)" help="Exibida apenas como texto na quitação, sem QR Code e sem string de copia-e-cola.">
          <Input value={chave} onChange={(e) => setChave(e.target.value)} />
        </Field>
        {chave.trim() && (
          <Caption className="mt-2">Prévia mascarada no perfil público: {mascararChave(chave.trim())}</Caption>
        )}
      </Card>

      <Card highlight="amber">
        <CardTitle>Momento do recebimento</CardTitle>
        <FixedNotice>O momento do recebimento é único e fixo: ao término da sessão.</FixedNotice>
        <Caption className="mt-2">
          Não existe seletor de antecipação, de recebimento parcial antes do término ou de percentual. O que você
          combinar livremente fora da plataforma é assunto seu; o software não estipula nem registra parâmetro disso.
        </Caption>
      </Card>

      <Card>
        <CardTitle>Observações de combinado</CardTitle>
        <Textarea
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
          maxLength={K.obsPagamentoMax + 20}
          aria-label="Observações de combinado de pagamento"
        />
        <div className="mt-1 flex justify-end">
          <ContadorCaracteres valor={observacoes} max={K.obsPagamentoMax} />
        </div>
      </Card>

      <Card>
        <CardTitle>Aceita negociar valor</CardTitle>
        <div className="mt-3">
          <Segmented
            value={aceitaNegociar ? "sim" : "nao"}
            onChange={(v) => setAceitaNegociar(v === "sim")}
            options={[
              { value: "sim", label: "Sim" },
              { value: "nao", label: "Não" },
            ]}
          />
        </div>
      </Card>

      <FixedNotice>{TXT.naoCustodia}</FixedNotice>

      <div className="flex flex-wrap gap-2">
        <Button onClick={salvar}>Salvar condições</Button>
      </div>
    </div>
  );
}
