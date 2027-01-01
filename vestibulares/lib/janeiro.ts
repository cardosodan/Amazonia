import { CICLO_CONCURSO, CONCURSOS } from "@/data/concursos";
import { EXAMES } from "@/data/exames";
import { chaveEua, cicloEua, EUA_MET, LEMBRETES_EUA, LEMBRETES_EUA_2028, LEMBRETES_FLINT, PARA_EXAME_EUA, RESULTADOS_EUA } from "@/data/eua";
import { CICLO_HUNGRIA, LEMBRETES_BEHRING_PUC, LEMBRETES_HUNGRIA, PEDIR_ESCOLA_HUNGRIA, RESULTADO_HUNGRIA } from "@/data/hungria";
import { CICLO_PBMAX, LEMBRETES_PBMAX, RESULTADO_PBMAX } from "@/data/pbmax";
import { LEMBRETES_PUCS } from "@/data/pucs";
import { CICLO_FGV, CURSOS_FGV, resultadoFgv } from "@/data/fgv";
import { DEPOIS_DA_INSCRICAO, DEPOIS_FGV, LEMBRETES_EMAIL, LEMBRETES_UFABC } from "./depoisDaInscricao";
import { inscricaoFeita, isencaoAprovada } from "./feitas";
import { horaDeManaus } from "./format";
import type { AppState, OndeResultado, TipoEvento } from "./types";

/**
 * Datas do ingresso em 2027, para quem fez o Enem 2026: Enem-USP, Unesp-Enem,
 * PSS Enem da UFPR, Unifap, resultado do
 * Enem, Sisu 2027, ProUni 2027/1 e Acesso Enem da UnB. Alimentam o quadro "Janeiro decisivo", o
 * calendário e os avisos. As inscrições vêm de `janelas` (data/exames.ts).
 */
export const RESULTADO_ENEM = "2027-01-18";

export interface EventoJaneiro {
  id: string;
  /** Agrupa os eventos do mesmo processo (não é um id do catálogo). */
  exameId: string;
  exameNome: string;
  tipo: TipoEvento;
  titulo: string;
  data: string;
  /** Hora exata em que o prazo acaba, quando o edital diz. */
  fechaEm?: string;
  confirmada: boolean;
  /** Prazo de uma etapa curta: avisa só na véspera e no dia. */
  perto?: boolean | "dia";
  /** O que fazer, no texto da notificação. */
  dica?: string;
  url: string;
}

function janela(id: string, ciclo: string) {
  return EXAMES.find((e) => e.id === id)?.janelas?.find((j) => j.ciclo === ciclo);
}

/** Seleções menores: as datas de inscrição só vão para quem acompanha, para não encher a lista de todo mundo. O resultado vai para todos. */
export const SO_ACOMPANHADOS = ["vo-unesp", "maisenem-utfpr", "espm", "fgv", "fgv-adm-sp", "fgv-adm-bsb", "mackenzie", "fei", "maua", "ufrn-enem", "ufu-enem", "ufsc-enem", "ufscar-enem"];

/** `chave` dos eventos de janeiro → vestibular do catálogo e ciclo. */
export const JANEIRO_PARA_EXAME: Record<string, [exameId: string, ciclo: string]> = {
  "j27-enem": ["enem", "Enem 2026"],
  "j27-usp": ["enem-usp", "Ingresso 2027"],
  "j27-unb": ["acesso-enem-unb", "Ingresso 2027/2"],
  "j27-unicamp": ["enem-unicamp", "Ingresso 2027"],
  "j27-unesp": ["unesp-enem", "Ingresso 2027"],
  "j27-vounesp": ["vo-unesp", "Ingresso 2027"],
  "j27-ufpr": ["pss-enem-ufpr", "Ingresso 2027"],
  "j27-utfpr": ["maisenem-utfpr", "Ingresso 2027"],
  "j27-unifap": ["unifap-enem", "Ingresso 2027"],
  "j27-unir": ["unir-enem", "Ingresso 2027"],
  "j27-impa": ["impa-tech", "Ingresso 2027"],
  "j27-ufpa": ["ufpa", "Ingresso 2027"],
  "j27-uems": ["prouems", "Ingresso 2027"],
  "j27-udesc": ["udesc-historico", "Ingresso 2027"],
  "j27-ibmec": ["ibmec", "Ingresso 2027"],
  "j27-espm": ["espm", "Ingresso 2027"],
  "j27-fgv": ["fgv", "Ingresso 2027"],
  "j27-fgv-sp": ["fgv-adm-sp", "Ingresso 2027"],
  "j27-fgv-bsb": ["fgv-adm-bsb", "Ingresso 2027"],
  "j27-faap": ["faap", "Ingresso 2027.1 (nota do Enem)"],
  "j27-mackenzie": ["mackenzie", "Ingresso 2027.1 (2ª rodada)"],
  "j27-fei": ["fei", "Ingresso 2027 (vagas que sobraram)"],
  "j27-maua": ["maua", "Ingresso 2027 (vagas que sobraram)"],
  "j27-puccamp": ["puccamp", "Ingresso 2027"],
  "j27-pucsp": ["pucsp-enem", "Ingresso 2027 (Enem 2026)"],
  "j27-pucpr": ["pucpr", "Ingresso 2027"],
  "j27-pucgoias": ["pucgoias", "Ingresso 2027 (Enem 2026)"],
  "j27-psc": ["ufam", "Ingresso 2027"],
  "j27-uea": ["uea", "Ingresso 2027"],
  "j27-uerj": ["uerj-enem", "Ingresso 2027/2"],
  "j27-uff": ["uff-enem", "Ingresso 2027/2"],
  "j27-unifesp": ["unifesp-enem", "Ingresso 2027 (vagas que sobraram)"],
  "j27-ufrn": ["ufrn-enem", "Ingresso 2027/2"],
  "j27-ufu": ["ufu-enem", "Ingresso 2027/1 (sobras do Sisu)"],
  "j27-ufu2": ["ufu-enem", "Ingresso 2027/2 (sobras do vestibular)"],
  "j27-ufsc": ["ufsc-enem", "Ingresso 2027/2"],
  "j27-ufscar": ["ufscar-enem", "Ingresso 2027"],
  "j27-behring": ["behring", "Ingresso 2027"],
  "j27-sisu": ["sisu", "Sisu 2027"],
  "j27-prouni": ["prouni", "ProUni 2027/1"],
  ...PARA_EXAME_EUA,
  "j27-hungria": ["hungria", CICLO_HUNGRIA],
  "j27-pbmax": ["pbmax", CICLO_PBMAX],
};

