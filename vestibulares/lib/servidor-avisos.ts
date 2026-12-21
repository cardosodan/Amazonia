import "server-only";
import { createHash } from "node:crypto";
import { del, get, list, put } from "@vercel/blob";
import { sendNotification, setVapidDetails, type PushSubscription } from "web-push";
import { VAPID_PUBLICA } from "./vapid";

export interface LembreteServidor {
  id: string;
  quando: string;
  titulo: string;
  corpo: string;
  url: string;
}

export interface Registro {
  subscription: PushSubscription;
  lembretes: LembreteServidor[];
  enviados: string[];
  atualizadoEm: string;
}

const PASTA = "avisos/";

export function caminho(endpoint: string) {
  return `${PASTA}${createHash("sha256").update(endpoint).digest("hex").slice(0, 40)}.json`;
}

export async function lerRegistro(pathname: string): Promise<Registro | null> {
  const r = await get(pathname, { access: "private", useCache: false });
  if (!r || !r.stream) return null;
  try {
    return JSON.parse(await new Response(r.stream).text()) as Registro;
  } catch {
    return null;
  }
}

export async function salvarRegistro(reg: Registro) {
  await put(caminho(reg.subscription.endpoint), JSON.stringify(reg), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function apagarRegistro(endpoint: string) {
  await del(caminho(endpoint));
}

export async function todosCaminhos(): Promise<string[]> {
  const out: string[] = [];
  let cursor: string | undefined;
  do {
    const r = await list({ prefix: PASTA, cursor, limit: 1000 });
    out.push(...r.blobs.map((b) => b.pathname));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

let configurado = false;
function configurar() {
  if (configurado) return;
  const privada = process.env.VAPID_PRIVATE_KEY;
  if (!privada) throw new Error("VAPID_PRIVATE_KEY ausente");
  setVapidDetails("https://rumo-vestibulares.vercel.app", VAPID_PUBLICA, privada);
  configurado = true;
}

export interface Notificacao {
  titulo: string;
  corpo: string;
  url: string;
  tag?: string;
}

/** Envia uma notificação. Devolve "expirada" quando o aparelho cancelou a inscrição. */
export async function enviar(sub: PushSubscription, n: Notificacao): Promise<"ok" | "expirada" | "erro"> {
  configurar();
  try {
    await sendNotification(sub, JSON.stringify(n), { TTL: 60 * 60 * 20, urgency: "high" });
    return "ok";
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode;
    if (status === 404 || status === 410) return "expirada";
    console.error("push falhou", status, (e as Error).message);
    return "erro";
  }
}

/** Dia de hoje em Manaus (YYYY-MM-DD). */
export function hojeManaus(base = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Manaus", year: "numeric", month: "2-digit", day: "2-digit" }).format(base);
}

const txt = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/** Valida e limpa o que veio do navegador. */
export function validarSubscription(v: unknown): PushSubscription | null {
  const s = v as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
  if (!s || typeof s.endpoint !== "string" || !/^https:\/\//.test(s.endpoint) || s.endpoint.length > 1000) return null;
  if (typeof s.keys?.p256dh !== "string" || typeof s.keys?.auth !== "string") return null;
  return { endpoint: s.endpoint, keys: { p256dh: txt(s.keys.p256dh, 200), auth: txt(s.keys.auth, 100) } };
}

export function validarLembretes(v: unknown): LembreteServidor[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(0, 1500)
    .map((l) => ({ id: txt(l?.id, 200), quando: txt(l?.quando, 10), titulo: txt(l?.titulo, 160), corpo: txt(l?.corpo, 240), url: txt(l?.url, 200) }))
    .filter((l) => l.id && /^\d{4}-\d{2}-\d{2}$/.test(l.quando) && l.titulo && l.url.startsWith("/"));
}
