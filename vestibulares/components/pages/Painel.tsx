"use client";

import { EXAMES } from "@/data/exames";
import { INSTITUICOES } from "@/data/instituicoes";
import { janelasDe, situacao } from "@/lib/inscricoes";

import Link from "next/link";
import { useState } from "react";
import { atualizar, useEstado } from "@/lib/store";
import { STATUS, conflitos, custoTotal, exameDe, mediaEnem, proximosEventos, todosEventos, totalSat } from "@/lib/dominio";
import { dataLonga, dataMedia, diasAte, dinheiro, hojeISO, numero, uid } from "@/lib/format";
import type { AppState, Status } from "@/lib/types";
import { EventoLinha } from "../EventoLinha";
import { IconAlert, IconChart, IconPlus, IconTarget, IconTrash } from "../icons";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, Checkbox, Input, PageHeader, Progresso, Stat, Vazio } from "../ui";

export function Painel() {
  const estado = useEstado();
  const [novaTarefa, setNovaTarefa] = useState("");
  if (!estado) return <Carregando />;

  const hoje = hojeISO();
  const acomp = Object.values(estado.acompanhamentos);
  const ativos = acomp.filter((a) => !["desistiu", "nao-aprovado"].includes(a.status));
  const inscritos = acomp.filter((a) => ["inscrito", "pago", "prova-feita", "aprovado", "espera"].includes(a.status)).length;
  const eventos = todosEventos(estado);
  const prox30 = eventos.filter((e) => e.data >= hoje && diasAte(e.data) <= 30).length;
  const custo = ativos.reduce((s, a) => s + custoTotal(a).total, 0);
  const estimadas = eventos.filter((e) => !e.confirmada && e.data >= hoje).length;
  const conf = conflitos(estado);

  const enemProva = eventos.find((e) => e.exameId === "enem" && e.tipo === "prova" && e.data >= hoje);
  const diasEnem = enemProva ? diasAte(enemProva.data) : null;
  const inicioAno = `${new Date().getFullYear()}-01-01`;
  const pctAno = enemProva ? Math.round(((diasAte(inicioAno) * -1) / ((diasAte(inicioAno) * -1) + (diasEnem ?? 0))) * 100) : 0;

  const enemSims = estado.simulados.filter((s) => s.tipo === "enem" && s.enem).sort((a, b) => b.data.localeCompare(a.data));
  const satSims = estado.simulados.filter((s) => s.tipo === "sat").sort((a, b) => b.data.localeCompare(a.data));
  const ultEnem = enemSims[0]?.enem ? mediaEnem(enemSims[0].enem) : null;
  const ultSat = satSims[0] ? totalSat(satSims[0]) : null;

  const pipeline: Status[] = ["interesse", "planejado", "inscrito", "pago", "prova-feita", "aprovado", "espera"];
  const pendentes = estado.tarefas.filter((t) => !t.feito);
  const feitas = estado.tarefas.filter((t) => t.feito);

  return (
    <>
      <PageHeader
        kicker={dataLonga(hoje)}
        titulo={estado.perfil.nome ? `Olá, ${estado.perfil.nome.split(" ")[0]}.` : "Seu ano de vestibulares"}
        sub="Tudo o que importa para entrar em engenharia ou tecnologia fora de Manaus: prazos, provas, notas de corte e custos."
      />

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-accent-soft opacity-70" />
          <div className="relative">
            <p className="text-[13px] font-semibold text-accent-text">Contagem para o Enem 2027</p>
            {diasEnem != null ? (
              <>
                <p className="font-display tnum mt-2 text-[64px] font-semibold leading-none text-ink">
                  {diasEnem}
                  <span className="ml-2 text-[20px] font-medium text-ink-3">dias</span>
                </p>
                <p className="mt-2 text-[14px] text-ink-2">
                  1º dia em {dataMedia(enemProva!.data)}
                  {!enemProva!.confirmada && <Badge className="ml-2">data estimada</Badge>}
                </p>
                <Progresso pct={pctAno} className="mt-5" />
                <p className="mt-1.5 text-[12px] text-ink-3">{pctAno}% do caminho desde 1º de janeiro</p>
              </>
            ) : (
              <p className="mt-2 text-[14px] text-ink-2">Acompanhe o Enem em Vestibulares para ver a contagem.</p>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Stat rotulo="Vestibulares ativos" valor={ativos.length} detalhe={`${inscritos} com inscrição feita`} />
          <Stat rotulo="Próximos 30 dias" valor={prox30} detalhe="prazos e provas" tom={prox30 > 0 ? "acento" : undefined} />
          <Stat rotulo="Custo previsto" valor={dinheiro(custo)} detalhe="taxas + viagens (R$)" />
          <Stat rotulo="Último simulado" valor={ultEnem != null ? numero(ultEnem, 0) : ultSat ?? "—"} detalhe={ultEnem != null ? "média Enem" : ultSat ? "SAT" : "registre em Simulados"} />
        </div>
      </div>

      {conf.length > 0 && (
        <div className="mt-4">
          <Aviso tom="alerta" icone={<IconAlert size={16} />}>
            <strong>Possível conflito de datas:</strong>{" "}
            {conf.slice(0, 3).map((c, i) => (
              <span key={c.data}>
                {i > 0 && "; "}
                {dataMedia(c.data)}: {c.eventos.map((e) => e.exameNome).join(" × ")}
              </span>
            ))}
            {conf.length > 3 && ` e mais ${conf.length - 3}`}. Datas estimadas podem mudar. Confirme quando os editais saírem.
          </Aviso>
        </div>
      )}

      <InscricoesAbertas estado={estado} />

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader
            titulo="Próximos prazos"
            sub={estimadas > 0 ? `${estimadas} datas ainda são estimadas. Confirme quando sair o edital.` : "Todas as datas confirmadas."}
            acao={<Link href="/calendario" className="text-[13px] font-medium text-accent-text hover:underline">Ver calendário</Link>}
          />
          {proximosEventos(estado, 8).length === 0 ? (
            <Vazio titulo="Nada por aqui" texto="Acompanhe vestibulares para preencher seus prazos." />
          ) : (
            <div className="-mx-2">{proximosEventos(estado, 8).map((ev) => <EventoLinha key={ev.id} ev={ev} />)}</div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader titulo="Tarefas" sub={`${pendentes.length} pendentes`} />
            <form
              className="mb-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const texto = novaTarefa.trim();
                if (!texto) return;
                atualizar((s) => void s.tarefas.unshift({ id: uid("t"), texto, feito: false }));
                setNovaTarefa("");
              }}
            >
              <Input value={novaTarefa} onChange={(e) => setNovaTarefa(e.target.value)} placeholder="Nova tarefa…" aria-label="Nova tarefa" />
              <Button type="submit" variante="primario" aria-label="Adicionar tarefa"><IconPlus /></Button>
            </form>
            <ul>
              {[...pendentes, ...feitas.slice(0, 3)].map((t) => (
                <li key={t.id} className="group flex items-start justify-between gap-2">
                  <Checkbox
                    checked={t.feito}
                    riscado
                    onChange={(v) => atualizar((s) => { const x = s.tarefas.find((y) => y.id === t.id); if (x) x.feito = v; })}
                    label={t.texto}
                  />
                  <button
                    type="button"
                    aria-label="Remover tarefa"
                    onClick={() => atualizar((s) => { s.tarefas = s.tarefas.filter((y) => y.id !== t.id); })}
                    className="mt-1 rounded p-1 text-ink-3 opacity-0 transition hover:text-danger group-hover:opacity-100 focus:opacity-100"
                  >
                    <IconTrash size={15} />
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader titulo="Funil" sub="Onde cada vestibular está" acao={<Link href="/vestibulares" className="text-[13px] font-medium text-accent-text hover:underline">Gerenciar</Link>} />
            <div className="space-y-2">
              {pipeline.map((st) => {
                const lista = acomp.filter((a) => a.status === st);
                if (!lista.length) return null;
                return (
                  <div key={st} className="flex items-center gap-3">
                    <span className="w-28 shrink-0 text-[13px] text-ink-2">{STATUS[st].rotulo}</span>
                    <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                      {lista.map((a) => (
                        <Link key={a.exameId} href={`/vestibulares/?id=${a.exameId}`}>
                          <Badge tom={STATUS[st].tom}>{exameDe(estado, a.exameId)?.nome ?? a.exameId}</Badge>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Link href="/sisu" className="group">
          <Card className="h-full transition group-hover:border-line-strong">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text"><IconTarget /></span>
              <div>
                <p className="font-display text-[16px] font-semibold">Simulador Sisu com dados oficiais</p>
                <p className="mt-1 text-[14px] text-ink-2">
                  1.800+ cursos de engenharia e tecnologia, com pesos oficiais, notas de corte, vagas e inscritos de 2019 a 2026.
                </p>
              </div>
            </div>
          </Card>
        </Link>
        <Link href="/simulados" className="group">
          <Card className="h-full transition group-hover:border-line-strong">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-soft text-info"><IconChart /></span>
              <div>
                <p className="font-display text-[16px] font-semibold">Evolução nos simulados</p>
                <p className="mt-1 text-[14px] text-ink-2">
                  {enemSims.length + satSims.length > 0
                    ? `${enemSims.length} simulados Enem e ${satSims.length} SAT registrados. Veja a evolução por área.`
                    : "Registre seus simulados de Enem e SAT para acompanhar a evolução e usar a nota no Sisu."}
                </p>
              </div>
            </div>
          </Card>
        </Link>
      </div>
    </>
  );
}

function InscricoesAbertas({ estado }: { estado: AppState }) {
  const abertas = [...EXAMES, ...estado.examesCustom]
    .map((e) => ({ e, sit: situacao(janelasDe(e, estado.acompanhamentos[e.id])) }))
    .filter((x) => x.sit.tipo === "aberta")
    .sort((a, b) => (a.sit.janela?.fim ?? "").localeCompare(b.sit.janela?.fim ?? ""));
  if (!abertas.length) return null;
  const alvo = (id: string) => INSTITUICOES.find((i) => i.exames?.includes(id) && !["sisu", "enem", "prouni", "fies"].includes(id))?.id ?? id;
  return (
    <Card className="mt-4">
      <CardHeader
        titulo={`Inscrições abertas agora (${abertas.length})`}
        sub="Calculado pelas datas publicadas. Confirme sempre no site oficial."
        acao={<Link href="/inscricoes" className="text-[13px] font-medium text-accent-text hover:underline">Ver todas</Link>}
      />
      <ul className="flex flex-wrap gap-2">
        {abertas.map(({ e, sit }) => (
          <li key={e.id}>
            <Link href={`/inscricoes/?f=${alvo(e.id)}`} className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 py-2 text-[13.5px] transition hover:border-line-strong">
              <span className="font-medium text-ink">{e.nome}</span>
              <Badge tom={sit.tom}>{sit.detalhe ?? sit.rotulo}</Badge>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
