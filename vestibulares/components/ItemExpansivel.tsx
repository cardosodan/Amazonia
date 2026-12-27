"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Alvo } from "@/lib/alvo";
import { exameDe } from "@/lib/dominio";
import { useEstado } from "@/lib/store";
import { DetalheExame } from "./DetalheExame";
import { cx } from "./ui";

/**
 * Item de lista que abre a ficha do vestibular ali mesmo. Quando não há
 * vestibular por trás (uma tarefa, o resultado do Enem), leva para a página.
 */
export function ItemExpansivel({ alvo, href, nome, destaque, escuro, className, classeBotao, titulo, children }: {
  alvo?: Alvo;
  href: string;
  nome: string;
  destaque?: ReactNode;
  escuro?: boolean;
  /** Do `li` fechado. */
  className?: string;
  classeBotao?: string;
  /** Parte clicável. */
  titulo: ReactNode;
  /** Monta a linha fechada em volta da parte clicável. */
  children: (clicavel: ReactNode) => ReactNode;
}) {
  const estado = useEstado();
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const antes = useRef(false);
  // o foco acompanha: vai para o X ao abrir e volta para a linha ao fechar
  useEffect(() => {
    if (antes.current !== aberto) botao.current?.focus({ preventScroll: true });
    antes.current = aberto;
  }, [aberto]);

  if (!alvo || !estado || !exameDe(estado, alvo.exameId)) {
    return <li className={cx("linha-toque", className)}>{children(<Link href={href} className={cx("alvo-toque hover:underline", classeBotao)}>{titulo}</Link>)}</li>;
  }
  if (aberto) {
    return (
      <li className={cx("my-2 rounded-2xl border border-accent/60 p-4", escuro ? "bg-white/[0.08] sm:col-span-2" : "bg-surface text-ink")}>
        <DetalheExame estado={estado} {...alvo} nome={nome} destaque={destaque} escuro={escuro} fechar={botao} onFechar={() => setAberto(false)} />
      </li>
    );
  }
  return (
    <li className={cx("linha-toque", className)}>
      {children(
        <button ref={botao} type="button" aria-expanded={false} onClick={() => setAberto(true)} className={cx("alvo-toque text-left hover:underline focus-visible:outline-2 focus-visible:outline-accent", classeBotao)}>{titulo}</button>,
      )}
    </li>
  );
}
