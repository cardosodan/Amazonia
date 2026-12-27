"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { enderecoCom, useFiltro } from "@/lib/filtroUrl";
import { limparNegativas } from "@/lib/feitas";
import { atualizar, useEstado } from "@/lib/store";
import { CATEGORIAS, EXAMES } from "@/data/exames";
import { criarAcompanhamento } from "@/data/inicial";
import { PROVA_ROTULO, STATUS, TIPOS_EVENTO, corDoExame, exameDe, mostraTaxa, progressoChecklist } from "@/lib/dominio";
import { dataCurta, dinheiro, hojeISO, normalizar, relativo, uid } from "@/lib/format";
import type { Acompanhamento, AppState, Categoria, Exame, Status, TipoEvento } from "@/lib/types";
import { INSTITUICOES } from "@/data/instituicoes";
import { AntesDePagar } from "../AntesDePagar";
import { Bolsas } from "../Bolsas";
import { IconCheck, IconExternal, IconPlus, IconSearch, IconStar, IconTrash } from "../icons";
import { avisar } from "../Toasts";
import { soltarConfete } from "@/lib/confete";
import {
  Aviso, Badge, Button, Card, Carregando, Checkbox, Chip, Field, Input, LinkButton, NumberInput, PageHeader, Painel, Progresso, Segmented, Select, Textarea, Vazio, cx,
} from "../ui";

type Aba = "meus" | "catalogo";

