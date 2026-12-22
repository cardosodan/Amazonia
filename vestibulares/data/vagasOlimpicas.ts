/**
 * Vagas olímpicas que aceitam a OBS (Olimpíada Brasileira do Saber) ou a OBGP
 * (Olimpíada Brasileira de Geopolítica). As outras olimpíadas não entram.
 *
 * Unesp: Manual do Candidato "Olimpíadas Científicas Unesp 2027" (11/12/2026).
 * UFABC: Edital 58/2025 e anexos (ingresso 2026). UFC: Edital 38/2026.
 */
export type Olimpiada = "OBS" | "OBGP";

export interface VagaUnesp {
  curso: string;
  cidade: string;
  periodo: string;
  vagas: number;
  aceita: Olimpiada[];
}

export const MANUAL_UNESP = "https://vestibular.unesp.br/Home/2027/manualolimpiadascientificasunesp202711122026.pdf";
export const INSCRICAO_UNESP = "https://www.vunesp.com.br/vnsp2606";

const AS_DUAS: Olimpiada[] = ["OBS", "OBGP"];
const SO_OBS: Olimpiada[] = ["OBS"];

/** Os cursos do site. */
export const UNESP_PRINCIPAIS: VagaUnesp[] = [
  { curso: "Engenharia de Produção", cidade: "Itapeva", periodo: "tarde e noite", vagas: 10, aceita: SO_OBS },
  { curso: "Ciência da Computação", cidade: "Presidente Prudente", periodo: "tarde e noite", vagas: 5, aceita: AS_DUAS },
  { curso: "Engenharia Elétrica", cidade: "Guaratinguetá", periodo: "integral", vagas: 4, aceita: SO_OBS },
  { curso: "Engenharia Civil", cidade: "Ilha Solteira", periodo: "integral", vagas: 4, aceita: SO_OBS },
  { curso: "Engenharia de Produção", cidade: "Guaratinguetá", periodo: "integral", vagas: 3, aceita: AS_DUAS },
  { curso: "Engenharia Elétrica", cidade: "Ilha Solteira", periodo: "integral", vagas: 2, aceita: AS_DUAS },
  { curso: "Engenharia Civil", cidade: "Guaratinguetá", periodo: "integral", vagas: 2, aceita: SO_OBS },
];

/** Outras engenharias e Administração, que também aceitam. */
export const UNESP_OUTROS: VagaUnesp[] = [
  { curso: "Engenharia de Energia", cidade: "Rosana", periodo: "integral", vagas: 10, aceita: AS_DUAS },
  { curso: "Engenharia Industrial (Madeira)", cidade: "Itapeva", periodo: "integral", vagas: 10, aceita: AS_DUAS },
  { curso: "Engenharia de Pesca", cidade: "Registro", periodo: "integral", vagas: 10, aceita: AS_DUAS },
  { curso: "Engenharia Eletrônica e de Telecomunicações", cidade: "São João da Boa Vista", periodo: "integral", vagas: 8, aceita: AS_DUAS },
  { curso: "Engenharia Cartográfica e de Agrimensura", cidade: "Presidente Prudente", periodo: "integral", vagas: 8, aceita: AS_DUAS },
  { curso: "Engenharia de Materiais", cidade: "Guaratinguetá", periodo: "integral", vagas: 6, aceita: AS_DUAS },
  { curso: "Engenharia Aeronáutica", cidade: "São João da Boa Vista", periodo: "integral", vagas: 5, aceita: AS_DUAS },
  { curso: "Engenharia Ambiental", cidade: "Sorocaba", periodo: "integral", vagas: 4, aceita: AS_DUAS },
  { curso: "Engenharia Agronômica", cidade: "Registro", periodo: "integral", vagas: 4, aceita: AS_DUAS },
  { curso: "Engenharia Agronômica", cidade: "Dracena", periodo: "integral", vagas: 4, aceita: SO_OBS },
  { curso: "Engenharia Agronômica", cidade: "Botucatu", periodo: "integral", vagas: 2, aceita: AS_DUAS },
  { curso: "Engenharia de Bioprocessos e Biotecnologia", cidade: "Botucatu", periodo: "integral", vagas: 2, aceita: SO_OBS },
  { curso: "Engenharia de Bioprocessos e Biotecnologia", cidade: "Araraquara", periodo: "integral", vagas: 1, aceita: SO_OBS },
  { curso: "Administração", cidade: "Tupã", periodo: "integral", vagas: 4, aceita: AS_DUAS },
  { curso: "Administração", cidade: "Tupã", periodo: "noite", vagas: 4, aceita: AS_DUAS },
];

/** Listas de 2027 conferidas: nenhuma das duas olimpíadas aparece. */
export const NAO_ACEITAM = ["USP", "Unicamp", "UFMS", "UFCG"];
