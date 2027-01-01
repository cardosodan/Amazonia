import { cursoDoSite } from "./cursos";

/** Áreas do modo azul (cursos fora do foco), na ordem em que aparecem nos filtros. */
export const AREAS_OUTROS: Record<string, string> = {
  saude: "Saúde",
  humanas: "Humanas e Direito",
  negocios: "Negócios",
  comunicacao: "Comunicação e artes",
  engenharias: "Outras engenharias",
  exatas: "Exatas",
  biologicas: "Biológicas e ambientais",
  agrarias: "Agrárias",
  tecnologia: "Outros de tecnologia",
  letras: "Letras e educação",
};

/** A primeira regra que bate vale. */
const REGRAS: [keyof typeof AREAS_OUTROS & string, RegExp][] = [
  ["agrarias", /veterinari|agronom|zootec|florestal|pesca|aquicul|aquacul|agroecolog|agroindustr|agronegoc|agricola|agropecu|alimentos|laticin|rural|do campo|cooperativ|viticultura|horticultura/],
  ["engenharias", /engenharia/],
  ["letras", /^letras|lingu|pedagog|educa(cao|dor)(?! fisica)|traducao|libras|literat|^ingles|^espanhol|infancias|psicopedagog/],
  ["tecnologia", /comput|ciberneti|data science|game|informatic|sistemas|software|inteligencia artificial|dados|redes de|jogos|tecnologias? da informacao|ciberseg|seguranca da informacao|internet|automacao|mecatronic|robotic|eletronic|telecomunic|telematica/],
  ["negocios", /administra|contab|(?<!bibliot)econom|gestao (?!ambiental|e analise ambiental)|gestao$|secretariado|imobiliari|atuaria|financ|comercio|logistic|marketing|negocio|turismo|hotel|eventos|recursos humanos|processos gerenciais|gastronom|governanca/],
  ["biologicas", /biolog|biotec|ambient(?!es)|ciencias naturais|natureza|ecolog|biociencia|bioprocess|biodiversidade|bioquimic|ocean|ciencias do mar|genetica|microbiolog/],
  ["saude", /medic|quiroprax|optometr|naturolog|ontopsic|enferm|odontolog|farmac|fisioterap|nutric|biomedic|terapia|fonoaudio|saude|obstetr|radiolog|educacao fisica|psicolog|gerontolog|oftalm|esport|estetica(?! e teoria)|optica|cosmetic|instrumentacao cirurg/],
  ["comunicacao", /jornal|desenho industrial|midias|public|comunic|audiovisual|cinema|radio|artes|music|teatr|danca|design|moda|arquitet|museolog|bibliotec|arquivolog|fotograf|cenograf|producao cultural|produc(ao|oes) (multim|fono)|conservacao|restaur|indumentaria|canto|composicao|regencia|instrumento|interiores|expressao grafica|estudos de midia|artista|atuacao|interpretacao|escultura|pintura|gravura/],
  ["exatas", /matemat|fisic|quimic|estatistic|geolog|geofis|meteorolog|astronom|geocienc|exatas|ciencias? e tecnologia|tecnologia|ciencias? da terra|materiais|nanotec|geoprocess|agriment|construcao|edific|mineracao|petroleo|metrolog|minera|aeronaut|aeronave|aviacao|manutencao|metalurg|seguranca no trabalho|sucroalcool/],
];

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

export function areaOutros(curso: string): string {
  const n = norm(curso).replace(/^(abi|area basica de ingresso) - /, "");
  return REGRAS.find(([, rx]) => rx.test(n))?.[0] ?? "humanas";
}

/** O curso já aparece no modo verde? (Contábeis só aparece lá na Unifesp.) */
export function jaNoSite(curso: string, grau?: string, ies?: string): boolean {
  const k = cursoDoSite(curso.replace(/^Sistema de Informação/i, "Sistemas de Informação"), grau, ies);
  return k != null && (k !== "contabeis" || ies === "UNIFESP");
}
