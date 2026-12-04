import Link from "next/link";
import { Button, ScreenTitle } from "@/components/kit";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <p className="font-heading text-4xl font-bold text-primary">404</p>
      {/* C117 ([2.12.0]): h1 no padrão do kit (única fonte do estilo de título) */}
      <ScreenTitle>Página não encontrada</ScreenTitle>
      <p className="max-w-md text-sm text-muted-foreground">
        Esta rota não existe nesta aplicação. A ausência é estrutural: não há conteúdo oculto, desabilitado ou bloqueado aqui.
      </p>
      <p className="text-xs text-muted-foreground">Código de correlação: 404-{typeof window === "undefined" ? "000000" : Math.floor(100000 + Math.random() * 900000)}</p>
      <Link href="/"><Button variant="secondary">Voltar ao início</Button></Link>
    </main>
  );
}
