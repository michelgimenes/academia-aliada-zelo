import type { ReactNode } from "react";
import { Providers } from "@/components/shell";

export default function ZeloLayout({ children }: { children: ReactNode }) {
  // C85 — Providers montam o Toaster: sem isso, nenhum feedback de ação aparecia no ZELO.
  return <section data-surface="zelo"><Providers>{children}</Providers></section>;
}
