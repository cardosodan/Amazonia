/**
 * Quando cada PUC passa a aceitar o Enem 2026, quanto custa e se há isenção.
 * Aparece em Inscrições (quadro "PUCs com o Enem 2026"), e as datas viram avisos em lib/janeiro.ts.
 * Fontes: editais de cada uma, lidos em 30/12/2026. PUC-Rio, PUCRS e PUC Minas não têm
 * seleção aberta que use o Enem 2026: as datas do meio do ano são as de 2026 e podem mudar.
 */
export interface PucEnem {
  /** id em data/instituicoes.ts. */
  id: string;
  nome: string;
  cidade: string;
  /** Período em que dá para se inscrever com o Enem 2026. */
  quando: string;
  estimada?: boolean;
  taxa: string;
  isencao: "gratis" | "nao" | "sem-dado";
  resultado: string;
  obs: string;
  link: { rotulo: string; url: string };
}

export const PUCS_ENEM_2026: PucEnem[] = [
  {
    id: "pucsp", nome: "PUC-SP", cidade: "São Paulo", quando: "18 a 26/01, até 22h59", taxa: "R$ 100", isencao: "nao",
    resultado: "03/02", obs: "A inscrição abre em 05/01, mas espere a sua nota: a taxa não é devolvida.",
    link: { rotulo: "Inscrição", url: "https://nucvest.com.br/pucsp/vestibular/2027/verao/complementar/index.html" },
  },
  {
    id: "puccamp", nome: "PUC-Campinas", cidade: "Campinas", quando: "18 a 27/01, até 22h59", taxa: "R$ 58", isencao: "nao",
    resultado: "04/02", obs: "Já está aberta, mas espere a sua nota: a taxa não é devolvida.",
    link: { rotulo: "Inscrição", url: "https://vestibular.puc-campinas.edu.br" },
  },
  {
    id: "pucgoias", nome: "PUC Goiás", cidade: "Goiânia", quando: "18/01 a 14/02", taxa: "Grátis", isencao: "gratis",
    resultado: "Até 7 dias depois de se inscrever", obs: "Melhor de 28 a 31/01: a matrícula só vence depois do Sisu. Antes de 18/01, o site não aceita o ano 2026.",
    link: { rotulo: "Inscrição", url: "https://estude.pucgoias.edu.br/formas-de-ingresso/enem" },
  },
  {
    id: "pucpr", nome: "PUCPR", cidade: "Curitiba", quando: "18/01 a 21/03", taxa: "Grátis", isencao: "gratis",
    resultado: "Até 15 dias úteis depois de se inscrever", obs: "Já está aberta, mas a ficha pede as notas. Melhor a partir de 29/01, com o resultado do Sisu.",
    link: { rotulo: "Inscrição", url: "https://pucpr.my.site.com/PortalCandidato/s/inscricao?Campus=8&Concurso=3630" },
  },
  {
    id: "pucminas", nome: "PUC Minas", cidade: "Belo Horizonte", quando: "Bolsa social: janeiro e fevereiro", estimada: true, taxa: "Não achamos", isencao: "sem-dado",
    resultado: "Sai no edital", obs: "O vestibular de agora só aceita até o Enem 2025. A bolsa social, de 100% ou 50% por renda, é outra inscrição: em 2026 foi até 08/02. O edital de 2027 dirá se vale o Enem 2026. O vestibular do meio do ano também deve aceitar (em 2026, R$ 35, até 28/08).",
    link: { rotulo: "Página da bolsa", url: "https://www.pucminas.br/bolsa" },
  },
  {
    id: "pucrs", nome: "PUCRS", cidade: "Porto Alegre", quando: "Fim de abril a começo de junho", estimada: true, taxa: "R$ 60 em 2026", isencao: "nao",
    resultado: "Em 2026, 16/06", obs: "A seleção de agora só aceita até o Enem 2025. A do meio do ano deve aceitar o de 2026.",
    link: { rotulo: "Site do vestibular", url: "https://portal.pucrs.br/ensino/formas-de-ingresso/vestibular/" },
  },
  {
    id: "pucrio", nome: "PUC-Rio", cidade: "Rio de Janeiro", quando: "Maio a começo de junho", estimada: true, taxa: "R$ 60 em 2026", isencao: "nao",
    resultado: "Em 2026, 23/06", obs: "A entrada de março fechou em 07/09. A do meio do ano deve aceitar o Enem 2026.",
    link: { rotulo: "Site do vestibular", url: "https://www.puc-rio.br/vestibular/" },
  },
];

/**
 * Dias de olhar o site das inscrições que ainda não têm edital. Estimados pelo calendário de 2026
 * (PUC Goiás: pelo de 2025). Quando o edital sair, troque a data daqui pela oficial.
 */
export const LEMBRETES_PUCS = [
  { id: "minas1", nome: "PUC Minas", data: "2027-01-18", titulo: "Veja se abriu a bolsa social de 100%", dica: "Em 2026 a inscrição foi até 08/02, pela nota do Enem. Confira no edital se vale o Enem 2026." },
  { id: "minas2", nome: "PUC Minas", data: "2027-01-30", titulo: "Veja de novo se abriu a bolsa social de 100%", dica: "Em 2026 a inscrição foi até 08/02, pela nota do Enem. Confira no edital se vale o Enem 2026." },
  { id: "sp", nome: "PUC-SP (meio do ano)", data: "2027-03-26", titulo: "Veja se abriu a inscrição com o Enem 2026", dica: "Em 2026 abriu neste dia, por R$ 110, só para Direito, Administração, Economia e Relações Internacionais." },
  { id: "pr", nome: "PUCPR (meio do ano)", data: "2027-04-23", titulo: "Veja se abriu a inscrição com o Enem 2026", dica: "Em 2026 abriu neste dia e foi grátis." },
  { id: "rs", nome: "PUCRS (meio do ano)", data: "2027-04-28", titulo: "Veja se abriu a inscrição com o Enem 2026", dica: "Em 2026 abriu neste dia, por R$ 60, sem isenção." },
  { id: "rio", nome: "PUC-Rio (meio do ano)", data: "2027-05-06", titulo: "Veja se abriu a inscrição com o Enem 2026", dica: "Em 2026 abriu neste dia, por R$ 60, sem isenção." },
  { id: "goias", nome: "PUC Goiás (meio do ano)", data: "2027-05-17", titulo: "Veja se abriu a inscrição com o Enem 2026", dica: "Em 2025 o edital saiu em maio. No começo de 2027, pelo Enem, é grátis." },
  { id: "minas3", nome: "PUC Minas (meio do ano)", data: "2027-06-01", titulo: "Veja se abriu a inscrição com o Enem 2026", dica: "Não achamos o dia em que abriu em 2026. Foi até 28/08, por R$ 35." },
  { id: "camp", nome: "PUC-Campinas (meio do ano)", data: "2027-07-08", titulo: "Veja se abriu a inscrição com o Enem 2026", dica: "Em 2026 abriu neste dia e foi até 30/07." },
] as const;
