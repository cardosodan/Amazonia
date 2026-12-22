import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Permite instalar o site na tela inicial (no iPhone é o que libera as notificações). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rumo 2027 · Vestibulares",
    short_name: "Rumo 2027",
    description: "Seus vestibulares, prazos e avisos.",
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#0a0a0b",
    theme_color: "#0a0a0b",
    lang: "pt-BR",
    // atalhos ao segurar o ícone (Android)
    shortcuts: [
      { name: "Onde eu passo", url: `${base}/chances/`, icons: [{ src: `${base}/icone-192.png`, sizes: "192x192" }] },
      { name: "Notas de corte do Sisu", short_name: "Sisu", url: `${base}/sisu/`, icons: [{ src: `${base}/icone-192.png`, sizes: "192x192" }] },
      { name: "Calendário", url: `${base}/calendario/`, icons: [{ src: `${base}/icone-192.png`, sizes: "192x192" }] },
      { name: "Inscrições abertas", short_name: "Inscrições", url: `${base}/inscricoes/`, icons: [{ src: `${base}/icone-192.png`, sizes: "192x192" }] },
    ],
    icons: [
      { src: `${base}/icone-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${base}/icone-512.png`, sizes: "512x512", type: "image/png" },
      { src: `${base}/icone-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
