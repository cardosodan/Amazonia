"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { atualizar, useEstado } from "@/lib/store";
import { mediaEnem, totalSat } from "@/lib/dominio";
import { dataCurta, dataMedia, hojeISO, numero, uid } from "@/lib/format";
import { AREAS_NOTAS, type CursoOficial, atendeMinimos, carregarBase, comparar, corteAC, notaPonderada } from "@/lib/sisu";
import type { Acertos, AppState, NotasEnem, Simulado } from "@/lib/types";
import { notaPorAcertos, notasDeAcertos } from "@/lib/acertos";
import { GraficoLinhas } from "../charts";
import { IconPlus, IconTrash } from "../icons";
import { avisar } from "../Toasts";
import { Aviso, Button, Card, CardHeader, Carregando, Field, Input, NumberInput, PageHeader, Segmented, Select, Stat, Textarea, Vazio } from "../ui";

const VAZIO: NotasEnem = { ling: null, hum: null, nat: null, mat: null, red: null };

export function Simulados() {
  const estado = useEstado();
  const [tipo, setTipo] = useState<Simulado["tipo"]>("enem");
  const [nome, setNome] = useState("");
  const [data, setData] = useState(hojeISO());
  const [enem, setEnem] = useState<NotasEnem>(VAZIO);
  const [modoEnem, setModoEnem] = useState<"notas" | "acertos">("notas");
  const [acertos, setAcertos] = useState<Acertos>({ ling: null, hum: null, nat: null, mat: null });
  const [sat, setSat] = useState<{ ebrw: number | null; math: number | null }>({ ebrw: null, math: null });
  const [outro, setOutro] = useState<{ acertos: number | null; total: number | null }>({ acertos: null, total: null });
  const [obs, setObs] = useState("");
  if (!estado) return <Carregando />;

  const enemSims = estado.simulados.filter((s) => s.tipo === "enem" && s.enem).sort((a, b) => a.data.localeCompare(b.data));
  const satSims = estado.simulados.filter((s) => s.tipo === "sat" && s.sat).sort((a, b) => a.data.localeCompare(b.data));
  const todos = [...estado.simulados].sort((a, b) => b.data.localeCompare(a.data));

  const medias = enemSims.map((s) => mediaEnem(s.enem!)).filter((x): x is number => x != null);
  const melhor = medias.length ? Math.max(...medias) : null;
  const ultima = medias.length ? medias[medias.length - 1] : null;
  const delta = medias.length > 1 ? medias[medias.length - 1] - medias[0] : null;
  const satTot = satSims.map(totalSat).filter((x): x is number => x != null);

  const salvar = () => {
    const s: Simulado = {
      id: uid("sim"),
      data,
      tipo,
      nome: nome.trim() || (tipo === "enem" ? "Simulado Enem" : tipo === "sat" ? "Practice SAT" : "Simulado"),
      obs: obs.trim(),
      ...(tipo === "enem"
        ? modoEnem === "acertos" ? { enem: notasDeAcertos(acertos, enem.red), acertos } : { enem }
        : tipo === "sat" ? { sat } : { outro }),
    };
    atualizar((st) => { st.simulados.push(s); });
    avisar("Simulado registrado");
    setNome(""); setEnem(VAZIO); setAcertos({ ling: null, hum: null, nat: null, mat: null }); setSat({ ebrw: null, math: null }); setOutro({ acertos: null, total: null }); setObs("");
  };

  const series = [
    { nome: "Média", cor: "var(--series-1)", valores: enemSims.map((s) => mediaEnem(s.enem!)) },
    ...AREAS_NOTAS.map((a, i) => ({ nome: a.curto === "RED" ? "Redação" : a.rotulo.replace("Ciências da ", "").replace("Ciências ", ""), cor: `var(--series-${i + 2})`, valores: enemSims.map((s) => s.enem![a.chave]) })),
  ];

  return (
    <>
      <PageHeader kicker="Estudar" titulo="Simulados" sub="Registre seus simulados de Enem, SAT e vestibulares próprios para acompanhar a evolução. As notas do Enem podem ir direto para o simulador do Sisu." />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat rotulo="Simulados registrados" valor={estado.simulados.length} />
        <Stat rotulo="Melhor média Enem" valor={melhor != null ? numero(melhor, 1) : "—"} />
        <Stat rotulo="Evolução no Enem" valor={delta != null ? `${delta >= 0 ? "+" : ""}${numero(delta, 1)}` : "—"} detalhe="do 1º ao último" tom={delta != null && delta > 0 ? "acento" : undefined} />
        <Stat rotulo="Melhor SAT" valor={satTot.length ? Math.max(...satTot) : "—"} detalhe="de 1600" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader titulo="Evolução no Enem" sub={ultima != null ? `Última média: ${numero(ultima, 1)}` : "Registre pelo menos 2 simulados para ver a curva"} />
            {enemSims.length ? (
              <GraficoLinhas rotulosX={enemSims.map((s) => dataCurta(s.data))} series={series} altura={260} rotuloAcessivel="Notas dos simulados Enem por área ao longo do tempo" />
            ) : <Vazio titulo="Sem simulados Enem" texto="Registre em Novo simulado (ao lado no computador, mais abaixo no celular)." />}
          </Card>
          <CompararCurso estado={estado} sims={enemSims} />
          {satSims.length > 0 && (
            <Card>
              <CardHeader titulo="Evolução no SAT" sub="Total de 400 a 1600" />
              <GraficoLinhas
                rotulosX={satSims.map((s) => dataCurta(s.data))}
                series={[
                  { nome: "Total", cor: "var(--series-1)", valores: satSims.map(totalSat) },
                ]}
                formatar={(v) => numero(v, 0)}
                rotuloAcessivel="Total do SAT por simulado"
              />
            </Card>
          )}
        </div>

        <Card>
          <CardHeader titulo="Novo simulado" />
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); salvar(); }}>
            <Segmented<Simulado["tipo"]> valor={tipo} onChange={setTipo} opcoes={[{ valor: "enem", rotulo: "Enem" }, { valor: "sat", rotulo: "SAT" }, { valor: "outro", rotulo: "Outro" }]} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nome"><Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder={tipo === "enem" ? "Ex.: Simulado SAS #3" : tipo === "sat" ? "Practice Test 4" : "Ex.: Prova antiga Fuvest 2024"} /></Field>
              <Field label="Data"><Input type="date" value={data} onChange={(e) => setData(e.target.value)} required /></Field>
            </div>
            {tipo === "enem" && (
              <>
                <Segmented<"notas" | "acertos"> valor={modoEnem} onChange={setModoEnem} opcoes={[{ valor: "notas", rotulo: "Notas TRI" }, { valor: "acertos", rotulo: "Acertos (0–45)" }]} />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {AREAS_NOTAS.map((a) => {
                    const rot = a.rotulo.replace("Ciências da ", "").replace("Ciências ", "");
                    if (modoEnem === "acertos" && a.chave !== "red") {
                      const k = a.chave;
                      const est = notaPorAcertos(k, acertos[k]);
                      return (
                        <Field key={k} label={rot} hint={est ? `≈ nota ${numero(est.nota, 0)}` : "acertos"}>
                          <NumberInput value={acertos[k]} min={0} max={45} step={1} onChange={(v) => setAcertos((x) => ({ ...x, [k]: v == null ? null : Math.max(0, Math.min(45, Math.round(v))) }))} />
                        </Field>
                      );
                    }
                    return (
                      <Field key={a.chave} label={rot} hint={modoEnem === "acertos" ? "nota de 0 a 1000" : undefined}>
                        <NumberInput value={enem[a.chave]} min={0} max={1000} step={0.1} onChange={(v) => setEnem((x) => ({ ...x, [a.chave]: v }))} />
                      </Field>
                    );
                  })}
                </div>
                {modoEnem === "acertos" && <p className="text-[12px] text-ink-3">A nota de cada área é estimada pela TRI (mediana de quem teve os mesmos acertos no Enem 2020–2025). Os acertos ficam guardados junto.</p>}
              </>
            )}
            {tipo === "sat" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Reading & Writing (200–800)"><NumberInput value={sat.ebrw} min={200} max={800} step={10} onChange={(v) => setSat((x) => ({ ...x, ebrw: v }))} /></Field>
                <Field label="Math (200–800)"><NumberInput value={sat.math} min={200} max={800} step={10} onChange={(v) => setSat((x) => ({ ...x, math: v }))} /></Field>
              </div>
            )}
            {tipo === "outro" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Acertos"><NumberInput value={outro.acertos} min={0} onChange={(v) => setOutro((x) => ({ ...x, acertos: v }))} /></Field>
                <Field label="Total de questões"><NumberInput value={outro.total} min={1} onChange={(v) => setOutro((x) => ({ ...x, total: v }))} /></Field>
              </div>
            )}
            <Field label="Observações"><Textarea value={obs} onChange={(e) => setObs(e.target.value)} placeholder="O que errou, o que revisar…" className="min-h-[64px]" /></Field>
            <Button type="submit" variante="primario" className="w-full"><IconPlus size={16} /> Salvar simulado</Button>
          </form>
        </Card>
      </div>

      <Card className="mt-4" padded={false}>
        <div className="px-5 pt-5"><CardHeader titulo="Histórico" sub={`${todos.length} registros`} /></div>
        {todos.length === 0 ? (
          <div className="px-5 pb-5"><Vazio titulo="Nenhum simulado ainda" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="tabela-cards w-full min-w-[720px] text-[13.5px]">
              <thead className="bg-surface-2 text-left text-[12px] text-ink-3">
                <tr>
                  <th className="px-5 py-2 font-medium">Data</th>
                  <th className="px-2 py-2 font-medium">Simulado</th>
                  <th className="px-2 py-2 font-medium">Notas</th>
                  <th className="px-2 py-2 text-right font-medium">Resultado</th>
                  <th className="px-5 py-2" />
                </tr>
              </thead>
              <tbody className="tnum">
                {todos.map((s) => (
                  <tr key={s.id} className="border-t border-line align-top">
                    <td className="whitespace-nowrap px-5 py-2.5 text-ink-2">{dataMedia(s.data)}</td>
                    <td data-full className="px-2 py-2.5 !text-left">
                      <p className="font-medium">{s.nome}</p>
                      {s.obs && <p className="max-w-xs text-[12.5px] text-ink-3">{s.obs}</p>}
                    </td>
                    <td data-full className="px-2 py-2.5 !text-left text-[12.5px] text-ink-2">
                      {s.enem && AREAS_NOTAS.map((a) => `${a.curto} ${s.enem![a.chave] != null ? numero(s.enem![a.chave]!, 0) : "—"}`).join(" · ")}
                      {s.acertos && ` (por acertos: ${(["ling", "hum", "nat", "mat"] as const).map((k) => s.acertos![k] ?? "—").join("/")})`}
                      {s.sat && `R&W ${s.sat.ebrw ?? "—"} · Math ${s.sat.math ?? "—"}`}
                      {s.outro && `${s.outro.acertos ?? "—"} de ${s.outro.total ?? "—"}`}
                    </td>
                    <td data-label="Resultado" className="px-2 py-2.5 text-right font-semibold">
                      {s.enem && (mediaEnem(s.enem) != null ? numero(mediaEnem(s.enem), 1) : "incompleto")}
                      {s.sat && (totalSat(s) ?? "—")}
                      {s.outro && (s.outro.acertos != null && s.outro.total ? `${Math.round((s.outro.acertos / s.outro.total) * 100)}%` : "—")}
                    </td>
                    <td className="px-5 py-2.5 text-right max-sm:justify-end">
                      <Button tamanho="sm" variante="fantasma" aria-label="Excluir simulado" onClick={() => { if (confirm("Excluir este simulado?")) atualizar((st) => { st.simulados = st.simulados.filter((x) => x.id !== s.id); }); }}>
                        <IconTrash size={15} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

const AREA_CURTA: Record<string, string> = { ling: "Linguagens", hum: "Humanas", nat: "Natureza", mat: "Matemática", red: "Redação" };

/** Seus simulados recalculados com os pesos de um curso da sua lista do Sisu, contra a nota de corte dele. */
function CompararCurso({ estado, sims }: { estado: AppState; sims: Simulado[] }) {
  const [cursos, setCursos] = useState<CursoOficial[] | null>(null);
  const [escolhido, setEscolhido] = useState<string>("");
  const favs = estado.sisu.favoritos;

  useEffect(() => {
    if (!favs.length) return;
    carregarBase()
      .then((b) => setCursos(b.cursos.filter((c) => favs.includes(String(c.id)))))
      .catch(() => setCursos([]));
  }, [favs]);

  if (!favs.length) {
    return (
      <Card>
        <CardHeader titulo="Quanto falta para o seu curso" />
        <p className="text-[13.5px] text-ink-2">Marque cursos com a estrela em <Link href="/sisu" className="font-semibold underline">Sisu</Link> (Minha lista) e aqui aparece a sua evolução com os pesos de cada um, comparada com a nota de corte.</p>
      </Card>
    );
  }
  if (!cursos) return <Card><p className="text-[13.5px] text-ink-3">Carregando seus cursos…</p></Card>;
  if (!cursos.length) return null;

  const c = cursos.find((x) => String(x.id) === escolhido) ?? cursos[0];
  const nomeCorte = c.ref ? c.ref.nome : `Corte ${c.ult ?? ""}`;
  // com os pesos do ano do corte, para a comparação ser justa quando eles mudaram
  const comparacoes = sims.map((s) => comparar(s.enem!, c));
  const corte = corteAC(c) ?? c.ref?.valor ?? null;
  const notas = comparacoes.map((x) => x.sua);
  const validas = notas.filter((x): x is number => x != null);
  const ultima = validas.length ? validas[validas.length - 1] : null;
  const falta = ultima != null && corte != null ? ultima - corte : null;
  const ultimoSim = [...sims].reverse().find((s) => notaPonderada(s.enem!, c.pesos) != null);
  const minimos = ultimoSim ? atendeMinimos(ultimoSim.enem!, c) : null;
  const soma = c.pesos.reduce((a, b) => a + b, 0) || 1;
  const rende = AREAS_NOTAS.map((a, i) => ({ area: AREA_CURTA[a.chave], ganho: (10 * c.pesos[i]) / soma, peso: c.pesos[i] })).sort((a, b) => b.ganho - a.ganho);

  return (
    <Card>
      <CardHeader
        titulo="Quanto falta para o seu curso"
        sub="Seus simulados recalculados com os pesos do curso, contra a última nota de corte (ampla concorrência)."
      />
      <Field label="Curso da sua lista" className="mb-4">
        <Select value={String(c.id)} onChange={(e) => setEscolhido(e.target.value)}>
          {cursos.map((x) => <option key={x.id} value={x.id}>{x.ies} · {x.curso} ({x.turno}) · {x.cidade}</option>)}
        </Select>
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Stat rotulo="Sua última nota" valor={ultima != null ? numero(ultima, 1) : "—"} detalhe={c.p26 && c.ult === 2026 ? "com os pesos de 2026" : "com os pesos"} />
        <Stat rotulo={nomeCorte} valor={corte != null ? numero(corte, 1) : "—"} />
        <Stat rotulo={falta != null && falta >= 0 ? "Folga" : "Faltam"} valor={falta != null ? numero(Math.abs(falta), 1) : "—"} detalhe="pontos" tom={falta != null && falta >= 0 ? "acento" : undefined} />
      </div>
      {validas.length > 0 && (
        <div className="mt-4">
          <GraficoLinhas
            rotulosX={sims.map((s) => dataCurta(s.data))}
            series={[
              { nome: "Sua nota", cor: "var(--series-1)", valores: notas },
              { nome: nomeCorte, cor: "var(--series-2)", valores: sims.map(() => corte) },
            ]}
            altura={220}
            rotuloAcessivel={`Sua nota com os pesos de ${c.curso} na ${c.ies} em cada simulado, comparada com a nota de corte`}
          />
        </div>
      )}
      {validas.length === 0 && <p className="mt-3 text-[13px] text-ink-3">Registre um simulado Enem com as 5 notas para ver a comparação.</p>}
      {minimos && !minimos.ok && <div className="mt-3"><Aviso tom="alerta">No último simulado você ficou abaixo da nota mínima exigida: {minimos.faltas.join(", ")}.</Aviso></div>}
      <div className="mt-4 rounded-2xl bg-surface-2 p-4">
        <p className="text-[13.5px] font-semibold">Onde estudar rende mais neste curso</p>
        <p className="mt-0.5 text-[12.5px] text-ink-3">Quanto 10 pontos a mais em cada prova sobem a sua nota final aqui (pesos {c.pesos.join(" / ")}).{rende[0].ganho === rende[rende.length - 1].ganho && " Aqui os pesos são iguais: todas as provas valem o mesmo."}</p>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-5">
          {rende.map((r) => (
            <li key={r.area} className={r.ganho === rende[0].ganho && rende[0].ganho !== rende[rende.length - 1].ganho ? "rounded-xl bg-accent-soft px-3 py-2 text-accent-text" : "rounded-xl bg-surface px-3 py-2"}>
              <p className="text-[12px]">{r.area}</p>
              <p className="tnum text-[16px] font-bold">+{numero(r.ganho, 1)}</p>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
