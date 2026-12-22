"use client";

import { EXAMES } from "@/data/exames";
import { INSTITUICOES } from "@/data/instituicoes";
import { janelasDe, situacao } from "@/lib/inscricoes";

import Link from "next/link";
import { useState } from "react";
import { atualizar, useEstado } from "@/lib/store";
import { STATUS, conflitos, exameDe, mediaEnem, todosEventos, totalSat } from "@/lib/dominio";
import { dataCurta, dataLonga, dataMedia, diasAte, dinheiro, hojeISO, numero, relativo, uid } from "@/lib/format";
import type { AppState, Status } from "@/lib/types";
import { ProximosEventos } from "../ProximosEventos";
import { PrimeirosPassos } from "../PrimeirosPassos";
import { avisar } from "../Toasts";

function saudacao() {
  const h = new Date().getHours();
  return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}
import { IconAlert, IconChart, IconPlus, IconTarget, IconTrash } from "../icons";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, Checkbox, Contador, Input, PageHeader, Stat } from "../ui";

export function Painel() {
  const estado = useEstado();
  const [novaTarefa, setNovaTarefa] = useState("");
  const [dataTarefa, setDataTarefa] = useState("");
  if (!estado) return <Carregando />;

  const hoje = hojeISO();
  const acomp = Object.values(estado.acompanhamentos);
  const ativos = acomp.filter((a) => !["desistiu", "nao-aprovado"].includes(a.status));
  const inscritos = acomp.filter((a) => ["inscrito", "pago", "prova-feita", "aprovado", "espera"].includes(a.status)).length;
  const eventos = todosEventos(estado);
  const prox30 = eventos.filter((e) => e.data >= hoje && diasAte(e.data) <= 30).length;
  const taxas = ativos.reduce((s, a) => s + (a.taxa ?? 0), 0);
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
  const temDados = estado.simulados.length > 0 || acomp.some((a) => a.status !== "planejado" && a.status !== "interesse") || estado.sisu.favoritos.length > 0;
  const diasSemBackup = estado.ultimoBackup ? -diasAte(estado.ultimoBackup) : null;
  const lembrarBackup = temDados && (diasSemBackup == null || diasSemBackup >= 21);
  const feitas = estado.tarefas.filter((t) => t.feito);
  const comData = pendentes.filter((t) => t.data).length;

  return (
    <>
      <PageHeader
        kicker={dataLonga(hoje)}
        titulo={estado.perfil.nome ? `${saudacao()}, ${estado.perfil.nome.split(" ")[0]}.` : "Seu ano de vestibulares"}
        sub="Tudo o que importa para entrar em engenharia ou tecnologia fora de Manaus: prazos, provas, notas de corte e valores das inscrições."
      />

      <PrimeirosPassos estado={estado} />

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card tom="verde" className="relative overflow-hidden">
          <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none absolute -right-10 -top-10 size-56 opacity-25 gira">
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} x="96" y="8" width="8" height="64" rx="4" fill="currentColor" transform={`rotate(${i * 30} 100 100)`} />
            ))}
          </svg>
          <div className="relative flex h-full flex-col">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] opacity-70">Contagem para o Enem 2027</p>
            {diasEnem != null ? (
              <>
                <p className="font-display tnum mt-4 text-[84px] font-extrabold leading-[0.85] tracking-[-0.05em] md:text-[104px]">
                  <Contador valor={diasEnem} />
                  <span className="ml-2 text-[22px] font-bold tracking-tight">dias</span>
                </p>
                <p className="mt-3 text-[14px] font-medium">
                  1º dia em {dataMedia(enemProva!.data)}
                  {!enemProva!.confirmada && <span className="ml-2 rounded-full bg-black/10 px-2 py-0.5 text-[12px]">data estimada</span>}
                </p>
                <div className="mt-auto pt-6">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-black/15" role="progressbar" aria-valuenow={pctAno} aria-valuemin={0} aria-valuemax={100}>
                    <div className="cresce h-full rounded-full bg-accent-ink" style={{ width: `${pctAno}%` }} />
                  </div>
                  <p className="mt-1.5 text-[12px] font-medium opacity-70">{pctAno}% do caminho desde 1º de janeiro</p>
                </div>
              </>
            ) : (
              <p className="mt-2 text-[14px]">Acompanhe o Enem em Vestibulares para ver a contagem.</p>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Stat rotulo="Vestibulares ativos" valor={<Contador valor={ativos.length} />} detalhe={`${inscritos} com inscrição feita`} />
          <Stat rotulo="Próximos 30 dias" valor={<Contador valor={prox30} />} detalhe="prazos e provas" tom={prox30 > 0 ? "acento" : undefined} />
          <Stat rotulo="Taxas de inscrição" valor={dinheiro(taxas)} detalhe="soma dos que você acompanha" />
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

      {lembrarBackup && (
        <div className="mt-4">
          <Aviso tom="info">
            {diasSemBackup == null ? "Você ainda não fez backup dos seus dados." : `Seu último backup foi há ${diasSemBackup} dias.`}{" "}
            Se trocar de celular ou limpar o navegador, perde tudo. <Link href="/ajustes" className="font-semibold underline">Fazer backup agora</Link>
          </Aviso>
        </div>
      )}

      {!estado.avisos.push.ativo && !estado.avisos.hashCalendario && (
        <div className="mt-4">
          <Aviso tom="acento">
            Quer ser lembrado dos prazos? <Link href="/avisos" className="font-semibold underline">Ligue os avisos</Link> no celular ou no seu Google Agenda.
          </Aviso>
        </div>
      )}

      <InscricoesAbertas estado={estado} />

      <ProximosEventos estado={estado} />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader
              titulo="Tarefas"
              sub={pendentes.length === 0 ? "Tudo em dia" : `${pendentes.length} pendente${pendentes.length > 1 ? "s" : ""}${comData ? ` · ${comData} com data (entram nos avisos)` : ""}`}
            />
            <form
              className="mb-2 grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_10.5rem_auto]"
              onSubmit={(e) => {
                e.preventDefault();
                const texto = novaTarefa.trim();
                if (!texto) return;
                atualizar((s) => void s.tarefas.unshift({ id: uid("t"), texto, feito: false, ...(dataTarefa ? { data: dataTarefa } : {}) }));
                setNovaTarefa("");
                setDataTarefa("");
                avisar(dataTarefa ? `Tarefa para ${dataCurta(dataTarefa)} adicionada` : "Tarefa adicionada");
              }}
            >
              <Input value={novaTarefa} onChange={(e) => setNovaTarefa(e.target.value)} placeholder="Nova tarefa…" aria-label="Nova tarefa" className="min-w-0" />
              <Input type="date" value={dataTarefa} min={hoje} onChange={(e) => setDataTarefa(e.target.value)} aria-label="Data da tarefa (opcional)" title="Data (opcional)" className="order-3 col-span-2 text-[13.5px] sm:order-none sm:col-span-1" />
              <Button type="submit" variante="primario" aria-label="Adicionar tarefa"><IconPlus /></Button>
            </form>
            <ul>
              {[...pendentes.sort((a, b) => (a.data ?? "9999").localeCompare(b.data ?? "9999")), ...feitas.slice(0, 3)].map((t) => (
                <li key={t.id} className="group flex items-start justify-between gap-2">
                  <Checkbox
                    checked={t.feito}
                    riscado
                    onChange={(v) => {
                      atualizar((s) => { const x = s.tarefas.find((y) => y.id === t.id); if (x) x.feito = v; });
                      if (v) avisar("Tarefa concluída");
                    }}
                    label={
                      <>
                        {t.texto}
                        {t.data && !t.feito && (
                          <Badge tom={diasAte(t.data) < 0 ? "perigo" : diasAte(t.data) <= 7 ? "alerta" : "neutro"} className="ml-2 align-middle !text-[11px]">
                            {diasAte(t.data) < 0 ? `atrasada · ${dataCurta(t.data)}` : `${dataCurta(t.data)} · ${relativo(t.data)}`}
                          </Badge>
                        )}
                      </>
                    }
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
                  <div key={st} className="flex items-start gap-3">
                    <span className="mt-0.5 w-24 shrink-0 text-[13px] text-ink-2 sm:w-28">{STATUS[st].rotulo}</span>
                    <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                      {lista.map((a) => (
                        <Link key={a.exameId} href={`/vestibulares/?id=${a.exameId}`} className="min-w-0 max-w-full">
                          <Badge tom={STATUS[st].tom} className="max-w-full truncate">{exameDe(estado, a.exameId)?.nome ?? a.exameId}</Badge>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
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