/** Já aceita Enems antigos: o que abre é o uso da nota nova. */
const COM_ENEM_NOVO: Record<string, { titulo: string; dica: string; data?: string }> = {
  pucgoias: { titulo: "Já dá para se inscrever com o Enem 2026", dica: "É grátis. Inscrevendo de 28 a 31/01, você só paga a matrícula depois do resultado do Sisu." },
  // abrem antes de a nota sair e cobram taxa: o aviso é no dia da nota
  "pucsp-enem": { titulo: "Já dá para se inscrever com o Enem 2026", dica: "Custa R$ 100, sem isenção e sem devolução.", data: RESULTADO_ENEM },
  puccamp: { titulo: "Já dá para se inscrever com o Enem 2026", dica: "Custa R$ 58, sem isenção e sem devolução.", data: RESULTADO_ENEM },
};

interface Resultado {
  data: string;
  titulo: string;
  /** Data calculada por nós (o edital não traz o dia). */
  estimada?: boolean;
  /** Prévia ou chamada seguinte: só avisa quem acompanha o processo ou marcou a inscrição como feita. */
  extra?: boolean;
  /** Data que entrou depois: tem id próprio, para não herdar o silenciado do resultado principal. */
  id?: string;
  /** O que fazer quando sair, no lugar de "Passou? Anote na aba Aprovações". */
  dica?: string;
}

/**
 * Quando sai o resultado de cada processo com entrada em 2027. O resultado
 * principal de todos vira aviso; as outras chamadas, só de quem está no processo.
 * Regra do site: todo processo tem a data (ou `semDia`, se o edital não marca um dia)
 * e o endereço de onde ver o resultado (`onde`).
 */