export function Vestibulares() {
  const estado = useEstado();
  const router = useRouter();
  const params = useSearchParams();
  const selecionado = params.get("id");
  const [aba, setAba] = useFiltro<Aba>("aba", "meus", ["meus", "catalogo"]);
  const [busca, setBusca] = useFiltro<string>("q", "");
  const [cat, setCat] = useFiltro<Categoria | "todas">("cat", "todas", ["todas", ...(Object.keys(CATEGORIAS) as Categoria[])]);
  const [novo, setNovo] = useState(false);

  const abrir = useCallback((id: string | null) => {
    router.replace(enderecoCom("id", id), { scroll: false });
  }, [router]);

  const todos = useMemo(() => (estado ? [...EXAMES, ...estado.examesCustom] : EXAMES), [estado]);

  if (!estado) return <Carregando />;

  const filtrar = (e: Exame) =>
    (cat === "todas" || e.categoria === cat) &&
    (!busca || normalizar(`${e.nome} ${e.instituicao} ${e.cursos.join(" ")} ${e.cidades.join(" ")}`).includes(normalizar(busca)));

  const meus = Object.values(estado.acompanhamentos)
    .map((a) => ({ a, e: exameDe(estado, a.exameId) }))
    .filter((x): x is { a: Acompanhamento; e: Exame } => !!x.e && filtrar(x.e))
    .sort((x, y) => y.a.prioridade - x.a.prioridade || x.e.nome.localeCompare(y.e.nome));
  const catalogo = todos.filter(filtrar);

  const exameSel = selecionado ? exameDe(estado, selecionado) : undefined;

  return (
    <>
      <PageHeader
        kicker="Gerenciar"
        titulo="Vestibulares"
        sub="Acompanhe cada processo seletivo: status, datas, checklist, taxa e anotações. As datas vêm estimadas pelo padrão dos anos anteriores. Confirme quando sair o edital."
        acao={<Button variante="primario" onClick={() => setNovo(true)}><IconPlus size={16} /> Vestibular personalizado</Button>}
      />

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented<Aba>
          valor={aba}
          onChange={setAba}
          opcoes={[
            { valor: "meus", rotulo: `Acompanhando (${Object.keys(estado.acompanhamentos).length})` },
            { valor: "catalogo", rotulo: `Catálogo (${todos.length})` },
          ]}
        />
        <div className="relative md:w-72">
          <IconSearch size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, curso, cidade…" className="pl-9" aria-label="Buscar" />
        </div>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        <Chip ativo={cat === "todas"} onClick={() => setCat("todas")}>Todas</Chip>
        {(Object.keys(CATEGORIAS) as Categoria[]).map((c) => (
          <Chip key={c} ativo={cat === c} onClick={() => setCat(c)}>{CATEGORIAS[c]}</Chip>
        ))}
      </div>

      {aba === "meus" ? (
        meus.length === 0 ? (
          <Vazio titulo="Nenhum vestibular aqui" texto="Abra o catálogo e acompanhe os processos que te interessam." acao={<Button onClick={() => setAba("catalogo")}>Abrir catálogo</Button>} />
        ) : (
          <div className="cascata grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {meus.map(({ a, e }) => <CartaoAcompanhado key={a.exameId} a={a} e={e} onAbrir={() => abrir(a.exameId)} />)}
          </div>
        )
      ) : (
        <div className="cascata grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {catalogo.map((e) => {
            const acompanhando = !!estado.acompanhamentos[e.id];
            return (
              <Card key={e.id} className="levanta flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display truncate text-[16px] font-semibold">{e.nome}</p>
                    <p className="truncate text-[13px] text-ink-3">{e.cidades.join(" · ")}</p>
                  </div>
                  <span className="mt-1 size-2.5 shrink-0 rounded-full" style={{ background: corDoExame(e.id) }} />
                </div>
                <p className="mt-2 line-clamp-3 flex-1 text-[13.5px] text-ink-2">{e.resumo}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {e.ingresso.slice(0, 3).map((i) => <Badge key={i} className="max-w-full !whitespace-normal">{i}</Badge>)}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button tamanho="sm" onClick={() => abrir(e.id)}>Detalhes</Button>
                  {acompanhando ? (
                    <Badge tom="acento" className="h-8 px-3"><IconCheck size={14} /> Acompanhando</Badge>
                  ) : (
                    <Button tamanho="sm" variante="primario" onClick={() => atualizar((s) => { s.acompanhamentos[e.id] = criarAcompanhamento(e, "interesse"); })}>
                      <IconPlus size={14} /> Acompanhar
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Painel aberto={!!exameSel} onFechar={() => abrir(null)} titulo={exameSel?.nome ?? ""}>
        {exameSel && <Detalhe estado={estado} exame={exameSel} onFechar={() => abrir(null)} />}
      </Painel>

      <Painel aberto={novo} onFechar={() => setNovo(false)} titulo="Novo vestibular personalizado" largura="max-w-lg">
        <NovoExame onCriado={(id) => { setNovo(false); setAba("meus"); abrir(id); }} />
      </Painel>
    </>
  );
}

function CartaoAcompanhado({ a, e, onAbrir }: { a: Acompanhamento; e: Exame; onAbrir: () => void }) {
  const hoje = hojeISO();
  const prox = [...a.eventos].filter((ev) => ev.data >= hoje).sort((x, y) => x.data.localeCompare(y.data))[0];
  const prog = progressoChecklist(a);
  return (
    <button type="button" onClick={onAbrir} className="text-left">
      <Card className="h-full transition hover:border-line-strong hover:shadow-pop">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: corDoExame(e.id) }} />
            <p className="font-display truncate text-[16px] font-semibold">{e.nome}</p>
          </div>
          <Badge tom={STATUS[a.status].tom}>{STATUS[a.status].rotulo}</Badge>
        </div>
        <p className="mt-0.5 truncate pl-[18px] text-[13px] text-ink-3">{a.curso || e.cursos[0]}</p>
        <div className="mt-4 rounded-xl bg-surface-2 px-3 py-2.5">
          {prox ? (
            <>
              <p className="text-[12px] text-ink-3">Próximo: {TIPOS_EVENTO[prox.tipo].rotulo.toLowerCase()}</p>
              <p className="truncate text-[14px] font-medium text-ink">{prox.titulo}</p>
              <p className="tnum text-[12.5px] text-ink-2">
                {dataCurta(prox.data)} · {relativo(prox.data)}
                {!prox.confirmada && <span className="text-ink-3"> · estimada</span>}
              </p>
            </>
          ) : (
            <p className="text-[13px] text-ink-3">Sem datas futuras cadastradas</p>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between text-[12.5px] text-ink-3">
          <span>Checklist {prog.feitos}/{prog.total}</span>
          <span className="tnum">{!mostraTaxa(e) ? "prova fora de Manaus" : a.taxa ? dinheiro(a.taxa) : a.taxa === 0 ? "gratuita" : "taxa —"}</span>
        </div>
        <Progresso pct={prog.pct} rotulo={`Checklist de ${e.nome}`} className="mt-1.5" />
        <div className="mt-3 flex gap-0.5 text-warn" aria-label={`Prioridade ${a.prioridade} de 3`}>
          {[1, 2, 3].map((n) => <IconStar key={n} size={14} filled={n <= a.prioridade} className={n <= a.prioridade ? "" : "text-line-strong"} />)}
        </div>
      </Card>
    </button>
  );
}

function Secao({ titulo, children, acao }: { titulo: string; children: React.ReactNode; acao?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-display text-[15px] font-semibold">{titulo}</h3>
        {acao}
      </div>
      {children}
    </section>
  );
}

function Detalhe({ estado, exame, onFechar }: { estado: AppState; exame: Exame; onFechar: () => void }) {
  const a = estado.acompanhamentos[exame.id];
  const [novoItem, setNovoItem] = useState("");
  const mod = (fn: (x: Acompanhamento) => void) =>
    atualizar((s) => { const x = s.acompanhamentos[exame.id]; if (x) fn(x); });

  const info = (
    <Secao titulo="Sobre" acao={<LinkButton href={exame.site} className="h-8 px-2.5 text-[13px]"><IconExternal size={14} /> Site oficial</LinkButton>}>
      <p className="text-[14px] text-ink-2">{exame.resumo}</p>
      <dl className="mt-3 grid gap-3 text-[13.5px] sm:grid-cols-2">
        <div><dt className="font-medium text-ink-3">Formato</dt><dd className="mt-0.5 text-ink">{exame.formato}</dd></div>
        <div><dt className="font-medium text-ink-3">Onde</dt><dd className="mt-0.5 text-ink">{exame.cidades.join(" · ")}</dd>{exame.prova && <dd className="mt-1"><Badge tom={exame.prova === "manaus" ? "sucesso" : exame.prova === "online" ? "info" : "neutro"}>{PROVA_ROTULO[exame.prova]}</Badge></dd>}</div>
        <div><dt className="font-medium text-ink-3">Formas de ingresso</dt><dd className="mt-1 flex flex-wrap gap-1">{exame.ingresso.map((i) => <Badge key={i} className="max-w-full !whitespace-normal">{i}</Badge>)}</dd></div>
        {mostraTaxa(exame) && <div>
          <dt className="font-medium text-ink-3">Taxa (referência)</dt>
          <dd className="mt-0.5 tnum text-ink">{exame.taxa != null ? (exame.taxa === 0 ? "Gratuita" : `≈ ${dinheiro(exame.taxa, exame.moeda)}`) : "—"}</dd>
          {exame.taxaObs && <dd className="text-[12.5px] text-ink-3">{exame.taxaObs}</dd>}
        </div>}
      </dl>
      <div className="mt-3">
        <p className="text-[13.5px] font-medium text-ink-3">Cursos de tecnologia/engenharia</p>
        <div className="mt-1 flex flex-wrap gap-1">{exame.cursos.map((c) => <Badge key={c} tom="acento" className="max-w-full !whitespace-normal">{c}</Badge>)}</div>
      </div>
      <AntesDePagar exame={exame} className="mt-3" />
      <Bolsas id={INSTITUICOES.find((i) => i.exames?.includes(exame.id))?.id} estado={estado} className="mt-3" />
      {exame.periodo.length > 0 && (
        <div className="mt-3">
          <p className="text-[13.5px] font-medium text-ink-3">Período típico</p>
          <ul className="mt-1 grid gap-1 text-[13.5px] sm:grid-cols-2">
            {exame.periodo.map((p) => <li key={p.etapa}><span className="text-ink">{p.etapa}:</span> <span className="text-ink-2">{p.quando}</span></li>)}
          </ul>
        </div>
      )}
      {exame.dicas.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {exame.dicas.map((d) => <li key={d} className="flex gap-2 text-[13.5px] text-ink-2"><span className="text-accent">•</span>{d}</li>)}
        </ul>
      )}
    </Secao>
  );

  if (!a) {
    return (
      <div className="space-y-4">
        {info}
        <Button variante="primario" className="w-full" onClick={() => { atualizar((s) => { s.acompanhamentos[exame.id] = criarAcompanhamento(exame, "interesse"); }); avisar(`${exame.nome} adicionado aos seus vestibulares`); }}>
          <IconPlus size={16} /> Acompanhar este vestibular
        </Button>
      </div>
    );
  }

  const eventosOrdenados = [...a.eventos].sort((x, y) => x.data.localeCompare(y.data));

  return (
    <div className="space-y-4">
      <Secao titulo="Meu acompanhamento">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Status">
            <Select
              value={a.status}
              onChange={(e) => {
                const novo = e.target.value as Status;
                atualizar((s) => { const x = s.acompanhamentos[exame.id]; if (x) { x.status = novo; limparNegativas(s, exame.id); } });
                if (novo === "aprovado") { soltarConfete(); avisar(`Parabéns pela aprovação em ${exame.nome}!`, "estrela"); }
                else if (novo === "inscrito") avisar("Inscrição marcada como feita");
              }}
            >
              {(Object.keys(STATUS) as Status[]).map((s) => <option key={s} value={s}>{STATUS[s].rotulo}</option>)}
            </Select>
          </Field>
          <Field label="Prioridade">
            <Select value={a.prioridade} onChange={(e) => mod((x) => { x.prioridade = Number(e.target.value) as 1 | 2 | 3; })}>
              <option value={3}>★★★ Alta</option>
              <option value={2}>★★ Média</option>
              <option value={1}>★ Baixa</option>
            </Select>
          </Field>
          <Field label="Curso pretendido">
            <Input list={`cursos-${exame.id}`} value={a.curso} placeholder={exame.cursos[0]} onChange={(e) => mod((x) => { x.curso = e.target.value; })} />
            <datalist id={`cursos-${exame.id}`}>{exame.cursos.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
        </div>
      </Secao>

      <Secao
        titulo="Datas"
        acao={
          <Button tamanho="sm" onClick={() => mod((x) => { x.eventos.push({ id: uid("ev"), tipo: "outro", titulo: "Novo evento", data: hojeISO(), confirmada: true }); })}>
            <IconPlus size={14} /> Data
          </Button>
        }
      >
        {a.eventos.some((e) => !e.confirmada) && (
          <div className="mb-3"><Aviso>Datas marcadas como <strong>estimadas</strong> seguem o padrão de anos anteriores. Quando sair o edital, corrija e marque como confirmada.</Aviso></div>
        )}
        {eventosOrdenados.length === 0 && <p className="text-[13.5px] text-ink-3">Nenhuma data cadastrada.</p>}
        <div className="space-y-2">
          {eventosOrdenados.map((ev) => (
            <div key={ev.id} className={cx("grid gap-2 rounded-xl border p-2.5 sm:grid-cols-[130px_1fr_140px_auto]", ev.confirmada ? "border-line" : "border-dashed border-line-strong")}>
              <Select aria-label="Tipo" value={ev.tipo} onChange={(e) => mod((x) => { const y = x.eventos.find((z) => z.id === ev.id); if (y) y.tipo = e.target.value as TipoEvento; })}>
                {(Object.keys(TIPOS_EVENTO) as TipoEvento[]).map((t) => <option key={t} value={t}>{TIPOS_EVENTO[t].rotulo}</option>)}
              </Select>
              <Input aria-label="Título" value={ev.titulo} onChange={(e) => mod((x) => { const y = x.eventos.find((z) => z.id === ev.id); if (y) y.titulo = e.target.value; })} />
              <Input aria-label="Data" type="date" value={ev.data} onChange={(e) => mod((x) => { const y = x.eventos.find((z) => z.id === ev.id); if (y && e.target.value) y.data = e.target.value; })} />
              <div className="flex items-center gap-1">
                <Button
                  tamanho="sm"
                  variante={ev.confirmada ? "fantasma" : "secundario"}
                  title={ev.confirmada ? "Confirmada (clique para marcar como estimada)" : "Marcar como confirmada"}
                  onClick={() => mod((x) => { const y = x.eventos.find((z) => z.id === ev.id); if (y) y.confirmada = !y.confirmada; })}
                  className={ev.confirmada ? "text-success" : ""}
                >
                  {ev.confirmada ? <><IconCheck size={14} /> Confirmada</> : "Estimada"}
                </Button>
                <Button tamanho="sm" variante="fantasma" aria-label="Remover data" onClick={() => mod((x) => { x.eventos = x.eventos.filter((z) => z.id !== ev.id); })}>
                  <IconTrash size={15} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Secao>

      <Secao titulo={`Checklist (${a.checklist.filter((c) => c.feito).length}/${a.checklist.length})`}>
        <ul>
          {a.checklist.map((c) => (
            <li key={c.id} className="group flex items-start justify-between gap-2">
              <Checkbox riscado checked={c.feito} label={c.texto} onChange={(v) => mod((x) => { const y = x.checklist.find((z) => z.id === c.id); if (y) y.feito = v; })} />
              <button type="button" aria-label="Remover item" onClick={() => mod((x) => { x.checklist = x.checklist.filter((z) => z.id !== c.id); })} className="mt-1 rounded p-1 text-ink-3 opacity-0 hover:text-danger group-hover:opacity-100 focus:opacity-100">
                <IconTrash size={15} />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const t = novoItem.trim();
            if (!t) return;
            mod((x) => { x.checklist.push({ id: uid("ck"), texto: t, feito: false }); });
            setNovoItem("");
          }}
        >
          <Input value={novoItem} onChange={(e) => setNovoItem(e.target.value)} placeholder="Novo item…" aria-label="Novo item do checklist" />
          <Button type="submit" aria-label="Adicionar item"><IconPlus size={16} /></Button>
        </form>
      </Secao>

      {mostraTaxa(exame) && <Secao titulo="Taxa de inscrição">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={`Valor${exame.moeda && exame.moeda !== "BRL" ? ` em R$ (referência: ${dinheiro(exame.taxa, exame.moeda)})` : " (R$)"}`}>
            <NumberInput value={a.taxa} onChange={(v) => mod((x) => { x.taxa = v; })} min={0} />
          </Field>
          <div className="flex items-end pb-2"><Checkbox checked={a.taxaPaga} onChange={(v) => mod((x) => { x.taxaPaga = v; })} label="Taxa paga" /></div>
        </div>
        {exame.taxaObs && <p className="mt-2 text-[12.5px] text-ink-3">{exame.taxaObs}</p>}
      </Secao>}

      <Secao titulo="Anotações">
        <Textarea value={a.notas} onChange={(e) => mod((x) => { x.notas = e.target.value; })} placeholder="Links, conteúdos que caem, login do portal do candidato (sem senha!), impressões…" />
      </Secao>

      {info}

      <Button
        variante="perigo"
        className="w-full"
        onClick={() => {
          if (!confirm(`Parar de acompanhar ${exame.nome}? Suas datas, checklist e anotações deste vestibular serão apagados.`)) return;
          atualizar((s) => {
            delete s.acompanhamentos[exame.id];
            if (exame.custom) s.examesCustom = s.examesCustom.filter((e) => e.id !== exame.id);
          });
          onFechar();
        }}
      >
        <IconTrash size={16} /> Parar de acompanhar
      </Button>
    </div>
  );
}

function NovoExame({ onCriado }: { onCriado: (id: string) => void }) {
  const [nome, setNome] = useState("");
  const [instituicao, setInstituicao] = useState("");
  const [cidade, setCidade] = useState("");
  const [categoria, setCategoria] = useState<Categoria>("privada");
  const [site, setSite] = useState("");
  const [cursos, setCursos] = useState("");
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!nome.trim()) return;
        const exame: Exame = {
          id: uid("custom"),
          nome: nome.trim(),
          instituicao: instituicao.trim() || nome.trim(),
          categoria,
          cidades: cidade.trim() ? [cidade.trim()] : [],
          resumo: "Vestibular adicionado por você.",
          formato: "—",
          ingresso: ["Vestibular próprio"],
          cursos: cursos.split(",").map((c) => c.trim()).filter(Boolean),
          periodo: [],
          dicas: [],
          site: site.trim() || "https://www.google.com/search?q=" + encodeURIComponent(nome),
          eventos: [],
          custom: true,
        };
        atualizar((s) => {
          s.examesCustom.push(exame);
          s.acompanhamentos[exame.id] = criarAcompanhamento(exame, "planejado");
        });
        onCriado(exame.id);
      }}
    >
      <Field label="Nome do vestibular"><Input required value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Vestibular UTFPR" /></Field>
      <Field label="Instituição"><Input value={instituicao} onChange={(e) => setInstituicao(e.target.value)} /></Field>
      <Field label="Cidade"><Input value={cidade} onChange={(e) => setCidade(e.target.value)} placeholder="Ex.: Curitiba – PR" /></Field>
      <Field label="Categoria">
        <Select value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)}>
          {(Object.keys(CATEGORIAS) as Categoria[]).map((c) => <option key={c} value={c}>{CATEGORIAS[c]}</option>)}
        </Select>
      </Field>
      <Field label="Cursos (separe por vírgula)"><Input value={cursos} onChange={(e) => setCursos(e.target.value)} placeholder="Engenharia de Software, Ciência da Computação" /></Field>
      <Field label="Site oficial"><Input type="url" value={site} onChange={(e) => setSite(e.target.value)} placeholder="https://" /></Field>
      <Button type="submit" variante="primario" className="w-full">Criar e acompanhar</Button>
    </form>
  );
}
