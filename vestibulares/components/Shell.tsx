"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useEstado } from "@/lib/store";
import { proximaProva } from "@/lib/dominio";
import { dataCurta, diasAte } from "@/lib/format";
import { cx } from "./ui";
import { SincronizarAvisos } from "./SincronizarAvisos";
import {
  IconBell, IconBuilding, IconCalendar, IconChart, IconClipboard, IconCompass, IconGift, IconHome, IconList, IconMedal, IconSettings, IconTarget, IconWallet, IconX,
} from "./icons";

const NAV = [
  { href: "/", rotulo: "Painel", icone: IconHome },
  { href: "/inscricoes", rotulo: "Inscrições", icone: IconClipboard },
  { href: "/vestibulares", rotulo: "Vestibulares", icone: IconList },
  { href: "/calendario", rotulo: "Calendário", icone: IconCalendar },
  { href: "/avisos", rotulo: "Avisos", icone: IconBell },
  { href: "/chances", rotulo: "Onde eu passo", icone: IconCompass },
  { href: "/olimpiadas", rotulo: "Olimpíadas", icone: IconMedal },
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
  if (!estado) return <div className="h-[78px] animate-pulse rounded-2xl bg-white/5" />;
  const prova = proximaProva(estado);
  if (!prova) return null;
  const d = diasAte(prova.data);
  return (
    <Link href="/calendario" className="levanta block rounded-2xl bg-accent p-3.5 text-accent-ink shadow-accent">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] opacity-70">Próxima prova</p>
      <p className="mt-1 truncate font-display text-[15px] font-bold">{prova.exameNome}</p>
      <p className="tnum text-[12.5px]">
        {dataCurta(prova.data)} · <span className="font-bold">{d === 0 ? "hoje" : `${d} dias`}</span>
        {!prova.confirmada && <span className="opacity-70"> · estimada</span>}
      </p>
    </Link>
  );
}

function TopoMobile({ pathname }: { pathname: string }) {
  // o menu fica aberto só na página em que foi aberto (fecha sozinho ao navegar)
  const [abertoEm, setAbertoEm] = useState<string | null>(null);
  const aberto = abertoEm === pathname;
  const setAberto = (v: boolean | ((x: boolean) => boolean)) =>
    setAbertoEm((typeof v === "function" ? v(aberto) : v) ? pathname : null);
  const atual = NAV.find((n) => ativo(pathname, n.href));
  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbertoEm(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aberto]);
  return (
    <div className="sticky top-0 z-40 bg-frame lg:hidden">
      <div className="flex h-14 items-center gap-2.5 bg-frame/90 px-3.5 text-frame-ink backdrop-blur-md">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <Marca />
          <span className="truncate font-display text-[17px] font-extrabold">Rumo 2027</span>
        </Link>
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          className="ml-auto flex h-9 items-center gap-2 rounded-full bg-white/10 px-3.5 text-[13.5px] font-medium text-frame-ink transition active:scale-95"
        >
          {aberto ? <IconX size={16} /> : <span aria-hidden className="flex w-4 flex-col gap-[3px]"><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /></span>}
          <span className="max-w-[9.5rem] truncate">{aberto ? "Fechar" : atual?.rotulo ?? "Menu"}</span>
        </button>
      </div>
      {aberto && (
        <>
          <div className="gaveta-fundo fixed inset-0 top-14 bg-black/50 backdrop-blur-[2px]" onClick={() => setAberto(false)} aria-hidden />
          <nav id="menu-mobile" aria-label="Principal" className="menu-entrada cascata absolute inset-x-1.5 top-14 grid max-h-[calc(100dvh-4rem)] grid-cols-2 gap-1.5 overflow-y-auto rounded-[22px] bg-surface p-2.5 shadow-pop">
            {NAV.map(({ href, rotulo, icone: Icone }) => (
              <Link
                key={href}
                href={href}
               
                onClick={() => setAberto(false)}
                aria-current={ativo(pathname, href) ? "page" : undefined}
                className={cx(
                  "flex min-h-12 items-center gap-2.5 rounded-2xl px-3 py-2 text-[14px] font-medium leading-tight transition active:scale-[0.97]",
                  ativo(pathname, href) ? "bg-ink text-surface" : "bg-surface-2 text-ink-2",
                )}
              >
                <Icone size={17} />
                <span className="min-w-0">{rotulo}</span>
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-dvh bg-frame lg:grid lg:grid-cols-[252px_1fr] lg:gap-3 lg:p-3">
      {/* Barra lateral (desktop), sobre a moldura escura */}
      <aside className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] flex-col text-frame-ink lg:flex">
        <Link href="/" className="flex items-center gap-2.5 px-3 pb-6 pt-3">
          <Marca />
          <span className="leading-tight">
            <span className="font-display block text-[17px] font-extrabold">Rumo 2027</span>
            <span className="block text-[12px] text-frame-ink-2">Engenharia & tecnologia</span>
          </span>
        </Link>
        <nav className="flex-1 space-y-1 overflow-y-auto px-1" aria-label="Principal">
          {NAV.map(({ href, rotulo, icone: Icone }) => {
            const at = ativo(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={at ? "page" : undefined}
                className={cx(
                  "group flex h-10 items-center gap-3 rounded-full px-3.5 text-[14px] font-medium transition-colors duration-200",
                  at ? "bg-frame-ink text-frame font-semibold" : "text-frame-ink-2 hover:bg-white/[0.07] hover:text-frame-ink",
                )}
              >
                <Icone size={17} className={cx("transition-transform duration-300", !at && "group-hover:translate-x-0.5")} />
                {rotulo}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-3 px-1 pb-1 pt-4">
          <ProximaProva />
          <p className="px-2 text-[11.5px] leading-snug text-frame-ink-2">Seus dados ficam salvos só neste navegador. Faça backup em Ajustes.</p>
        </div>
      </aside>

      {/* Topo (mobile) */}
      <TopoMobile pathname={pathname} />

      <div className="mx-1.5 min-h-[calc(100dvh-4rem)] rounded-[26px] bg-bg lg:mx-0 lg:min-h-[calc(100dvh-1.5rem)] lg:rounded-[30px]">
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 md:px-8 md:pt-10">
          <div key={pathname} className="entra-pagina">{children}</div>
          <SincronizarAvisos />
        </main>
      </div>
    </div>
  );
}

function Marca() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent font-display text-[16px] font-extrabold text-accent-ink shadow-accent">R</span>
  );
}
