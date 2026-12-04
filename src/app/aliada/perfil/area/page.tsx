"use client";

// A-40 — Área de atendimento (K29): bairro-base, cidade, UF, raio, regiões
// excluídas e política de deslocamento.
import * as React from "react";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  ChipGroup,
  Field,
  Input,
  ScreenTitle,
  Segmented,
  toast,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";

const RAIOS = [
  { value: "5", label: "5 km" },
  { value: "10", label: "10 km" },
  { value: "15", label: "15 km" },
  { value: "20", label: "20 km" },
  { value: "30", label: "30 km" },
  { value: "999", label: "Cidade toda" },
];

export default function AreaPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();

  const [bairroBase, setBairroBase] = React.useState("");
  const [cidade, setCidade] = React.useState("");
  const [uf, setUf] = React.useState("");
  const [raio, setRaio] = React.useState("15");
  const [regioesExcluidas, setRegioesExcluidas] = React.useState<string[]>([]);
  const [novaRegiao, setNovaRegiao] = React.useState("");
  const [deslocamento, setDeslocamento] = React.useState<"sim" | "nao" | "faixa" | "combinar">("faixa");
  const carregado = React.useRef(false);

  React.useEffect(() => {
    if (pro && !carregado.current) {
      setBairroBase(pro.bairroBase ?? "");
      setCidade(pro.cidade);
      setUf(pro.uf);
      setRaio(String(pro.area.raio));
      setRegioesExcluidas([...pro.area.regioesExcluidas]);
      setDeslocamento(pro.area.deslocamento);
      carregado.current = true;
    }
  }, [pro]);

  if (!pro) return null;
  const proN = pro;

  function adicionarRegiao() {
    const t = novaRegiao.trim();
    if (!t) return;
    if (!regioesExcluidas.includes(t)) setRegioesExcluidas([...regioesExcluidas, t]);
    setNovaRegiao("");
  }

  function salvar() {
    useApp.getState().update("profissionais", proN.id, {
      cidade,
      uf,
      bairroBase: bairroBase.trim() || undefined,
      area: { raio: Number(raio) || 15, regioesExcluidas, deslocamento },
    });
    toast.sucesso("Área de atendimento atualizada.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Área de atendimento</ScreenTitle>
      <Caption className="mt-1.5 mb-6">O bairro-base alimenta a distância na busca. Aqui não entra endereço exato, apenas a região de referência.</Caption>

      <Card>
        <CardTitle>Região de referência</CardTitle>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Bairro-base" help="Opcional — a região de referência da distância na busca. Pode ficar em branco.">
            <Input value={bairroBase} onChange={(e) => setBairroBase(e.target.value)} />
          </Field>
          <Field label="Cidade">
            <Input value={cidade} onChange={(e) => setCidade(e.target.value)} />
          </Field>
          <Field label="UF" help="Sigla com duas letras, como SP ou RJ.">
            <Input value={uf} maxLength={2} onChange={(e) => setUf(e.target.value.toUpperCase())} />
          </Field>
        </div>
      </Card>

      <Card>
        <CardTitle>Raio de atendimento</CardTitle>
        <div className="mt-3">
          <Segmented value={raio} onChange={setRaio} options={RAIOS} />
        </div>
      </Card>

      <Card>
        <CardTitle>Regiões excluídas</CardTitle>
        <Caption className="mt-1">Bairros ou regiões em que você não atende. A exclusão é aplicada na busca antes da ordenação.</Caption>
        {regioesExcluidas.length > 0 ? (
          <div className="mt-3">
            <ChipGroup
              options={regioesExcluidas.map((r) => ({ value: r, label: r }))}
              value={regioesExcluidas}
              onChange={setRegioesExcluidas}
            />
            <Caption className="mt-2">Toque em uma região para removê-la da lista.</Caption>
          </div>
        ) : (
          <Caption className="mt-3">Nenhuma região excluída.</Caption>
        )}
        <div className="mt-3 flex gap-2">
          <Input
            value={novaRegiao}
            onChange={(e) => setNovaRegiao(e.target.value)}
            placeholder="Nome do bairro ou região"
            aria-label="Nova região excluída"
            onKeyDown={(e) => {
              if (e.key === "Enter") adicionarRegiao();
            }}
          />
          <Button variant="secondary" onClick={adicionarRegiao}>Adicionar</Button>
        </div>
      </Card>

      <Card>
        <CardTitle>Deslocamento</CardTitle>
        <div className="mt-3">
          <Segmented<"sim" | "nao" | "faixa" | "combinar">
            value={deslocamento}
            onChange={setDeslocamento}
            options={[
              { value: "sim", label: "Cobro" },
              { value: "nao", label: "Não cobro" },
              { value: "faixa", label: "Depende da distância" },
              { value: "combinar", label: "Combinar com o cliente" },
            ]}
          />
        </div>
        <Caption className="mt-2">O valor de deslocamento entra sempre somado à parte, nunca embutido no valor-hora.</Caption>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button onClick={salvar}>Salvar área</Button>
      </div>
    </div>
  );
}
