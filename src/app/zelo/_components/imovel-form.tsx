"use client";

// Z-03/Z-04 — Formulário completo do imóvel (§66.1).
// Ausências estruturais: NUNCA renderiza campo de instrução de acesso, senha, código,
// chave, trinca ou foto do imóvel.
import * as React from "react";
import { Button, Card, CardTitle, Field, Input, Select, Segmented, ChipGroup, ToggleDeclaracao, Caption } from "@/components/kit";
import { PISOS, EQUIPAMENTOS } from "@/lib/catalog";
import type { Imovel } from "@/lib/types";
import { maskCEP } from "@/lib/utils";

const FORROS = ["Gesso", "PVC", "Madeira", "Laje", "Outro"];
const AREAS_EXTERNAS = ["Quintal", "Varanda", "Garagem"];

export interface ImovelFormDados {
  apelido: string;
  cep: string;
  enderecoCompleto: string;
  tipoConstrucao: Imovel["tipoConstrucao"];
  areaM2: number;
  quartos: number;
  banheiros: number;
  lavabos: number;
  pavimentos: number;
  andar: number;
  elevador: boolean;
  escadas: Imovel["escadas"];
  pisoPredominante: string;
  forro: string;
  vidrosJanelas: number;
  boxesBlindex: number;
  ilha: boolean;
  coifa: boolean;
  churrasqueiraInterna: boolean;
  areasExternas: string[];
  guardasRoupas: number;
  condominioRegraAcesso: boolean;
  vagaEstacionamento: boolean;
  equipamentosImovel: string[];
  observacoes: string;
  ativo: boolean;
}

export function imovelVazio(): ImovelFormDados {
  return {
    apelido: "",
    cep: "",
    enderecoCompleto: "",
    tipoConstrucao: "alvenaria",
    areaM2: 60,
    quartos: 2,
    banheiros: 1,
    lavabos: 0,
    pavimentos: 1,
    andar: 0,
    elevador: false,
    escadas: "normais",
    pisoPredominante: "Porcelanato",
    forro: "Gesso",
    vidrosJanelas: 0,
    boxesBlindex: 1,
    ilha: false,
    coifa: false,
    churrasqueiraInterna: false,
    areasExternas: [],
    guardasRoupas: 0,
    condominioRegraAcesso: false,
    vagaEstacionamento: false,
    equipamentosImovel: [],
    observacoes: "",
    ativo: true,
  };
}

export function imovelParaForm(i: Imovel): ImovelFormDados {
  return {
    apelido: i.apelido,
    cep: i.cep,
    enderecoCompleto: i.enderecoCompleto,
    tipoConstrucao: i.tipoConstrucao,
    areaM2: i.areaM2,
    quartos: i.quartos,
    banheiros: i.banheiros,
    lavabos: i.lavabos,
    pavimentos: i.pavimentos,
    andar: i.andar,
    elevador: i.elevador,
    escadas: i.escadas,
    pisoPredominante: i.pisoPredominante,
    forro: i.forro,
    vidrosJanelas: i.vidrosJanelas,
    boxesBlindex: i.boxesBlindex,
    ilha: i.ilha,
    coifa: i.coifa,
    churrasqueiraInterna: i.churrasqueiraInterna,
    areasExternas: [...i.areasExternas],
    guardasRoupas: i.guardasRoupas,
    condominioRegraAcesso: i.condominioRegraAcesso,
    vagaEstacionamento: i.vagaEstacionamento,
    equipamentosImovel: [...i.equipamentosImovel],
    observacoes: i.observacoes,
    ativo: i.ativo,
  };
}

export function validarImovel(d: ImovelFormDados): Record<string, string> {
  const erros: Record<string, string> = {};
  if (!d.apelido.trim()) erros.apelido = "Informe um apelido para identificar o imóvel.";
  if (d.enderecoCompleto.trim().length < 8) erros.enderecoCompleto = "Informe o endereço completo do imóvel.";
  if (d.areaM2 <= 0) erros.areaM2 = "Informe a área aproximada em m².";
  if (d.banheiros <= 0) erros.banheiros = "Informe ao menos um banheiro.";
  return erros;
}

