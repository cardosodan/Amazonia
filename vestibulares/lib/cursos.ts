/**
 * Cursos que aparecem no site. Os dados completos continuam guardados
 * (data/*); o site só mostra estes nove. Faculdades sem nenhum deles
 * entram com a alternativa mais próxima (Ciências Contábeis; senão
 * Administração ou Direito). O gerador do Sisu só traz Contábeis delas.
 * Para trazer outro curso de volta, acrescente-o aqui.
 */
export const CURSOS_SITE = {
  "eng-computacao": "Eng. de Computação",
  software: "Eng. de Software",
  cc: "Ciência da Computação",
  si: "Sistemas de Informação",
  ads: "Análise e Desenv. de Sistemas",
  eletrica: "Eng. Elétrica",
  mecanica: "Eng. Mecânica",
  civil: "Eng. Civil",
  producao: "Eng. de Produção",
  /** Alternativa, hoje só da Unifesp. */
  contabeis: "Ciências Contábeis",
  /** Porta de entrada da UFABC e da Unifesp (São José dos Campos): depois dele a pessoa escolhe Computação ou uma engenharia. */
  bct: "BC&T (UFABC e Unifesp)",
} as const;

export type CursoSite = keyof typeof CURSOS_SITE;

function norm(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Qual dos nove cursos é este (pelo nome oficial), ou null se não for nenhum.
 * Aceita ênfases e habilitações ("Engenharia Elétrica - Eletrônica",
 * "Engenharia de Produção Mecânica"). Licenciatura fica de
 * fora, e tecnólogo só entra em Análise e Desenvolvimento de Sistemas.
 */
export function cursoDoSite(nome: string, grau?: string, ies?: string): CursoSite | null {
  if (/^(tecnologia em )?analise e desenvolvimento de sistemas/.test(norm(nome))) return "ads";
  if (grau && /licenciatura|tecnol/i.test(norm(grau))) return null;
  const n = norm(nome).replace(/^abi - /, "");
  if (/^engenharia de produc/.test(n)) return "producao";
  if (/^engenharia civil/.test(n)) return "civil";
  if (/^engenharia eletrica/.test(n)) return "eletrica";
  if (/^engenharia mecanica/.test(n)) return "mecanica";
  if (/^engenharia (de|da) computacao|^engenharia eletronica e de computacao/.test(n)) return "eng-computacao";
  if (/engenharia de software/.test(n)) return "software";
  if (/^ciencias? (da|de) computacao/.test(n)) return "cc";
  // em 2026 a UFAM trocou o nome para "Computação" (entrada única, antes Ciência da Computação)
  if (ies === "UFAM" && n === "computacao") return "cc";
  if (/^sistemas de informacao/.test(n)) return "si";
  if (/^ciencias contabeis/.test(n)) return "contabeis";
  // na Unifesp, só o de São José dos Campos: o "do Mar", em Santos, leva a outras engenharias
  if ((ies === "UFABC" && /ciencia e tecnologia/.test(n)) || (ies === "UNIFESP" && /ciencia e tecnologia$/.test(n))) return "bct";
  return null;
}
