"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useEstado } from "@/lib/store";
import { proximaProva } from "@/lib/dominio";
import { dataCurta, diasAte } from "@/lib/format";
import { cx } from "./ui";
import {
  IconBuilding, IconCalendar, IconChart, IconClipboard, IconCompass, IconGift, IconHome, IconList, IconSettings, IconTarget, IconWallet,
} from "./icons";

const NAV = [
  { href: "/", rotulo: "Painel", icone: IconHome },
  { href: "/inscricoes", rotulo: "Inscrições", icone: IconClipboard },
  { href: "/vestibulares", rotulo: "Vestibulares", icone: IconList },
  { href: "/calendario", rotulo: "Calendário", icone: IconCalendar },
  { href: "/chances", rotulo: "Onde eu passo", icone: IconCompass },
  { href: "/sisu", rotulo: "Sisu & notas de corte", icone: IconTarget },
  { href: "/prouni", rotulo: "ProUni & Fies", icone: IconGift },
  { href: "/faculdades", rotulo: "Faculdades", icone: IconBuilding },
  { href: "/simulados", rotulo: "Simulados", icone: IconChart },
  { href: "/custos", rotulo: "Custos & viagens", icone: IconWallet },
  { href: "/ajustes", rotulo: "Ajustes", icone: IconSettings },
] as const;

function ativo(pathname: string, href: string) {
  const p = pathname.replace(/\/$/, "") || "/";
  return href === "/" ? p === "/" : p === href || p.startsWith(href + "/");
}

function ProximaProva() {
  const estado = useEstado();
  if (!estado) return <div className="skeleton h-[74px]" />;
  const prova = proximaProva(estado);
  if (!prova) return null;
  const d = diasAte(prova.data);
  return (
    <Link href="/calendario" className="block rounded-xl border border-line bg-surface-2 p-3 transition hover:border-line-strong">
      <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-3">Próxima prova</p>
      <p className="mt-1 truncate text-[13.5px] font-semibold text-ink">{prova.exameNome}</p>
      <p className="tnum text-[12.5px] text-ink-2">
        {dataCurta(prova.data)} · <span className="font-semibold text-accent-text">{d === 0 ? "hoje" : `${d} dias`}</span>
        {!prova.confirmada && <span className="text-ink-3"> · estimada</span>}
      </p>
    </Link>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      {/* Barra lateral (desktop) */}
      <div className="hidden border-r border-line bg-surface lg:block">
      <aside className="sticky top-0 flex h-dvh flex-col">
        <Link href="/" className="flex items-center gap-2.5 px-5 pb-4 pt-5">
          <span className="grid size-9 place-items-center rounded-xl bg-accent font-display text-[15px] font-bold text-accent-ink">R</span>
          <span className="leading-tight">
            <span className="font-display block text-[16px] font-semibold">Rumo 2027</span>
            <span className="block text-[12px] text-ink-3">Engenharia & tecnologia</span>
          </span>
        </Link>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Principal">
          {NAV.map(({ href, rotulo, icone: Icone }) => (
            <Link
              key={href}
              href={href}
              aria-current={ativo(pathname, href) ? "page" : undefined}
              className={cx(
                "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-medium transition",
                ativo(pathname, href) ? "bg-accent-soft text-accent-text" : "text-ink-2 hover:bg-surface-2 hover:text-ink",
              )}
            >
              <Icone size={17} />
              {rotulo}
            </Link>
          ))}
        </nav>
        <div className="space-y-3 p-4">
          <ProximaProva />
          <p className="px-1 text-[11.5px] leading-snug text-ink-3">Seus dados ficam salvos só neste navegador. Faça backup em Ajustes.</p>
        </div>
      </aside>
      </div>

      {/* Topo (mobile) */}
      <div className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5 px-4 pt-3">
          <span className="grid size-8 place-items-center rounded-lg bg-accent font-display text-[14px] font-bold text-accent-ink">R</span>
          <span className="font-display text-[16px] font-semibold">Rumo 2027</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 py-2 [scrollbar-width:none]" aria-label="Principal">
          {NAV.map(({ href, rotulo }) => (
            <Link
              key={href}
              href={href}
              aria-current={ativo(pathname, href) ? "page" : undefined}
              className={cx(
                "flex h-8 shrink-0 items-center rounded-full px-3 text-[13px] font-medium",
                ativo(pathname, href) ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink-2",
              )}
            >
              {rotulo}
            </Link>
          ))}
        </nav>
      </div>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 md:px-8 md:pt-9">{children}</main>
    </div>
  );
}
