import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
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

/** A sincronização entre aparelhos foi cancelada: apaga o que ela tiver deixado guardado. */
export async function apagarSobrasDaSincronizacao() {
  const r = await list({ prefix: "sync/", limit: 1000 });
  if (r.blobs.length) await del(r.blobs.map((b) => b.pathname));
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
    await sendNotification(sub, JSON.stringify(n), { TTL: 60 * 60 * 20, urgency: "high", timeout: 8000 });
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

/**
 * Serviços de notificação dos navegadores (Chrome/Android, Firefox, Safari/iPhone, Edge).
 * O servidor só manda requisições para eles: um endereço qualquer seria uma porta
 * para usar o servidor contra outros sites (SSRF).
 */
const SERVICOS_PUSH = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^web\.push\.apple\.com$/, /^[a-z0-9-]+\.push\.apple\.com$/, /^[a-z0-9-]+\.notify\.windows\.com$/];

export function endpointPermitido(endpoint: string) {
  let u: URL;
  try {
    u = new URL(endpoint);
  } catch {
    return false;
  }
  // "#…" e "?…" fariam o mesmo aparelho virar vários registros (só o serviço da Microsoft usa "?")
  if (endpoint.includes("#") || (u.search && !u.hostname.endsWith(".notify.windows.com"))) return false;
  return u.protocol === "https:" && !u.username && !u.password && (u.port === "" || u.port === "443") && SERVICOS_PUSH.some((r) => r.test(u.hostname));
}

const BASE64URL = /^[A-Za-z0-9_-]+={0,2}$/;

/** Valida e limpa o que veio do navegador. */
export function validarSubscription(v: unknown): PushSubscription | null {
  const s = v as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
  if (!s || typeof s.endpoint !== "string" || s.endpoint.length > 1000 || !endpointPermitido(s.endpoint)) return null;
  const { p256dh, auth } = s.keys ?? {};
  if (typeof p256dh !== "string" || typeof auth !== "string") return null;
  if (p256dh.length > 200 || auth.length > 100 || !BASE64URL.test(p256dh) || !BASE64URL.test(auth)) return null;
  return { endpoint: s.endpoint, keys: { p256dh, auth } };
}

/** Só caminhos dentro do próprio site ("/avisos/"), nunca "//outro-site" ou "https://…". */
const caminhoInterno = (u: string) => /^\/(?![\/\\])[^\s]*$/.test(u);

/** Compara segredos sem vazar, pelo tempo de resposta, quantos caracteres batem. */
export function segredoConfere(recebido: string | null, esperado: string | undefined) {
  if (!recebido || !esperado) return false;
  const a = createHash("sha256").update(recebido).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}

export function validarLembretes(v: unknown): LembreteServidor[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(0, 1500)
    .map((l) => ({ id: txt(l?.id, 200), quando: txt(l?.quando, 10), titulo: txt(l?.titulo, 160), corpo: txt(l?.corpo, 240), url: txt(l?.url, 200) }))
    .filter((l) => l.id && /^\d{4}-\d{2}-\d{2}$/.test(l.quando) && l.titulo && caminhoInterno(l.url));
}
