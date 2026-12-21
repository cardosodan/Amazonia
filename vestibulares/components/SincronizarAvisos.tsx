"use client";

import { useEffect } from "react";
import { assinatura, lembretes } from "@/lib/avisos";
import { inscricaoAtual, sincronizarPush } from "@/lib/push";
import { atualizar, useEstado } from "@/lib/store";

/**
 * Mantém o servidor de avisos em dia: sempre que a lista de avisos muda
 * (novo vestibular, data confirmada, outra antecedência…), reenvia em silêncio.
 */
export function SincronizarAvisos() {
  const estado = useEstado();
  const ativo = !!estado?.avisos.push.ativo;
  const lista = estado && ativo ? lembretes(estado) : null;
  const hash = lista ? assinatura(lista) : null;
  const enviado = estado?.avisos.push.hashEnviado;

  useEffect(() => {
    if (!lista || !hash || hash === enviado) return;
    const t = setTimeout(async () => {
      try {
        if (!(await inscricaoAtual())) {
          // backup restaurado em outro aparelho, ou permissão revogada
          atualizar((s) => { s.avisos.push = { ativo: false }; });
          return;
        }
        if (await sincronizarPush(lista)) {
          atualizar((s) => { s.avisos.push.hashEnviado = hash; s.avisos.push.enviadoEm = new Date().toISOString(); });
        }
      } catch {
        /* sem rede: tenta de novo na próxima mudança/visita */
      }
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, enviado]);

  return null;
}
