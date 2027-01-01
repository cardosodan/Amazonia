"use client";

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import type { Tom } from "@/lib/dominio";
import { prenderFoco } from "@/lib/foco";
import { lerNumero } from "@/lib/lerNumero";
import { useSaida } from "@/lib/saida";
import { IconX } from "./icons";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Card({ children, className, padded = true, tom = "claro" }: { children: ReactNode; className?: string; padded?: boolean; tom?: "claro" | "escuro" | "verde" }) {
  return (
    <div
      className={cx(
        "rounded-[24px]",
        tom === "claro" && "border border-line bg-surface shadow-card",
        tom === "escuro" && "bg-inv text-inv-ink",
        tom === "verde" && "bg-accent text-accent-ink shadow-accent",
        padded && "p-5 md:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ titulo, sub, acao }: { titulo: ReactNode; sub?: ReactNode; acao?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="font-display text-[18px] font-bold leading-snug">{titulo}</h2>
        {sub && <p className="mt-0.5 text-[13px] text-ink-3">{sub}</p>}
      </div>
      {acao && <div className="max-w-full">{acao}</div>}
    </div>
  );
}

export function PageHeader({ titulo, sub, acao, kicker }: { titulo: ReactNode; sub?: ReactNode; acao?: ReactNode; kicker?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-col gap-4 md:mb-9 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {kicker && (
          <p className="mb-2 inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink-3">
            <span className="size-1.5 rounded-full bg-accent" />
            {kicker}
          </p>
        )}
        <h1 className="font-display text-[34px] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink md:text-[46px]">{titulo}</h1>
        {sub && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2 md:text-[16px]">{sub}</p>}
      </div>
      {acao && <div className="flex max-w-full flex-wrap gap-2 md:shrink-0">{acao}</div>}
    </header>
  );
}

const TONS: Record<Tom, string> = {
  neutro: "bg-surface-3 text-ink-2",
  info: "bg-info-soft text-info",
  acento: "bg-accent-soft text-accent-text",
  sucesso: "bg-success-soft text-success",
  alerta: "bg-warn-soft text-warn",
  perigo: "bg-danger-soft text-danger",
  roxo: "bg-purple-soft text-purple",
};

export function Badge({ tom = "neutro", children, className }: { tom?: Tom; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-medium", TONS[tom], className)}>
      {children}
    </span>
  );
}

type BtnVariant = "primario" | "secundario" | "fantasma" | "perigo";
const BTN: Record<BtnVariant, string> = {
  primario: "bg-accent font-semibold text-accent-ink shadow-accent hover:-translate-y-px hover:brightness-105",
  secundario: "border border-line-strong bg-surface text-ink hover:border-ink-3 hover:bg-surface-2",
  fantasma: "text-ink-2 hover:bg-surface-2 hover:text-ink",
  perigo: "border border-line-strong bg-surface text-danger hover:bg-danger-soft",
};

export function Button({
  variante = "secundario",
  tamanho = "md",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: BtnVariant; tamanho?: "sm" | "md" }) {
  return (
    <button
      type="button"
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50",
        tamanho === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
        BTN[variante],
        className,
      )}
      {...rest}
    />
  );
}

/** Só deixa passar links http(s) ou do próprio site (bloqueia "javascript:" e afins vindos de dados importados). */
export function linkSeguro(href: string | undefined | null): string {
  if (!href) return "#";
  const h = href.trim();
  if (h.startsWith("/") && !h.startsWith("//")) return h;
  try {
    const u = new URL(h);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : "#";
  } catch {
    return "#";
  }
}

export function LinkButton({ href, children, variante = "secundario", className }: { href: string; children: ReactNode; variante?: BtnVariant; className?: string }) {
  return (
    <a
      href={linkSeguro(href)}
      target="_blank"
      rel="noopener noreferrer"
      className={cx("inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-medium transition duration-200 active:scale-[0.97]", BTN[variante], className)}
    >
      {children}
    </a>
  );
}

export function Field({ label, hint, children, className }: { label: ReactNode; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cx("flex flex-col gap-1.5", className)}>
      <span className="text-[13px] font-medium text-ink-2">{label}</span>
      {children}
      {hint && <span className="text-[12px] text-ink-3">{hint}</span>}
    </label>
  );
}

