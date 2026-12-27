"use client";

import { useEffect, useSyncExternalStore } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function assinar(fn: () => void) {
  window.addEventListener("online", fn);
  window.addEventListener("offline", fn);
  return () => {
    window.removeEventListener("online", fn);
    window.removeEventListener("offline", fn);
  };
}

/**
 * Liga o modo offline (service worker que guarda o site neste aparelho) e
 * avisa quando a internet cai: o site continua abrindo com o que foi guardado.
 */
export function Offline() {
  const online = useSyncExternalStore(assinar, () => navigator.onLine, () => true);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
    const registrar = () => navigator.serviceWorker.register(`${BASE}/sw.js`, { scope: `${BASE}/` }).catch(() => {});
    // espera a página carregar para não disputar a rede com ela
    if (document.readyState === "complete") registrar();
    else window.addEventListener("load", registrar, { once: true });
  }, []);

  if (online) return null;
  return (
    <div role="status" className="toast fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-2xl bg-inv px-4 py-2.5 text-[13.5px] text-inv-ink shadow-lg lg:top-5">
      <span className="h-2 w-2 shrink-0 rounded-full bg-warn" aria-hidden />
      Sem internet. Você está vendo a versão guardada neste aparelho.
    </div>
  );
}
