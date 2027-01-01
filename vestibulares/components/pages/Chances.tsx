"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ENEM_UNICAMP, FONTE_ENEM_UNICAMP, MANUAL_ENEM_UNICAMP } from "@/data/enemUnicamp";
import { ENEM_USP, FONTE_ENEM_USP_2025, FONTE_ENEM_USP_2026, FONTE_ENEM_USP_2026_C3, MODALIDADES_USP, POSICAO_USP, RESOLUCAO_ENEM_USP_2027, type ModalidadeUsp } from "@/data/enemUsp";
import { BOLSAS } from "@/data/bolsas";
import { INSTITUICOES, temBolsa, type Instituicao } from "@/data/instituicoes";
import { FONTE_PROUNI } from "@/data/prouniCortes";
import { FONTE_RUF, RUF_2025 } from "@/data/ruf";
import { useFiltro } from "@/lib/filtroUrl";
import { mediaEnem, notasDoSisu } from "@/lib/dominio";
import { cursoDoSite } from "@/lib/cursos";
import { numero } from "@/lib/format";
import {
  AREAS, AREAS_NOTAS, atendeMinimos, carregarBase, chance, comparar, notaPonderada, notasCompletas, porFolga,
  type BaseSisu, type Chance, type CursoOficial,
} from "@/lib/sisu";
import { atualizar, useEstado } from "@/lib/store";
import type { AppState, NotasEnem } from "@/lib/types";
import { IconCopy, IconExternal, IconStar } from "../icons";
import { avisar } from "../Toasts";
import { copiar } from "@/lib/compartilhar";
import { FechandoLogo, ForaDoSisu } from "../ForaDoSisu";
import { UnB } from "../UnB";
import { Bolsas, ordemBolsa } from "../Bolsas";
import { NotasCard } from "../NotasCard";
import { Pesos } from "../Pesos";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, Chip, cx, LinkButton, NumberInput, PageHeader, Segmented, Select, Stat } from "../ui";
import { TagRufPublica } from "../TagRuf";

type Aba = "publicas" | "fora" | "sp" | "prouni";

/**
 * Universidades públicas de ponta (siglas do Sisu): as 50 públicas mais bem
 * colocadas no RUF 2025, na ordem do ranking (a UFAM, de Manaus, está entre elas). USP, Unicamp,
 * Unesp e UFPA não usam o Sisu e ficam de fora desta lista.
 */
const RUF_POR_SISU = new Map<string, number>();
for (const r of RUF_2025) for (const s of (r.id === "usp" ? [] : INSTITUICOES.find((i) => i.id === r.id)?.sisu ?? [])) RUF_POR_SISU.set(s, r.publica);
const TOP_SISU = [...RUF_POR_SISU.keys()];

function abaInicial(inst: string | null): Aba {
  if (!inst) return "publicas";
  if (inst === "unicamp" || inst === "usp") return "sp";
  if (inst && ["unifap", "unir", "impatech"].includes(inst)) return "fora";
  const i = INSTITUICOES.find((x) => x.id === inst);
  return i?.tipo === "privada" ? "prouni" : "publicas";
}

export function Chances() {
  const estado = useEstado();
  const params = useSearchParams();
  const inst = params.get("inst");
  const [aba, setAba] = useFiltro<Aba>("aba", abaInicial(inst), ["publicas", "fora", "sp", "prouni"]);
  const [base, setBase] = useState<BaseSisu | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => { carregarBase().then(setBase).catch(() => setErro(true)); }, []);

  if (!estado) return <Carregando />;
  const notas = notasDoSisu(estado);

  return (
    <>
      <PageHeader
        kicker="Chances"
        titulo="Onde eu passo com a minha nota"
        sub="Compara a sua nota do Enem com as notas de corte oficiais das universidades públicas de ponta (Sisu), da Unicamp (Enem-Unicamp) e com as bolsas do ProUni nas particulares top."
      />
      <div className="mb-5"><NotasCard estado={estado} notas={notas} /></div>

      <Segmented<Aba>
        className="mb-5"
        valor={aba}
        onChange={setAba}
        opcoes={[
          { valor: "publicas", rotulo: "Federais e estaduais (Sisu)" },
          { valor: "fora", rotulo: "Sem gastar o Sisu" },
          { valor: "sp", rotulo: "Unicamp e USP" },
          { valor: "prouni", rotulo: "ProUni nas particulares" },
        ]}
      />

      {aba === "publicas" && (!inst || inst === "unifap") && <div className="mb-4 empty:hidden"><FechandoLogo notas={notas} /></div>}
      {aba === "publicas" && (erro ? <Aviso tom="perigo">Não foi possível carregar a base do Sisu. Recarregue a página.</Aviso> : base ? <Publicas base={base} notas={notas} foco={inst} /> : <Carregando />)}
      {aba === "fora" && <ForaDoSisu notas={notas} irPara={setAba} />}
      {aba === "sp" && <SaoPaulo estado={estado} notas={notas} />}
      {aba === "prouni" && <ProuniTops estado={estado} notas={notas} />}

      <p className="mt-10 text-center text-[12px]"><Link href="/outros-cursos/" className="text-ink-3 hover:text-accent-text hover:underline">e nos outros cursos?</Link></p>
    </>
  );
}

