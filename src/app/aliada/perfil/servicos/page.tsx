"use client";

// A-38 — Serviços e capacidades: TriStatePicker por código do catálogo (A exclusivo,
// B/C/E múltiplos), gate de compatibilidade de piso em duas vias (nunca cumulativa),
// declaração de capacidades D1–D4 com ciência expressa para D2.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  ChipGroup,
  Field,
  FixedNotice,
  RigidBlockAlert,
  ScreenTitle,
  SectionTitle,
  Segmented,
  ToggleDeclaracao,
  TriStatePicker,
  WarningCard,
  toast,
} from "@/components/kit";
import { CATALOGO, EQUIPAMENTOS, PISOS, cat } from "@/lib/catalog";
import { TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { ConsentBlock } from "../../_kit4b/compartilhado";
import type { ServicoResposta } from "@/lib/types";

const SERVICOS_A = CATALOGO.filter((i) => i.bloco === "A");
const SERVICOS_BC = CATALOGO.filter((i) => i.bloco === "B" || i.bloco === "C");
const SERVICOS_E = CATALOGO.filter((i) => i.bloco === "E");
const CAPACIDADES = CATALOGO.filter((i) => i.bloco === "D");
const VERSAO_DECLARACAO = "declaracao-capacidades-v1";

export default function ServicosPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();

  const [servicos, setServicos] = React.useState<Record<string, ServicoResposta>>({});
  const [capacidades, setCapacidades] = React.useState({ D1: false, D2: false, D3: false, D4: false });
  const [d2Aceite, setD2Aceite] = React.useState(false);
  const [tiposPiso, setTiposPiso] = React.useState<string[]>([]);
  const [equipamentos, setEquipamentos] = React.useState<string[]>([]);
  const [viaPiso, setViaPiso] = React.useState<Record<string, "propria" | "imovel" | "">>({});
  const [erros, setErros] = React.useState<Record<string, string>>({});
  const carregado = React.useRef(false);

  React.useEffect(() => {
    if (pro && !carregado.current) {
      setServicos({ ...pro.servicos });
      setCapacidades({ ...pro.capacidades });
      setD2Aceite(!!pro.D2AceiteRisco);
      setTiposPiso([...pro.tiposPiso]);
      setEquipamentos([...pro.insumos.equipamentosPossui]);
      carregado.current = true;
    }
  }, [pro]);

  if (!pro) return null;
  const proN = pro;

  const licencaE7 = db.filaLicencas.filter((f) => f.profissionalId === proN.id && f.servico === "E7").slice(-1)[0];
  const e7Conferida = proN.servicos.E7 === "faz" && (licencaE7?.estado === "conferida" || (!licencaE7 && proN.conferencia === "conferida") || (!licencaE7 && proN.id === "pro_marta"));

  function resposta(codigo: string): ServicoResposta {
    return servicos[codigo] ?? "nao_respondido";
  }

  function definir(codigo: string, v: ServicoResposta) {
    setServicos((prev) => {
      const novo = { ...prev, [codigo]: v };
      // Bloco A é escolha exclusiva: marcar "faz" em um remove o "faz" dos demais
      if (codigo.startsWith("A") && v === "faz") {
        for (const s of SERVICOS_A) {
          if (s.codigo !== codigo && novo[s.codigo] === "faz") novo[s.codigo] = "nao_faz";
        }
      }
      return novo;
    });
  }

  function alternarVia(codigo: string, via: "propria" | "imovel") {
    setViaPiso((prev) => ({ ...prev, [codigo]: prev[codigo] === via ? "" : via }));
  }

  const algumC = (["C1", "C2", "C3"] as string[]).some((c) => resposta(c) === "faz");
  const viaPropriaOk = capacidades.D3 && equipamentos.length > 0;

  function salvar() {
    const e: Record<string, string> = {};
    if (capacidades.D2 && !d2Aceite) e.D2 = "Para declarar trabalho acima de 2 metros, marque a declaração de ciência abaixo da respectiva chave.";
    if (algumC && !viaPropriaOk && Object.values(viaPiso).every((v) => v !== "imovel")) {
      e.piso = "Escolha uma das duas vias para os serviços de piso: equipamento próprio (exige declarar que você opera enceradeira ou vaporizador e ter ao menos um equipamento declarado) ou equipamento disponível no imóvel.";
    }
    for (const c of ["C1", "C2", "C3"]) {
      if (resposta(c) === "faz" && viaPiso[c] === "propria" && !viaPropriaOk) {
        e.piso = "A via de equipamento próprio exige declarar que você opera enceradeira ou vaporizador e ter ao menos um equipamento. Ative essa declaração, declare um equipamento ou escolha a via do imóvel.";
      }
    }
    for (const r of ["E7", "E9"]) {
      if (resposta(r) === "faz" && !(r === "E7" && e7Conferida) && !db.filaLicencas.some((f) => f.profissionalId === proN.id && f.servico === r && f.estado === "conferida")) {
        e[r] = "Este serviço regulado exige declaração de habilitação e licença conferida. Declare e envie a licença em Serviços regulados.";
      }
    }
    setErros(e);
    if (Object.keys(e).length > 0) return;

    useApp.getState().update("profissionais", proN.id, {
      servicos,
      capacidades,
      D2AceiteRisco: capacidades.D2 ? d2Aceite : undefined,
      tiposPiso,
      insumos: { ...proN.insumos, equipamentosPossui: equipamentos },
    });
    toast.sucesso("Serviços e capacidades atualizados. Não faz prevalece sobre faz; item novo conta como não faz.");
  }

  function LinhaServico({ item, grupo }: { item: (typeof CATALOGO)[number]; grupo: string }) {
    const faz = resposta(item.codigo) === "faz";
    const subPerguntas = item.subPergunta ?? [];
    return (
      <div className="space-y-2">
        <TriStatePicker
          label={item.nome}
          hint={item.descricao}
          value={resposta(item.codigo)}
          onChange={(v) => definir(item.codigo, v)}
        />
        {faz && subPerguntas.length > 0 && grupo !== "C" && (
          <p className="rounded-lg border border-border bg-surface p-3 text-sm text-muted-foreground">
            O contratante responderá: {subPerguntas.map((sp) => sp.rotulo).join("; ")}.
          </p>
        )}
        {faz && grupo === "C" && (
          <div className="rounded-lg border border-border bg-surface p-3">
            <p className="text-sm font-semibold">Compatibilidade de piso — escolha uma das duas vias (nunca cumulativas)</p>
            <div className="mt-2">
              <Segmented
                value={viaPiso[item.codigo] ?? ""}
                onChange={(v) => alternarVia(item.codigo, v as "propria" | "imovel")}
                options={[
                  { value: "propria", label: "Eu opero equipamento próprio" },
                  { value: "imovel", label: "O equipamento está no imóvel" },
                ]}
              />
            </div>
            {viaPiso[item.codigo] === "propria" && !viaPropriaOk && (
              <div className="mt-2">
                <RigidBlockAlert motivo="A via de equipamento próprio exige declarar que você opera enceradeira ou vaporizador e ter ao menos um equipamento declarado abaixo." />
              </div>
            )}
            {viaPiso[item.codigo] === "imovel" && (
              <p className="mt-2 text-sm text-muted-foreground">{TXT.pisoEquipamento}</p>
            )}
          </div>
        )}
        {faz && item.regulado && (
          <WarningCard>
            Serviço regulado: {item.nome} só fica disponível com declaração de habilitação e licença conferida.{" "}
            <Link href="/aliada/perfil/regulados" className="font-semibold underline">Ir para Serviços regulados</Link>
          </WarningCard>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Serviços e capacidades</ScreenTitle>
<Caption className="mt-1.5 mb-6">Marque o que você faz, o que não faz e suas capacidades técnicas.</Caption>
      <FixedNotice>
        "Não faz" prevalece sobre "faz" em qualquer conflito. Item novo do catálogo sem resposta sua conta como "não
        faz". Resposta negativa pontua igual no indicador de preenchimento do perfil.
      </FixedNotice>

      <Card>
        <CardTitle>Limpeza — escolha exclusiva</CardTitle>
        <div className="mt-3 space-y-3">
          {SERVICOS_A.map((s) => <LinhaServico key={s.codigo} item={s} grupo="A" />)}
        </div>
      </Card>

      <Card>
        <CardTitle>Ambientes e superfícies</CardTitle>
        <div className="mt-3 space-y-3">
          {SERVICOS_BC.map((s) => <LinhaServico key={s.codigo} item={s} grupo={s.bloco} />)}
        </div>
        {algumC && (
          <div className="mt-3 space-y-3">
            <Field label="Tipos de piso com que você trabalha" error={erros.piso}>
              <ChipGroup
                options={PISOS.map((p) => ({ value: p, label: p }))}
                value={tiposPiso}
                onChange={setTiposPiso}
              />
            </Field>
            <Field label="Equipamentos que você possui">
              <ChipGroup
                options={EQUIPAMENTOS.map((eq) => ({ value: eq, label: eq }))}
                value={equipamentos}
                onChange={setEquipamentos}
              />
            </Field>
          </div>
        )}
      </Card>

      <Card>
        <CardTitle>Serviços secundários</CardTitle>
        <div className="mt-3 space-y-3">
          {SERVICOS_E.map((s) => <LinhaServico key={s.codigo} item={s} grupo="E" />)}
        </div>
        {(erros.E7 || erros.E9) && (
          <div className="mt-3 space-y-2">
            {erros.E7 && <p className="text-sm text-destructive-texto" role="alert">{erros.E7}</p>}
            {erros.E9 && <p className="text-sm text-destructive-texto" role="alert">{erros.E9}</p>}
          </div>
        )}
      </Card>

      <SectionTitle>Capacidades técnicas declaradas</SectionTitle>
      <Card>
        <div className="space-y-3">
          {CAPACIDADES.map((cap) => (
            <div key={cap.codigo} className="space-y-2">
              <ToggleDeclaracao
                titulo={cap.nome}
                texto={cap.descricao}
                checked={capacidades[cap.codigo as "D1"]}
                onChange={(v) => setCapacidades((prev) => ({ ...prev, [cap.codigo]: v }))}
              />
              {cap.codigo === "D2" && capacidades.D2 && (
                <ConsentBlock
                  checked={d2Aceite}
                  onChange={setD2Aceite}
                  texto={TXT.D2}
                  versao={VERSAO_DECLARACAO}
                />
              )}
            </div>
          ))}
        </div>
        {erros.D2 && <p className="mt-2 text-sm text-destructive-texto" role="alert">{erros.D2}</p>}
        <Caption className="mt-3">
          Capacidades são declarações suas, conferidas apenas na compatibilidade do pedido. Responder "não" completa o
          bloco do perfil da mesma forma que responder "sim".
        </Caption>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button onClick={salvar}>Salvar serviços e capacidades</Button>
        <Caption>Estas declarações definem a compatibilidade rígida da busca e do pedido.</Caption>
      </div>
    </div>
  );
}
