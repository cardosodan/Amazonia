"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Filtros guardados no endereço da página (?uf=SP&turno=Noturno). Quem abre um
 * item e volta encontra a lista como deixou, e o link pode ser mandado já
 * filtrado. O valor padrão fica fora do endereço.
 */

/** O que já mudou na tela e ainda não foi escrito no endereço. */
let espera: { pagina: string; base: string; busca: string } | null = null;
let relogio = 0;
const ouvintes = new Set<() => void>();

/** O endereço atual, contando a mudança que ainda vai ser escrita. */
export function buscaAtual(): string {
  if (typeof window === "undefined") return "";
  const { pathname, search } = window.location;
  return espera && espera.pagina === pathname && espera.base === search ? espera.busca : search;
}

function comParametro(chave: string, valor: string | null): string {
  const p = new URLSearchParams(buscaAtual());
  if (valor) p.set(chave, valor);
  else p.delete(chave);
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Endereço da página atual com um parâmetro trocado, sem perder os filtros. */
export function enderecoCom(chave: string, valor: string | null): string {
  return window.location.pathname + comParametro(chave, valor);
}

function escrever(chave: string, valor: string | null) {
  const { pathname, search } = window.location;
  espera = { pagina: pathname, base: search, busca: comParametro(chave, valor) };
  // junta as letras digitadas em uma escrita só: o Safari limita quantas podem ser feitas
  window.clearTimeout(relogio);
  relogio = window.setTimeout(() => {
    const novo = espera && buscaAtual();
    const mudou = novo !== null && novo !== window.location.search;
    if (mudou) {
      try { window.history.replaceState(null, "", window.location.pathname + novo + window.location.hash); } catch { return; }
    }
    espera = null;
  }, 200);
  ouvintes.forEach((f) => f());
}

function assinar(f: () => void) {
  ouvintes.add(f);
  window.addEventListener("popstate", f);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("popstate", f);
  };
}

function useParametro(chave: string): string | null {
  return useSyncExternalStore(assinar, () => new URLSearchParams(buscaAtual()).get(chave), () => null);
}

/** Uma escolha só. Com `validos`, um valor desconhecido no endereço vira o padrão. */
export function useFiltro<T extends string>(chave: string, padrao: T, validos?: readonly T[]): [T, (v: T) => void] {
  const lido = useParametro(chave) as T | null;
  const valor = lido && (!validos || validos.includes(lido)) ? lido : padrao;
  const mudar = useCallback((v: T) => escrever(chave, v === padrao ? null : v), [chave, padrao]);
  return [valor, mudar];
}

/** Várias escolhas ao mesmo tempo. A vírgula separa; a de dentro de um nome vira "~". */
export function useFiltroLista<T extends string>(chave: string): [T[], (v: T[]) => void] {
  const lido = useParametro(chave);
  const valor = useMemo(() => (lido ? (lido.split(",").map((x) => x.replaceAll("~", ",")) as T[]) : []), [lido]);
  const mudar = useCallback((v: T[]) => escrever(chave, v.map((x) => x.replaceAll(",", "~")).join(",")), [chave]);
  return [valor, mudar];
}

/** Ligado ou desligado. */
export function useFiltroSim(chave: string, padrao = false): [boolean, (v: boolean) => void] {
  const lido = useParametro(chave);
  const mudar = useCallback((v: boolean) => escrever(chave, v === padrao ? null : v ? "1" : "0"), [chave, padrao]);
  return [lido === null ? padrao : lido === "1", mudar];
}
