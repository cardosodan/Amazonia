"use client";

import { EXAMES } from "@/data/exames";
import { FORA_DO_SISU } from "@/data/foraSisu";
import { janelasDe } from "@/lib/inscricoes";
import { compromissos } from "@/lib/avisos";
import { inscricaoFeita, totalFeitas } from "@/lib/feitas";
import { SO_ACOMPANHADOS } from "@/lib/janeiro";

import Link from "next/link";
import { useState } from "react";
import { atualizar, useEstado } from "@/lib/store";
import { STATUS, conflitos, exameDe, mediaEnem, mostraTaxa, todosEventos, totalSat } from "@/lib/dominio";
import { dataCurta, dataLonga, dataMedia, diasAte, dinheiro, fechou, hojeISO, numero, relativo, uid } from "@/lib/format";
import type { AppState, Status } from "@/lib/types";
import { ProximosEventos } from "../ProximosEventos";
import { PrimeirosPassos } from "../PrimeirosPassos";
import { InstalarConvite } from "../InstalarApp";
import { BotaoInscrito } from "../BotaoInscrito";
import { CartaoInscricao, VIZINHO } from "../CartaoInscricao";
import { DetalheExame } from "../DetalheExame";
import { ItemExpansivel } from "../ItemExpansivel";
import { JaneiroDecisivo } from "../JaneiroDecisivo";
import { avisar } from "../Toasts";
import { fazerBackup } from "@/lib/backup";

/** Não aceitam o Enem 2026: só aparecem para quem acompanha. */
const SEM_ENEM_2026 = new Set(FORA_DO_SISU.filter((p) => !p.aceita2026).map((p) => p.exame));

function saudacao() {
  const h = new Date().getHours();
  return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}
import { IconAlert, IconChart, IconPlus, IconTarget, IconTrash } from "../icons";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, Checkbox, Contador, Input, PageHeader, Stat, cx } from "../ui";

