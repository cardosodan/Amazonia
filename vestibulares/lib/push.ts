"use client";

import type { Lembrete } from "./avisos";
import { VAPID_PUBLICA } from "./vapid";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const API = `${BASE}/api/avisos/`;

export type SuportePush = "ok" | "sem-suporte" | "instalar-iphone" | "bloqueado";

function ehIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function instalado() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** O que este navegador permite. No iPhone só funciona com o site instalado na tela inicial. */
export function suportePush(): SuportePush {
  if (typeof window === "undefined") return "sem-suporte";
  const tem = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (ehIOS() && !instalado()) return "instalar-iphone";
  if (!tem) return "sem-suporte";
  if (Notification.permission === "denied") return "bloqueado";
  return "ok";
}

export const noIphone = () => typeof window !== "undefined" && ehIOS();

function chave(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const bruto = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bruto, (c) => c.charCodeAt(0));
}

async function registro() {
  return navigator.serviceWorker.register(`${BASE}/sw.js`, { scope: `${BASE}/` }).then(() => navigator.serviceWorker.ready);
}

export async function inscricaoAtual(): Promise<PushSubscription | null> {
  if (!("serviceWorker" in navigator)) return null;
  const reg = await navigator.serviceWorker.getRegistration(`${BASE}/`);
  return (await reg?.pushManager.getSubscription()) ?? null;
}

async function chamar(corpo: object) {
  const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) });
  if (r.status === 404) throw new Error("Os avisos só funcionam no site publicado (rumo-vestibulares.vercel.app).");
  if (!r.ok) throw new Error(`O servidor respondeu ${r.status}. Tente de novo em instantes.`);
  return r.json();
}

/** Pede permissão, inscreve este aparelho e envia a lista de avisos. */
export async function ativarPush(lista: Lembrete[]) {
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("Permissão de notificação negada. Libere nas configurações do navegador para este site.");
  const reg = await registro();
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chave(VAPID_PUBLICA) }));
  const r = (await chamar({ acao: "salvar", subscription: sub.toJSON(), lembretes: lista })) as { novo?: boolean };
  // aparelho novo já recebe a notificação de boas-vindas ao ser guardado
  if (!r.novo) await chamar({ acao: "teste", subscription: sub.toJSON() });
}

export async function sincronizarPush(lista: Lembrete[]) {
  const sub = await inscricaoAtual();
  if (!sub) return false;
  await chamar({ acao: "salvar", subscription: sub.toJSON(), lembretes: lista });
  return true;
}

export async function testarPush() {
  const sub = await inscricaoAtual();
  if (!sub) throw new Error("Este aparelho ainda não está inscrito. Ative os avisos primeiro.");
  await chamar({ acao: "teste", subscription: sub.toJSON() });
}

export async function desativarPush() {
  const sub = await inscricaoAtual();
  if (!sub) return;
  try {
    await chamar({ acao: "remover", subscription: sub.toJSON() });
  } finally {
    await sub.unsubscribe();
  }
}
