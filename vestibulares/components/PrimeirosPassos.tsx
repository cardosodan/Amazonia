"use client";

import Link from "next/link";
import { useState } from "react";
import { notasDoSisu } from "@/lib/dominio";
import { notasCompletas } from "@/lib/sisu";
import { atualizar } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { IconCheck, IconX } from "./icons";
import { avisar } from "./Toasts";
import { Button, Card, Input, cx } from "./ui";

interface Passo {
  id: string;
  titulo: string;
  texto: string;
  feito: boolean;
  href?: string;
  botao?: string;
}

/**
 * Guia para quem abre o site pela primeira vez (amigos que recebem o link):
 * cinco passos que deixam o site com a sua cara. Some quando tudo estiver feito
 * ou quando você fechar.
 */
export function PrimeirosPassos({ estado }: { estado: AppState }) {
  const [nome, setNome] = useState("");
  if (estado.boasVindasOculta) return null;

  const passos: Passo[] = [
    { id: "nome", titulo: "Diga seu nome", texto: "Para o painel falar com você.", feito: !!estado.perfil.nome.trim() },
    { id: "notas", titulo: "Coloque suas notas do Enem", texto: "Oficial, de simulado ou pelos acertos. Com elas o site calcula onde você passa.", feito: notasCompletas(notasDoSisu(estado)), href: "/sisu", botao: "Colocar notas" },
    { id: "lista", titulo: "Salve cursos na sua lista", texto: "Toque na estrela dos cursos do Sisu que te interessam.", feito: estado.sisu.favoritos.length > 0, href: "/sisu", botao: "Ver cursos" },
    { id: "avisos", titulo: "Ligue os avisos", texto: "Lembretes de inscrição e prova no celular ou no Google Agenda.", feito: estado.avisos.push.ativo || !!estado.avisos.hashCalendario, href: "/avisos", botao: "Ligar avisos" },
    { id: "backup", titulo: "Faça um backup", texto: "Seus dados ficam só neste navegador. O backup evita perder tudo.", feito: !!estado.ultimoBackup, href: "/ajustes", botao: "Fazer backup" },
  ];
  const feitos = passos.filter((p) => p.feito).length;
  if (feitos === passos.length) return null;
  const proximo = passos.find((p) => !p.feito)!;
  const pct = feitos / passos.length;
  const R = 26;
  const C = 2 * Math.PI * R;

  const salvarNome = () => {
    const n = nome.trim();
    if (!n) return;
    atualizar((s) => { s.perfil.nome = n; });
    avisar(`Prazer, ${n.split(" ")[0]}!`);
  };

  return (
    <Card className="relative mt-4 overflow-hidden">
      <button
        type="button"
        onClick={() => atualizar((s) => { s.boasVindasOculta = true; })}
        className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-ink-3 transition hover:bg-surface-2 hover:text-ink"
        aria-label="Esconder primeiros passos"
        title="Esconder"
      >
        <IconX size={16} />
      </button>
      <div className="flex items-center gap-4 pr-8">
        <div className="relative size-16 shrink-0">
          <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
            <circle cx="32" cy="32" r={R} fill="none" stroke="var(--surface-3)" strokeWidth="6" />
            <circle
              cx="32" cy="32" r={R} fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pct)}
              style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.16,1,0.3,1)" }}
            />
          </svg>
          <span className="tnum absolute inset-0 grid place-items-center font-display text-[15px] font-extrabold">{feitos}/{passos.length}</span>
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-[19px] font-bold leading-tight">Primeiros passos</h2>
          <p className="mt-0.5 text-[13.5px] text-ink-2">Deixe o site com a sua cara. Próximo: <span className="font-semibold text-ink">{proximo.titulo.toLowerCase()}</span>.</p>
        </div>
      </div>

      <ol className="cascata mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {passos.map((p, i) => (
          <li
            key={p.id}
            className={cx(
              "flex gap-3 rounded-2xl border p-3.5 transition-colors",
              p.feito ? "border-transparent bg-surface-2/60" : p.id === proximo.id ? "border-accent/60 bg-accent-soft/40" : "border-line",
            )}
          >
            <span
              className={cx(
                "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-bold",
                p.feito ? "bg-accent text-accent-ink" : "bg-surface-3 text-ink-2",
              )}
            >
              {p.feito ? <IconCheck size={14} /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className={cx("text-[14px] font-semibold leading-snug", p.feito && "text-ink-3 line-through decoration-ink-3/50")}>{p.titulo}</p>
              {!p.feito && <p className="mt-0.5 text-[12.5px] leading-snug text-ink-2">{p.texto}</p>}
              {!p.feito && p.id === "nome" && (
                <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); salvarNome(); }}>
                  <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" aria-label="Seu nome" className="h-9 text-[13.5px]" />
                  <Button type="submit" tamanho="sm" variante="primario" disabled={!nome.trim()}>Salvar</Button>
                </form>
              )}
              {!p.feito && p.href && (
                <Link href={p.href} className="toque mt-1.5 inline-block text-[13px] font-semibold text-accent-text hover:underline">{p.botao} →</Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
