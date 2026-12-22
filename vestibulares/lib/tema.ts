"use client";

import { useSyncExternalStore } from "react";

export type Tema = "sistema" | "claro" | "escuro";
import { CHAVE_TEMA as CHAVE } from "./temaScript";
const ouvintes = new Set<() => void>();


function ler(): Tema {
  try {
    const t = localStorage.getItem(CHAVE);
    return t === "claro" || t === "escuro" ? t : "sistema";
  } catch {
    return "sistema";
  }
}

export function definirTema(t: Tema) {
  try {
    if (t === "sistema") localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, t);
  } catch {}
  const html = document.documentElement;
  // transição suave só durante a troca
  html.classList.add("trocando-tema");
  if (t === "sistema") delete html.dataset.tema;
  else html.dataset.tema = t;
  window.setTimeout(() => html.classList.remove("trocando-tema"), 450);
  ouvintes.forEach((f) => f());
}

function assinar(f: () => void) {
  ouvintes.add(f);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", f);
  return () => {
    ouvintes.delete(f);
    mq.removeEventListener("change", f);
  };
}

export function useTema(): Tema {
  return useSyncExternalStore(assinar, ler, () => "sistema");
}

/** Tema que está valendo agora (resolve "sistema"). */
export function useTemaEfetivo(): "claro" | "escuro" {
  const t = useTema();
  const escuroSistema = useSyncExternalStore(
    assinar,
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
    () => false,
  );
  return t === "sistema" ? (escuroSistema ? "escuro" : "claro") : t;
}
