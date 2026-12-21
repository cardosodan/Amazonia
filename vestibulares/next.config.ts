import path from "node:path";
import type { NextConfig } from "next";

// No Vercel o site roda com servidor (rotas /api dos avisos + cron).
// Fora dele (GitHub Pages, testes locais) continua sendo exportação estática:
// as rotas de API ficam em arquivos *.server.ts, que só entram no build do Vercel.
const noVercel = !!process.env.VERCEL;

// Publicado junto com o site principal no GitHub Pages, em
// https://<usuario>.github.io/<repo>/vestibulares/ — o workflow define
// NEXT_PUBLIC_BASE_PATH. Localmente fica vazio e tudo roda em "/".
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: noVercel ? undefined : "export",
  pageExtensions: noVercel ? ["server.ts", "tsx", "ts"] : ["tsx", "ts"],
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  // não anuncia a tecnologia do servidor (cabeçalho X-Powered-By)
  poweredByHeader: false,
  turbopack: { root: path.resolve(".") },
};

export default nextConfig;