export const RESULTADOS_2027: Record<string, { nome: string; onde: OndeResultado; lista: Resultado[]; semDia?: string }> = {
  "j27-usp": { nome: "Enem-USP 2027", onde: { url: "https://www.fuvest.br/enem-usp/", como: "Na página do Enem-USP, no site da Fuvest" }, lista: [
    { data: "2027-01-26", titulo: "1ª chamada" },
    { data: "2027-02-05", titulo: "2ª chamada", extra: true },
    { data: "2027-02-18", titulo: "3ª chamada", extra: true },
    { data: "2027-03-08", titulo: "1ª chamada da lista de espera", extra: true },
    { data: "2027-03-15", titulo: "2ª chamada da lista de espera", extra: true },
    { data: "2027-03-22", titulo: "3ª chamada da lista de espera", extra: true },
  ] },
  "j27-unicamp": { nome: "Enem-Unicamp 2027", onde: { url: "https://www.comvest.unicamp.br/ingresso-2027/enem-2027/", como: "Na página do Enem-Unicamp, no site da Comvest" }, lista: [
    { data: "2027-01-25", titulo: "1ª chamada" },
    { data: "2027-02-01", titulo: "2ª chamada", extra: true },
    { data: "2027-02-11", titulo: "3ª chamada", extra: true },
    { data: "2027-02-22", titulo: "4ª chamada", extra: true },
    { data: "2027-03-01", titulo: "5ª chamada", extra: true },
  ] },
  "j27-unesp": { nome: "Unesp-Enem 2027", onde: { url: "https://www.vunesp.com.br/VNSP2604", como: "Na página do Unesp-Enem, no site da Vunesp" }, lista: [
    { data: "2027-01-27", titulo: "1ª chamada" },
    { data: "2027-02-03", titulo: "2ª chamada", extra: true },
    { data: "2027-02-11", titulo: "3ª chamada", extra: true },
    { data: "2027-02-16", titulo: "4ª chamada", extra: true },
    { data: "2027-02-19", titulo: "5ª chamada", extra: true },
  ] },
  "j27-vounesp": { nome: "Unesp Olimpíadas 2027", onde: { url: "https://www.vunesp.com.br/vnsp2606", como: "Na página do processo, no site da Vunesp" }, lista: [
    { data: "2027-01-18", titulo: "Classificação prévia", extra: true },
    { data: "2027-01-27", titulo: "1ª chamada" },
    { data: "2027-02-03", titulo: "2ª chamada", extra: true },
    { data: "2027-02-11", titulo: "3ª chamada", extra: true },
    { data: "2027-02-16", titulo: "4ª chamada", extra: true },
    { data: "2027-02-19", titulo: "5ª chamada", extra: true },
  ] },
  "j27-ufpr": { nome: "PSS Enem UFPR 2027", onde: { url: "https://servicos.nc.ufpr.br/PortalNC/Concurso?concurso=PSSENEM2027", como: "Na página do PSS Enem, no site do NC/UFPR" }, lista: [
    { data: "2027-01-26", titulo: "Resultado preliminar" },
    { data: "2027-02-02", titulo: "Resultado definitivo" },
    { data: "2027-02-26", titulo: "1ª chamada complementar", extra: true },
    { data: "2027-03-10", titulo: "2ª chamada complementar", extra: true },
    { data: "2027-03-22", titulo: "3ª chamada complementar", extra: true },
  ] },
  "j27-utfpr": { nome: "MaisENEM UTFPR 2027", onde: { url: "https://www.utfpr.edu.br/cursos/estudenautfpr/maisenem/edicoes/enem-2027-1/resultados", como: "Na página de resultados do MaisENEM 2027/1" }, lista: [{ data: "2027-02-15", titulo: "1ª chamada" }] },
  "j27-unifap": { nome: "Unifap 2027 (Enem)", onde: { url: "https://depsec.unifap.br/concursos/processos/6b0eaf7830a89f87deb4cf72", como: "Na página do processo, no site do Depsec" }, lista: [
    { data: "2027-01-25", titulo: "Resultado provisório", estimada: true },
    { data: "2027-02-01", titulo: "Resultado final", estimada: true },
  ] },
  "j27-impa": { nome: "IMPA Tech 2027 (Enem)", onde: { url: "https://impatech.edu.br/processo-seletivo/atual/classificados/", como: "Em Classificados, no site do IMPA Tech" }, lista: [
    { data: "2027-01-20", titulo: "Lista da 2ª fase (marque a entrevista até 22/01)", extra: true },
    { data: "2027-01-29", titulo: "Resultado final" },
  ] },
  "j27-unir": { nome: "UNIR 2027 (Enem)", onde: { url: "https://processoseletivodiscente.unir.br/discente/", como: "No site do processo seletivo da UNIR" }, lista: [
    { data: "2027-01-27", titulo: "Resultado preliminar", extra: true },
    { data: "2027-02-04", titulo: "Resultado final" },
    { data: "2027-02-05", titulo: "Convocação da 1ª chamada", extra: true },
  ] },
  "j27-ufpa": { nome: "UFPA 2027 (Enem)", onde: { url: "https://ceps.ufpa.br", como: "No site do Ceps" }, lista: [{ data: "2027-01-29", titulo: "Listão dos aprovados", estimada: true }] },
  "j27-psc": { nome: "PSC UFAM 2027", onde: { url: "https://compec.ufam.edu.br", como: "Lista com os nomes, no site da Compec" }, lista: [{ data: "2027-01-25", titulo: "Resultado final" }] },
  // Edital nº 108/2026-GR/UEA, itens 2.1, 5.4 a 5.8 e 6
  "j27-uea": { nome: "UEA 2027 (Vestibular e SIS)", onde: { url: "https://selecao1.uea.edu.br/?dest=lista&area=21", como: "Em Matrícula Institucional, no site de seleções da UEA: abra o seu processo (Vestibular ou SIS)" }, lista: [
    { id: "matricula", data: "2027-01-13", titulo: "Resultado da matrícula (1ª chamada)", dica: "Foi indeferida? O recurso é só em 14 e 15/01." },
    { data: "2027-01-22", titulo: "2ª chamada", estimada: true },
    { data: "2027-02-19", titulo: "3ª chamada", estimada: true, extra: true },
  ] },
  "j27-uems": { nome: "ProUEMS 2027 (Enem)", onde: { url: "https://estude.uems.br/prouems-enem", como: "Na página do ProUEMS" }, lista: [{ data: "2027-01-27", titulo: "Resultado final" }] },
  "j27-udesc": { nome: "UDESC 2027 (histórico escolar)", onde: { url: "https://www.udesc.br/vestibular/historicoescolar2027-1", como: "Na página do processo, no site da UDESC" }, lista: [
    { data: "2027-02-01", titulo: "Inscrições aceitas", extra: true },
    { data: "2027-02-05", titulo: "Resultado final" },
  ] },
  "j27-espm": { nome: "ESPM 2027 (bolsa pelo Enem)", onde: { url: "https://www.espm.br/bolsas", como: "Por e-mail e no formulário de inscrição da ESPM" }, lista: [
    { data: "2027-01-21", titulo: "Resultado da seleção e da 1ª fase da bolsa", extra: true },
    { data: "2027-01-28", titulo: "Resultado da bolsa", extra: true },
  ] },
  "j27-fgv": { nome: "FGV Ciência de Dados (Rio) 2027", onde: { url: "https://vestibular.fgv.br/resultados?nid=474", como: "Na página de resultados do curso, no site da FGV" }, lista: [{ data: "2027-01-28", titulo: "Resultado pelo Enem", estimada: true, extra: true }] },
  // 7 dias úteis depois que o Inep entrega as notas (conta feita com 18/01). Em São Paulo, 25/01 é feriado da cidade
  "j27-fgv-sp": { nome: "FGV Administração (São Paulo) 2027", onde: { url: "https://vestibular.fgv.br/resultados?nid=48", como: "Na página de resultados do curso, no site da FGV" }, lista: [{ data: "2027-01-28", titulo: "Resultado pelo Enem", estimada: true, extra: true }] },
  "j27-fgv-bsb": { nome: "FGV Administração (Brasília) 2027", onde: { url: "https://vestibular.fgv.br/resultados?nid=471", como: "Na página de resultados do curso, no site da FGV" }, lista: [{ data: "2027-01-27", titulo: "Resultado pelo Enem", estimada: true, extra: true }] },
  "j27-mackenzie": { nome: "Mackenzie 2027 (2ª rodada)", onde: { url: "https://www.mackenzie.br/processos-seletivos/vestibular-graduacao/sao-paulo-higienopolis", como: "Na página do vestibular do Mackenzie" }, lista: [{ data: "2027-02-02", titulo: "Resultado", extra: true }] },
  "j27-maua": { nome: "Mauá 2027 (vagas que sobraram)", onde: { url: "https://maua.br/vestibular", como: "Na página do vestibular da Mauá, a partir das 17h de Manaus" }, lista: [{ data: "2027-01-27", titulo: "Resultado", extra: true }] },
  "j27-puccamp": { nome: "PUC-Campinas 2027 (Enem)", onde: { url: "https://vestibular.puc-campinas.edu.br/resultados/", como: "Em Resultado Individual, com o e-mail e a senha da inscrição" }, lista: [{ data: "2027-02-04", titulo: "Resultado pelo Enem", extra: true }] },
  "j27-pucsp": { nome: "PUC-SP 2027 (Enem)", onde: { url: "https://nucvest.com.br/pucsp/vestibular/2027/verao/complementar/index.html", como: "Na página do processo, no site da Nucvest" }, lista: [{ data: "2027-02-03", titulo: "1ª chamada", extra: true, dica: "Passou? A matrícula é até 12/02." }] },
  "j27-pucpr": { nome: "PUCPR 2027 (Enem)", onde: { url: "https://pucpr.my.site.com/PortalCandidato/s/login/?language=pt_BR", como: "No Portal do Candidato da PUCPR, com o seu login" }, lista: [], semDia: "Em até 15 dias úteis depois de você se inscrever. Quem passa tem 2 dias úteis para a matrícula" },
  // uma rodada a cada poucos dias; matrícula até 2 a 4 dias depois (Anexo I dos dois editais)
  "j27-pucgoias": { nome: "PUC Goiás 2027 (Enem)", onde: { url: "https://estude.pucgoias.edu.br/acompanhar", como: "Em Acompanhe a sua inscrição, no site da PUC Goiás" }, lista: [
    { data: "2027-01-21", titulo: "Resultado de quem se inscreve de 18 a 20/01", extra: true, dica: "Passou? A matrícula é até 25/01." },
    { data: "2027-01-25", titulo: "Resultado de quem se inscreve de 21 a 24/01", extra: true, dica: "Passou? A matrícula é até 27/01." },
    { data: "2027-01-28", titulo: "Resultado de quem se inscreve de 25 a 27/01", extra: true, dica: "Passou? A matrícula é até 01/02." },
    { data: "2027-02-01", titulo: "Resultado de quem se inscreve de 28 a 31/01", extra: true, dica: "Passou? A matrícula é até 03/02." },
    { data: "2027-02-04", titulo: "Resultado de quem se inscreve de 01 a 03/02", extra: true, dica: "Passou? A matrícula é até 08/02." },
    { data: "2027-02-11", titulo: "Resultado de quem se inscreve de 04 a 10/02", extra: true, dica: "Passou? A matrícula é até 15/02." },
    { data: "2027-02-15", titulo: "Resultado de quem se inscreve de 11 a 14/02", extra: true, dica: "Passou? A matrícula é até 17/02." },
  ] },
  // o manual só diz "a partir de 10/12": a resposta depende do dia da inscrição
  "j27-fei": { nome: "FEI 2027 (vagas que sobraram)", onde: { url: "https://portal.fei.edu.br", como: "No site da FEI" }, lista: [], semDia: "Sai aos poucos desde 10 de dezembro, sem dia marcado" },
  "j27-faap": { nome: "FAAP 2027 (nota do Enem)", onde: { url: "https://www.faap.br", como: "A FAAP avisa por telefone, e-mail e WhatsApp" }, lista: [], semDia: "Até 7 dias úteis depois da sua inscrição" },
  "j27-ibmec": { nome: "Ibmec 2027 (bolsa pelo Enem)", onde: { url: "https://www.ibmec.br/selecao", como: "No Portal do Candidato do Ibmec" }, lista: [{ data: "2027-01-23", titulo: "Resultado da bolsa", estimada: true }] },
  "j27-sisu": { nome: "Sisu 2027", onde: { url: "https://sisu.mec.gov.br", como: "No site do Sisu, com a conta gov.br" }, lista: [{ data: "2027-01-29", titulo: "Resultado da chamada regular" }] },
  "j27-prouni": { nome: "ProUni 2027/1", onde: { url: "https://acessounico.mec.gov.br/prouni", como: "No site do ProUni, com a conta gov.br" }, lista: [
    { data: "2027-02-03", titulo: "1ª chamada", estimada: true },
    { data: "2027-03-02", titulo: "2ª chamada", estimada: true },
  ] },
  "j27-unb": { nome: "Acesso Enem UnB 2027", onde: { url: "https://www.cebraspe.org.br/vestibulares/", como: "No site do Cebraspe" }, lista: [
    { data: "2027-06-02", titulo: "1ª chamada", estimada: true },
    { data: "2027-06-25", titulo: "2ª chamada", estimada: true, extra: true },
  ] },
  "j27-uerj": { nome: "UERJ 2027/2 (Enem)", onde: { url: "https://www.vestibular.uerj.br/", como: "Em Resultados, no site do vestibular da UERJ" }, lista: [
    { data: "2027-07-14", titulo: "Notas", estimada: true, extra: true },
    { data: "2027-08-14", titulo: "Classificação", estimada: true },
  ] },
  "j27-uff": { nome: "UFF 2027/2 (Enem)", onde: { url: "https://portal.coseac.uff.br/", como: "No site da Coseac" }, lista: [
    { data: "2027-06-19", titulo: "Resultado (a pré-matrícula começa no mesmo dia)", estimada: true },
    { data: "2027-07-20", titulo: "1ª reclassificação", estimada: true, extra: true },
    { data: "2027-08-05", titulo: "2ª reclassificação", estimada: true, extra: true },
    { data: "2027-08-14", titulo: "3ª reclassificação", estimada: true, extra: true },
  ] },
  "j27-behring": { nome: "Bolsa Behring 2027", onde: { url: "https://fundacaobehring.org/behring-scholars", como: "A Fundação avisa por e-mail. Olhe também o spam" }, lista: [{ data: "2027-01-20", titulo: "Resultado", dica: "Pode sair antes: 20/01 é o prazo. Ganhou? Dá para trocar as opções do Sisu até 23/01." }] },
  "j27-unifesp": { nome: "Unifesp 2027 (vagas que sobraram)", onde: { url: "https://ingresso.unifesp.br/", como: "No site de ingresso da Unifesp" }, lista: [{ data: "2027-03-17", titulo: "1ª chamada", estimada: true, extra: true }] },
  "j27-ufrn": { nome: "UFRN 2027/2 (Enem)", onde: { url: "https://comperve.ufrn.br/", como: "No site da Comperve" }, lista: [{ data: "2027-07-24", titulo: "Resultado final", estimada: true, extra: true }] },
  "j27-ufu": { nome: "UFU 2027/1 (sobras do Sisu)", onde: { url: "https://www.portalselecao.ufu.br", como: "No Portal de Seleção da UFU" }, lista: [{ data: "2027-04-17", titulo: "Resultado", estimada: true, extra: true }] },
  "j27-ufu2": { nome: "UFU 2027/2 (sobras do vestibular)", onde: { url: "https://www.portalselecao.ufu.br", como: "No Portal de Seleção da UFU" }, lista: [{ data: "2027-09-18", titulo: "1ª chamada", estimada: true, extra: true }] },
  "j27-ufscar": { nome: "UFSCar 2027 (vagas restantes)", onde: { url: "https://www.ingresso.ufscar.br/", como: "No site de ingresso da UFSCar" }, lista: [{ data: "2027-04-10", titulo: "Chamada única", estimada: true, extra: true }] },
  "j27-ufsc": { nome: "UFSC 2027/2 (Enem)", onde: { url: "https://processoseletivo20262.ufsc.br/", como: "No site da Coperve. Este é o endereço da edição de 2026" }, lista: [{ data: "2027-06-26", titulo: "Resultado", estimada: true, extra: true }] },
  ...RESULTADOS_EUA,
  "j27-hungria": RESULTADO_HUNGRIA,
  "j27-pbmax": RESULTADO_PBMAX,
};

