// Distância por centróide de bairro/CEP (PRD P3) — NUNCA por geolocalização do aparelho.
// Para a demonstração, a matriz de centróides é uma tabela fixa determinística por bairro.

const TABELA: Record<string, number> = {
  "pinheiros": 0, "vila madalena": 2, "perdizes": 4, "consolação": 5, "consolacao": 5,
  "jardins": 6, "itaím bibi": 6, "itaim bibi": 6, "brooklin": 9, "morumbi": 10,
  "santo amaro": 12, "butantã": 8, "butanta": 8, "bom retiro": 7, "cidade jardim": 11,
  "moema": 10, "vila olimpia": 8, "vila olimpía": 8, "santo andré": 18, "santo andre": 18,
  "são bernardo": 20, "sao bernardo": 20, "osasco": 14, "guarulhos": 17,
};

export function centroideKm(bairro: string, cidade: string, uf: string): number {
  const key = `${bairro}`.toLowerCase().trim();
  if (TABELA[key] !== undefined) return TABELA[key];
  // centróide desconhecido: valor determinístico estável (hash simples) em 2–20 km
  let h = 0;
  const s = `${bairro}|${cidade}|${uf}`.toLowerCase();
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return 2 + (h % 19);
}

export function distanciaCentroide(
  bairro: string,
  cidade: string,
  uf: string,
  prof: { cidade: string; uf: string; bairroBase?: string; area: { raio: number } }
): number {
  if (prof.cidade !== cidade || prof.uf !== uf) return 25; // cidade diferente: fora do raio típico
  const base = prof.bairroBase ? centroideKm(prof.bairroBase, prof.cidade, prof.uf) : 0;
  const alvo = centroideKm(bairro, cidade, uf);
  return Math.abs(alvo - base);
}
