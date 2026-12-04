import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  /* Fase 7 (ADENDO do harness): o cache de sistema de arquivos do Turbopack
     (SST) falha no sandbox e pendura compilações novas indefinidamente
     ("Persisting failed: Unable to write SST file"). Cache desativado —
     compilações ficam em memória; sem impacto no app em produção. */
  experimental: {
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
