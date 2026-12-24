import "server-only";
import { createHash } from "node:crypto";
import { BlobPreconditionFailedError, del, get, put } from "@vercel/blob";

/**
 * Guarda os dados sincronizados. O servidor só vê texto embaralhado: a chave
 * que abre os dados é criada no aparelho e nunca é enviada (lib/sync.ts).
 */
interface Guardado { rev: number; dados: string; em: string }
interface NaMemoria { rev: number; dados: string; etag: string; lidoEm: number }

/** Quem consulta de poucos em poucos segundos é atendido pela memória; o armazenamento é relido a cada minuto. */
const VALE_MS = 60_000;
const memoria = new Map<string, NaMemoria>();

const caminho = (token: string, pasta: "dados" | "convites") => `sync/${pasta}/${createHash("sha256").update(token).digest("hex")}.json`;
const OPCOES = { access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60 } as const;

async function buscar(p: string): Promise<NaMemoria | null> {
  const r = await get(p, { access: "private", useCache: false });
  if (!r || !r.stream) { memoria.delete(p); return null; }
  const g = JSON.parse(await new Response(r.stream).text()) as Guardado;
  const m = { rev: g.rev, dados: g.dados, etag: r.blob.etag, lidoEm: Date.now() };
  if (memoria.size > 300) memoria.clear();
  memoria.set(p, m);
  return m;
}

export async function lerSync(token: string, fresco: boolean) {
  const p = caminho(token, "dados");
  const m = memoria.get(p);
  return m && !fresco && Date.now() - m.lidoEm < VALE_MS ? m : buscar(p);
}

/** Cria (rev 0) ou atualiza. Se outro aparelho salvou antes, devolve o que está guardado para ele juntar. */
export async function gravarSync(token: string, rev: number, dados: string): Promise<{ ok: true; rev: number } | { ok: false; atual: NaMemoria | null }> {
  const p = caminho(token, "dados");
  let atual = memoria.get(p) ?? null;
  if (!atual || atual.rev !== rev) atual = await buscar(p);
  if ((atual?.rev ?? 0) !== rev) return { ok: false, atual };
  const novo: Guardado = { rev: rev + 1, dados, em: new Date().toISOString() };
  try {
    const r = await put(p, JSON.stringify(novo), atual ? { ...OPCOES, allowOverwrite: true, ifMatch: atual.etag } : { ...OPCOES, allowOverwrite: false });
    memoria.set(p, { rev: novo.rev, dados, etag: r.etag, lidoEm: Date.now() });
    return { ok: true, rev: novo.rev };
  } catch (e) {
    memoria.delete(p);
    console.error("sync: etag", atual ? atual.etag.replace(/[A-Za-z0-9]/g, "x") : "novo");
    if (e instanceof BlobPreconditionFailedError || !atual) {
      const agora = await buscar(p);
      if (agora) return { ok: false, atual: agora };
    }
    throw e;
  }
}

export async function apagarSync(token: string) {
  const p = caminho(token, "dados");
  memoria.delete(p);
  await del(p);
}

/** O convite leva a chave (embaralhada com outra, que só está no link) até o outro aparelho. Vale 30 minutos e uma vez só. */
const CONVITE_MS = 30 * 60_000;

export async function criarConvite(token: string, dados: string) {
  await put(caminho(token, "convites"), JSON.stringify({ dados, em: new Date().toISOString() }), { ...OPCOES, allowOverwrite: false });
}

export async function lerConvite(token: string): Promise<string | null> {
  const p = caminho(token, "convites");
  const r = await get(p, { access: "private", useCache: false });
  if (!r || !r.stream) return null;
  const c = JSON.parse(await new Response(r.stream).text()) as { dados: string; em: string };
  if (Date.now() - Date.parse(c.em) < CONVITE_MS) return c.dados;
  await del(p);
  return null;
}

export const apagarConvite = (token: string) => del(caminho(token, "convites"));
