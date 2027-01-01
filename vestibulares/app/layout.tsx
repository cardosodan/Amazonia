import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Shell } from "@/components/Shell";
import { SCRIPT_TEMA } from "@/lib/temaScript";
import "./globals.css";

// Fontes incluídas no projeto (subconjunto latin, licença OFL) para o build não depender da rede.
const inter = localFont({ src: "./fonts/Inter-latin.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const bricolage = localFont({ src: "./fonts/BricolageGrotesque-latin.woff2", variable: "--font-bricolage", weight: "200 800", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://rumo-vestibulares.vercel.app"),
  title: { default: "Rumo 2027 · Central de vestibulares", template: "%s · Rumo 2027" },
  description:
    "Planejamento de vestibulares de engenharia e tecnologia: calendário, Sisu com notas de corte oficiais 2019–2026, ProUni, faculdades, simulados e valores das inscrições.",
  // site para amigos: fora do Google e de outros buscadores
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
  // cartão do link no WhatsApp; a capa é app/opengraph-image.png
  openGraph: { type: "website", siteName: "Rumo 2027", locale: "pt_BR" },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "Rumo 2027", statusBarStyle: "black-translucent" },
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icone-192.png`, apple: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/apple-touch-icon.png` },
};

export const viewport: Viewport = {
  // sem viewportFit "cover": no iPhone instalado, o iOS borra o cabeçalho quando a página passa por baixo do relógio
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0a0a0b" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${bricolage.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="min-h-full">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
