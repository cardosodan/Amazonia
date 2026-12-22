"use client";

import { useSyncExternalStore } from "react";

/** Evento do Chrome/Edge/Android que permite mostrar o "instalar app" na hora que você quiser. */
interface PromptInstalacao extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let prompt: PromptInstalacao | null = null;
let instalado = false;
const ouvintes = new Set<() => void>();
const avisarTodos = () => ouvintes.forEach((f) => f());

if (typeof window !== "undefined") {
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

export type ModoInstalar = "instalado" | "prompt" | "ios" | "indisponivel";

function modoAtual(): ModoInstalar {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (instalado || standalone) return "instalado";
  if (prompt) return "prompt";
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "indisponivel";
}

function assinar(f: () => void) {
  ouvintes.add(f);
  return () => { ouvintes.delete(f); };
}

export function useInstalar(): ModoInstalar {
  return useSyncExternalStore(assinar, modoAtual, () => "indisponivel");
}

/** Abre a janela do navegador para instalar. Devolve true se a pessoa aceitou. */
export async function instalar(): Promise<boolean> {
  if (!prompt) return false;
  const p = prompt;
  await p.prompt();
  const { outcome } = await p.userChoice;
  prompt = null;
  avisarTodos();
  return outcome === "accepted";
}
