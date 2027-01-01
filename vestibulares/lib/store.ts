"use client";

import { useSyncExternalStore } from "react";
import type { AppState } from "./types";
import { estadoInicial, migrar } from "@/data/inicial";

const CHAVE = "rumo-vestibulares:v1";
let cache: AppState | null = null;
const ouvintes = new Set<() => void>();

function ler(): AppState {
  if (cache) return cache;
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    const salvo = bruto ? JSON.parse(bruto) : null;
    cache = salvo ? migrar(salvo) : estadoInicial();
    // novidades aplicadas agora (ex.: vestibular novo acompanhado): grava já, para os ids ficarem fixos
    if (salvo && (salvo.migracoes?.length ?? 0) !== (cache.migracoes?.length ?? 0)) {
      window.localStorage.setItem(CHAVE, JSON.stringify(cache));
    }
  } catch {
    cache = estadoInicial();
  }
  return cache;
}

function salvar(estado: AppState) {
  cache = estado;
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    /* armazenamento cheio ou bloqueado: mantém só em memória */
  }
  ouvintes.forEach((fn) => fn());
}

function inscrever(fn: () => void) {
  ouvintes.add(fn);
  const aoMudarEmOutraAba = (e: StorageEvent) => {
    if (e.key === CHAVE) {
      cache = null;
      fn();
    }
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(fn);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

/** Estado completo; `null` durante a pré-renderização (antes de ler o localStorage). */
export function useEstado(): AppState | null {
  return useSyncExternalStore(inscrever, ler, () => null);
}

/** Aplica uma alteração em uma cópia do estado e persiste. */
export function atualizar(fn: (rascunho: AppState) => void) {
  const copia = structuredClone(ler());
  fn(copia);
  salvar(copia);
}

export function substituirEstado(novo: AppState) {
  const ligado = ler().avisos.push.ativo;
  const estado = migrar(novo);
  // as notificações são do aparelho: se já estavam ligadas aqui, continuam, com a lista nova
  estado.avisos.push = { ativo: ligado || estado.avisos.push.ativo };
  salvar(estado);
}

export function exportarEstado(): string {
  return JSON.stringify(ler(), null, 2);
}

export function resetarEstado() {
  salvar(estadoInicial());
}
