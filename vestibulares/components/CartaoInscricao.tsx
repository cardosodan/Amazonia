"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useEstado } from "@/lib/store";
import { DetalheExame } from "./DetalheExame";
import { cx } from "./ui";

/** Com um cartão aberto, os vizinhos da mesma linha não esticam junto com ele. */
export const VIZINHO = "min-h-fit max-h-48";

/**
 * Cartão de uma inscrição no Painel: ao tocar, ele se expande ali mesmo, com o
 * nome da faculdade, as datas e o botão de inscrição. O X volta ao normal.
 */
export function CartaoInscricao({ exameId, ciclo, nome, aberto, onAlternar, escuro, className, children, rodape }: {
  exameId: string;
  ciclo: string;
  nome: string;
  aberto: boolean;
  onAlternar: (abrir: boolean) => void;
  /** Sobre fundo escuro. */
  escuro?: boolean;
  className?: string;
  /** Conteúdo do cartão fechado. */
  children: ReactNode;
  rodape?: ReactNode;
}) {
  const estado = useEstado();
  const botao = useRef<HTMLButtonElement>(null);
  const antes = useRef(aberto);
  // o foco acompanha: vai para o X ao abrir e volta para o cartão ao fechar
  useEffect(() => {
    if (antes.current !== aberto) botao.current?.focus({ preventScroll: true });
    antes.current = aberto;
  }, [aberto]);

  if (!aberto || !estado) {
    return (
      <li className={cx("flex h-full flex-col rounded-2xl border p-3.5 transition", className)}>
        <button ref={botao} type="button" aria-expanded={false} onClick={() => onAlternar(true)} className="flex flex-1 flex-col text-left hover:underline focus-visible:outline-2 focus-visible:outline-accent">{children}</button>
        {rodape}
      </li>
    );
  }
  return (
    <li className={cx("rounded-2xl border p-4", escuro ? "border-accent/60 bg-white/[0.08]" : "border-accent/60 bg-surface")}>
      <DetalheExame estado={estado} exameId={exameId} ciclo={ciclo} nome={nome} escuro={escuro} fechar={botao} onFechar={() => onAlternar(false)} />
    </li>
  );
}
