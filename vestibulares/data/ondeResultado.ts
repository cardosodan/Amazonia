import type { OndeResultado } from "@/lib/types";
import { ONDE_EUA } from "./eua";
import { ONDE_HUNGRIA } from "./hungria";
import { ONDE_PBMAX } from "./pbmax";

/**
 * Onde cada vestibular do catálogo publica o resultado. Vale para qualquer ano;
 * a página exata do ingresso 2027 fica em RESULTADOS_2027 (lib/janeiro.ts).
 * Todo vestibular precisa estar aqui: sem isso o site não compila (lib/conferirResultados.ts).
 * `semDia` diz por que ainda não há data, para quem não tem nenhuma no calendário.
 */
export const ONDE_RESULTADO: Record<string, OndeResultado & { semDia?: string }> = {
  enem: { url: "https://enem.inep.gov.br/participante/", como: "Na Página do Participante, com a conta gov.br" },
  sisu: { url: "https://sisu.mec.gov.br", como: "No site do Sisu, com a conta gov.br" },
  prouni: { url: "https://acessounico.mec.gov.br/prouni", como: "No site do ProUni, com a conta gov.br" },
  fies: { url: "https://acessounico.mec.gov.br/fies", como: "No site do Fies, com a conta gov.br" },
  behring: { url: "https://fundacaobehring.org/behring-scholars", como: "A Fundação avisa por e-mail. Olhe também o spam" },
  inteli: { url: "https://www.inteli.edu.br", como: "No site do Inteli" },
  insper: { url: "https://www.insper.edu.br", como: "No site do Insper" },
  fgv: { url: "https://vestibular.fgv.br/resultados?nid=474", como: "Na página de resultados do curso, no site da FGV" },
  "fgv-adm-sp": { url: "https://vestibular.fgv.br/resultados?nid=48", como: "Na página de resultados do curso, no site da FGV", semDia: "O edital da próxima entrada ainda não saiu" },
  "fgv-adm-bsb": { url: "https://vestibular.fgv.br/resultados?nid=471", como: "Na página de resultados do curso, no site da FGV", semDia: "O edital da próxima entrada ainda não saiu" },
  itec: { url: "https://admissoes.itec.org.br", como: "No portal de admissões do ITEC", semDia: "A inscrição ainda não abriu" },
  puccamp: { url: "https://vestibular.puc-campinas.edu.br/resultados/", como: "Na página de resultados da PUC-Campinas", semDia: "O edital da próxima entrada ainda não saiu" },
  pucpr: { url: "https://pucpr.my.site.com/PortalCandidato/s/login/?language=pt_BR", como: "No Portal do Candidato da PUCPR, com o seu login", semDia: "Em até 15 dias úteis depois de você se inscrever. Quem passa tem 2 dias úteis para a matrícula" },
  pucgoias: { url: "https://estude.pucgoias.edu.br/acompanhar", como: "Em Acompanhe a sua inscrição, no site da PUC Goiás", semDia: "O edital da próxima entrada ainda não saiu" },
  ibmec: { url: "https://www.ibmec.br/selecao", como: "No Portal do Candidato do Ibmec", semDia: "O edital da próxima entrada ainda não saiu" },
  faap: { url: "https://www.faap.br", como: "A FAAP avisa por telefone, e-mail e WhatsApp" },
  link: { url: "https://lsb.edu.br/processo-seletivo", como: "No site da Link", semDia: "São várias turmas por ano, cada uma com a sua data" },
  fiap: { url: "https://www.fiap.com.br", como: "No site da FIAP" },
  mackenzie: { url: "https://www.mackenzie.br/processos-seletivos/vestibular-graduacao/sao-paulo-higienopolis", como: "Na página do vestibular do Mackenzie" },
  "pucsp-enem": { url: "https://nucvest.com.br/pucsp/vestibular/2027/verao/complementar/index.html", como: "Na página do processo, no site da Nucvest", semDia: "O edital da próxima entrada ainda não saiu" },
  pucsp: { url: "https://www.pucsp.br", como: "No site da PUC-SP" },
  pucrio: { url: "https://www.puc-rio.br", como: "No site da PUC-Rio" },
  espm: { url: "https://www.espm.br/bolsas", como: "Por e-mail e no formulário de inscrição da ESPM" },
  fei: { url: "https://portal.fei.edu.br", como: "No site da FEI" },
  maua: { url: "https://maua.br/vestibular", como: "Na página do vestibular da Mauá" },
  fuvest: { url: "https://www.fuvest.br", como: "No site da Fuvest" },
  unicamp: { url: "https://www.comvest.unicamp.br", como: "No site da Comvest" },
  unesp: { url: "https://www.vunesp.com.br", como: "No site da Vunesp" },
  "enem-usp": { url: "https://www.fuvest.br/enem-usp/", como: "Na página do Enem-USP, no site da Fuvest" },
  "acesso-enem-unb": { url: "https://www.cebraspe.org.br/vestibulares/", como: "No site do Cebraspe" },
  "uerj-enem": { url: "https://www.vestibular.uerj.br/", como: "Em Resultados, no site do vestibular da UERJ" },
  "uff-enem": { url: "https://portal.coseac.uff.br/", como: "No site da Coseac" },
  "unifesp-enem": { url: "https://ingresso.unifesp.br/", como: "No site de ingresso da Unifesp" },
  "ufrn-enem": { url: "https://comperve.ufrn.br/", como: "No site da Comperve" },
  "ufu-enem": { url: "https://www.portalselecao.ufu.br", como: "No Portal de Seleção da UFU" },
  "ufsc-enem": { url: "https://processoseletivo20262.ufsc.br/", como: "Na página do processo, no site da Coperve. Este é o endereço da edição de 2026" },
  "ufscar-enem": { url: "https://www.ingresso.ufscar.br/", como: "No site de ingresso da UFSCar" },
  "unesp-enem": { url: "https://www.vunesp.com.br", como: "No site da Vunesp" },
  "vo-unesp": { url: "https://www.vunesp.com.br", como: "No site da Vunesp" },
  "pss-enem-ufpr": { url: "https://servicos.nc.ufpr.br/PortalNC/", como: "No site do NC/UFPR" },
  "unifap-enem": { url: "https://depsec.unifap.br/concursos/", como: "No site do Depsec" },
  ilum: { url: "https://ilum.cnpem.br", como: "No site da Ilum" },
  "impa-tech": { url: "https://impatech.edu.br/processo-seletivo/atual/classificados/", como: "Em Classificados, no site do IMPA Tech", semDia: "O edital da próxima entrada ainda não saiu" },
  "unir-enem": { url: "https://processoseletivodiscente.unir.br/discente/", como: "No site do processo seletivo da UNIR", semDia: "O edital da próxima entrada ainda não saiu" },
  "udesc-historico": { url: "https://www.udesc.br/vestibular", como: "No site do vestibular da UDESC", semDia: "O edital da próxima entrada ainda não saiu" },
  "maisenem-utfpr": { url: "https://www.utfpr.edu.br/cursos/estudenautfpr/maisenem", como: "Na página do MaisENEM, no site da UTFPR" },
  "enem-unicamp": { url: "https://www.comvest.unicamp.br", como: "No site da Comvest" },
  ufpa: { url: "https://ceps.ufpa.br", como: "No site do Ceps" },
  sat: { url: "https://satsuite.collegeboard.org/sat", como: "Na sua conta do College Board" },
  ingles: { url: "https://englishtest.duolingo.com", como: "Na sua conta do teste que você fizer", semDia: "Você escolhe o dia da prova" },
  portugal: { url: "https://www.study-research.pt", como: "No site de cada universidade", semDia: "Cada universidade tem o seu calendário" },
  uea: { url: "https://www.uea.edu.br", como: "No site da UEA" },
  ufam: { url: "https://compec.ufam.edu.br", como: "No site da Compec" },
  ...ONDE_EUA,
  pbmax: { ...ONDE_PBMAX, semDia: "A data de 2027 ainda não saiu" },
  hungria: { ...ONDE_HUNGRIA, semDia: "Sai a partir do fim de junho, sem dia certo" },
};