/** Você acompanha o processo (e não encerrou) ou marcou a inscrição como feita. */
export function participa(estado: AppState, exame: string, ciclo: string) {
  const status = estado.acompanhamentos[exame]?.status;
  return (!!status && status !== "desistiu" && status !== "nao-aprovado") || inscricaoFeita(estado, exame, ciclo);
}

/**
 * Concursos. Os de `destaque` avisam a todos, com nome próprio; os outros que
 * fecham no mesmo dia viram um aviso só. Quem marcou "Já fiz" passa a receber
 * pagamento, prova e resultado.
 */
function eventosConcursos(estado: AppState): EventoJaneiro[] {
  const out: EventoJaneiro[] = [];
  const juntos = new Map<string, Set<string>>();
  for (const c of CONCURSOS) {
    const base = { exameId: c.id, exameNome: `Concurso ${c.nome}`, confirmada: true, url: `/concursos/#${c.id}` };
    if (inscricaoFeita(estado, c.id, CICLO_CONCURSO)) {
      if (c.isencaoSai) out.push({ ...base, id: "isencao", tipo: "outro", titulo: "Sai a resposta do pedido de isenção", dica: "Se foi negado, dá para pedir recurso ou pagar a taxa.", data: c.isencaoSai, perto: "dia" });
      if (c.pagaAte) out.push({ ...base, id: "paga", tipo: "pagamento", titulo: `Último dia para pagar a taxa (${c.cargo})`, data: c.pagaAte, perto: true });
      if (c.prova) out.push({ ...base, id: "prova", tipo: "prova", titulo: `Prova de ${c.cargo}`, data: c.prova.data, dica: `Onde: ${c.prova.onde}.` });
      if (c.resultado.data) out.push({ ...base, id: "resultado", tipo: "resultado", titulo: `Resultado de ${c.cargo}`, data: c.resultado.data, dica: c.resultado.texto });
    } else if (c.destaque) {
      if (c.abre) out.push({ ...base, id: "abre", tipo: "outro", titulo: `A inscrição abre às ${horaDeManaus(c.abreEm!)}`, dica: `Isenção da taxa: ${c.isencao}`, data: c.abre, perto: "dia" });
      if (c.isencaoAte) out.push({ ...base, id: "isencao-fim", tipo: "outro", titulo: "Último dia para pedir isenção da taxa", dica: c.isencao, data: c.isencaoAte, perto: true });
      out.push({ ...base, id: "fecha", tipo: "inscricao-fim", titulo: "Último dia de inscrição", data: c.fecha, fechaEm: c.fechaEm, perto: true });
    } else juntos.set(c.fecha, (juntos.get(c.fecha) ?? new Set()).add(c.nome));
  }
  for (const [data, nomes] of juntos) {
    out.push({ id: `fecha-${data}`, exameId: "conc-varios", exameNome: "Concursos", tipo: "outro", titulo: `Último dia de inscrição: ${[...nomes].join(", ")}`, data, confirmada: true, perto: "dia", url: "/concursos/" });
  }
  return out;
}

