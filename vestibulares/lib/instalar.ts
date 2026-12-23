"use client";

import { useSyncExternalStore } from "react";

/** Evento do Chrome/Edge/Android que permite mostrar o "instalar app" na hora que você quiser. */
interface PromptInstalacao extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window { rumoInstalar?: Event }
}

let prompt: PromptInstalacao | null = null;
let instalado = false;
const ouvintes = new Set<() => void>();
const avisarTodos = () => ouvintes.forEach((f) => f());

if (typeof window !== "undefined") {
  // o evento pode chegar antes deste arquivo: o script do <head> (lib/temaScript.ts) guarda para nós
  prompt = (window.rumoInstalar as PromptInstalacao | undefined) ?? null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    prompt = e as PromptInstalacao;
    avisarTodos();
  });
  window.addEventListener("appinstalled", () => {
    prompt = null;
    instalado = true;
    avisarTodos();
  });
}

/**
 * - `prompt`: o navegador abre a janela de instalar com um botão nosso.
 * - `android`: Chrome no Android que não ofereceu a janela (ex.: a pessoa já recusou uma vez): é pelo menu.
 * - `android-outro`: outro navegador ou o navegador de dentro do Instagram, WhatsApp etc.: é melhor abrir no Chrome.
 */
export type ModoInstalar = "instalado" | "prompt" | "ios" | "android" | "android-outro" | "indisponivel";

function modoAtual(): ModoInstalar {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (instalado || standalone) return "instalado";
  if (prompt) return "prompt";
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  if (ios) return "ios";
  if (!/Android/.test(ua)) return "indisponivel";
  return /; wv\)|SamsungBrowser|Firefox|OPR\/|EdgA|DuckDuckGo|Instagram|FBA[NV]|WhatsApp|MiuiBrowser/.test(ua) || !/Chrome\//.test(ua) ? "android-outro" : "android";
}

function assinar(f: () => void) {
  ouvintes.add(f);
  return () => { ouvintes.delete(f); };
}

export function useInstalar(): ModoInstalar {
  return useSyncExternalStore(assinar, modoAtual, () => "indisponivel");
}

const ehCelular = () => /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

/** Está num celular ou tablet (e não num computador). */
export function useCelular(): boolean {
  return useSyncExternalStore(assinar, ehCelular, () => true);
}

/** Endereço que faz o Android abrir o site direto no Chrome. */
export const linkChrome = () => `intent://${window.location.host}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/#Intent;scheme=https;package=com.android.chrome;end`;

/** Abre a janela do navegador para instalar. Devolve true se a pessoa aceitou. */
export async function instalar(): Promise<boolean> {
  if (!prompt) return false;
  const p = prompt;
  await p.prompt();
  const { outcome } = await p.userChoice;
  prompt = null;
  window.rumoInstalar = undefined;
  avisarTodos();
  return outcome === "accepted";
}
