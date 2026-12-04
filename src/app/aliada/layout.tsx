import type { ReactNode } from "react";
import { Providers } from "@/components/shell";

export default function AliadaLayout({ children }: { children: ReactNode }) {
  return (
    <section data-surface="aliada">
      <Providers>{children}</Providers>
    </section>
  );
}
