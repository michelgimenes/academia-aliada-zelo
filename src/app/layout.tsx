import type { Metadata, Viewport } from "next";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/open-sans/400.css";
import "@fontsource/open-sans/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ALIADA · ZELO — Gestão e contratação de serviços residenciais",
    template: "%s · ALIADA",
  },
  description:
    "ALIADA é o software de gestão e publicidade para profissionais autônomas de serviços residenciais. ZELO é o módulo onde contratantes encontram profissionais e formalizam acordos.",
  manifest: "/manifest-aliada.webmanifest",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 3, // permite zoom de acessibilidade
  themeColor: "#6B4C9A",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className="font-sans antialiased"
      >
        {children}
      </body>
    </html>
  );
}