export function Painel() {
  const estado = useEstado();
  const [novaTarefa, setNovaTarefa] = useState("");
  const [dataTarefa, setDataTarefa] = useState("");
  /** Vestibular aberto no funil. */
  const [funil, setFunil] = useState<string | null>(null);
  if (!estado) return <Carregando />;

  const hoje = hojeISO();
  // os que saíram do site continuam salvos no aparelho, mas não aparecem
  const acomp = Object.values(estado.acompanhamentos).filter((a) => exameDe(estado, a.exameId));
  const ativos = acomp.filter((a) => !["desistiu", "nao-aprovado"].includes(a.status));
  const inscritos = totalFeitas(estado);
  const eventos = todosEventos(estado);
  // prazos, provas e tarefas com data (o mesmo que entra nos avisos)
  const prox30 = compromissos(estado, hoje).filter((c) => c.data >= hoje && !c.marco?.feito && diasAte(c.data) <= 30).length;
  const taxas = ativos.filter((a) => mostraTaxa(exameDe(estado, a.exameId))).reduce((s, a) => s + (a.taxa ?? 0), 0);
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
      <InstalarConvite estado={estado} />
      <JaneiroDecisivo estado={estado} />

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
                  <div className="h-2 w-full overflow-hidden rounded-full bg-black/15" role="progressbar" aria-label="Quanto já passou do ano" aria-valuenow={pctAno} aria-valuemin={0} aria-valuemax={100}>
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
          <Stat rotulo="Vestibulares ativos" valor={<Contador valor={ativos.length} />} detalhe={`${inscritos} ${inscritos === 1 ? "inscrição feita" : "inscrições feitas"}`} />
          <Stat rotulo="Próximos 30 dias" valor={<Contador valor={prox30} />} detalhe="prazos, provas e tarefas" tom={prox30 > 0 ? "acento" : undefined} />
          <Stat rotulo="Taxas de inscrição" valor={dinheiro(taxas)} detalhe="dos que você acompanha e pode fazer em Manaus ou online" />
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

      {lembrarBackup && (estado.boasVindasOculta || diasSemBackup != null) && (
        <div className="mt-4">
          <Aviso tom="info">
            {diasSemBackup == null ? "Você ainda não fez backup dos seus dados." : `Seu último backup foi há ${diasSemBackup} dias.`}{" "}
            Se trocar de celular ou limpar o navegador, perde tudo. <button type="button" onClick={() => { fazerBackup(); avisar("Backup baixado. Guarde o arquivo em um lugar seguro."); }} className="font-semibold underline">Fazer backup agora</button>
          </Aviso>
        </div>
      )}

      {estado.boasVindasOculta && !estado.avisos.push.ativo && !estado.avisos.hashCalendario && (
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
                    aria-label={`Apagar a tarefa: ${t.texto}`}
                    onClick={() => {
                      atualizar((s) => { s.tarefas = s.tarefas.filter((y) => y.id !== t.id); });
                      avisar("Tarefa apagada", "info", () => atualizar((s) => { if (!s.tarefas.some((y) => y.id === t.id)) s.tarefas.unshift(t); }));
                    }}
                    className="-mr-1.5 grid size-9 shrink-0 place-items-center rounded-full text-ink-3 opacity-0 transition hover:bg-surface-2 hover:text-danger focus:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
                  >
                    <IconTrash size={15} />
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader titulo="Funil" sub="Onde cada vestibular está" acao={<Link href="/vestibulares" className="toque text-[13px] font-medium text-accent-text hover:underline">Gerenciar</Link>} />
            <div className="space-y-2">
              {pipeline.map((st) => {
                const lista = acomp.filter((a) => a.status === st);
                if (!lista.length) return null;
                return (
                  <div key={st} className="flex flex-wrap items-start gap-x-3">
                    <span className="mt-0.5 w-24 shrink-0 text-[13px] text-ink-2 sm:w-28">{STATUS[st].rotulo}</span>
                    <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                      {lista.map((a) => (
                        <button key={a.exameId} id={`funil-${a.exameId}`} type="button" aria-expanded={funil === a.exameId} onClick={() => setFunil(funil === a.exameId ? null : a.exameId)} className="min-h-7 min-w-0 max-w-full rounded-full focus-visible:outline-2 focus-visible:outline-accent">
                          <Badge tom={STATUS[st].tom} className={cx("max-w-full truncate", funil === a.exameId && "ring-2 ring-accent")}>{exameDe(estado, a.exameId)?.nome ?? a.exameId}</Badge>
                        </button>
                      ))}
                    </div>
                    {lista.some((a) => a.exameId === funil) && (
                      <div className="mb-1 mt-2 w-full rounded-2xl border border-accent/60 bg-surface p-4">
                        <DetalheExame key={funil} estado={estado} exameId={funil!} nome={exameDe(estado, funil!)?.nome ?? ""} onFechar={() => { document.getElementById(`funil-${funil}`)?.focus({ preventScroll: true }); setFunil(null); }} />
                      </div>
                    )}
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

/** Inscrições em aberto que faltam fazer, pelo prazo, e as que abrem nos próximos 60 dias. */
function InscricoesAbertas({ estado }: { estado: AppState }) {
  const [tudo, setTudo] = useState(false);
  const [aberto, setAberto] = useState<string | null>(null);
  const hoje = hojeISO();
  const itens = [...EXAMES, ...estado.examesCustom]
    .filter((e) => estado.acompanhamentos[e.id] || !(SO_ACOMPANHADOS.includes(e.id) || SEM_ENEM_2026.has(e.id)))
    .flatMap((e) => janelasDe(e, estado.acompanhamentos[e.id]).map((j) => ({ e, j })))
    .filter(({ j }) => !fechou(j) && diasAte(j.ini ?? j.fim) <= 60)
    .map(({ e, j }) => {
      const primeiro = e.nome.split(/[\s(]/)[0].toLowerCase();
      return {
        e, j,
        aberta: j.ini ? j.ini <= hoje : j.confirmada,
        feita: inscricaoFeita(estado, e.id, j.ciclo),
        nome: j.ciclo.toLowerCase().includes(primeiro) ? j.ciclo : `${e.nome} · ${j.ciclo}`,
      };
    });
  const abertas = itens.filter((i) => i.aberta && !i.feita).sort((a, b) => a.j.fim.localeCompare(b.j.fim));
  const breve = itens.filter((i) => !i.aberta && !i.feita).sort((a, b) => (a.j.ini ?? a.j.fim).localeCompare(b.j.ini ?? b.j.fim));
  const feitas = itens.filter((i) => i.feita);
  if (!itens.length) return null;
  const fila = [...abertas, ...breve];
  const LIMITE = 6;
  return (
    <Card className="mt-4">
      <CardHeader
        titulo="Inscrições para fazer"
        sub={`${abertas.length ? `${abertas.length} aberta${abertas.length > 1 ? "s" : ""} agora. ` : ""}Já se inscreveu? Marque, e os avisos dela param.`}
        acao={<Link href="/inscricoes" className="toque text-[13px] font-medium text-accent-text hover:underline">Ver todas</Link>}
      />
      {fila.length === 0 && <p className="text-[14px] text-ink-2">Você já fez todas as que estão abertas.</p>}
      <ul className="grid items-start gap-2 md:grid-cols-2 xl:grid-cols-3">
        {fila.slice(0, tudo ? undefined : LIMITE).map(({ e, j, aberta, nome }) => {
          const resta = diasAte(j.fim);
          const abreEm = diasAte(j.ini ?? j.fim);
          return (
            <CartaoInscricao
              key={`${e.id}-${j.ciclo}`}
              exameId={e.id}
              ciclo={j.ciclo}
              nome={e.nome}
              aberto={aberto === `${e.id}-${j.ciclo}`}
              onAlternar={(a) => setAberto(a ? `${e.id}-${j.ciclo}` : null)}
              className={cx("border-line bg-surface-2/60", aberto && VIZINHO)}
              rodape={(
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1.5">
                    <Badge tom={!aberta ? "info" : resta <= 5 ? "perigo" : "sucesso"}>
                      {!aberta ? (abreEm === 1 ? "Abre amanhã" : `Abre em ${abreEm} dias`) : resta === 0 ? "Fecha hoje" : resta === 1 ? "Fecha amanhã" : `Faltam ${resta} dias`}
                    </Badge>
                    {!j.confirmada && <Badge tom="alerta">estimada</Badge>}
                  </span>
                  {aberta && <BotaoInscrito exameId={e.id} ciclo={j.ciclo} nome={e.nome} curto />}
                </div>
              )}
            >
              <span className="font-display block text-[15.5px] font-bold leading-snug">{nome}</span>
              <span className="tnum mt-0.5 block text-[12.5px] text-ink-3">{aberta ? `Fecha em ${dataCurta(j.fim)}` : `${dataCurta(j.ini ?? j.fim)} – ${dataCurta(j.fim)}`}{j.obs ? ` · ${j.obs}` : ""}</span>
            </CartaoInscricao>
          );
        })}
      </ul>
      {fila.length > LIMITE && (
        <Button tamanho="sm" variante="fantasma" className="mt-2" onClick={() => setTudo(!tudo)}>{tudo ? "Mostrar menos" : `Mostrar mais (${fila.length - LIMITE})`}</Button>
      )}
      {feitas.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <p className="mb-1 text-[12.5px] font-semibold uppercase tracking-wide text-ink-3">Já fiz ({feitas.length})</p>
          <ul className="divide-y divide-line">
            {feitas.map(({ e, j, nome }) => (
              <ItemExpansivel key={`${e.id}-${j.ciclo}`} alvo={{ exameId: e.id, ciclo: j.ciclo }} href="/inscricoes/" nome={nome} titulo={nome} className="flex items-center justify-between gap-3 py-2" classeBotao="min-w-0 text-[14px] text-ink-2">
                {(clicavel) => <>{clicavel}<BotaoInscrito exameId={e.id} ciclo={j.ciclo} nome={e.nome} curto /></>}
              </ItemExpansivel>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
