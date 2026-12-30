import type { Acompanhamento, AppState, Exame, Status } from "@/lib/types";
import { hojeISO, uid } from "@/lib/format";
import { ACOMPANHADOS_INICIAIS, EXAMES_POR_ID } from "./exames";

export function criarAcompanhamento(exame: Exame, status: Status = "planejado"): Acompanhamento {
  const checklist = exame.checklist ?? [
    "Ler o edital completo",
    "Fazer a inscrição",
    "Pagar a taxa (ou pedir isenção)",
    "Conferir o local de prova",
  ];
  return {
    exameId: exame.id,
    status,
    prioridade: 2,
    curso: "",
    eventos: exame.eventos.map((e) => ({ ...e, id: uid("ev"), confirmada: false })),
    taxa: exame.moeda && exame.moeda !== "BRL" ? null : (exame.taxa ?? null),
    taxaPaga: false,
    checklist: checklist.map((texto) => ({ id: uid("ck"), texto, feito: false })),
    notas: "",
    criadoEm: hojeISO(),
  };
}

export function avisosPadrao(): AppState["avisos"] {
  return {
    tipos: ["inscricao-inicio", "inscricao-fim", "pagamento", "prova", "resultado", "matricula", "tarefa"],
    antecedencias: [7, 1, 0],
    durante: true,
    silenciados: [],
    push: { ativo: false },
  };
}

/** Vestibulares que passam a ser acompanhados por quem já usava o site. */
const MIGRACOES: { id: string; exames: string[] }[] = [
  // as olimpíadas e as vagas olímpicas saíram do site
  { id: "sem-olimpiadas", exames: [] },
  // só voltaram as vagas que aceitam a OBS ou a OBGP
  { id: "vo-obs-obgp", exames: ["vo-unesp"] },
  // todo processo passou a ter data de resultado (ver `completarResultados`)
  { id: "resultados-de-todos", exames: [] },
  // a Flint passou para agosto de 2028: some a marca de "inscrição feita" para 2027
  { id: "flint-2028", exames: [] },
];

/** Põe as datas de resultado do catálogo em quem já era acompanhado sem nenhuma, e acerta o SAT de março (é dia 6, não 13). */
function completarResultados(a: Acompanhamento): Acompanhamento {
  const ex = EXAMES_POR_ID[a.exameId];
  if (!ex || !Array.isArray(a.eventos)) return a;
  const eventos = a.eventos.map((e) => (a.exameId === "sat" && e.data === "2027-03-13" && !e.confirmada ? { ...e, data: "2027-03-06" } : e));
  if (!eventos.some((e) => e.tipo === "resultado")) {
    eventos.push(...ex.eventos.filter((e) => e.tipo === "resultado").map((e, i) => ({ ...e, id: `res-${a.exameId}-${i}`, confirmada: false })));
  }
  return { ...a, eventos };
}

/** Vestibulares que saíram do site: somem do que você acompanha. */
const EXAMES_REMOVIDOS = ["olimpicas", "olimpicas-usp", "olimpicas-unesp", "olimpicas-ufcg", "olimpicas-ufc", "olimpicas-ufms", "unipampa-enem"];
const TIPOS_AVISO_VALIDOS = new Set(avisosPadrao().tipos);

export function estadoInicial(): AppState {
  const acompanhamentos: AppState["acompanhamentos"] = {};
  for (const { id, status } of ACOMPANHADOS_INICIAIS) {
    const exame = EXAMES_POR_ID[id];
    if (exame) acompanhamentos[id] = criarAcompanhamento(exame, status);
  }
  return {
    versao: 1,
    perfil: {
      nome: "",
      cidadeOrigem: "Manaus – AM",
      anoIngresso: 2028,
      cursosInteresse: ["Ciência da Computação", "Engenharia de Computação", "Engenharia de Software"],
      escola: "privada",
      rendaFamiliar: null,
      pessoasFamilia: null,
      salarioMinimo: 1621,
    },
    acompanhamentos,
    examesCustom: [],
    simulados: [],
    sisu: {
      fonte: "manual",
      notas: { ling: null, hum: null, nat: null, mat: null, red: null },
      acertos: { ling: null, hum: null, nat: null, mat: null },
      favoritos: [],
      cursosCustom: [],
      ajustes: {},
    },
    faculdadesFavoritas: [],
    prouniCortes: {},
    migracoes: MIGRACOES.map((m) => m.id),
    avisos: avisosPadrao(),
    tarefas: [
      { id: uid("t"), texto: "Montar cronograma de estudos de 2027", feito: false },
      { id: uid("t"), texto: "Fazer o 1º simulado Enem completo e registrar aqui", feito: false },
      { id: uid("t"), texto: "Escolher a data do 1º SAT", feito: false },
    ],
  };
}

/** Garante que um estado salvo (ou importado) tenha todos os campos atuais. */
export function migrar(bruto: unknown): AppState {
  const base = estadoInicial();
  if (!bruto || typeof bruto !== "object") return base;
  const s = bruto as Partial<AppState>;
  const acompanhamentos = { ...(s.acompanhamentos ?? base.acompanhamentos) };
  for (const id of EXAMES_REMOVIDOS) delete acompanhamentos[id];
  // a parte de viagens saiu do site: o campo antigo é descartado
  for (const [id, a] of Object.entries(acompanhamentos)) {
    if (a && typeof a === "object" && "viagem" in a) {
      const { viagem: _v, ...semViagem } = a as typeof a & { viagem?: unknown };
      void _v;
      acompanhamentos[id] = semViagem;
    }
  }
  const migracoes = [...(s.migracoes ?? [])];
  const inscricoesFeitas = s.inscricoesFeitas && { ...s.inscricoesFeitas };
  for (const m of MIGRACOES) {
    if (migracoes.includes(m.id)) continue;
    if (m.id === "resultados-de-todos") for (const [id, a] of Object.entries(acompanhamentos)) if (a) acompanhamentos[id] = completarResultados(a);
    if (m.id === "flint-2028" && inscricoesFeitas) delete inscricoesFeitas["umflint|Ingresso em agosto de 2027 (EUA)"];
    for (const id of m.exames) {
      const ex = EXAMES_POR_ID[id];
      if (ex && !acompanhamentos[id]) acompanhamentos[id] = criarAcompanhamento(ex, "interesse");
    }
    migracoes.push(m.id);
  }
  // campo antigo das olimpíadas seguidas: não é mais usado
  const { olimpiadas: _antigo, ...resto } = s as Partial<AppState> & { olimpiadas?: unknown };
  void _antigo;
  const avisos = { ...base.avisos, ...(s.avisos ?? {}), push: { ...base.avisos.push, ...(s.avisos?.push ?? {}) } };
  avisos.tipos = avisos.tipos.filter((t) => TIPOS_AVISO_VALIDOS.has(t));
  return {
    ...base,
    ...resto,
    ...(inscricoesFeitas && { inscricoesFeitas }),
    migracoes,
    versao: 1,
    perfil: { ...base.perfil, ...(s.perfil ?? {}) },
    sisu: { ...base.sisu, ...(s.sisu ?? {}), notas: { ...base.sisu.notas, ...(s.sisu?.notas ?? {}) }, acertos: { ...base.sisu.acertos, ...(s.sisu?.acertos ?? {}) } },
    acompanhamentos,
    examesCustom: s.examesCustom ?? [],
    simulados: s.simulados ?? [],
    faculdadesFavoritas: s.faculdadesFavoritas ?? [],
    prouniCortes: s.prouniCortes ?? {},
    avisos,
    tarefas: s.tarefas ?? base.tarefas,
  };
}
