"use client";

import { useEffect, useState } from "react";
import { cx } from "./ui";
import { IconArrowUp } from "./icons";

/** Botão redondo que aparece depois de rolar bastante (páginas longas como Sisu e Onde eu passo). */
export function VoltarAoTopo() {
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    let quadro = 0;
    const on = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => setVisivel(window.scrollY > 1400));
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(quadro);
    };
  }, []);
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      aria-label="Voltar ao topo"
      tabIndex={visivel ? 0 : -1}
      aria-hidden={!visivel}
      className={cx(
        "fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 z-50 grid size-11 place-items-center rounded-full bg-ink text-surface shadow-pop transition-[opacity,transform,translate,scale] duration-300 lg:bottom-7 lg:right-7",
        "hover:-translate-y-0.5 active:scale-95",
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <IconArrowUp size={18} />
    </button>
  );
}
