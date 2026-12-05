// /lib/api/user-shape — utilitários do formato "flat" de usuário
// O cliente (types.ts) usa um User achatado: campos do perfil de
// profissional/contratante na raiz do objeto. O banco separa em User /
// Profissional / Contratante. Este módulo faz a ponte entre os dois mundos.

export const USER_FIELDS = [
  "id",
  "role",
  "nomeCompleto",
  "nomeExibicao",
  "email",
  "emailConfirmado",
  "telefone",
  "telefoneConfirmado",
  "cpf",
  "nascimento",
  "cidade",
  "uf",
  "bairroBase",
  "senha",
  "fotoRosto",
  "termos",
  "criadoEm",
  "origemCadastro",
  "profissionalDeOrigem",
  "canalEntrada",
  "bloqueadoAte",
  "tipoPessoa",
  "razaoSocial",
  "cnpjEmpresa",
  "cpfResponsavel",
  "nascimentoResponsavel",
] as const;

export const PROF_FIELDS = [
  "descricao",
  "experiencia",
  "cnpj",
  "servicos",
  "capacidades",
  "D2AceiteRisco",
  "limites",
  "insumos",
  "animais",
  "condominioRegra",
  "vagaExigida",
  "veiculoProprio",
  "tiposPiso",
  "area",
  "agenda",
  "faixas",
  "pagamento",
  "politicaCancelamento",
  "referenciasCount",
  "conferencia",
  "nivel",
  "nivelMotivo",
  "oculto",
  "clientesAtendidos",
  "notaMedia",
  "avaliacoesCount",
  "plano",
  "notificacoesPrefs",
  "slugPersonalizado",
] as const;

export const CONTR_FIELDS = [
  "formaPagamentoHabitual",
  "insumosPref",
  "convivenciaCriancaIdoso",
] as const;

// Campos que NÃO podem ser alterados diretamente por updates do cliente
const USER_FIELDS_PROTEGIDOS = new Set(["id", "role", "email", "cpf"]);

type UserComRelacoes = {
  profissional: Record<string, unknown> | null;
  contratante: Record<string, unknown> | null;
  [k: string]: unknown;
};

/** Mescla User + Profissional/Contratante no formato flat do cliente. */
export function mergeUser(u: UserComRelacoes): Record<string, unknown> {
  const { profissional, contratante, ...userFields } = u;
  const flat: Record<string, unknown> = { ...userFields };
  if (profissional) {
    // O id canônico do objeto flat é o User.id — remove id/userId do perfil
    const { id: _id, userId, user: _user, ...prof } = profissional;
    Object.assign(flat, prof);
  }
  if (contratante) {
    const { id: _id, userId, user: _user, ...contr } = contratante;
    Object.assign(flat, contr);
  }
  return flat;
}

/** Divide um patch flat em (userPatch, profPatch, contrPatch). */
export function splitFlatPatch(patch: Record<string, unknown>) {
  const userPatch: Record<string, unknown> = {};
  const profPatch: Record<string, unknown> = {};
  const contrPatch: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (USER_FIELDS_PROTEGIDOS.has(k)) continue; // imutáveis via API genérica
    if ((USER_FIELDS as readonly string[]).includes(k)) userPatch[k] = v;
    else if ((PROF_FIELDS as readonly string[]).includes(k)) profPatch[k] = v;
    else if ((CONTR_FIELDS as readonly string[]).includes(k)) contrPatch[k] = v;
  }
  return { userPatch, profPatch, contrPatch };
}
