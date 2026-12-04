import type { ReactNode } from "react";
import { Providers } from "@/components/shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  // C85 — Providers montam o Toaster: sem isso, o feedback de ação não aparecia no Admin.
  return <section><Providers>{children}</Providers></section>;
}
