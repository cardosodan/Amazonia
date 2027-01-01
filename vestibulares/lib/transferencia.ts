"use client";

import { MAXIMO_IMPORTADO } from "./conferirImportado";

/**
 * Passa os dados para outro aparelho sem servidor: o estado vai comprimido
 * dentro do próprio link, depois do "#" (essa parte nunca é enviada ao site).
 */

function paraBase64Url(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function deBase64Url(t: string) {
  const b = atob(t.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

async function passar(bytes: Uint8Array, fluxo: CompressionStream) {
  const saida = new Blob([bytes as BlobPart]).stream().pipeThrough(fluxo);
  return new Uint8Array(await new Response(saida).arrayBuffer());
}

/** Abre o que veio no link, parando se crescer demais (um link pequeno pode virar gigabytes). */
async function abrir(bytes: Uint8Array) {
  const leitor = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const texto = new TextDecoder();
  let total = 0;
  let out = "";
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) return out + texto.decode();
    total += value.length;
    if (total > MAXIMO_IMPORTADO) {
      await leitor.cancel();
      throw new Error("grande demais");
    }
    out += texto.decode(value, { stream: true });
  }
}

export const suportaTransferencia = () => typeof CompressionStream !== "undefined";

export async function gerarLinkTransferencia(json: string, base: string) {
  const comp = await passar(new TextEncoder().encode(json), new CompressionStream("deflate-raw"));
  return `${base}/ajustes/#importar=${paraBase64Url(comp)}`;
}

export async function lerLinkTransferencia(hash: string): Promise<unknown | null> {
  const m = hash.match(/importar=([\w-]+)/);
  if (!m) return null;
  if (m[1].length > 1_500_000) throw new Error("grande demais");
  return JSON.parse(await abrir(deBase64Url(m[1])));
}
