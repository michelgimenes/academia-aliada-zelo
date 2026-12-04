// Z-18 — Cláusulas obrigatórias do Acordo Digital (PRD §37.2), montadas com os dados reais.
// Cláusulas estruturais 1 a 13 imutáveis; personalização restrita à cláusula 6 e à
// descrição operacional da cláusula 2.
import type { Acordo, Profissional, Contratante, Imovel } from "@/lib/types";
import { TXT, JANELAS, rotuloFactual } from "@/lib/constants";
import { dataBR } from "@/lib/utils";
import { cat } from "@/lib/catalog";

export interface Clausula {
  numero: number;
  titulo: string;
  texto: string;
}

export function clausulasDoAcordo(acordo: Acordo, contratante: Contratante | undefined, prof: Profissional | undefined, imovel: Imovel | undefined): Clausula[] {
  const janelaNome = JANELAS.find((j) => j.id === acordo.janela)?.nome ?? acordo.janela;
  const escopo = acordo.escopo
    // C79 — o nome canônico do catálogo substitui o código de serviço na interface (§4/D10)
    .map((i) => `${cat(i.codigo)?.nome ?? i.codigo}${i.quantidade > 1 ? ` (${i.quantidade})` : ""}`)
    .join(", ");
  const tipoContratante = contratante?.tipoPessoa === "pj" ? "pessoa jurídica" : "pessoa física";
  const faixaValor = acordo.valorTotalMin === acordo.valorTotalMax ? `R$ ${acordo.valorTotalMin}` : `R$ ${acordo.valorTotalMin} a R$ ${acordo.valorTotalMax}`;
  const temPiso = acordo.escopo.some((i) => i.codigo.startsWith("C"));

  return [
    {
      numero: 1,
      titulo: "Identificação das partes",
      texto:
        `Contratante: ${contratante?.nomeCompleto ?? "—"} (${tipoContratante}). ` +
        `Profissional autônoma ou microempreendedora: ${prof?.nomeCompleto ?? "—"}. ` +
        `Estado de conferência documental da profissional: ${rotuloFactual(prof?.conferencia ?? "nao_conferida")}`,
    },
    {
      numero: 2,
      titulo: "Descrição do serviço",
      texto:
        `${acordo.clausula2Descricao} Escopo combinado: ${escopo || "conforme descrição"}. ` +
        `Regra de prioridades: ${TXT.prioridades}`,
    },
    {
      numero: 3,
      titulo: "Local, data e duração",
      texto:
        `Local: ${imovel?.enderecoCompleto ?? "—"} (identificação factual; a plataforma não guarda instruções de acesso). ` +
        `Data: ${dataBR(acordo.data)}, janela da ${janelaNome.toLowerCase()}. ` +
        `Duração estimada: ${acordo.duracaoEstimada} horas — estimativa, não promessa de tempo exato.`,
    },
    {
      numero: 4,
      titulo: "Valor e quitação",
      texto:
        `Valor total combinado: ${faixaValor}, pago por ${acordo.meioPagamento}, em momento único, ao término da sessão. ` +
        `As partes ratificam que a plataforma não retém, não divide, não garante e não custodia valores. ` +
        TXT.naoCustodia,
    },
    {
      numero: 5,
      titulo: "Insumos e equipamentos",
      texto:
        `Insumos e equipamentos são responsabilidade de cada parte, conforme combinado. ` +
        (temPiso
          ? `A compatibilidade de piso pode se apoiar no equipamento existente no imóvel. ${TXT.pisoEquipamento}`
          : "Não há dependência registrada de equipamento do imóvel para este acordo."),
    },
    {
      numero: 6,
      titulo: "Política de cancelamento",
      texto: acordo.clausula6Texto || "Condições definidas pelas próprias partes.",
    },
    {
      numero: 7,
      titulo: "Acesso ao imóvel",
      texto:
        "Regras de condomínio e portaria, animais e presença de terceiros são combinadas entre as partes. " +
        "As instruções de entrada no imóvel — senhas, códigos, chaves — não são coletadas nem guardadas pela plataforma. " +
        "As partes as trocam diretamente pelo canal que preferirem. Se o condomínio exige liberação prévia, as partes combinam diretamente quem será informado à portaria; a plataforma não registra visitantes nem acompanhantes. " +
        TXT.acessoAcordo,
    },
    {
      numero: 8,
      titulo: "Imagens do imóvel",
      texto:
        "Qualquer registro fotográfico do imóvel é feito pelas partes por seus próprios meios, fora da plataforma, que não solicita, não recebe e não armazena imagens do imóvel. " +
        TXT.imagens,
    },
    {
      numero: 9,
      titulo: "Ausência de vínculo",
      texto:
        "As partes declaram que não existe vínculo empregatício entre si, nem com a plataforma, que atua exclusivamente como fornecedora de software e não é parte na prestação do serviço.",
    },
    {
      numero: 10,
      titulo: "Limites da plataforma",
      texto:
        "A plataforma não garante qualidade, pontualidade ou resultado; não realiza pagamento por danos ou prejuízos; não decide quem tem razão em desacordos; não define preço.",
    },
    {
      numero: 11,
      titulo: "Tratamento de contato",
      texto:
        "As partes tomam ciência de que nome completo e telefone voltam a ser ocultados da interface do contratante em cancelamento anterior à data da sessão, e de que o registro interno do vínculo é preservado pelo prazo legal para eventual apuração de denúncia.",
    },
    {
      numero: 12,
      titulo: "Natureza das declarações técnicas",
      texto:
        "As partes tomam ciência de que as capacidades técnicas declaradas são autodeclarações da profissional, sem certificação, validação presencial de aptidão ou fornecimento de equipamento pela plataforma.",
    },
    {
      numero: 13,
      titulo: "Foro, dados e direitos",
      texto:
        "Foro eleito: comarca do domicílio do contratante. Resumo do tratamento de dados: cada parte controla seus próprios dados; a plataforma guarda apenas o necessário à operação, com eliminação conforme os prazos declarados no Aviso de Privacidade. Canal de direitos acessível sem conta, pelo link do rodapé.",
    },
  ];
}

export function acordoTextoDownload(clausulas: Clausula[], acordo: Acordo, nomeContratante: string, nomeProfissional: string): string {
  const linhas: string[] = [];
  linhas.push("ACORDO DIGITAL — ZELO");
  linhas.push(`Versão: ${acordo.versao}`);
  linhas.push(`Partes: ${nomeContratante} (contratante) e ${nomeProfissional} (profissional)`);
  linhas.push("");
  for (const c of clausulas) {
    linhas.push(`Cláusula ${c.numero} — ${c.titulo}`);
    linhas.push(c.texto);
    linhas.push("");
  }
  linhas.push("Aceites eletrônicos:");
  if (acordo.aceiteProfissional) linhas.push(`- Profissional: ${acordo.aceiteProfissional.dataHora} · código ${acordo.aceiteProfissional.codigo} · versão ${acordo.aceiteProfissional.versao}`);
  if (acordo.aceiteContratante) linhas.push(`- Contratante: ${acordo.aceiteContratante.dataHora} · código ${acordo.aceiteContratante.codigo} · versão ${acordo.aceiteContratante.versao}`);
  linhas.push("");
  linhas.push("O aceite eletrônico não é certificado digital qualificado. A força probatória decorre do aceite mútuo do meio, declarado pelas partes neste documento.");
  return linhas.join("\n");
}
