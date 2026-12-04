import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { K } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function nowISO(): string {
  return new Date().toISOString();
}

// ---------- Formatação ----------
export function brl(v: number | undefined): string {
  if (v === undefined || v === null || Number.isNaN(v)) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// C64 — número decimal no padrão pt-BR (vírgula): percentuais, horas e diferenças.
export function numBR(v: number | undefined, casas = 1): string {
  if (v === undefined || v === null || Number.isNaN(v)) return "—";
  return v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

export function dataBR(iso: string | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function dataHoraBR(iso: string | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function horaBR(iso: string | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

// ---------- Máscaras ----------
export function maskCPF(v: string): string {
  const d = onlyDigits(v).slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function maskCNPJ(v: string): string {
  const d = onlyDigits(v).slice(0, 14);
  return d
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

export function maskTelefone(v: string): string {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d{1,4})$/, "$1-$2");
  return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d{1,4})$/, "$1-$2");
}

export function maskCEP(v: string): string {
  return onlyDigits(v).slice(0, 8).replace(/(\d{5})(\d{1,3})$/, "$1-$2");
}

export function onlyDigits(v: string): string {
  return (v || "").replace(/\D/g, "");
}

// Normalização de documento: texto alfanumérico ≤14 sem pontuação (PRD §6.2)
export function normalizarDocumento(v: string): string {
  return (v || "").replace(/[^0-9a-zA-Z]/g, "").toUpperCase().slice(0, 14);
}

// ---------- Validação Módulo 11 (CPF/CNPJ numérico + variantes) ----------
// Pesos ciclam dentro da LISTA passada (da direita para a esquerda).
// CNPJ: pesos 2–9 em ciclo reproduz a sequência canônica 2,3,4,5,6,7,8,9,2,3…
// CPF: DV1 usa 2–10 e DV2 usa 2–11 (canônico), por isso as listas estendidas.
function mod11(base: string, pesos: number[]): number {
  let soma = 0;
  let p = 0;
  for (let i = base.length - 1; i >= 0; i--) {
    soma += parseInt(base[i], 36) * pesos[p % pesos.length];
    p++;
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function validarCPF(valor: string): boolean {
  const cpf = onlyDigits(valor);
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false; // sequências repetidas rejeitadas
  const base = cpf.slice(0, 9);
  const d1 = mod11(base, [2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const d2 = mod11(base + d1, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  return cpf.slice(9) === `${d1}${d2}`;
}

export function validarCNPJ(valor: string): boolean {
  const cnpj = onlyDigits(valor);
  if (cnpj.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(cnpj)) return false;
  const base = cnpj.slice(0, 12);
  const d1 = mod11(base, [2, 3, 4, 5, 6, 7, 8, 9]);
  const d2 = mod11(base + d1, [2, 3, 4, 5, 6, 7, 8, 9]);
  return cnpj.slice(12) === `${d1}${d2}`;
}

// Validação alfanumérica Módulo 11 (aceita letras, armazenamento ≤14)
export function validarDocumentoAlfanumerico(valor: string, tamanho: 11 | 14): boolean {
  const doc = normalizarDocumento(valor);
  if (doc.length !== tamanho) return false;
  if (/^(.)\1+$/.test(doc)) return false;
  const pesos = tamanho === 11 ? [2, 3, 4, 5, 6, 7, 8, 9] : [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5, 6, 7, 8, 9];
  const base = doc.slice(0, tamanho - 2);
  const d1 = mod11(base, pesos);
  const d2 = mod11(base + d1, pesos);
  return doc.slice(tamanho - 2) === `${d1}${d2}`;
}

export function maiorDeDezoito(nascimentoISO: string): boolean {
  const n = new Date(nascimentoISO);
  if (Number.isNaN(n.getTime())) return false;
  const hoje = new Date();
  let idade = hoje.getFullYear() - n.getFullYear();
  const m = hoje.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < n.getDate())) idade--;
  return idade >= 18;
}

export function validarEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

// ---------- Bloqueio heurístico de credenciais no chat (PRD §36.3) ----------
const PALAVRAS_CREDENCIAL = ["senha", "portaria", "fechadura", "chave", "código", "codigo", "trinca", "acesso", "portão", "portao", "entrada"];

export function bloquearCredencial(texto: string): boolean {
  const t = texto.toLowerCase();
  if (!t.trim()) return false;
  const temPalavra = PALAVRAS_CREDENCIAL.some((p) => t.includes(p));
  const temNumeroCurto = /(^|\s)\d{4,8}(\s|$|\.)/.test(t);
  if (temPalavra && (temNumeroCurto || /\d{3,}/.test(t))) return true;
  return false;
}

// ---------- Datas ----------
export function addDays(iso: string, dias: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function hojeISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// A data ISO (YYYY-MM-DD) corresponde ao dia atual (AD-3). Usa a mesma base do
// hojeISO() (UTC) para ser consistente com o seed e com os rótulos existentes.
export function ehHoje(dataISO: string): boolean {
  return dataISO === hojeISO();
}

// Rótulo de data com "Hoje" junto à data (AD-3): nunca substitui a data absoluta
export function rotuloData(dataISO: string): string {
  return ehHoje(dataISO) ? `Hoje · ${dataBR(dataISO)}` : dataBR(dataISO);
}

export function diffDias(a: string, b: string): number {
  return Math.round((new Date(a).getTime() - new Date(b).getTime()) / 86400000);
}

// Sufixo aleatório do link: 4 caracteres não sequenciais (PRD §11.1)
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function sufixoAleatorio(): string {
  let s = "";
  for (let i = 0; i < 4; i++) s += ALFABETO[Math.floor(Math.random() * ALFABETO.length)];
  return s;
}

/** AD-33 (WCAG 2.3.3) — rolagem de volta ao topo que respeita prefers-reduced-motion:
 *  com a preferência ativa o salto é imediato ("auto"), sem animação de rolagem. */
export function rolarTopoSuave(): void {
  if (typeof window === "undefined") return;
  const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduz ? "auto" : "smooth" });
}

// Slug do perfil público: nome de exibição + sufixo aleatório estável por profissional (PRD §11.1)
export function slugifyNome(nome: string): string {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function slugProfissional(id: string, nomeExibicao: string, slugPersonalizado?: string): string {
  // C111 (N4) — slug personalizado persistido no registro da profissional tem precedência
  if (slugPersonalizado && slugPersonalizado.trim()) return slugPersonalizado.toLowerCase();
  const chave = `slug_${id}`;
  try {
    const salvo = localStorage.getItem(chave);
    if (salvo) return salvo;
    const s = `${slugifyNome(nomeExibicao)}-${sufixoAleatorio()}`;
    localStorage.setItem(chave, s);
    return s;
  } catch {
    return `${slugifyNome(nomeExibicao)}-x7k2`;
  }
}

// Slugs reservados do sistema (C111) — não podem ser usados como slug personalizado
export const SLUGS_RESERVADOS = ["admin", "api", "publica", "zelo", "aliada"] as const;

// Mapa determinístico do seed (compatibilidade com links já compartilhados)
export const SLUGS_SEED_MAPA: Record<string, string> = {
  "marta-oliveira-x7k2": "pro_marta",
  "renata-souza-k9q4": "pro_renata",
  "ana-lima-p3m8": "pro_ana",
  "juliana-ferraz-t5n2": "pro_juliana",
};

// Disponibilidade de slug personalizado (C111): sanitização é responsabilidade da tela;
// aqui regra de negócio — mínimo 3 caracteres, não reservado, único entre as demais
// profissionais e sem colisão com slugs determinísticos do seed.
export function slugPersonalizadoDisponivel(
  valor: string,
  idAtual: string,
  profissionais: { id: string; slugPersonalizado?: string }[]
): { ok: boolean; motivo?: string } {
  const v = slugifyNome(valor);
  if (v.length < 3) return { ok: false, motivo: "Mínimo de 3 caracteres." };
  if (SLUGS_RESERVADOS.includes(v as (typeof SLUGS_RESERVADOS)[number]))
    return { ok: false, motivo: "Endereço reservado do sistema. Escolha outro." };
  if (Object.keys(SLUGS_SEED_MAPA).includes(v))
    return { ok: false, motivo: "Endereço em uso por outra profissional. Escolha outro." };
  const outro = profissionais.find((p) => p.id !== idAtual && (p.slugPersonalizado ?? "").toLowerCase() === v);
  if (outro) return { ok: false, motivo: "Endereço em uso por outra profissional. Escolha outro." };
  return { ok: true };
}

export function findProfissionalBySlug(slug: string): { id: string } | undefined {
  // Slugs de demonstração determinísticos para contas do seed (compatibilidade C111)
  const mapa = SLUGS_SEED_MAPA;
  const id = mapa[slug.toLowerCase()];
  return id ? { id } : undefined;
}

// Mascaramento de dados sensíveis (UI/UX §8.8)
export function mascararCPF(cpf: string): string {
  const d = onlyDigits(cpf);
  if (d.length !== 11) return "***.***.***-**";
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}

// Formatação do CPF para exibição NA PRÓPRIA CONTA (AD-51): o número completo
// é visível só nas telas da própria conta (Dados da conta, Meu perfil);
// superfícies entre partes continuam mascaradas (mascararCPF).
export function formatarCPF(cpf: string): string {
  const d = onlyDigits(cpf);
  if (d.length !== 11) return cpf || "—";
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

// C131 (AD-51) — códigos de referência da documentação técnica (§x.y, PRD §x.y,
// AD-nn, A-nn) nunca aparecem na interface. Textos que nascem de dados canônicos
// (ex.: descrição de incidente no seed) são higienizados SOMENTE na camada de
// exibição — o dado gravado permanece intacto.
export function semCodigosDoc(texto: string): string {
  return texto
    .replace(/\s*\((?:PRD\s*§|§|AD-|A-)[^()]*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function mascararChave(chave: string): string {
  if (!chave) return "—";
  if (chave.length <= 4) return "••••";
  return `••••••${chave.slice(-4)}`;
}

// Nível de força da senha — medidor textual (sem cor isolada)
export function forcaSenha(s: string): { nivel: 0 | 1 | 2 | 3; texto: string } {
  let pontos = 0;
  if (s.length >= 8) pontos++;
  if (s.length >= 12) pontos++;
  if (/[a-zA-Z]/.test(s) && /\d/.test(s)) pontos++;
  if (/[^a-zA-Z0-9]/.test(s) && s.length > 0) pontos++;
  const nivel = Math.min(3, pontos) as 0 | 1 | 2 | 3;
  const textos = ["Muito curta", "Razoável", "Boa", "Excelente"];
  return { nivel, texto: textos[nivel] };
}

export function protocolo(): string {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function plural(n: number, sing: string, plur: string): string {
  return n === 1 ? sing : plur;
}

export { K };
