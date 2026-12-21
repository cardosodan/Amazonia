import path from "node:path";
import type { NextConfig } from "next";

// Publicado junto com o site principal no GitHub Pages, em
// https://<usuario>.github.io/<repo>/vestibulares/ — o workflow define
// NEXT_PUBLIC_BASE_PATH. Localmente fica vazio e tudo roda em "/".
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: path.resolve(".") },
};

export default nextConfig;