export function ImovelForm({
  dados,
  setDados,
  erros,
  onSalvar,
  onCancelar,
  tituloSalvar = "Salvar imóvel",
}: {
  dados: ImovelFormDados;
  setDados: (d: ImovelFormDados) => void;
  erros: Record<string, string>;
  onSalvar: () => void;
  onCancelar?: () => void;
  tituloSalvar?: string;
}) {
  const upd = (patch: Partial<ImovelFormDados>) => setDados({ ...dados, ...patch });
  const numero = (campo: keyof ImovelFormDados) => ({
    inputMode: "numeric" as const,
    type: "number",
    min: 0,
    value: String(dados[campo] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => upd({ [campo]: Math.max(0, Number(e.target.value)) } as Partial<ImovelFormDados>),
  });

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <CardTitle>Identificação</CardTitle>
        <Field label="Apelido do imóvel" required error={erros.apelido}>
          <Input value={dados.apelido} onChange={(e) => upd({ apelido: e.target.value })} placeholder="Ex.: Apartamento, Casa da praia" />
        </Field>
        <Field label="CEP">
          <Input value={dados.cep} onChange={(e) => upd({ cep: maskCEP(e.target.value) })} inputMode="numeric" placeholder="00000-000" />
        </Field>
        <Field label="Endereço completo" required error={erros.enderecoCompleto} help="Usado apenas para chegar ao imóvel; a busca usa bairro e cidade.">
          <Input value={dados.enderecoCompleto} onChange={(e) => upd({ enderecoCompleto: e.target.value })} placeholder="Rua, número, complemento, bairro, cidade - UF" />
        </Field>
        <Field label="Tipo de construção">
          <Segmented
            value={dados.tipoConstrucao}
            onChange={(v) => upd({ tipoConstrucao: v as Imovel["tipoConstrucao"] })}
            options={[
              { value: "alvenaria", label: "Alvenaria" },
              { value: "madeira", label: "Madeira" },
              { value: "mista", label: "Mista" },
            ]}
          />
        </Field>
      </Card>

      <Card className="space-y-3">
        <CardTitle>Porte e composição</CardTitle>
        <Field label="Área aproximada (m²)" required error={erros.areaM2}>
          <Input {...numero("areaM2")} />
        </Field>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Quartos">
            <Input {...numero("quartos")} />
          </Field>
          <Field label="Banheiros" required error={erros.banheiros}>
            <Input {...numero("banheiros")} />
          </Field>
          <Field label="Lavabos">
            <Input {...numero("lavabos")} />
          </Field>
          <Field label="Guarda-roupas e cômodas">
            <Input {...numero("guardasRoupas")} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Pavimentos">
            <Input {...numero("pavimentos")} />
          </Field>
          <Field label="Andar (0 para casa)">
            <Input {...numero("andar")} />
          </Field>
        </div>
        <ToggleDeclaracao checked={dados.elevador} onChange={(v) => upd({ elevador: v })} titulo="Tem elevador" texto="Importante para serviços em andares acima do térreo." />
        <Field label="Escadas">
          <Segmented
            value={dados.escadas}
            onChange={(v) => upd({ escadas: v as Imovel["escadas"] })}
            options={[
              { value: "normais", label: "Normais" },
              { value: "ingremes", label: "Íngremes" },
            ]}
          />
        </Field>
      </Card>

      <Card className="space-y-3">
        <CardTitle>Superfícies e ambientes</CardTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Piso predominante">
            <Select value={dados.pisoPredominante} onChange={(e) => upd({ pisoPredominante: e.target.value })} options={PISOS.map((p) => ({ value: p, label: p }))} />
          </Field>
          <Field label="Forro">
            <Select value={dados.forro} onChange={(e) => upd({ forro: e.target.value })} options={FORROS.map((p) => ({ value: p, label: p }))} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Vidros e janelas">
            <Input {...numero("vidrosJanelas")} />
          </Field>
          <Field label="Boxes e blindex">
            <Input {...numero("boxesBlindex")} />
          </Field>
        </div>
        <ToggleDeclaracao checked={dados.ilha} onChange={(v) => upd({ ilha: v })} titulo="Tem ilha ou bancada em pedra" />
        <ToggleDeclaracao checked={dados.coifa} onChange={(v) => upd({ coifa: v })} titulo="Tem coifa ou exaustor" />
        <ToggleDeclaracao checked={dados.churrasqueiraInterna} onChange={(v) => upd({ churrasqueiraInterna: v })} titulo="Tem churrasqueira interna" />
        <Field label="Áreas externas">
          <ChipGroup options={AREAS_EXTERNAS.map((a) => ({ value: a, label: a }))} value={dados.areasExternas} onChange={(v) => upd({ areasExternas: v })} />
        </Field>
        <Field label="Equipamentos existentes no imóvel" help="Usados para compatibilidade de serviços de piso pelas duas vias.">
          <ChipGroup options={EQUIPAMENTOS.map((a) => ({ value: a, label: a }))} value={dados.equipamentosImovel} onChange={(v) => upd({ equipamentosImovel: v })} />
        </Field>
      </Card>

      <Card className="space-y-3">
        <CardTitle>Acesso e condições</CardTitle>
        <ToggleDeclaracao checked={dados.condominioRegraAcesso} onChange={(v) => upd({ condominioRegraAcesso: v })} titulo="Condomínio com regra de acesso" texto="Aparecem apenas profissionais que declaram atender condomínios com regra de acesso." />
        <ToggleDeclaracao checked={dados.vagaEstacionamento} onChange={(v) => upd({ vagaEstacionamento: v })} titulo="Vaga de estacionamento disponível" />
        <Field label="Observações" help="Circulação de animais, portaria, pontos de atenção. Não escreva senhas, códigos, chaves ou instruções de acesso — a plataforma não coleta esses dados.">
          <Input value={dados.observacoes} onChange={(e) => upd({ observacoes: e.target.value })} maxLength={200} />
        </Field>
        <Caption>A entrada no imóvel é combinada diretamente com a profissional pelo canal que preferirem. A plataforma não guarda senhas, códigos nem chaves.</Caption>
      </Card>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button onClick={onSalvar}>{tituloSalvar}</Button>
        {onCancelar && (
          <Button variant="secondary" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
      </div>
    </div>
  );
}
