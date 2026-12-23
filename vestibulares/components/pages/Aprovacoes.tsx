"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { EXAMES } from "@/data/exames";
import { soltarConfete } from "@/lib/confete";
import { eventosComJaneiro, exameDe, type EventoComExame, type Tom } from "@/lib/dominio";
import { dataCurta, dataLonga, diasAte, hojeISO, relativo, toISO, uid } from "@/lib/format";
import { JANEIRO_PARA_EXAME, RESULTADOS_2027 } from "@/lib/janeiro";
import { atualizar, useEstado } from "@/lib/store";
import type { AppState, Aprovacao, SituacaoAprovacao } from "@/lib/types";
import { IconCheck, IconExternal, IconPlus, IconTrash, IconTrophy } from "../icons";
import { avisar } from "../Toasts";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, Field, Input, PageHeader, Painel, Segmented, Textarea, Vazio, cx, linkSeguro } from "../ui";

const SITUACOES: Record<SituacaoAprovacao, { rotulo: string; tom: Tom }> = {
  aprovado: { rotulo: "Passei", tom: "sucesso" },
  espera: { rotulo: "Lista de espera", tom: "alerta" },
  matriculado: { rotulo: "Matrícula feita", tom: "acento" },
  recusado: { rotulo: "Não vou", tom: "neutro" },
};

const CURSOS = ["Engenharia de Produção", "Engenharia Civil", "Engenharia Elétrica", "Engenharia Mecânica", "Engenharia de Computação", "Engenharia de Software", "Ciência da Computação", "Sistemas de Informação", "Análise e Desenvolvimento de Sistemas"];

/** Notas e listas que não são aprovação em faculdade: sem o botão "Passei". */
const SEM_VAGA = ["enem", "sat", "ingles"];
/** Processos que levam a várias faculdades: a pessoa escreve qual foi. */
const VARIAS = ["sisu", "prouni", "fies", "portugal"];

const nova = (de: Partial<Aprovacao> = {}): Aprovacao => ({ id: "", onde: "", curso: "", processo: "", situacao: "aprovado", colocacao: "", nota: "", obs: "", ...de });

const catalogoDe = (ev: EventoComExame) => JANEIRO_PARA_EXAME[ev.exameId]?.[0] ?? ev.exameId;

/** Resultados dos últimos 45 dias e os que ainda vão sair. */
function resultados(estado: AppState) {
  const d = new Date();
  d.setDate(d.getDate() - 45);
  const desde = toISO(d);
  return eventosComJaneiro(estado).filter((e) => e.tipo === "resultado" && e.data >= desde);
}

