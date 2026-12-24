"use client";

import { useEffect, useSyncExternalStore } from "react";
import { aoMudar } from "@/lib/store";
import { aoMudarSituacao, lerSituacao, sincronizar, temPendencia } from "@/lib/sync";

/** Depois de mexer, espera um pouco para juntar as mudanças seguidas num envio só. */
const ESPERA_ENVIO = 1200;
const ENTRE_ENVIOS = 4000;
/** Com o site aberto: procura novidades a cada 5 s; parado há tempo, mais devagar. */
const intervalo = (parado: number) => (parado < 3 * 60_000 ? 5000 : parado < 15 * 60_000 ? 20_000 : 60_000);

/** Manda o que muda aqui e busca o que mudou no outro aparelho, enquanto o site está na tela. */
export function SincronizarAparelhos() {
  const ligado = useSyncExternalStore(aoMudarSituacao, () => lerSituacao().ligado, () => false);

  useEffect(() => {
    if (!ligado) return;
    let envio = 0;
    let consulta = 0;
    let ultimoEnvio = 0;
    let ultimoUso = Date.now();
    let ultimaVolta = 0;

    const agendarConsulta = () => {
      window.clearTimeout(consulta);
      if (document.hidden) return;
      consulta = window.setTimeout(async () => { await sincronizar(); agendarConsulta(); }, intervalo(Date.now() - ultimoUso));
    };
    const mudou = () => {
      ultimoUso = Date.now();
      window.clearTimeout(envio);
      envio = window.setTimeout(async () => {
        if (!temPendencia()) return;
        ultimoEnvio = Date.now();
        await sincronizar();
        agendarConsulta();
      }, Math.max(ESPERA_ENVIO, ultimoEnvio + ENTRE_ENVIOS - Date.now()));
    };
    const voltou = () => {
      if (document.hidden) {
        window.clearTimeout(consulta);
        // saindo do site: manda já o que falta
        if (temPendencia()) void sincronizar();
        return;
      }
      ultimoUso = Date.now();
      const fresco = Date.now() - ultimaVolta > 10_000;
      if (fresco) ultimaVolta = Date.now();
      void sincronizar(fresco).then(agendarConsulta);
    };
    const usou = () => {
      const parado = Date.now() - ultimoUso;
      ultimoUso = Date.now();
      if (parado > 3 * 60_000) agendarConsulta();
    };

    voltou();
    const soltar = aoMudar(mudou);
    document.addEventListener("visibilitychange", voltou);
    window.addEventListener("online", voltou);
    window.addEventListener("pointerdown", usou, { passive: true });
    window.addEventListener("keydown", usou);
    return () => {
      soltar();
      window.clearTimeout(envio);
      window.clearTimeout(consulta);
      document.removeEventListener("visibilitychange", voltou);
      window.removeEventListener("online", voltou);
      window.removeEventListener("pointerdown", usou);
      window.removeEventListener("keydown", usou);
    };
  }, [ligado]);

  return null;
}