export function eventosJaneiro(estado: AppState): EventoJaneiro[] {
  if (estado.avisos.janeiro === false) return [];
  const out: EventoJaneiro[] = [];
  const usp = janela("enem-usp", "Ingresso 2027");
  if (usp) {
    const base = { exameId: "j27-usp", exameNome: "Enem-USP 2027", confirmada: usp.confirmada, url: "/inscricoes/?f=usp" };
    out.push(
      { ...base, id: "j27-usp-ini", tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: usp.ini! },
      { ...base, id: "j27-usp-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições", data: usp.fim, fechaEm: usp.fechaEm },
      { ...base, id: "j27-usp-taxa", tipo: "pagamento", titulo: "Último dia para pagar a taxa", data: "2027-01-11" },
    );
  }
  for (const [exame, chave, nome, inst, taxa] of [
    ["behring", "j27-behring", "Bolsa Behring 2027", "behring", null],
    ["pbmax", "j27-pbmax", "PBMax 2027 (bolsa)", "pbmax", null],
    ["unifap-enem", "j27-unifap", "Unifap 2027 (Enem)", "unifap", null],
    ["impa-tech", "j27-impa", "IMPA Tech 2027 (Enem)", "impatech", null],
    ["unesp-enem", "j27-unesp", "Unesp-Enem 2027", "unesp", "2027-01-15"],
    ["vo-unesp", "j27-vounesp", "Unesp Olimpíadas 2027", "unesp", null],
    ["unir-enem", "j27-unir", "UNIR 2027 (Enem)", "unir", null],
    ["udesc-historico", "j27-udesc", "UDESC 2027 (histórico escolar)", "udesc", null],
    ["pss-enem-ufpr", "j27-ufpr", "PSS Enem UFPR 2027", "ufpr", null],
    ["maisenem-utfpr", "j27-utfpr", "MaisENEM UTFPR 2027", "utfpr", "2027-01-18"],
    ["espm", "j27-espm", "ESPM 2027 (bolsa pelo Enem)", "espm", null],
    ["fgv", "j27-fgv", "FGV Ciência de Dados (Rio) 2027", "fgv-emap", null],
    ["fgv-adm-sp", "j27-fgv-sp", "FGV Administração (São Paulo) 2027", "fgv-eaesp", null],
    ["fgv-adm-bsb", "j27-fgv-bsb", "FGV Administração (Brasília) 2027", "fgv-eppg", null],
    ["mackenzie", "j27-mackenzie", "Mackenzie 2027 (2ª rodada)", "mackenzie", null],
    ["fei", "j27-fei", "FEI 2027 (vagas que sobraram)", "fei", null],
    ["maua", "j27-maua", "Mauá 2027 (vagas que sobraram)", "maua", null],
    ["puccamp", "j27-puccamp", "PUC-Campinas 2027 (Enem)", "puccamp", null],
    ["pucsp-enem", "j27-pucsp", "PUC-SP 2027 (Enem)", "pucsp", null],
    ["pucpr", "j27-pucpr", "PUCPR 2027 (Enem)", "pucpr", null],
    ["pucgoias", "j27-pucgoias", "PUC Goiás 2027 (Enem)", "pucgoias", null],
    ["uerj-enem", "j27-uerj", "UERJ 2027/2 (Enem)", "uerj", "2027-06-15"],
    ["uff-enem", "j27-uff", "UFF 2027/2 (Enem)", "uff", null],
    ["unifesp-enem", "j27-unifesp", "Unifesp 2027 (vagas que sobraram)", "unifesp", null],
    ["ufrn-enem", "j27-ufrn", "UFRN 2027/2 (Enem)", "ufrn", "2027-06-29"],
    ["ufu-enem", "j27-ufu", "UFU 2027/1 (sobras do Sisu)", "ufu", null],
    ["ufu-enem", "j27-ufu2", "UFU 2027/2 (sobras do vestibular)", "ufu", null],
    ["ufsc-enem", "j27-ufsc", "UFSC 2027/2 (Enem)", "ufsc", null],
    ["ufscar-enem", "j27-ufscar", "UFSCar 2027 (vagas restantes)", "ufscar", null],
  ] as const) {
    const ciclo = JANEIRO_PARA_EXAME[chave][1];
    const j = janela(exame, ciclo);
    if (!j) continue;
    if (SO_ACOMPANHADOS.includes(exame) && !estado.acompanhamentos[exame] && !inscricaoFeita(estado, exame, ciclo)) continue;
    const base = { exameId: chave, exameNome: nome, confirmada: j.confirmada, url: exame === "vo-unesp" ? "/vagas-olimpicas/" : `/inscricoes/?f=${inst}` };
    // na PUCPR a inscrição abriu em setembro: sem o começo, não sai um aviso por semana de "está aberta"
    if (exame !== "pucpr") out.push({ ...base, id: `${chave}-ini`, tipo: "inscricao-inicio", data: j.ini!, ...(COM_ENEM_NOVO[exame] ? { ...COM_ENEM_NOVO[exame], perto: "dia" as const } : { titulo: "Abertura das inscrições" }) });
    out.push(
      { ...base, id: `${chave}-fim`, tipo: "inscricao-fim", titulo: "Fim das inscrições", data: j.fim, fechaEm: j.fechaEm },
    );
    // aberta desde setembro: o aviso é no dia em que vale a pena se inscrever, com o resultado do Sisu na mão
    if (exame === "pucpr" && !inscricaoFeita(estado, exame, ciclo)) out.push({
      ...base, id: `${chave}-enem`, tipo: "outro", titulo: "Já aceita o Enem 2026", data: RESULTADO_ENEM, perto: "dia",
      dica: "É grátis. Pode esperar até 29/01, quando sai o Sisu.",
    }, {
      ...base, id: `${chave}-dia`, tipo: "outro", titulo: "Dia de se inscrever com o Enem 2026", data: "2027-01-29", perto: "dia",
      dica: "É grátis. Toque para ver o passo a passo.",
    });
    if (taxa) out.push({ ...base, id: `${chave}-taxa`, tipo: "pagamento", titulo: "Último dia para pagar a taxa", data: taxa });
    // na UERJ a isenção é pedida mais de um mês antes da inscrição
    if (exame === "uerj-enem") out.push(
      { ...base, id: `${chave}-isencao-ini`, tipo: "outro", titulo: "Abre o pedido de isenção da taxa", data: "2027-04-11" },
      { ...base, id: `${chave}-isencao`, tipo: "outro", titulo: "Último dia para pedir isenção da taxa", data: "2027-04-14" },
    );
    if (exame === "unifesp-enem") out.push(
      { ...base, id: `${chave}-edital`, tipo: "outro", titulo: "Veja se saiu o edital das vagas que sobraram do Sisu", dica: "Em 2026 saiu em 20/02. Confira a taxa, as datas e se quem já se matriculou pode entrar.", data: "2027-02-19", perto: "dia" },
      { ...base, id: `${chave}-vagas`, tipo: "outro", titulo: "Veja se saiu o quadro de vagas", dica: "É nele que aparece se sobrou vaga no BC&T de São José dos Campos.", data: "2027-03-02", perto: "dia" },
    );
    if (exame === "ufrn-enem") out.push({ ...base, id: `${chave}-isencao`, tipo: "outro", titulo: "Último dia para pedir isenção da taxa", data: "2027-06-21" });
    // prazos de quem já se inscreveu: perder a marcação da entrevista tira a pessoa da seleção
    if (exame === "impa-tech" && participa(estado, exame, ciclo)) out.push(
      { ...base, id: `${chave}-marcar`, tipo: "outro", titulo: "Último dia para marcar a entrevista, se você estiver na lista da 2ª fase", data: "2027-01-22" },
      { ...base, id: `${chave}-entrevista`, tipo: "prova", titulo: "Começam as entrevistas online (até 27/01)", data: "2027-01-23" },
      { ...base, id: `${chave}-matricula`, tipo: "matricula", titulo: "Último dia da matrícula no Rio (até 16h de Manaus)", data: "2027-02-05" },
    );
  }
  // quem tem medalha para a Unesp Olimpíadas também pode tentar a UFABC
  if (participa(estado, ...JANEIRO_PARA_EXAME["j27-vounesp"])) for (const { id, estimada, ...p } of LEMBRETES_UFABC) {
    out.push({ ...p, id: `j27-voufabc-${id}`, exameId: "j27-voufabc", exameNome: "UFABC", confirmada: !estimada, perto: id !== "fecha", url: "/vagas-olimpicas/" });
  }
  for (const { id, ...p } of LEMBRETES_EMAIL) {
    if (estado.acompanhamentos[p.exameId]?.status === "desistiu") continue;
    out.push({ ...p, id: `j27-${p.exameId}-${id}`, confirmada: true, perto: "dia", url: `/inscricoes/?f=${p.exameId}` });
  }
  for (const { id, nome, ...p } of LEMBRETES_PUCS) out.push({ ...p, id: `j27-puc-${id}`, exameId: `j27-puc-${id}`, exameNome: nome, tipo: "outro", confirmada: false, perto: "dia", url: "/inscricoes/?q=puc" });
  for (const u of EUA_MET) {
    const chave = chaveEua(u.id);
    const base = { exameId: chave, exameNome: u.sigla, confirmada: !u.abre2028, url: `/inscricoes/?f=${u.id}` };
    out.push({ ...base, id: `${chave}-fim`, tipo: "inscricao-fim", titulo: "Fim das inscrições", data: u.fim });
    if (!inscricaoFeita(estado, u.id, cicloEua(u))) for (const { id, ...p } of LEMBRETES_EUA) {
      if (id === u.id) out.push({ ...base, ...p, id: `${chave}-lembrete`, tipo: "outro", perto: true });
    }
  }
  for (const { id, ...p } of LEMBRETES_FLINT) out.push({ ...p, id: `j28-flint-${id}`, exameId: chaveEua("umflint"), exameNome: "UM-Flint", tipo: "outro", confirmada: false, perto: "dia", url: "/inscricoes/?f=umflint" });
  for (const { id, ...p } of LEMBRETES_EUA_2028) out.push({ ...p, id: `j27-eua-2028-${id}`, exameId: `j27-eua-2028-${id}`, exameNome: "Universidades de Michigan", tipo: "outro", confirmada: false, perto: "dia", url: "/inscricoes/?grupo=exterior" });
  const hungria = janela("hungria", CICLO_HUNGRIA);
  if (hungria) {
    const base = { exameId: "j27-hungria", exameNome: "Bolsa da Hungria 2027", confirmada: hungria.confirmada, url: "/inscricoes/?f=hungria" };
    out.push({ ...base, id: "j27-hungria-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições, às 9h", data: hungria.fim, fechaEm: hungria.fechaEm });
    const temHistorico = !!estado.documentosProntos?.[`hungria|${CICLO_HUNGRIA}|historico-ingles`];
    const lembretes = temHistorico ? LEMBRETES_HUNGRIA : [...PEDIR_ESCOLA_HUNGRIA, ...LEMBRETES_HUNGRIA];
    if (!inscricaoFeita(estado, "hungria", CICLO_HUNGRIA)) for (const { id, ...p } of lembretes) out.push({ ...base, ...p, id: `j27-hungria-${id}`, tipo: "outro", perto: "dia" });
  }
  if (!inscricaoFeita(estado, "pbmax", CICLO_PBMAX)) for (const { id, ...p } of LEMBRETES_PBMAX) out.push({ ...p, id: `j27-pbmax-${id}`, exameId: "j27-pbmax", exameNome: "PBMax 2027 (bolsa)", tipo: "outro", confirmada: true, perto: "dia", url: "/inscricoes/?f=pbmax" });
  for (const { id, ...p } of LEMBRETES_BEHRING_PUC) out.push({ ...p, id: `j28-behringpuc-${id}`, exameId: `j28-behringpuc-${id}`, exameNome: "Behring na PUC-Rio", tipo: "outro", confirmada: false, perto: "dia", url: "/inscricoes/?f=pucrio" });
  out.push(...eventosConcursos(estado));
  // a FGV tem 14 cursos com o mesmo cronograma: um aviso só para todos
  const naFgv = CURSOS_FGV.filter((c) => participa(estado, c.id, CICLO_FGV));
  if (naFgv.length) {
    const base = { exameId: "j27-fgv-todos", exameNome: "FGV 2027 (Enem)", url: "/fgv/" };
    const feitas = naFgv.filter((c) => inscricaoFeita(estado, c.id, CICLO_FGV));
    // quem já se inscreveu mandou o pedido junto com a inscrição
    if (!feitas.length) out.push({ ...base, id: "j27-fgv-isencao", tipo: "outro", titulo: "Último dia para pedir isenção da taxa", data: "2027-01-05", confirmada: true });
    // com a isenção aprovada em todos, não há mais o que conferir nem pagar
    const semResposta = feitas.filter((c) => !isencaoAprovada(estado, c.id, CICLO_FGV)).length;
    const faltam = semResposta < feitas.length ? ` (${semResposta === 1 ? "falta 1 curso" : `faltam ${semResposta} cursos`})` : "";
    if (semResposta) for (const { id, ...p } of DEPOIS_FGV) out.push({ ...base, ...p, titulo: p.titulo + faltam, id: `j27-fgv-depois-${id}`, confirmada: true, perto: p.tipo !== "pagamento" });
    // os três com ficha própria já têm o resultado em RESULTADOS_2027
    const semFicha = feitas.filter((c) => c.id.startsWith("fgv:"));
    for (const data of new Set(semFicha.map(resultadoFgv))) {
      const l = semFicha.filter((c) => resultadoFgv(c) === data);
      out.push({ ...base, id: `j27-fgv-res-${data}`, tipo: "resultado", titulo: l.length > 1 ? `Resultado de ${l.length} cursos` : `Resultado de ${l[0].nome} (${l[0].cidade})`, data, confirmada: false });
    }
  }
  const ibmec = janela("ibmec", "Ingresso 2027");
  if (ibmec && (estado.acompanhamentos.ibmec || inscricaoFeita(estado, "ibmec", "Ingresso 2027"))) {
    const base = { exameId: "j27-ibmec", exameNome: "Ibmec 2027 (bolsa pelo Enem)", confirmada: ibmec.confirmada, url: "/inscricoes/?f=ibmec" };
    out.push({ ...base, id: "j27-ibmec-fim", tipo: "inscricao-fim", titulo: "Último dia para concorrer à bolsa", data: ibmec.fim, fechaEm: ibmec.fechaEm });
    if (inscricaoFeita(estado, "ibmec", "Ingresso 2027")) out.push({ ...base, id: "j27-ibmec-mens", tipo: "pagamento", titulo: "1ª mensalidade, para quem ganhou a bolsa", data: "2027-01-28" });
  }
  out.push({ id: "j27-enem-res", exameId: "j27-enem", exameNome: "Enem 2026", tipo: "resultado", titulo: "Resultado", data: RESULTADO_ENEM, confirmada: true, url: "/chances/" });
  const sisu = janela("sisu", "Sisu 2027");
  if (sisu) {
    const base = { exameId: "j27-sisu", exameNome: "Sisu 2027", confirmada: sisu.confirmada, url: "/plano-sisu/" };
    out.push(
      { ...base, id: "j27-sisu-ini", tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: sisu.ini! },
      { ...base, id: "j27-sisu-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições", data: sisu.fim, fechaEm: sisu.fechaEm },
      { ...base, id: "j27-sisu-espera", tipo: "outro", titulo: "Último dia para entrar na lista de espera", data: "2027-02-02" },
    );
  }
  const prouni = janela("prouni", "ProUni 2027/1");
  if (prouni) {
    const base = { exameId: "j27-prouni", exameNome: "ProUni 2027/1", confirmada: prouni.confirmada, url: "/plano-prouni/" };
    out.push(
      { ...base, id: "j27-prouni-ini", tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: prouni.ini! },
      { ...base, id: "j27-prouni-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições", data: prouni.fim, fechaEm: prouni.fechaEm },
    );
  }
  const unb = janela("acesso-enem-unb", "Ingresso 2027/2");
  if (unb) {
    const base = { exameId: "j27-unb", exameNome: "Acesso Enem UnB 2027", confirmada: unb.confirmada, url: "/chances/?inst=unb" };
    out.push(
      { ...base, id: "j27-unb-ini", tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: unb.ini! },
      { ...base, id: "j27-unb-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições", data: unb.fim, fechaEm: unb.fechaEm },
    );
  }
  for (const [chave, { nome, lista }] of Object.entries(RESULTADOS_2027)) {
    const [exame, ciclo] = JANEIRO_PARA_EXAME[chave];
    const dentro = participa(estado, exame, ciclo);
    let principal = true;
    for (const r of lista) {
      // o 1º resultado que vale para todos guarda o id antigo, para respeitar o que já foi silenciado
      const id = r.id ? `${chave}-res-${r.id}` : !r.extra && principal ? `${chave}-res` : `${chave}-res-${r.data}`;
      if (!r.extra && !r.id) principal = false;
      if (r.extra && !dentro) continue;
      out.push({ id, exameId: chave, exameNome: nome, tipo: "resultado", titulo: r.titulo, dica: r.dica, data: r.data, confirmada: !r.estimada, url: "/resultados/" });
    }
    if (inscricaoFeita(estado, exame, ciclo)) for (const { id, tipo, titulo, dica, data } of DEPOIS_DA_INSCRICAO[chave] ?? []) {
      out.push({ id: `${chave}-depois-${id}`, exameId: chave, exameNome: nome, tipo, titulo, dica, data, confirmada: true, perto: tipo !== "pagamento", url: tipo === "matricula" ? "/resultados/" : `/inscricoes/?f=${exame}` });
    }
  }
  return out;
}