const CAMPO =
  "h-11 w-full rounded-2xl border border-line-strong bg-surface px-3.5 text-[14px] text-ink placeholder:text-ink-3 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/20";

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(CAMPO, className)} {...rest} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cx(CAMPO, "appearance-none bg-[length:16px] bg-[right_10px_center] bg-no-repeat pr-8", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...rest}>
      {children}
    </select>
  );
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(CAMPO, "h-auto min-h-[96px] py-2.5 leading-relaxed", className)} {...rest} />;
}

/**
 * Campo numérico que aceita vazio (null) e decimal com vírgula ou ponto. Não usa
 * type="number": num navegador em inglês ele engole a vírgula e 601,7 vira 6017.
 */
export function NumberInput({
  value,
  onChange,
  className,
  min,
  max,
  step,
  onBlur,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "min" | "max"> & { value: number | null; onChange: (v: number | null) => void; min?: number; max?: number }) {
  /** O texto como foi digitado ("601," no meio do caminho), enquanto o valor salvo for o dele. */
  const [digitado, setDigitado] = useState<{ texto: string; valor: number | null } | null>(null);
  const texto = digitado && digitado.valor === value ? digitado.texto : value == null ? "" : String(value).replace(".", ",");
  const passou = value != null && ((max != null && value > max) || (min != null && !digitado && value < min));
  return (
    <input
      type="text"
      inputMode={Number(step) >= 1 ? "numeric" : "decimal"}
      autoComplete="off"
      aria-invalid={passou || undefined}
      className={cx(CAMPO, "tnum aria-invalid:border-danger", className)}
      value={texto}
      onChange={(e) => {
        const t = e.target.value.replace(/[^\d.,]/g, "");
        const valor = lerNumero(t, max);
        setDigitado({ texto: t, valor });
        onChange(valor);
      }}
      onBlur={(e) => { setDigitado(null); onBlur?.(e); }}
      {...rest}
    />
  );
}

export function Checkbox({ checked, onChange, label, riscado }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; riscado?: boolean }) {
  return (
    <label className="group flex cursor-pointer items-start gap-2.5 py-1">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded accent-[var(--accent)]" />
      <span className={cx("text-[14px] leading-snug", checked && riscado ? "text-ink-3 line-through" : "text-ink")}>{label}</span>
    </label>
  );
}

export function Stat({ rotulo, valor, detalhe, tom }: { rotulo: ReactNode; valor: ReactNode; detalhe?: ReactNode; tom?: Tom }) {
  return (
    <div className={cx("flex flex-col rounded-[24px] p-4 md:p-5", tom === "acento" ? "bg-inv text-inv-ink" : "border border-line bg-surface shadow-card")}>
      <p className={cx("text-[11.5px] font-bold uppercase tracking-[0.1em]", tom === "acento" ? "text-inv-ink-2" : "text-ink-3")}>{rotulo}</p>
      <p className={cx("font-display tnum mt-auto pt-3 text-[30px] font-extrabold leading-none tracking-[-0.03em]", tom === "perigo" ? "text-danger" : tom === "acento" ? "text-accent" : "")}>{valor}</p>
      {detalhe && <p className={cx("mt-1.5 text-[12.5px]", tom === "acento" ? "text-inv-ink-2" : "text-ink-3")}>{detalhe}</p>}
    </div>
  );
}

export function Vazio({ titulo, texto, acao, icone }: { titulo: ReactNode; texto?: ReactNode; acao?: ReactNode; icone?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-line-strong px-6 py-10 text-center">
      {icone && <div className="mb-3 text-ink-3">{icone}</div>}
      <p className="font-display text-[17px] font-bold text-ink">{titulo}</p>
      {texto && <p className="mt-1 max-w-sm text-[14px] text-ink-3">{texto}</p>}
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  );
}

