"use client";

/**
 * Passa os dados para outro aparelho sem servidor: o estado vai comprimido
 * dentro do próprio link, depois do "#" (essa parte nunca é enviada ao site).
 */

export function paraBase64Url(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function deBase64Url(t: string) {
  const b = atob(t.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

export async function passar(bytes: Uint8Array, fluxo: CompressionStream | DecompressionStream) {
  const saida = new Blob([bytes as BlobPart]).stream().pipeThrough(fluxo);
  return new Uint8Array(await new Response(saida).arrayBuffer());
}

export const suportaTransferencia = () => typeof CompressionStream !== "undefined";

export async function gerarLinkTransferencia(json: string, base: string) {
  const comp = await passar(new TextEncoder().encode(json), new CompressionStream("deflate-raw"));
  return `${base}/ajustes/#importar=${paraBase64Url(comp)}`;
}

export async function lerLinkTransferencia(hash: string): Promise<unknown | null> {
  const m = hash.match(/importar=([\w-]+)/);
  if (!m) return null;
  const bytes = await passar(deBase64Url(m[1]), new DecompressionStream("deflate-raw"));
  return JSON.parse(new TextDecoder().decode(bytes));
}
