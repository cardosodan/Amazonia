"use client";

import { useEffect, useState } from "react";
import { cx } from "./ui";
import { IconCheck, IconInfo, IconStar } from "./icons";

type TomToast = "sucesso" | "info" | "estrela";
interface Toast { id: number; texto: string; tom: TomToast; desfazer?: () => void; saindo?: boolean }

const EVENTO = "rumo:toast";
let seq = 0;

/** Mostra uma mensagem curta no canto da tela (some sozinha). Com `desfazer`, ela traz o botão e fica mais tempo. */
export function avisar(texto: string, tom: TomToast = "sucesso", desfazer?: () => void) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<Toast>(EVENTO, { detail: { id: ++seq, texto, tom, desfazer } }));
}

const ICONE = { sucesso: IconCheck, info: IconInfo, estrela: IconStar };

export function Toasts() {
  const [lista, setLista] = useState<Toast[]>([]);
  useEffect(() => {
    const timers = new Set<number>();
    const on = (e: Event) => {
      const t = (e as CustomEvent<Toast>).detail;
      setLista((l) => [...l.slice(-2), t]);
      const fica = t.desfazer ? 7000 : 2600;
      timers.add(window.setTimeout(() => setLista((l) => l.map((x) => (x.id === t.id ? { ...x, saindo: true } : x))), fica));
      timers.add(window.setTimeout(() => setLista((l) => l.filter((x) => x.id !== t.id)), fica + 350));
    };
    window.addEventListener(EVENTO, on);
    return () => {
      window.removeEventListener(EVENTO, on);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-7 lg:left-auto lg:right-24 lg:items-end">
      {lista.map((t) => {
        const Icone = ICONE[t.tom];
        return (
          <div
            key={t.id}
            className={cx(
              "toast pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-full bg-inv py-2.5 pl-3 pr-4 text-[13.5px] font-medium text-inv-ink shadow-pop",
              t.saindo && "toast-sai",
            )}
          >
            <span className={cx("grid size-6 shrink-0 place-items-center rounded-full", t.tom === "estrela" ? "bg-[#f2a600] text-black" : t.tom === "info" ? "bg-white/15" : "bg-accent text-accent-ink")}>
              <Icone size={14} />
            </span>
            <span className="min-w-0">{t.texto}</span>
            {t.desfazer && (
              <button
                type="button"
                onClick={() => { t.desfazer?.(); setLista((l) => l.filter((x) => x.id !== t.id)); }}
                className="-my-1.5 -mr-2 h-9 shrink-0 rounded-full px-3 font-semibold text-accent transition hover:bg-white/10"
              >
                Desfazer
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
