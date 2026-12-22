"use client";

import { useState, type ReactNode } from "react";
import { type ItemPlano, type TipoPlano, dicasDaDupla, trocarOpcao } from "@/lib/plano";
import { atualizar } from "@/lib/store";
import { dataCurta, hojeISO, numero } from "@/lib/format";
import { avisar } from "./Toasts";
import { Aviso, Badge, Button, Card, CardHeader, NumberInput, cx } from "./ui";

const NOME: Record<TipoPlano, string> = { sisu: "Sisu", prouni: "ProUni" };

/** Marca (ou desmarca) um curso como 1ª (n = 0) ou 2ª (n = 1) opção. */
export function definirOpcao(tipo: TipoPlano, id: string, n: 0 | 1) {
  let marcou = false;
  atualizar((s) => { marcou = trocarOpcao(s, tipo, id, n); });
  avisar(marcou ? `Marcado como ${n + 1}ª opção` : `${n + 1}ª opção desmarcada`, marcou ? "estrela" : "info");
}

/**
 * Durante a inscrição do Sisu (e do ProUni) o MEC mostra, uma vez por dia, a nota de corte
 * parcial de cada curso. Aqui você anota esses números para ver a tendência.
 */
function Parciais({ tipo, id, sua, lista }: { tipo: TipoPlano; id: string; sua: number | null; lista: { data: string; nota: number }[] }) {
  const [aberto, setAberto] = useState(false);
  const [valor, setValor] = useState<number | null>(null);
  const hoje = hojeISO();
  const ordenada = [...lista].sort((a, b) => a.data.localeCompare(b.data));
  const ultima = ordenada[ordenada.length - 1];
  const anotar = () => {
    if (valor == null || valor < 300 || valor > 1000) { avisar("Digite uma nota entre 300 e 1000.", "info"); return; }
    atualizar((s) => {
      const p = { ...(s.parciaisSisu ?? {}) };
      p[id] = [...(p[id] ?? []).filter((x) => x.data !== hoje), { data: hoje, nota: valor }];
      s.parciaisSisu = p;
    });
    setValor(null);
    avisar("Nota parcial anotada", "sucesso");
  };
  const apagar = (data: string) => atualizar((s) => {
    const p = { ...(s.parciaisSisu ?? {}) };
    p[id] = (p[id] ?? []).filter((x) => x.data !== data);
    s.parciaisSisu = p;
  });
  const notas = ordenada.map((x) => x.nota);
  const [mn, mx] = [Math.min(...notas), Math.max(...notas)];
  const y = (v: number) => (mx === mn ? 14 : 26 - ((v - mn) / (mx - mn)) * 24);

  return (
    <div className="mt-3 border-t border-line pt-3">
      <button type="button" onClick={() => setAberto(!aberto)} aria-expanded={aberto} className="flex w-full items-center gap-2 text-left text-[12.5px]">
        <span className="min-w-0">
          <span className="block font-medium text-ink-2">Notas parciais do {NOME[tipo]}{ordenada.length ? ` (${ordenada.length})` : ""}</span>
          {ultima && (
            <span className="tnum block text-ink-3">
              Última: {numero(ultima.nota, 2)} em {dataCurta(ultima.data)}
              {sua != null && <> · sua margem <b className={sua >= ultima.nota ? "text-success" : "text-danger"}>{sua >= ultima.nota ? "+" : ""}{numero(sua - ultima.nota, 1)}</b></>}
            </span>
          )}
        </span>
        <span className="ml-auto shrink-0 font-medium text-accent-text">{aberto ? "Fechar" : ordenada.length ? "Ver" : "Anotar"}</span>
      </button>
      {aberto && (
        <div className="mt-2.5 space-y-2.5">
          <p className="text-[12px] leading-relaxed text-ink-3">Na inscrição do {NOME[tipo]}, o site do MEC mostra todo dia a nota de corte parcial. Anote aqui para acompanhar se ela sobe ou desce.</p>
          <div className="flex gap-2">
            <NumberInput value={valor} onChange={setValor} placeholder="Corte parcial de hoje" aria-label="Nota de corte parcial de hoje" className="h-9 min-w-0 flex-1 text-[13.5px]" step="0.01" onKeyDown={(e) => { if (e.key === "Enter") anotar(); }} />
            <Button tamanho="sm" variante="primario" className="h-9" onClick={anotar}>Anotar</Button>
          </div>
          {ordenada.length > 1 && (
            <svg viewBox={`0 0 ${Math.max(1, ordenada.length - 1) * 40} 28`} preserveAspectRatio="none" className="h-8 w-full overflow-visible" role="img" aria-label="Evolução das notas parciais">
              <polyline fill="none" stroke="var(--series-1)" strokeWidth="2" vectorEffect="non-scaling-stroke" points={ordenada.map((x, i) => `${i * 40},${y(x.nota)}`).join(" ")} />
            </svg>
          )}
          {ordenada.length > 0 && (
            <ul className="tnum space-y-1 text-[12.5px]">
              {ordenada.map((x, i) => {
                const dif = i > 0 ? x.nota - ordenada[i - 1].nota : null;
                return (
                  <li key={x.data} className="flex items-center gap-2">
                    <span className="w-14 text-ink-3">{dataCurta(x.data)}</span>
                    <span className="font-semibold text-ink">{numero(x.nota, 2)}</span>
                    {dif != null && <span className={cx(dif > 0 ? "text-danger" : dif < 0 ? "text-success" : "text-ink-3")}>{dif > 0 ? "▲" : dif < 0 ? "▼" : "="} {numero(Math.abs(dif), 2)}</span>}
                    <button type="button" onClick={() => apagar(x.data)} className="ml-auto text-ink-3 hover:text-danger" aria-label={`Apagar a nota de ${dataCurta(x.data)}`}>×</button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** Diz se a faculdade está no top 50 do RUF 2025. Aparece em todos os cursos dos planos. */
export function SeloRuf({ i }: { i: ItemPlano }) {
  return (
    <span className={cx("tnum mt-1 inline-block whitespace-nowrap rounded-full px-2 py-px text-[11px] font-semibold", i.selo.top ? "bg-inv text-inv-ink" : "border border-line-strong text-ink-3")}>
      {i.selo.texto}
    </span>
  );
}

function CaixaOpcao({ tipo, l, n, onAbrir, parciais, vazio }: { tipo: TipoPlano; l: ItemPlano | null; n: 0 | 1; onAbrir?: (i: ItemPlano) => void; parciais: { data: string; nota: number }[]; vazio: ReactNode }) {
  const nome = l && <><span className="text-accent-text">{l.sigla}</span> · {l.curso}</>;
  const classeNome = "font-display block text-[17px] font-semibold leading-snug text-ink";
  return (
    <div className={cx("flex min-h-[8.5rem] flex-col rounded-2xl border p-4", l ? "border-line bg-surface" : "border-dashed border-line-strong bg-surface-2/50")}>
      <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-ink-3">{n + 1}ª opção</p>
      {l ? (
        <>
          <div className="mt-1">
            {onAbrir ? <button type="button" onClick={() => onAbrir(l)} className={cx(classeNome, "text-left hover:underline")}>{nome}</button> : <p className={classeNome}>{nome}</p>}
            <p className="text-[12.5px] text-ink-3">{l.local} · {l.turno}</p>
            <SeloRuf i={l} />
            {l.obs && <p className="mt-1 text-[12px] leading-snug text-ink-3">{l.obs}</p>}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-[13px]">
            <span className="tnum text-ink-2">{l.corteNome} {l.corte != null ? numero(l.corte, l.corte % 1 ? 1 : 0) : "—"}</span>
            {l.sua != null && <span className="tnum text-ink-2">· Sua nota {numero(l.sua, 1)}</span>}
            {l.margem != null && <Badge tom={l.ch.tom}>{l.ch.rotulo} ({l.margem > 0 ? "+" : ""}{numero(l.margem, 1)})</Badge>}
            <button type="button" onClick={() => definirOpcao(tipo, l.id, n)} className="ml-auto text-[12.5px] text-ink-3 hover:text-danger">Tirar</button>
          </div>
          <Parciais tipo={tipo} id={l.id} sua={l.sua} lista={parciais} />
        </>
      ) : (
        <p className="mt-2 text-[13px] leading-relaxed text-ink-3">{vazio}</p>
      )}
    </div>
  );
}

/** As duas opções do Sisu ou do ProUni lado a lado, com uma leitura rápida da estratégia. */
export function DuasOpcoes({ tipo, itens, opcoes, parciais, onAbrir, vazio, children }: {
  tipo: TipoPlano; itens: ItemPlano[]; opcoes: string[]; parciais: Record<string, { data: string; nota: number }[]>;
  onAbrir?: (i: ItemPlano) => void; vazio: (n: 1 | 2) => ReactNode; children?: ReactNode;
}) {
  const achar = (k?: string) => (k ? itens.find((l) => l.id === k) ?? null : null);
  const [o1, o2] = [achar(opcoes[0]), achar(opcoes[1])];
  const dicas = dicasDaDupla(tipo, o1, o2);
  return (
    <Card className="mb-4">
      <CardHeader titulo={`Suas 2 opções do ${NOME[tipo]}`} sub={`No ${NOME[tipo]} você escolhe até 2 cursos. Se a nota der para a 1ª, você fica nela; a 2ª só conta se não passar na 1ª.`} />
      <div className="grid gap-3 md:grid-cols-2">
        <CaixaOpcao tipo={tipo} l={o1} n={0} onAbrir={onAbrir} parciais={o1 ? parciais[o1.id] ?? [] : []} vazio={vazio(1)} />
        <CaixaOpcao tipo={tipo} l={o2} n={1} onAbrir={onAbrir} parciais={o2 ? parciais[o2.id] ?? [] : []} vazio={vazio(2)} />
      </div>
      {dicas.length > 0 && <div className="mt-3 space-y-2">{dicas.map((d) => <Aviso key={d.texto} tom={d.tom}>{d.texto}</Aviso>)}</div>}
      {children}
    </Card>
  );
}
