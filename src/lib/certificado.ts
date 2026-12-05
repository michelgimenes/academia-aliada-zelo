// Certificado da Academia ALIADA — helpers ([2.25.0]/C158, revisado [2.26.0]/C161).
//
// O registro canônico do certificado vive NO BANCO (PostgreSQL), acessado
// EXCLUSIVAMENTE pela API CRUD (/api/certificados) — nunca no localStorage junto
// com os dados de progressão do curso (pedido explícito do produto). Este módulo
// concentra os clientes de leitura/emissão da API, a geração de código único
// (executada no servidor, na rota de emissão) e os formatadores de exibição.

// Registro de certificado como volta da API (datas em ISO; CPF formatado).
export type CertPublico = {
  id: string;
  codigo: string;
  profissionalId: string;
  nomeCompleto: string;
  cpf: string;
  curso: string;
  mediaQuizzes: number;
  pctAcertos: number;
  dataConclusao: string; // ISO
  emitidoEm: string; // ISO
};

// ---------- API CRUD (banco canônico) ----------

// Lista os certificados de uma conta (chave ?profissionalId=…).
export async function listarCertificados(profissionalId: string): Promise<CertPublico[]> {
  try {
    const r = await fetch(`/api/certificados?profissionalId=${encodeURIComponent(profissionalId)}`, { cache: "no-store" });
    if (!r.ok) return [];
    const v = await r.json();
    return Array.isArray(v?.certificados) ? v.certificados : [];
  } catch {
    return [];
  }
}

// Validação online pelo código único — a ÚNICA via de validação (sem QR Code).
// A página é pública; consulta a API GET /api/certificados/{codigo}.
export async function validarCertificadoPorCodigo(codigo: string): Promise<CertPublico | null> {
  try {
    const r = await fetch(`/api/certificados/${encodeURIComponent(normalizarCodigo(codigo))}`, { cache: "no-store" });
    if (!r.ok) return null;
    const v = await r.json();
    return v?.certificado ?? null;
  } catch {
    return null;
  }
}

// Payload de emissão enviado pelo quadro da Academia (via postMessage) à ALIADA,
// que registra pela API. O CÓDIGO não viaja do navegador: nasce no servidor.
export type PedidoEmissao = {
  profissionalId: string;
  nomeCompleto: string;
  cpf: string;
  curso: string;
  mediaQuizzes: number;
  pctAcertos: number;
  dataConclusao: string;
};

// Emissão (POST): idempotente por conta — registro existente volta intacto
// (emissão única); conta nova recebe código único gerado no servidor.
export async function emitirCertificado(pedido: PedidoEmissao): Promise<{ certificado: CertPublico | null; jaEmitido?: boolean }> {
  try {
    const r = await fetch("/api/certificados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pedido),
    });
    if (!r.ok) return { certificado: null };
    const v = await r.json();
    return { certificado: v?.certificado ?? null, jaEmitido: !!v?.jaEmitido };
  } catch {
    return { certificado: null };
  }
}

// ---------- Código único (gerado SOMENTE no servidor, rota de emissão) ----------

// Alfabeto sem I, O, 0 e 1 — código seguro para ler, ditar e digitar.
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function gerarCodigoUnico(): string {
  let s = "";
  const bytes = new Uint32Array(6);
  (globalThis.crypto ?? {}).getRandomValues?.(bytes);
  for (let i = 0; i < 6; i++) {
    const n = Number.isFinite(bytes[i]) ? bytes[i] : Math.floor(Math.random() * 0xffffffff);
    s += ALFABETO.charAt(n % ALFABETO.length);
  }
  return `LV-${new Date().getFullYear()}-${s}`;
}

// ---------- Normalização e exibição ----------

export function normalizarCodigo(codigo: string): string {
  return String(codigo || "").trim().toUpperCase();
}

// CPF chega normalizado (só dígitos) ou já formatado — a exibição formata os dois.
export function formatarCpf(cpf: string): string {
  const d = String(cpf || "").replace(/\D/g, "");
  return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : String(cpf || "—");
}

// Mascara o CPF para exibição pública (validação online): ***.###.###-**.
export function cpfMascarado(cpf: string): string {
  const d = String(cpf || "").replace(/\D/g, "");
  if (d !== 11 && d.length !== 11) return "***.***.***-**";
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}

export function formatarDataBr(iso: string): string {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("pt-BR");
}