// ------------------------------------------------------------------ Sisu

interface LinhaCurso { c: CursoOficial; sua: number | null; corte: number | null; margem: number | null; ok: boolean; faltas: string[]; ch: Chance }
interface Uni { ies: string; nome: string; cidades: string[]; linhas: LinhaCurso[]; passa: LinhaCurso[]; melhor: LinhaCurso | null }

function Publicas({ base, notas, foco }: { base: BaseSisu; notas: NotasEnem; foco: string | null }) {
  const focoSisu = foco ? INSTITUICOES.find((i) => i.id === foco)?.sisu ?? null : null;
  const [escopo, setEscopo] = useFiltro<"top" | "todas">("lista", "top", ["top", "todas"]);
  const [area, setArea] = useFiltro<string>("area", "todas");
  const [abertas, setAbertas] = useState<Set<string>>(() => new Set(focoSisu ?? []));
  const [soFoco, setSoFoco] = useState(!!focoSisu);
  /** Quantas universidades aparecem de cada vez. */
  const [limite, setLimite] = useState(15);
  /** Só a UnB na tela: os totais e a legenda do Sisu não valem para ela. */
  const soUnB = soFoco && foco === "unb";
  const completas = notasCompletas(notas);
  const ult = base.anos[base.anos.length - 1];

  const unis = useMemo(() => {
    const mapa = new Map<string, Uni>();
    for (const c of base.cursos) {
      if (c.ult !== ult) continue;
      if (area !== "todas" && c.area !== area) continue;
      if (soFoco && focoSisu) { if (!focoSisu.includes(c.ies)) continue; }
      else if (escopo === "top" && !TOP_SISU.includes(c.ies)) continue;
      const { sua, corte, margem } = comparar(notas, c);
      const min = atendeMinimos(notas, c);
      const l: LinhaCurso = { c, sua, corte, margem, ok: min.ok, faltas: min.faltas, ch: chance(margem) };
      const u = mapa.get(c.ies) ?? { ies: c.ies, nome: c.iesNome, cidades: [], linhas: [], passa: [], melhor: null };
      u.linhas.push(l);
      if (!u.cidades.includes(c.cidade)) u.cidades.push(c.cidade);
      mapa.set(c.ies, u);
    }
    const lista = [...mapa.values()];
    for (const u of lista) {
      // Menor folga primeiro: os cursos em que você passa "no limite" vêm antes. Sem notas, maior corte primeiro.
      u.linhas.sort(completas ? porFolga : (a, b) => (b.corte ?? 0) - (a.corte ?? 0));
      u.passa = u.linhas.filter((l) => l.ok && l.margem != null && l.margem >= 0);
      u.melhor = completas ? u.linhas.find((l) => l.margem != null) ?? null : null;
    }
    return lista.sort((a, b) =>
      completas
        ? // Primeiro onde você passa, da nota de corte mais alta (curso mais disputado que passa) para a mais baixa
          porFolga(
            { margem: a.melhor?.margem ?? null, corte: a.melhor?.corte, ok: a.passa.length > 0 },
            { margem: b.melhor?.margem ?? null, corte: b.melhor?.corte, ok: b.passa.length > 0 },
          )
        : TOP_SISU.indexOf(a.ies) - TOP_SISU.indexOf(b.ies) || a.ies.localeCompare(b.ies));
  }, [base, ult, area, escopo, notas, completas, soFoco, focoSisu]);

  const nTop = useMemo(() => new Set(base.cursos.filter((c) => c.ult === ult && TOP_SISU.includes(c.ies)).map((c) => c.ies)).size, [base, ult]);
  const totalPassa = unis.reduce((s, u) => s + u.passa.length, 0);
  const unisPassa = unis.filter((u) => u.passa.length).length;
  const estadoApp = useEstado();
  const favs = new Set(estadoApp?.sisu.favoritos ?? []);
  const alternarFav = (id: number) => {
    const k = String(id);
    const tinha = favs.has(k);
    atualizar((s) => { s.sisu.favoritos = tinha ? s.sisu.favoritos.filter((x) => x !== k) : [...s.sisu.favoritos, k]; });
    avisar(tinha ? "Removido da sua lista do Sisu" : "Salvo na sua lista do Sisu", tinha ? "info" : "estrela");
  };
  /** Texto da lista para mandar no WhatsApp (só cursos e margens, sem as suas notas). */
  const copiarLista = () => {
    const linhas = unis.flatMap((u) => u.passa).sort(porFolga).slice(0, 40);
    const texto = [
      `Onde eu passaria no Sisu (corte de ${ult}, ampla concorrência), do mais apertado para o mais folgado:`,
      "",
      ...linhas.map((l) => `• ${l.c.ies} · ${l.c.curso} (${l.c.cidade}) +${numero(l.margem ?? 0, 1)}`),
      ...(totalPassa > linhas.length ? [`…e mais ${totalPassa - linhas.length}.`] : []),
    ].join("\n");
    copiar(texto, "Lista copiada. É só colar no WhatsApp.");
  };
  const toggle = (ies: string) => setAbertas((s) => { const n = new Set(s); if (n.has(ies)) n.delete(ies); else n.add(ies); return n; });

  return (
    <div className="space-y-4">
      {!completas && <Aviso tom="alerta">Preencha as 5 notas acima (ou registre um simulado) para ver onde você passa. Enquanto isso, a lista mostra as notas de corte.</Aviso>}
      {completas && !soUnB && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat
            rotulo="Cursos em que você passaria"
            valor={totalPassa}
            tom={totalPassa ? "sucesso" : undefined}
            detalhe={
              <span className="flex flex-wrap items-center gap-x-2">
                Corte de {ult}, ampla concorrência
                {totalPassa > 0 && <button type="button" onClick={copiarLista} className="inline-flex items-center gap-1 font-medium text-accent-text hover:underline"><IconCopy size={13} /> Copiar lista</button>}
              </span>
            }
          />
          <Stat rotulo="Universidades" valor={`${unisPassa} de ${unis.length}`} detalhe={escopo === "top" ? "Entre as de ponta" : "Todas do Sisu"} />
          <Stat rotulo="Sua média simples" valor={numero(mediaEnem(notas) ?? 0, 1)} />
          {(() => {
            const top = unis.flatMap((u) => u.passa).sort((a, b) => (b.corte ?? 0) - (a.corte ?? 0))[0];
            return <Stat rotulo="Curso mais disputado que você passa" valor={top ? top.c.ies : "—"} detalhe={top ? `${top.c.curso} · corte ${numero(top.corte ?? 0, 1)}` : "Nenhum ainda"} />;
          })()}
        </div>
      )}

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {soFoco && focoSisu ? (
            <div className="flex items-center gap-2 text-[14px]">
              Mostrando só <b>{focoSisu.join(", ")}</b>
              <Button tamanho="sm" variante="fantasma" onClick={() => setSoFoco(false)}>Ver todas</Button>
            </div>
          ) : (
            <Segmented<"top" | "todas">
              className="shrink-0"
              valor={escopo}
              onChange={setEscopo}
              opcoes={[{ valor: "top", rotulo: `De ponta (${nTop})` }, { valor: "todas", rotulo: "Todas do Sisu" }]}
            />
          )}
          {!soUnB && <p className="text-[12.5px] text-ink-3">
            Corte = nota da última pessoa aprovada na chamada regular do Sisu {ult}, ampla concorrência. Cotas: veja o Sisu.
            {escopo === "top" && <> &ldquo;De ponta&rdquo; = as 50 públicas mais bem colocadas no <a href={FONTE_RUF} target="_blank" rel="noopener noreferrer" className="underline">RUF 2025</a> que tinham algum dos seus cursos no Sisu {ult}. RUF #n = posição entre as públicas.</>}
          </p>}
        </div>
        <Select aria-label="Curso" className="mt-3 md:hidden" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="todas">Todos os cursos</option>
          {Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
        <div className="mt-3 flex flex-wrap gap-2 max-md:hidden">
          <Chip ativo={area === "todas"} onClick={() => setArea("todas")}>Todos os cursos</Chip>
          {Object.entries(AREAS).map(([k, v]) => <Chip key={k} ativo={area === k} onClick={() => setArea(k)}>{v}</Chip>)}
        </div>
      </Card>

      {(!soFoco || soUnB) && <UnB notas={notas} area={area} aberta={foco === "unb"} />}

      <ul className="space-y-3">
        {unis.slice(0, limite).map((u) => {
          const aberta = abertas.has(u.ies);
          const cortes = u.linhas.map((l) => l.corte).filter((x): x is number => x != null);
          return (
            <li key={u.ies}>
              <Card padded={false}>
                <button type="button" onClick={() => toggle(u.ies)} aria-expanded={aberta} className="flex w-full flex-col gap-2 p-4 text-left sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-display text-[18px] font-semibold text-ink">{u.ies}</span>
                      <TagRufPublica posicao={RUF_POR_SISU.get(u.ies)} />
                      <span className="truncate text-[13px] text-ink-3">{u.nome}</span>
                    </p>
                    <p className="text-[12.5px] text-ink-3">{u.cidades.slice(0, 3).join(", ")}{u.cidades.length > 3 ? ` +${u.cidades.length - 3}` : ""} · {u.linhas.length} curso{u.linhas.length > 1 ? "s" : ""} no Sisu{cortes.length ? ` · cortes de ${numero(Math.min(...cortes), 0)} a ${numero(Math.max(...cortes), 0)}` : ""}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {completas && (
                      <Badge tom={u.passa.length ? "sucesso" : "neutro"}>
                        {u.passa.length ? `Passa em ${u.passa.length} de ${u.linhas.length}` : "Ainda não passa"}
                      </Badge>
                    )}
                    {completas && u.melhor && (
                      <span className="min-w-0 text-[12.5px] text-ink-2 sm:max-w-[340px] sm:truncate">
                        {u.passa.length ? "Passa no limite: " : "Mais perto: "}{u.melhor.c.curso}
                        {u.melhor.margem != null && <b className={cx("tnum ml-1", u.melhor.margem >= 0 ? "text-success" : "text-danger")}>{u.melhor.margem >= 0 ? "+" : ""}{numero(u.melhor.margem, 1)}</b>}
                      </span>
                    )}
                    <span className="text-[12.5px] font-medium text-accent-text">{aberta ? "Fechar" : "Ver cursos"}</span>
                  </div>
                </button>
                {aberta && (
                  <div className="overflow-x-auto border-t border-line">
                    <table className="tabela-cards w-full min-w-[640px] text-[13.5px]">
                      <thead>
                        <tr className="text-left text-[12px] text-ink-3">
                          <th className="px-4 py-2 font-medium">Curso</th>
                          <th className="px-2 py-2 font-medium">Cidade</th>
                          <th className="px-2 py-2 text-right font-medium">Sua nota</th>
                          <th className="px-2 py-2 text-right font-medium">Corte {ult}</th>
                          <th className="px-2 py-2 text-right font-medium">Margem</th>
                          <th className="px-4 py-2 font-medium">Chance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {u.linhas.map((l) => (
                          <tr key={l.c.id} className="border-t border-line">
                            <td className="px-4 py-2 text-ink">
                              <span className="flex items-start gap-2">
                                <button
                                  type="button"
                                  onClick={() => alternarFav(l.c.id)}
                                  aria-pressed={favs.has(String(l.c.id))}
                                  aria-label={favs.has(String(l.c.id)) ? "Tirar da sua lista do Sisu" : "Salvar na sua lista do Sisu"}
                                  className={cx("mt-0.5 shrink-0 transition active:scale-90", favs.has(String(l.c.id)) ? "text-warn" : "text-ink-3 hover:text-warn")}
                                >
                                  <IconStar size={15} filled={favs.has(String(l.c.id))} />
                                </button>
                                <span>{l.c.curso}<span className="block text-[12px] text-ink-3">{l.c.grau} · {l.c.turno}</span><Pesos p={l.c.pesos} rotulo={`Pesos ${l.c.v27 ? 2027 : l.c.pesosAno}`} className="mt-1.5" /></span>
                              </span>
                            </td>
                            <td data-label="Cidade" data-full className="px-2 py-2 text-ink-2">{l.c.cidade}</td>
                            <td data-label="Sua nota" className="tnum px-2 py-2 text-right">{l.sua != null ? numero(l.sua, 1) : "—"}</td>
                            <td data-label={`Corte ${ult}`} className="tnum px-2 py-2 text-right font-semibold">{l.corte != null ? numero(l.corte, 1) : "—"}</td>
                            <td data-label="Margem" className={cx("tnum px-2 py-2 text-right", l.margem == null ? "" : l.margem >= 0 ? "text-success" : "text-danger")}>{l.margem != null ? `${l.margem >= 0 ? "+" : ""}${numero(l.margem, 1)}` : "—"}</td>
                            <td data-label="Chance" className="px-4 py-2">
                              {!l.ok ? <Badge tom="perigo">Abaixo do mínimo</Badge> : <Badge tom={l.ch.tom}>{l.ch.rotulo}</Badge>}
                              {!l.ok && <span className="block text-[11.5px] text-ink-3">{l.faltas.join(", ")}</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="px-4 pb-3 pt-1 text-[12px] text-ink-3">Toque na estrela para salvar o curso na <Link href="/sisu/" className="text-accent-text underline">sua lista do Sisu</Link>, onde dá para escolher a 1ª e a 2ª opção. Pesos, histórico e cotas também ficam lá.</p>
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
      {unis.length > limite && (
        <div className="flex justify-center">
          <Button onClick={() => setLimite((n) => n + 15)}>Mostrar mais ({unis.length - limite} restantes)</Button>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Unicamp e USP

function SaoPaulo({ estado, notas }: { estado: AppState; notas: NotasEnem }) {
  const escola = estado.perfil.escola;
  const elegivel = escola === "publica";
  const completas = notasCompletas(notas);
  const linhas = ENEM_UNICAMP.filter((c) => cursoDoSite(c.curso.replace(/\s*\(.*\)\s*$/, "")) != null).map((c) => {
    const sua = notaPonderada(notas, c.pesos);
    const corte = c.notas[2026]?.[0] ?? null;
    const margem = sua != null && corte != null ? sua - corte : null;
    return { ...c, sua, corte, margem, ch: chance(margem) };
  }).sort((a, b) => (completas ? porFolga(a, b) : (b.corte ?? 0) - (a.corte ?? 0)));

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          titulo="Unicamp pelo Enem (Enem-Unicamp)"
          sub="Nota padronizada da última pessoa matriculada, por ano. Dados oficiais da Comvest. Sua nota usa os pesos de cada curso do manual 2027."
          acao={<LinkButton href={FONTE_ENEM_UNICAMP}><IconExternal size={15} /> Fonte</LinkButton>}
        />
        <div className="mb-4">
          {elegivel ? (
            <Aviso tom="info">O Enem-Unicamp é só para quem fez todo o ensino médio em escola pública (com ou sem cota PPI), PcD ou pessoas trans. Pelo seu perfil, você pode concorrer no segmento escola pública.</Aviso>
          ) : (
            <Aviso tom="perigo">
              O Enem-Unicamp é só para quem fez todo o ensino médio em <b>escola pública</b>, PcD ou pessoas trans. Pelo seu perfil (escola {escola.startsWith("privada") ? "privada" : escola}), você não pode usar esta via. A tabela fica como referência. Para a Unicamp, seu caminho é o <b>Vestibular Unicamp</b>.
            </Aviso>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="tabela-cards w-full min-w-[720px] text-[13.5px]">
            <thead>
              <tr className="text-left text-[12px] text-ink-3">
                <th className="py-2 pr-3 font-medium">Curso</th>
                <th className="px-2 py-2 text-right font-medium">2024</th>
                <th className="px-2 py-2 text-right font-medium">2025</th>
                <th className="px-2 py-2 text-right font-medium">2026</th>
                <th className="px-2 py-2 text-right font-medium">PPI 2026</th>
                <th className="px-2 py-2 text-right font-medium">Sua nota</th>
                <th className="px-2 py-2 text-right font-medium">Margem</th>
                <th className="py-2 pl-2 font-medium">Chance</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.curso} className="border-t border-line align-top">
                  <td className="py-2 pr-3 text-ink">{l.curso}<span className="block text-[11.5px] text-ink-3">Mínimos: {l.minimos}</span><Pesos p={l.pesos} rotulo="Pesos 2027" className="mt-1.5" /></td>
                  {[2024, 2025, 2026].map((a) => <td key={a} data-label={String(a)} className={cx("tnum px-2 py-2 text-right", a === 2026 && "font-semibold")}>{l.notas[a]?.[0] != null ? numero(l.notas[a][0]!, 1) : "—"}</td>)}
                  <td data-label="PPI 2026" className="tnum px-2 py-2 text-right text-ink-2">{l.notas[2026]?.[1] != null ? numero(l.notas[2026][1]!, 1) : "—"}</td>
                  <td data-label="Sua nota" className="tnum px-2 py-2 text-right">{l.sua != null ? numero(l.sua, 1) : "—"}</td>
                  <td className={cx("tnum px-2 py-2 text-right", l.margem == null ? "" : l.margem >= 0 ? "text-success" : "text-danger")}>{l.margem != null ? `${l.margem >= 0 ? "+" : ""}${numero(l.margem, 1)}` : "—"}</td>
                  <td data-label="Chance" className="py-2 pl-2">{l.corte == null ? <Badge>Curso novo</Badge> : <Badge tom={l.ch.tom}>{l.ch.rotulo}</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
          A Unicamp calcula a &quot;nota padronizada&quot; pela própria fórmula (artigos 16 a 18 do edital), então a comparação com a sua média ponderada é uma aproximação. Confira os mínimos por área no <a href={MANUAL_ENEM_UNICAMP} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">manual 2027</a>.
          {!completas && " Preencha suas notas para ver a margem."}
        </p>
      </Card>

      <Card>
        <CardHeader titulo="USP pelo Enem (Enem-USP)" sub="Seleção própria da USP com a nota do Enem, executada pela Fuvest. Diferente da Unicamp, tem ampla concorrência: quem estudou em escola privada pode concorrer." />
        <ul className="mb-4 space-y-1.5 text-[14px] text-ink-2">
          <li>• 1.500 vagas no ingresso 2027: 684 de ampla concorrência, 512 para escola pública e 304 para escola pública PPI.</li>
          <li>• Usa só o Enem do ano anterior. Treineiro não participa. Taxa de R$ 50.</li>
          <li>• Inscrições do ingresso 2027: 08/12/2026 a 08/01/2027. Primeira chamada prevista para 26/01/2027.</li>
        </ul>
        <EnemUsp estado={estado} notas={notas} />
        <div className="mt-4 flex flex-wrap gap-2">
          <LinkButton href="https://www.fuvest.br/enem-usp/" variante="primario"><IconExternal size={15} /> Enem-USP na Fuvest</LinkButton>
          <Link href="/inscricoes/?f=usp" className="inline-flex h-10 items-center rounded-xl px-3.5 text-[14px] font-medium text-accent-text hover:bg-accent-soft">Datas de inscrição da USP</Link>
        </div>
      </Card>
    </div>
  );
}

function EnemUsp({ estado, notas }: { estado: AppState; notas: NotasEnem }) {
  const publica = estado.perfil.escola === "publica";
  const [mod, setMod] = useState<ModalidadeUsp>(publica ? "EP-L3" : "AC");
  const pos = POSICAO_USP[mod];
  const completas = notasCompletas(notas);
  const linhas = ENEM_USP.map((c) => {
    const corte = c.c2026[pos];
    const corte3 = c.c2026c3[pos];
    const sua = notaPonderada(notas, c.pesos);
    const margem1 = sua != null && corte != null ? sua - corte : null;
    // a chance e a ordem usam a 3ª chamada (a última chamada regular de 2026)
    const ref = corte3 ?? corte;
    const margem = sua != null && ref != null ? sua - ref : null;
    const v = [notas.ling, notas.hum, notas.nat, notas.mat, notas.red];
    const faltas = completas ? c.minimos.flatMap((m, i) => (v[i]! < m ? [`${AREAS_NOTAS[i].curto} mín. ${m}`] : [])) : [];
    return { ...c, corte, corte3, ant: c.c2025?.[pos] ?? null, sua, margem1, margem, ok: faltas.length === 0, faltas, ch: chance(margem) };
  }).sort((a, b) => (completas ? porFolga(a, b) : ((a.corte3 ?? a.corte) ?? Infinity) - ((b.corte3 ?? b.corte) ?? Infinity)));
  const info = MODALIDADES_USP.find((m) => m.id === mod)!;

  return (
    <div className="mb-4">
      <div className="mb-2 flex flex-wrap gap-2">
        {MODALIDADES_USP.map((m) => <Chip key={m.id} ativo={mod === m.id} onClick={() => setMod(m.id)}>{m.rotulo}</Chip>)}
      </div>
      <p className="mb-3 text-[12.5px] text-ink-3">
        {info.descricao}
        {mod !== "AC" && !publica && " Pelo seu perfil (sem ensino médio todo em escola pública), sua modalidade é a Ampla."}
      </p>
      <div className="overflow-x-auto">
        <table className="tabela-cards w-full min-w-[960px] text-[13.5px]">
          <thead>
            <tr className="text-left text-[12px] text-ink-3">
              <th className="py-2 pr-3 font-medium">Curso</th>
              <th className="px-2 py-2 text-right font-medium">1ª chamada 2026</th>
              <th className="px-2 py-2 text-right font-medium">3ª chamada 2026</th>
              <th className="px-2 py-2 text-right font-medium">7ª chamada 2025</th>
              <th className="px-2 py-2 text-right font-medium">Sua nota</th>
              <th className="px-2 py-2 text-right font-medium">Margem na 1ª</th>
              <th className="px-2 py-2 text-right font-medium">Margem na 3ª</th>
              <th className="py-2 pl-2 font-medium">Chance</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => (
              <tr key={l.codigoUsp} className="border-t border-line align-top">
                <td className="py-2 pr-3 text-ink">{l.curso}<span className="block text-[11.5px] text-ink-3">{l.unidade} · {l.turno}</span><Pesos p={l.pesos} rotulo="Pesos 2027" className="mt-1.5" /></td>
                <td data-label="2026 · 1ª" className="tnum px-2 py-2 text-right">{l.corte != null ? numero(l.corte, 2) : "—"}</td>
                <td data-label="2026 · 3ª" className="tnum px-2 py-2 text-right font-semibold">{l.corte3 != null ? numero(l.corte3, 2) : "—"}</td>
                <td data-label="2025 · 7ª" className="tnum px-2 py-2 text-right text-ink-2">{l.ant != null ? numero(l.ant, 2) : "—"}</td>
                <td data-label="Sua nota" className="tnum px-2 py-2 text-right">{l.sua != null ? numero(l.sua, 2) : "—"}</td>
                <td data-label="Margem 1ª" className={cx("tnum px-2 py-2 text-right", l.margem1 == null ? "" : l.margem1 >= 0 ? "text-success" : "text-danger")}>{l.margem1 != null ? `${l.margem1 >= 0 ? "+" : ""}${numero(l.margem1, 1)}` : "—"}</td>
                <td data-label="Margem 3ª" className={cx("tnum px-2 py-2 text-right", l.margem == null ? "" : l.margem >= 0 ? "text-success" : "text-danger")}>{l.margem != null ? `${l.margem >= 0 ? "+" : ""}${numero(l.margem, 1)}` : "—"}</td>
                <td data-label="Chance" className="py-2 pl-2">
                  {(l.corte3 ?? l.corte) == null ? <Badge>Sem chamado</Badge> : !l.ok ? <Badge tom="perigo">Abaixo do mínimo</Badge> : <Badge tom={l.ch.tom}>{l.ch.rotulo}</Badge>}
                  {!l.ok && <span className="block text-[11.5px] text-danger">{l.faltas.join(", ")}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
        Ponto final mínimo de quem foi chamado para matrícula, nos PDFs oficiais da Fuvest:{" "}
        <a href={FONTE_ENEM_USP_2026} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">1ª</a> e{" "}
        <a href={FONTE_ENEM_USP_2026_C3} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">3ª chamadas de 2026</a> e{" "}
        <a href={FONTE_ENEM_USP_2025} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">7ª chamada de 2025</a>.
        A nota cai a cada chamada. A chance e a ordem usam a 3ª chamada de 2026, a última chamada regular; a lista de espera pode descer mais (em 2025 houve 7 chamadas).{" "}
        Sua nota é a média ponderada com os pesos e as notas mínimas de cada curso do Anexo II da{" "}
        <a href={RESOLUCAO_ENEM_USP_2027} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">resolução do Enem-USP 2027</a>.
        As notas de corte são de anos anteriores, que podem ter usado pesos um pouco diferentes: trate a margem como estimativa.
        {!completas && " Preencha suas 5 notas do Enem no topo da página para ver onde você passa."}
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ ProUni

function ProuniTops({ estado, notas }: { estado: AppState; notas: NotasEnem }) {
  const p = estado.perfil;
  const media = mediaEnem(notas);
  const percapita = p.rendaFamiliar != null && p.pessoasFamilia ? p.rendaFamiliar / p.pessoasFamilia : null;
  const emSM = percapita != null ? percapita / p.salarioMinimo : null;
  const notaOk = media == null ? null : media >= 450 && (notas.red ?? 0) > 0;
  const escolaPrioritaria = p.escola === "publica" || p.escola === "privada-bolsa-integral";
  const bolsa = emSM == null ? null : emSM <= 1.5 ? "integral (100%)" : emSM <= 3 ? "parcial (50%)" : null;

  const comProuni = INSTITUICOES.filter((i) => i.tipo === "privada" && i.ingresso.includes("ProUni"));
  const soPropria = INSTITUICOES.filter((i) => temBolsa(i) && !i.ingresso.includes("ProUni")).sort((a, b) => ordemBolsa(a.id) - ordemBolsa(b.id));

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader titulo="Você tem direito ao ProUni?" sub="Resumo pelo seu perfil. A simulação completa está na página ProUni & Fies." acao={<Link href="/prouni" className="text-[13.5px] font-medium text-accent-text">Editar renda e escola</Link>} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat rotulo="Renda por pessoa" valor={emSM != null ? `${numero(emSM, 2)} SM` : "—"} tom={bolsa ? "sucesso" : emSM != null ? "perigo" : undefined} detalhe={emSM == null ? "Preencha em ProUni & Fies" : bolsa ? `Faixa de bolsa ${bolsa}` : "Acima de 3 salários mínimos"} />
          <Stat rotulo="Média simples do Enem" valor={media != null ? numero(media, 1) : "—"} tom={notaOk ? "sucesso" : notaOk === false ? "perigo" : undefined} detalhe="Mínimo 450 e redação acima de 0" />
          <Stat rotulo="Escola" valor={escolaPrioritaria ? "Prioritária" : "Fim da fila"} tom={escolaPrioritaria ? "sucesso" : "alerta"} detalhe={escolaPrioritaria ? "Pública ou privada com bolsa integral" : "Privada sem bolsa integral"} />
        </div>
        {!escolaPrioritaria && (
          <div className="mt-3">
            <Aviso tom="alerta">Desde 2022, quem estudou em escola privada sem bolsa integral também pode se inscrever no ProUni, mas só concorre às bolsas que sobram depois dos grupos prioritários. Em cursos disputados de faculdades top, isso costuma ser difícil. Vale olhar com atenção as bolsas próprias abaixo.</Aviso>
          </div>
        )}
      </Card>

      <Card>
        <CardHeader
          titulo="Particulares top com ProUni"
          sub={<>Veja os cortes oficiais das edições anteriores no <a href={FONTE_PROUNI} target="_blank" rel="noopener noreferrer" className="underline">painel do MEC</a>. Durante a inscrição, o sistema mostra o corte parcial de cada curso todo dia. Anote aqui para comparar com a sua média simples (é ela que o ProUni usa).</>}
        />
        <ul className="grid gap-3 md:grid-cols-2">
          {comProuni.map((i) => <ProuniItem key={i.id} i={i} estado={estado} corte={estado.prouniCortes[i.id] ?? null} media={media} />)}
        </ul>
      </Card>

      <Card>
        <CardHeader titulo="Particulares top com bolsa própria" sub="Estas não aparecem no ProUni, mas têm programa próprio de bolsas (por renda ou por mérito). Os editais saem junto com o vestibular de cada uma." />
        <ul className="grid gap-3 md:grid-cols-2">
          {soPropria.map((i) => (
            <li key={i.id} className="rounded-2xl border border-line bg-surface-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-ink">{i.sigla} <span className="font-normal text-ink-3">· {i.cidade}</span></p>
                <Badge tom="roxo">Bolsa</Badge>
              </div>
              <Bolsas id={i.id} estado={estado} className="mt-1.5" />
              <a href={i.site} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-accent-text">Site oficial <IconExternal size={13} /></a>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function ProuniItem({ i, estado, corte, media }: { i: Instituicao; estado: AppState; corte: number | null; media: number | null }) {
  const margem = corte != null && media != null ? media - corte : null;
  const ch = chance(margem);
  return (
    <li className="rounded-2xl border border-line bg-surface-2 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-ink">{i.sigla} <span className="font-normal text-ink-3">· {i.cidade} – {i.uf}</span></p>
          <p className="mt-0.5 text-[12.5px] text-ink-3">{i.cursos.slice(0, 3).join(", ")}</p>
        </div>
        {margem != null && <Badge tom={ch.tom}>{margem >= 0 ? "Passaria" : ch.rotulo}</Badge>}
      </div>
      <div className="mt-3 flex items-end gap-3">
        <label className="block w-40">
          <span className="mb-1 block text-[12px] font-medium text-ink-2">Nota de corte que vi</span>
          <NumberInput value={corte} min={0} max={1000} step={0.01} placeholder="ex.: 720,5" onChange={(v) => atualizar((s) => { s.prouniCortes[i.id] = v; })} />
        </label>
        <p className="pb-2 text-[13px] text-ink-2">
          {margem == null ? (media == null ? "Preencha suas notas." : "Anote o corte do curso.") : (
            <>Margem <b className={cx("tnum", margem >= 0 ? "text-success" : "text-danger")}>{margem >= 0 ? "+" : ""}{numero(margem, 1)}</b></>
          )}
        </p>
      </div>
      {i.id in BOLSAS && <><p className="mb-1.5 mt-3 text-[12.5px] font-medium text-ink-3">Fora do ProUni</p><Bolsas id={i.id} estado={estado} /></>}
    </li>
  );
}
