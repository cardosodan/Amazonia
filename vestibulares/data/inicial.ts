import type { Acompanhamento, AppState, Exame, Status } from "@/lib/types";
import { hojeISO, uid } from "@/lib/format";
import { ACOMPANHADOS_INICIAIS, EXAMES_POR_ID } from "./exames";
import { OLIMPIADAS } from "./olimpiadas";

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
    viagem: { cidade: exame.cidades[0]?.split(" (")[0] ?? "", passagem: null, hospedagem: null, outros: null, pago: false },
    checklist: checklist.map((texto) => ({ id: uid("ck"), texto, feito: false })),
    notas: "",
    criadoEm: hojeISO(),
  };
}

export function avisosPadrao(): AppState["avisos"] {
  return {
    tipos: ["inscricao-inicio", "inscricao-fim", "pagamento", "prova", "resultado", "matricula", "olimpiada", "tarefa"],
    antecedencias: [7, 1, 0],
    durante: true,
    silenciados: [],
    push: { ativo: false },
  };
}

/** Olimpíadas com alguma data (inscrição ou prova): seguidas para receber avisos. */
const OLIMPIADAS_COM_DATA = OLIMPIADAS.filter((o) => o.janelas.length > 0 || (o.fases?.length ?? 0) > 0).map((o) => o.id);

/** Vestibulares e olimpíadas que passam a ser acompanhados por quem já usava o site. */
const MIGRACOES: { id: string; exames: string[]; olimpiadas?: string[] }[] = [
  { id: "vo-ufc-ufms", exames: ["olimpicas-ufc", "olimpicas-ufms"] },
  { id: "avisos-olimpiadas", exames: [], olimpiadas: OLIMPIADAS_COM_DATA },
  // só ficaram olimpíadas para quem já terminou o ensino médio
  { id: "olimpiadas-adultos", exames: [], olimpiadas: OLIMPIADAS_COM_DATA },
];

const IDS_OLIMPIADAS = new Set(OLIMPIADAS.map((o) => o.id));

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
    olimpiadas: [...OLIMPIADAS_COM_DATA],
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
  const migracoes = [...(s.migracoes ?? [])];
  // olimpíadas que saíram do site não ficam na lista de seguidas
  const olimpiadas = (s.olimpiadas ?? []).filter((id) => IDS_OLIMPIADAS.has(id));
  for (const m of MIGRACOES) {
    if (migracoes.includes(m.id)) continue;
    for (const id of m.olimpiadas ?? []) if (!olimpiadas.includes(id)) olimpiadas.push(id);
    for (const id of m.exames) {
      const ex = EXAMES_POR_ID[id];
      if (ex && !acompanhamentos[id]) acompanhamentos[id] = criarAcompanhamento(ex, "interesse");
    }
    migracoes.push(m.id);
  }
  return {
    ...base,
    ...s,
    migracoes,
    versao: 1,
    perfil: { ...base.perfil, ...(s.perfil ?? {}) },
    sisu: { ...base.sisu, ...(s.sisu ?? {}), notas: { ...base.sisu.notas, ...(s.sisu?.notas ?? {}) }, acertos: { ...base.sisu.acertos, ...(s.sisu?.acertos ?? {}) } },
    acompanhamentos,
    examesCustom: s.examesCustom ?? [],
    simulados: s.simulados ?? [],
    faculdadesFavoritas: s.faculdadesFavoritas ?? [],
    prouniCortes: s.prouniCortes ?? {},
    olimpiadas,
    avisos: { ...base.avisos, ...(s.avisos ?? {}), push: { ...base.avisos.push, ...(s.avisos?.push ?? {}) } },
    tarefas: s.tarefas ?? base.tarefas,
  };
}
