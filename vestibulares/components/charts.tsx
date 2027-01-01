"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { numero } from "@/lib/format";

export interface Serie {
  nome: string;
  /** var(--series-N) */
  cor: string;
  valores: (number | null)[];
}

function escala(min: number, max: number, a: number, b: number) {
  const span = max - min || 1;
  return (v: number) => a + ((v - min) / span) * (b - a);
}

function ticks(min: number, max: number, n = 4) {
  const passoBruto = (max - min) / n || 1;
  const mag = 10 ** Math.floor(Math.log10(passoBruto));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((p) => p >= passoBruto) ?? passoBruto;
  const ini = Math.floor(min / passo) * passo;
  const fim = Math.ceil(max / passo) * passo;
  const out: number[] = [];
  const quantos = Math.min(20, Math.round((fim - ini) / passo));
  for (let i = 0; i <= quantos; i++) out.push(Number((ini + i * passo).toFixed(6)));
  return out;
}

/** Largura real do contêiner, para o SVG renderizar em escala 1:1 (texto legível). */
function useLargura(ref: RefObject<HTMLDivElement | null>, padrao = 640) {
  const [w, setW] = useState(padrao);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

/**
 * Gráfico de linhas com crosshair + tooltip (todas as séries no X apontado).
 * Um único eixo Y. Rótulos diretos no fim da linha quando há até 4 séries.
 */
export function GraficoLinhas({
  rotulosX,
  series,
  altura = 220,
  formatar = (v: number) => numero(v, 1),
  dominio,
  rotuloAcessivel,
}: {
  rotulosX: string[];
  series: Serie[];
  altura?: number;
  formatar?: (v: number) => string;
  dominio?: [number, number];
  rotuloAcessivel: string;
}) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const largura = useLargura(caixa);
  const rotDireto = series.length > 1 && series.length <= 4;
  const m = { t: 14, r: rotDireto ? 92 : 16, b: 28, l: 44 };
  const todos = series.flatMap((s) => s.valores.filter((v): v is number => v != null));
  if (!todos.length) return <div ref={caixa}><p className="text-[13.5px] text-ink-3">Sem dados suficientes para o gráfico.</p></div>;
  let [ymin, ymax] = dominio ?? [Math.min(...todos), Math.max(...todos)];
  if (!dominio) {
    const folga = (ymax - ymin) * 0.12 || 10;
    ymin -= folga;
    ymax += folga;
  }
  const tk = ticks(ymin, ymax);
  ymin = Math.min(ymin, tk[0]);
  ymax = Math.max(ymax, tk[tk.length - 1]);
  const n = rotulosX.length;
  const x = (i: number) => (n === 1 ? (m.l + largura - m.r) / 2 : m.l + (i / (n - 1)) * (largura - m.l - m.r));
  const y = escala(ymin, ymax, altura - m.b, m.t);

  const caminho = (vals: (number | null)[]) => {
    let d = "";
    let caneta = false;
    vals.forEach((v, i) => {
      if (v == null) { caneta = false; return; }
      d += `${caneta ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      caneta = true;
    });
    return d;
  };

  const aoMover = (clientX: number) => {
    const svg = ref.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * largura;
    let melhor = 0;
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - px) < Math.abs(x(melhor) - px)) melhor = i;
    setHover(melhor);
  };

  // posições dos rótulos diretos, afastadas para não colidir
  const fins = rotDireto
    ? series
        .map((s) => {
          let i = s.valores.length - 1;
          while (i >= 0 && s.valores[i] == null) i--;
          return { s, i, yy: i >= 0 ? y(s.valores[i] as number) : 0 };
        })
        .filter((f) => f.i >= 0)
        .sort((a, b) => a.yy - b.yy)
    : [];
  for (let k = 1; k < fins.length; k++) if (fins[k].yy - fins[k - 1].yy < 14) fins[k].yy = fins[k - 1].yy + 14;

  return (
    <div className="relative" ref={caixa}>
      <svg
        ref={ref}
        viewBox={`0 0 ${largura} ${altura}`}
        className="h-auto w-full touch-none select-none"
        role="img"
        aria-labelledby={`${id}-t`}
        onPointerMove={(e) => aoMover(e.clientX)}
        onPointerDown={(e) => aoMover(e.clientX)}
        onPointerLeave={() => setHover(null)}
      >
        <title id={`${id}-t`}>{rotuloAcessivel}</title>
        {tk.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={largura - m.r} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} />
            <text x={m.l - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--ink-3)" className="tnum">
              {formatar(t)}
            </text>
          </g>
        ))}
        {rotulosX.map((r, i) => (
          <text key={r + i} x={x(i)} y={altura - 8} textAnchor="middle" fontSize={11} fill={hover === i ? "var(--ink)" : "var(--ink-3)"} className="tnum">
            {r}
          </text>
        ))}
        {hover != null && <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={altura - m.b} stroke="var(--ink-3)" strokeWidth={1} strokeDasharray="3 3" />}
        {series.map((s) => (
          <g key={s.nome}>
            <path d={caminho(s.valores)} fill="none" stroke={s.cor} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {s.valores.map((v, i) =>
              v == null ? null : (
                <circle key={i} cx={x(i)} cy={y(v)} r={hover === i ? 5 : 4} fill={s.cor} stroke="var(--surface)" strokeWidth={2} />
              ),
            )}
          </g>
        ))}
        {fins.map((f) => (
          <text key={f.s.nome} x={largura - m.r + 8} y={f.yy} dominantBaseline="middle" fontSize={11.5} fill="var(--ink-2)">
            {f.s.nome}
          </text>
        ))}
      </svg>
      {hover != null && (
        <div
          className="pointer-events-none absolute top-1 z-10 min-w-[140px] rounded-xl border border-line bg-surface px-3 py-2 text-[12.5px] shadow-pop"
          style={{ left: `${(x(hover) / largura) * 100}%`, transform: `translateX(${x(hover) / largura > 0.6 ? "-105%" : "8%"})` }}
        >
          <p className="mb-1 font-medium text-ink-3">{rotulosX[hover]}</p>
          {series.map((s) => (
            <p key={s.nome} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-ink-2">
                <span className="size-2 rounded-full" style={{ background: s.cor }} />
                {s.nome}
              </span>
              <strong className="tnum text-ink">{s.valores[hover] != null ? formatar(s.valores[hover] as number) : "—"}</strong>
            </p>
          ))}
        </div>
      )}
      {series.length > 1 && !rotDireto && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {series.map((s) => (
            <span key={s.nome} className="flex items-center gap-1.5 text-[12.5px] text-ink-2">
              <span className="h-0.5 w-3.5 rounded" style={{ background: s.cor }} />
              {s.nome}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Barras verticais simples (uma série), com tooltip por barra. */
export function GraficoBarras({
  rotulosX,
  valores,
  cor = "var(--series-1)",
  altura = 150,
  formatar = (v: number) => numero(v, 1),
  rotuloAcessivel,
}: {
  rotulosX: string[];
  valores: (number | null)[];
  cor?: string;
  altura?: number;
  formatar?: (v: number) => string;
  rotuloAcessivel: string;
}) {
  const id = useId();
  const caixa = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const largura = useLargura(caixa);
  const m = { t: 18, r: 16, b: 28, l: 44 };
  const vals = valores.filter((v): v is number => v != null);
  if (!vals.length) return <div ref={caixa}><p className="text-[13.5px] text-ink-3">Sem dados.</p></div>;
  const tk = ticks(0, Math.max(...vals));
  const ymax = tk[tk.length - 1] || 1;
  const y = escala(0, ymax, altura - m.b, m.t);
  const n = rotulosX.length;
  const banda = (largura - m.l - m.r) / n;
  const bw = Math.min(36, banda - 8);
  return (
    <div className="relative" ref={caixa}>
      <svg viewBox={`0 0 ${largura} ${altura}`} className="h-auto w-full" role="img" aria-labelledby={`${id}-t`} onPointerLeave={() => setHover(null)}>
        <title id={`${id}-t`}>{rotuloAcessivel}</title>
        {tk.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={largura - m.r} y1={y(t)} y2={y(t)} stroke="var(--line)" />
            <text x={m.l - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--ink-3)" className="tnum">{formatar(t)}</text>
          </g>
        ))}
        {rotulosX.map((r, i) => {
          const v = valores[i];
          const cxp = m.l + banda * i + banda / 2;
          const h = v != null ? y(0) - y(v) : 0;
          const raio = Math.min(4, h / 2);
          return (
            <g key={r + i} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0} aria-label={`${r}: ${v != null ? formatar(v) : "sem dado"}`}>
              <rect x={cxp - banda / 2} y={m.t} width={banda} height={altura - m.t - m.b} fill="transparent" />
              {v != null && h > 0 && (
                <path
                  d={`M${cxp - bw / 2},${y(0)} V${y(v) + raio} Q${cxp - bw / 2},${y(v)} ${cxp - bw / 2 + raio},${y(v)} H${cxp + bw / 2 - raio} Q${cxp + bw / 2},${y(v)} ${cxp + bw / 2},${y(v) + raio} V${y(0)} Z`}
                  fill={cor}
                  opacity={hover == null || hover === i ? 1 : 0.55}
                />
              )}
              <text x={cxp} y={altura - 8} textAnchor="middle" fontSize={11} fill={hover === i ? "var(--ink)" : "var(--ink-3)"} className="tnum">{r}</text>
            </g>
          );
        })}
      </svg>
      {hover != null && valores[hover] != null && (
        <div
          className="pointer-events-none absolute top-0 z-10 rounded-xl border border-line bg-surface px-3 py-1.5 text-[12.5px] shadow-pop"
          style={{ left: `${((m.l + banda * hover + banda / 2) / largura) * 100}%`, transform: "translateX(-50%)" }}
        >
          <span className="text-ink-3">{rotulosX[hover]}: </span>
          <strong className="tnum text-ink">{formatar(valores[hover] as number)}</strong>
        </div>
      )}
    </div>
  );
}