export function Aprovacoes() {
  const estado = useEstado();
  const [form, setForm] = useState<Aprovacao | null>(null);
  const [todos, setTodos] = useState(false);
  const fechar = useCallback(() => setForm(null), []);
  if (!estado) return <Carregando />;

  const lista = [...(estado.aprovacoes ?? [])].sort((a, b) => (b.data ?? "").localeCompare(a.data ?? ""));
  const passou = lista.filter((a) => a.situacao !== "espera").length;
  const res = resultados(estado);
  const visiveis = todos ? res : res.slice(0, 8);
  // marcados como "Aprovado!" em Vestibulares e ainda sem anotação aqui
  const semAnotar = Object.values(estado.acompanhamentos)
    .filter((a) => a.status === "aprovado")
    .map((a) => ({ a, nome: exameDe(estado, a.exameId)?.nome ?? a.exameId }))
    .filter(({ nome }) => !lista.some((x) => x.processo === nome));

  const salvar = (a: Aprovacao) => {
    const novo = !a.id;
    const antes = lista.find((x) => x.id === a.id);
    const limpo: Aprovacao = { ...a, id: a.id || uid("apr"), onde: a.onde.trim(), curso: a.curso.trim(), processo: a.processo.trim(), colocacao: a.colocacao.trim(), nota: a.nota.trim(), obs: a.obs.trim(), data: a.data || undefined, prazoMatricula: a.prazoMatricula || undefined };
    atualizar((s) => { s.aprovacoes = novo ? [...(s.aprovacoes ?? []), limpo] : (s.aprovacoes ?? []).map((x) => (x.id === limpo.id ? limpo : x)); });
    setForm(null);
    if (limpo.situacao === "aprovado" && antes?.situacao !== "aprovado") {
      soltarConfete();
      avisar(`Parabéns pela aprovação: ${limpo.onde}!`, "estrela");
    } else avisar(novo ? "Anotado" : "Alterações salvas");
  };
  const apagar = (a: Aprovacao) => {
    if (!window.confirm(`Apagar "${a.onde}${a.curso ? ` – ${a.curso}` : ""}" das suas anotações?`)) return;
    atualizar((s) => { s.aprovacoes = (s.aprovacoes ?? []).filter((x) => x.id !== a.id); });
    setForm(null);
    avisar("Anotação apagada", "info");
  };
  const matriculado = (a: Aprovacao) => {
    atualizar((s) => { s.aprovacoes = (s.aprovacoes ?? []).map((x) => (x.id === a.id ? { ...x, situacao: "matriculado" } : x)); });
    avisar(`${a.onde}: matrícula feita`, "estrela");
  };
  const anotarResultado = (ev: EventoComExame) => {
    const id = catalogoDe(ev);
    const onde = VARIAS.includes(id) ? "" : (ev.exameNome.match(/USP|Unicamp|Unesp|UFPR|UTFPR|Unifap|IMPA Tech|UNIR|UFPA|UFAM|UEA|UEMS|Unifal|Unifesspa|UFSB|Ufopa|UFFS|UnB/)?.[0] ?? ev.exameNome);
    setForm(nova({ onde, processo: ev.exameNome, data: ev.data <= hojeISO() ? ev.data : hojeISO() }));
  };

  return (
    <>
      <PageHeader
        kicker="Passei"
        titulo="Aprovações"
        sub="Anote onde você passou, com o curso, a colocação e o prazo da matrícula. Suas anotações ficam só neste aparelho."
        acao={<Button variante="primario" onClick={() => setForm(nova({ data: hojeISO() }))}><IconPlus size={16} /> Anotar aprovação</Button>}
      />

      {lista.length === 0 ? (
        <Vazio
          icone={<IconTrophy size={34} />}
          titulo="Nenhuma aprovação anotada ainda"
          texto="Quando sair um resultado, toque em Passei na lista abaixo ou em Anotar aprovação."
        />
      ) : (
        <>
          <p className="mb-3 text-[14px] text-ink-2">
            {passou > 0 && <><b className="text-ink">{passou}</b> {passou === 1 ? "aprovação" : "aprovações"}</>}
            {passou > 0 && lista.length > passou && " · "}
            {lista.length > passou && <><b className="text-ink">{lista.length - passou}</b> em lista de espera</>}
          </p>
          <ul className="cascata grid gap-3 md:grid-cols-2">
            {lista.map((a) => {
              const n = a.situacao === "aprovado" && a.prazoMatricula ? diasAte(a.prazoMatricula) : null;
              const s = SITUACOES[a.situacao] ?? SITUACOES.aprovado;
              return (
                <li key={a.id} className={cx("flex flex-col rounded-[24px] border border-line bg-surface p-5 shadow-card", a.situacao === "recusado" && "opacity-60")}>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 break-words font-display text-[20px] font-bold leading-tight text-ink">{a.onde}</h2>
                    <Badge tom={s.tom}>{s.rotulo}</Badge>
                  </div>
                  {a.curso && <p className="mt-0.5 break-words text-[14.5px] text-ink-2">{a.curso}</p>}
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
                    {[["Processo", a.processo], ["Resultado", a.data ? dataLonga(a.data) : ""], ["Colocação", a.colocacao], ["Nota", a.nota]].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="min-w-0"><dt className="text-[12px] text-ink-3">{k}</dt><dd className="break-words font-medium text-ink">{v}</dd></div>
                    ))}
                  </dl>
                  {a.obs && <p className="mt-3 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-ink-2">{a.obs}</p>}
                  {n != null && (
                    <div className="mt-3">
                      <Aviso tom={n < 0 ? "neutro" : n <= 3 ? "perigo" : "alerta"}>
                        {n < 0 ? <>O prazo da matrícula acabou em {dataLonga(a.prazoMatricula!)}.</> : <><b>Matrícula até {dataLonga(a.prazoMatricula!)}</b> ({relativo(a.prazoMatricula!)}).</>}
                      </Aviso>
                    </div>
                  )}
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    {a.situacao === "aprovado" && <Button tamanho="sm" variante="primario" onClick={() => matriculado(a)}><IconCheck size={14} /> Fiz a matrícula</Button>}
                    <Button tamanho="sm" onClick={() => setForm({ ...nova(), ...a })} aria-label={`Editar ${a.onde}`}>Editar</Button>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[13px] text-ink-3">
            Os documentos que costumam pedir estão na lista de matrícula, em <Link href="/sisu" className="underline">Sisu & notas de corte</Link>.
          </p>
        </>
      )}

      {semAnotar.length > 0 && (
        <Card className="mt-4">
          <CardHeader titulo="Falta anotar" sub="Você marcou como aprovado em Vestibulares." />
          <ul className="divide-y divide-line">
            {semAnotar.map(({ a, nome }) => (
              <li key={a.exameId} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 text-[14px] font-medium">{nome}</span>
                <Button tamanho="sm" onClick={() => setForm(nova({ processo: nome, onde: VARIAS.includes(a.exameId) ? "" : nome, curso: a.curso }))}>Anotar</Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="mt-4">
        <CardHeader
          titulo="Quando saem os resultados"
          sub={<>Você recebe um aviso na véspera e no dia, se as notificações estiverem ligadas em <Link href="/avisos" className="underline">Avisos</Link>.</>}
        />
        {res.length === 0 ? (
          <Vazio titulo="Nenhum resultado por vir" texto="Acompanhe vestibulares para ver as datas aqui." />
        ) : (
          <ul className="divide-y divide-line">
            {visiveis.map((ev) => {
              const n = diasAte(ev.data);
              const id = catalogoDe(ev);
              const site = exameDe(estado, id)?.site ?? RESULTADOS_2027[ev.exameId]?.site;
              return (
                <li key={`${ev.exameId}:${ev.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                  <div className={cx("tnum w-14 shrink-0 rounded-xl py-1 text-center", n <= 0 ? "bg-success-soft text-success" : n <= 7 ? "bg-warn-soft text-warn" : "bg-surface-2 text-ink-2")}>
                    <p className="text-[15px] font-bold leading-tight">{dataCurta(ev.data).split(" ")[0]}</p>
                    <p className="text-[11px] uppercase leading-tight">{dataCurta(ev.data).split(" ")[1]}</p>
                  </div>
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="text-[14px] font-medium leading-snug text-ink">{ev.exameNome}</p>
                    <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-ink-3">
                      {ev.titulo} · {relativo(ev.data)}
                      {!ev.confirmada && <Badge tom="alerta">estimada</Badge>}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1.5 max-sm:w-full max-sm:pl-[4.25rem]">
                    {!SEM_VAGA.includes(id) && n <= 0 && <Button tamanho="sm" variante="primario" onClick={() => anotarResultado(ev)} aria-label={`Passei: ${ev.exameNome}`}>Passei</Button>}
                    {site && (
                      <a href={linkSeguro(site)} target="_blank" rel="noopener noreferrer" aria-label={`Site oficial: ${ev.exameNome}`} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong px-3 text-[13px] font-medium text-ink transition hover:bg-surface-2">
                        Site oficial <IconExternal size={13} />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {res.length > 8 && <Button tamanho="sm" className="mt-3" onClick={() => setTodos((v) => !v)}>{todos ? "Mostrar menos" : `Ver todos (${res.length})`}</Button>}
      </Card>

      <Painel aberto={!!form} onFechar={fechar} titulo={form?.id ? "Editar aprovação" : "Anotar aprovação"} largura="max-w-lg">
        {form && <Formulario key={form.id || "nova"} inicial={form} onSalvar={salvar} onApagar={form.id ? () => apagar(form) : undefined} />}
      </Painel>
    </>
  );
}

const PROCESSOS = [...Object.values(RESULTADOS_2027).map((r) => r.nome), ...EXAMES.map((e) => e.nome)];

function Formulario({ inicial, onSalvar, onApagar }: { inicial: Aprovacao; onSalvar: (a: Aprovacao) => void; onApagar?: () => void }) {
  const [a, setA] = useState(inicial);
  const muda = (p: Partial<Aprovacao>) => setA((x) => ({ ...x, ...p }));
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (a.onde.trim()) onSalvar(a); }}>
      <Segmented<SituacaoAprovacao>
        valor={a.situacao}
        onChange={(situacao) => muda({ situacao })}
        opcoes={(Object.keys(SITUACOES) as SituacaoAprovacao[]).map((valor) => ({ valor, rotulo: SITUACOES[valor].rotulo }))}
      />
      <Field label="Faculdade"><Input required maxLength={80} value={a.onde} onChange={(e) => muda({ onde: e.target.value })} placeholder="Ex.: Unesp, campus Bauru" /></Field>
      <Field label="Curso"><Input list="apr-cursos" maxLength={80} value={a.curso} onChange={(e) => muda({ curso: e.target.value })} placeholder="Ex.: Ciência da Computação" /></Field>
      <Field label="Processo"><Input list="apr-processos" maxLength={80} value={a.processo} onChange={(e) => muda({ processo: e.target.value })} placeholder="Ex.: Sisu 2027" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Saiu em"><Input type="date" value={a.data ?? ""} onChange={(e) => muda({ data: e.target.value })} /></Field>
        <Field label="Último dia da matrícula" hint="Vira aviso no celular. Com as notificações ligadas, só o nome da faculdade e esta data vão para o servidor de avisos."><Input type="date" value={a.prazoMatricula ?? ""} onChange={(e) => muda({ prazoMatricula: e.target.value })} /></Field>
        <Field label="Colocação"><Input maxLength={40} value={a.colocacao} onChange={(e) => muda({ colocacao: e.target.value })} placeholder="Ex.: 12º na ampla" /></Field>
        <Field label="Nota"><Input maxLength={40} inputMode="decimal" value={a.nota} onChange={(e) => muda({ nota: e.target.value })} placeholder="Ex.: 731,4" /></Field>
      </div>
      <Field label="Anotações"><Textarea maxLength={1000} value={a.obs} onChange={(e) => muda({ obs: e.target.value })} placeholder="Chamada, bolsa, documentos, links…" /></Field>
      <datalist id="apr-cursos">{CURSOS.map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id="apr-processos">{PROCESSOS.map((p) => <option key={p} value={p} />)}</datalist>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button type="submit" variante="primario" disabled={!a.onde.trim()}>Salvar</Button>
        {onApagar && <Button variante="perigo" onClick={onApagar}><IconTrash size={15} /> Apagar</Button>}
      </div>
    </form>
  );
}
