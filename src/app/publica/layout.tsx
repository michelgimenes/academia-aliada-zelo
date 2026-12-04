import type { ReactNode } from "react";
import { Providers } from "@/components/shell";

export default function PublicaLayout({ children }: { children: ReactNode }) {
  // C85 — Providers montam o Toaster: o canal de direitos usa toast e ficava invisível.
  return <section><Providers>{children}</Providers></section>;
}
