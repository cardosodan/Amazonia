import type { AppState } from "./types";

/**
 * Confere os dados que chegam de fora (link de transferência ou arquivo de backup) antes de
 * substituir os seus: um arquivo mal feito, ou feito por má-fé, deixaria o site sem abrir.
 */
type Regra = (v: unknown) => boolean;

const objeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
/** O campo pode faltar (backup antigo), mas, se vier, tem que ser do tipo certo. */
const talvez = (r: Regra): Regra => (v) => v === undefined || r(v);
const nulo = (r: Regra): Regra => (v) => v === null || r(v);
const texto = (max = 20_000): Regra => (v) => typeof v === "string" && v.length <= max;
const id = texto(300);
const numero: Regra = (v) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1e12;
const logico: Regra = (v) => typeof v === "boolean";
const dia: Regra = (v) => v === "" || (typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && v < "2101" && !Number.isNaN(Date.parse(v)));
const um = (...ops: unknown[]): Regra => (v) => ops.includes(v);
const lista = (r: Regra, max = 3000): Regra => (v) => Array.isArray(v) && v.length <= max && v.every(r);
const mapa = (r: Regra, max = 3000): Regra => (v) => objeto(v) && Object.keys(v).length <= max && Object.values(v).every(r);
const forma = (campos: Record<string, Regra>): Regra => (v) => objeto(v) && Object.entries(campos).every(([k, r]) => r(v[k]));

const nota = talvez(nulo(numero));
const notas = forma({ ling: nota, hum: nota, nat: nota, mat: nota, red: nota });
const pesos = forma({ ling: numero, hum: numero, nat: numero, mat: numero, red: numero });
const TIPO_EVENTO = um("inscricao-inicio", "inscricao-fim", "pagamento", "prova", "resultado", "matricula", "outro");

const evento = forma({ tipo: TIPO_EVENTO, titulo: texto(), data: dia, hora: talvez(texto(20)), fechaEm: talvez(texto(40)), confirmada: talvez(logico) });
const eventoSalvo: Regra = (v) => evento(v) && id((v as { id?: unknown }).id);

const acompanhamento = forma({
  exameId: id,
  status: um("interesse", "planejado", "inscrito", "pago", "prova-feita", "aprovado", "espera", "nao-aprovado", "desistiu"),
  prioridade: um(1, 2, 3),
  curso: texto(),
  eventos: lista(eventoSalvo, 500),
  taxa: nota,
  taxaPaga: talvez(logico),
  checklist: lista(forma({ id, texto: texto(), feito: logico }), 500),
  notas: texto(100_000),
  criadoEm: talvez(texto(40)),
});

const exame = forma({
  id,
  nome: texto(),
  instituicao: texto(),
  categoria: um("nacional", "publica", "privada", "tecnologia", "internacional", "local"),
  cidades: lista(texto()),
  resumo: texto(),
  formato: texto(),
  ingresso: lista(texto()),
  cursos: lista(texto()),
  taxa: nota,
  periodo: lista(forma({ etapa: texto(), quando: texto() })),
  dicas: lista(texto()),
  site: texto(),
  eventos: lista(evento, 500),
  checklist: talvez(lista(texto())),
  janelas: talvez(lista(forma({ ciclo: texto(), ini: talvez(dia), fim: dia, fechaEm: talvez(texto(40)), confirmada: logico }))),
});

const estado = forma({
  perfil: talvez(forma({
    nome: talvez(texto()), cidadeOrigem: talvez(texto()), anoIngresso: talvez(numero), cursosInteresse: talvez(lista(texto())),
    escola: talvez(texto(60)), rendaFamiliar: nota, pessoasFamilia: nota, salarioMinimo: talvez(numero),
  })),
  acompanhamentos: mapa(acompanhamento),
  examesCustom: talvez(lista(exame, 300)),
  simulados: talvez(lista(forma({
    id, data: dia, tipo: um("enem", "sat", "outro"), nome: texto(), enem: talvez(notas), acertos: talvez(notas),
    sat: talvez(forma({ ebrw: nota, math: nota })), outro: talvez(forma({ acertos: nota, total: nota })), obs: talvez(texto()),
  }))),
  sisu: talvez(forma({
    fonte: talvez(texto(20)), acertos: talvez(notas), notas: talvez(notas), favoritos: talvez(lista(id)),
    cursosCustom: talvez(lista(forma({ id, ies: texto(), iesNome: texto(), cidade: texto(), uf: texto(), regiao: texto(), curso: texto(), grau: texto(), turno: texto(), pesos, corte: numero }))),
    ajustes: talvez(mapa(forma({ corte: talvez(numero), pesos: talvez(pesos) }))),
  })),
  faculdadesFavoritas: talvez(lista(id)),
  tarefas: talvez(lista(forma({ id, texto: texto(), data: talvez(dia), feito: logico }))),
  prouniCortes: talvez(mapa(nulo(numero))),
  avisos: talvez(forma({
    tipos: talvez(lista(texto(40), 20)), antecedencias: talvez(lista((v) => numero(v) && (v as number) >= 0 && (v as number) <= 400, 30)), durante: talvez(logico), janeiro: talvez(logico),
    silenciados: talvez(lista(id)), push: talvez(forma({ ativo: logico, hashEnviado: talvez(texto(60)), enviadoEm: talvez(texto(60)) })), hashCalendario: talvez(texto(60)),
  })),
  migracoes: talvez(lista(id)),
  ultimoBackup: talvez(dia),
  boasVindasOculta: talvez(logico),
  instalarOculto: talvez(logico),
  opcoesSisu: talvez(lista(id, 10)),
  opcoesProuni: talvez(lista(id, 10)),
  favoritosProuni: talvez(lista(id)),
  docsProuni: talvez(lista(id)),
  parciaisSisu: talvez(mapa(lista(forma({ data: dia, nota: numero })))),
  matricula: talvez(lista(id)),
  aprovacoes: talvez(lista(forma({
    id, onde: texto(), curso: texto(), processo: texto(), situacao: um("aprovado", "espera", "matriculado", "recusado"),
    data: talvez(dia), colocacao: texto(), nota: texto(), prazoMatricula: talvez(dia), obs: texto(),
  }))),
  inscricoesFeitas: talvez(mapa(logico)),
  isencoesAprovadas: talvez(mapa(logico)),
  documentosProntos: talvez(mapa(logico)),
});

/** Tamanho máximo dos dados importados (um backup cheio tem menos de 1 MB). */
export const MAXIMO_IMPORTADO = 5_000_000;

/** Devolve os dados prontos para usar, ou `null` quando não são um backup válido deste site. */
export function conferirImportado(dados: unknown): AppState | null {
  if (!estado(dados)) return null;
  const limpo = structuredClone(dados) as AppState;
  // as datas salvas nunca têm link próprio: um link aqui só pode ter sido plantado
  for (const a of Object.values(limpo.acompanhamentos)) for (const e of a.eventos) delete (e as { url?: unknown }).url;
  return limpo;
}