export function Segmented<T extends string>({ valor, opcoes, onChange, className }: { valor: T; opcoes: { valor: T; rotulo: ReactNode }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cx("inline-flex max-w-full flex-wrap rounded-[20px] bg-surface-2 p-1", className)}>
      {opcoes.map((o) => (
        <button
          key={o.valor}
          role="tab"
          aria-selected={valor === o.valor}
          type="button"
          onClick={() => onChange(o.valor)}
          className={cx(
            "min-h-8 flex-auto rounded-full px-3.5 py-1 text-[13px] font-medium transition duration-200",
            valor === o.valor ? "bg-ink text-surface shadow-card" : "text-ink-2 hover:text-ink",
          )}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

export function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={cx(
        "min-h-9 max-w-full rounded-full border px-3.5 py-1 leading-tight text-[13px] font-medium transition duration-200 active:scale-[0.96]",
        ativo ? "border-ink bg-ink text-surface" : "border-line-strong bg-surface text-ink-2 hover:border-ink-3 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

export function Progresso({ pct, rotulo, tom = "acento", className }: { pct: number; /** O que está sendo medido, para o leitor de tela. */ rotulo: string; tom?: "acento" | "alerta" | "perigo"; className?: string }) {
  const cor = tom === "perigo" ? "bg-danger" : tom === "alerta" ? "bg-warn" : "bg-accent";
  return (
    <div className={cx("h-2 w-full overflow-hidden rounded-full bg-surface-3", className)} role="progressbar" aria-label={rotulo} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx("cresce h-full rounded-full transition-[width] duration-700", cor)} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

/** Painel lateral (drawer) acessível. */
export function Painel({ aberto, onFechar, titulo, children, largura = "max-w-2xl" }: { aberto: boolean; onFechar: () => void; titulo: ReactNode; children: ReactNode; largura?: string }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const { saindo, sair } = useSaida(aberto, onFechar);
  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" ? sair() : prenderFoco(e, ref.current));
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      anterior?.focus();
    };
  }, [aberto, sair]);
  if (!aberto) return null;
  // no body: dentro de um bloco animado, "fixed" deixaria de ser a tela inteira
  return createPortal(
    <div className={cx("fixed inset-0 z-50 flex justify-end pr-[env(safe-area-inset-right)]", saindo && "saindo")}>
      <div className="gaveta-fundo absolute inset-0 bg-black/45 backdrop-blur-[3px]" onClick={sair} aria-hidden />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cx("gaveta relative flex h-full w-full flex-col overflow-hidden bg-bg shadow-pop outline-none sm:my-2 sm:mr-2 sm:h-[calc(100%-1rem)] sm:rounded-[28px]", largura)}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface py-3 pl-5 pr-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          <h2 id={id} className="font-display min-w-0 truncate text-[19px] font-bold">{titulo}</h2>
          <Button variante="fantasma" className="shrink-0 !px-3" onClick={sair} aria-label="Fechar">
            <IconX />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Carregando() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Carregando">
      <div className="skeleton h-10 w-64" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
      </div>
      <div className="skeleton h-72" />
    </div>
  );
}

export function Aviso({ children, tom = "info", icone }: { children: ReactNode; tom?: Tom; icone?: ReactNode }) {
  return (
    <div className={cx("flex gap-2.5 rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed", TONS[tom])}>
      {icone && <span className="mt-0.5 shrink-0">{icone}</span>}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Número que "conta" até o valor ao aparecer (respeita movimento reduzido). */
export function Contador({ valor, duracao = 900 }: { valor: number; duracao?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = String(valor);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const passo = (t: number) => {
      const p = Math.min(1, (t - t0) / duracao);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(valor * e));
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [valor, duracao]);
  return <span ref={ref}>{valor}</span>;
}
