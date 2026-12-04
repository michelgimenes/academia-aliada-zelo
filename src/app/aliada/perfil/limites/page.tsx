"use client";

// A-39 — Limites e insumos: K27 LimitDeclaration + K28 InsumoPicker + política de
// animais + condomínio com regra de acesso + exigência de vaga + veículo próprio.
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
  ToggleDeclaracao,
  toast,
} from "@/components/kit";
import { EQUIPAMENTOS, PRODUTOS } from "@/lib/catalog";
import { TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";

export default function LimitesPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();

  const [limites, setLimites] = React.useState({ areaMax: 0, banheirosMax: 0, quartosMax: 0, andarMax: 0, alturaMax: 2, pesoMaxItem: 0, escadasIngremes: false });
  const [fornecimento, setFornecimento] = React.useState<"levo" | "contratante" | "tanto_faz">("levo");
  const [produtosNaoUsados, setProdutosNaoUsados] = React.useState<string[]>([]);
  const [equipamentos, setEquipamentos] = React.useState<string[]>([]);
  const [animais, setAnimais] = React.useState<"livre" | "outro_comodo" | "nao">("livre");
  const [condominioRegra, setCondominioRegra] = React.useState(true);
  const [vagaExigida, setVagaExigida] = React.useState(false);
  const [veiculoProprio, setVeiculoProprio] = React.useState(false);
  const carregado = React.useRef(false);

  React.useEffect(() => {
    if (pro && !carregado.current) {
      setLimites({
        areaMax: pro.limites.areaMax,
        banheirosMax: pro.limites.banheirosMax,
        quartosMax: pro.limites.quartosMax,
        andarMax: pro.limites.andarMax,
        alturaMax: pro.limites.alturaMax,
        pesoMaxItem: pro.limites.pesoMaxItem,
        escadasIngremes: pro.limites.escadasIngremes,
      });
      setFornecimento(pro.insumos.fornecimento);
      setProdutosNaoUsados([...pro.insumos.produtosNaoUsados]);
      setEquipamentos([...pro.insumos.equipamentosPossui]);
      setAnimais(pro.animais);
      setCondominioRegra(pro.condominioRegra);
      setVagaExigida(pro.vagaExigida);
      setVeiculoProprio(pro.veiculoProprio);
      carregado.current = true;
    }
  }, [pro]);

  if (!pro) return null;
  const proN = pro;

  function salvar() {
    useApp.getState().update("profissionais", proN.id, {
      limites: { ...proN.limites, ...limites },
      insumos: { ...proN.insumos, fornecimento, produtosNaoUsados, equipamentosPossui: equipamentos },
      animais,
      condominioRegra,
      vagaExigida,
      veiculoProprio,
    });
    toast.sucesso("Limites e insumos atualizados. Resposta negativa pontua igual no preenchimento do perfil.");
  }

  const numero = (label: string, valor: number, onChange: (v: number) => void, help?: string, error?: string) => (
    <Field label={label} help={help} error={error}>
      <Input
        type="number"
        min={0}
        value={valor}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </Field>
  );

  return (
    <div className="space-y-4">
      <ScreenTitle>Limites e insumos</ScreenTitle>
      <Caption className="mt-1.5 mb-6">
        Declarações suas para a compatibilidade do pedido. Declarar um limite pequeno ou responder "não" é igualmente
        válido e pontua igual no preenchimento do perfil.
      </Caption>

      <Card>
        <CardTitle>Limites físicos de atendimento</CardTitle>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {numero("Área máxima (m²)", limites.areaMax, (v) => setLimites({ ...limites, areaMax: v }))}
          {numero("Banheiros máximos", limites.banheirosMax, (v) => setLimites({ ...limites, banheirosMax: v }))}
          {numero("Quartos máximos", limites.quartosMax, (v) => setLimites({ ...limites, quartosMax: v }))}
          {numero("Andar máximo sem elevador", limites.andarMax, (v) => setLimites({ ...limites, andarMax: v }))}
          {numero("Altura máxima de trabalho (m)", limites.alturaMax, (v) => setLimites({ ...limites, alturaMax: v }), "Acima de 2 metros exige declarar trabalho em altura no seu perfil.")}
          {numero("Peso máximo por item (kg)", limites.pesoMaxItem, (v) => setLimites({ ...limites, pesoMaxItem: v }))}
        </div>
        <div className="mt-3">
          <ToggleDeclaracao
            titulo="Aceito escadas íngremes"
            texto="Declaração usada na compatibilidade com casas com dois pavimentos e escadas íngremes."
            checked={limites.escadasIngremes}
            onChange={(v) => setLimites({ ...limites, escadasIngremes: v })}
          />
        </div>
      </Card>

      <Card>
        <CardTitle>Insumos</CardTitle>
        <div className="mt-3 space-y-3">
          <Field label="Quem fornece os produtos">
            <Segmented<"levo" | "contratante" | "tanto_faz">
              value={fornecimento}
              onChange={setFornecimento}
              options={[
                { value: "levo", label: "Eu levo" },
                { value: "contratante", label: "Do contratante" },
                { value: "tanto_faz", label: "Tanto faz" },
              ]}
            />
          </Field>
          <Field label="Produtos que você não usa" help="Preferência de insumos, sem qualquer dado de saúde. Aparece como restrição na compatibilidade.">
            <ChipGroup
              options={PRODUTOS.map((p) => ({ value: p, label: p }))}
              value={produtosNaoUsados}
              onChange={setProdutosNaoUsados}
            />
          </Field>
          <Field label="Equipamentos que você possui" help="A via de equipamento próprio para serviços de piso exige ao menos um equipamento declarado, junto com a declaração de que você opera enceradeira ou vaporizador.">
            <ChipGroup
              options={EQUIPAMENTOS.map((eq) => ({ value: eq, label: eq }))}
              value={equipamentos}
              onChange={setEquipamentos}
            />
          </Field>
        </div>
      </Card>

      <Card>
        <CardTitle>Convivência e acesso</CardTitle>
        <div className="mt-3 space-y-3">
          <Field label="Política de animais">
            <Segmented<"livre" | "outro_comodo" | "nao">
              value={animais}
              onChange={setAnimais}
              options={[
                { value: "livre", label: "Fico com animais livres" },
                { value: "outro_comodo", label: "Prefiro em outro cômodo" },
                { value: "nao", label: "Não atendo com animais" },
              ]}
            />
          </Field>
          <ToggleDeclaracao
            titulo="Atendo condomínio com regra de acesso"
            texto="Declaração usada na compatibilidade quando o imóvel exige identificação prévia na portaria."
            checked={condominioRegra}
            onChange={setCondominioRegra}
          />
          <ToggleDeclaracao
            titulo="Exijo vaga de estacionamento"
            texto="Declaração usada na compatibilidade quando o imóvel não tem vaga disponível."
            checked={vagaExigida}
            onChange={setVagaExigida}
          />
          <ToggleDeclaracao
            titulo="Trabalho com veículo próprio"
            texto="Informativo para deslocamentos entre bairros."
            checked={veiculoProprio}
            onChange={setVeiculoProprio}
          />
        </div>
      </Card>

      <FixedNotice>{TXT.acessoAcordo}</FixedNotice>

      <div className="flex flex-wrap gap-2">
        <Button onClick={salvar}>Salvar limites e insumos</Button>
      </div>
    </div>
  );
}
