"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TEMPO = 170;

/** Ao fechar uma janela, ela e o fundo escuro somem juntos antes de sair da tela. Use a classe "saindo" no elemento que envolve os dois. */
export function useSaida(aberto: boolean, onFechar: () => void) {
  const [saindo, setSaindo] = useState(false);
  const espera = useRef(0);
  // só volta ao normal depois que a janela realmente fechou, para ela não piscar
  if (!aberto && saindo) setSaindo(false);
  useEffect(() => () => window.clearTimeout(espera.current), []);
  const sair = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onFechar();
    setSaindo(true);
    window.clearTimeout(espera.current);
    espera.current = window.setTimeout(onFechar, TEMPO);
  }, [onFechar]);
  return { saindo, sair };
}
