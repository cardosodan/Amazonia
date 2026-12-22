import type { CursoSite } from "@/lib/cursos";

/**
 * Seleções de universidades públicas só pela nota do Enem, fora do Sisu, para
 * entrar em 2027. A inscrição é separada e não gasta as 2 opções do Sisu.
 * Enem-USP e Acesso Enem da UnB têm os próprios dados (enemUsp.ts e unb.ts).
 */
export interface CursoFora {
  curso: string;
  chave: CursoSite;
  onde: string;
  /** Vagas de ampla concorrência (só quando o edital separa). */
  ac?: number;
  vagas?: number;
  /** Corte que serve de referência, quando existe algum do mesmo curso. */
  ref?: { valor: number; nome: string };
}

export interface ProcessoFora {
  /** id em data/exames.ts (de onde vêm as datas) e o ciclo da janela. */
  exame: string;
  ciclo: string;
  inst: string;
  sigla: string;
  titulo: string;
  /** LC, CH, CN, MT, RED. */
  pesos: [number, number, number, number, number];
  regra: string;
  taxa: string;
  enem: string;
  aceita2026: boolean;
  resultado: string;
  aviso?: string;
  cursos: CursoFora[];
  inscricao: string;
  fonte: { rotulo: string; url: string };
}

export const FORA_DO_SISU: ProcessoFora[] = [
  {
    exame: "unifap-enem", ciclo: "Ingresso 2027", inst: "unifap", sigla: "Unifap", titulo: "Processo Seletivo Unifap 2027",
    pesos: [1, 1, 1, 1, 1], regra: "Soma das notas, sem pesos. Mínimo de 100 pontos em cada prova.",
    taxa: "Grátis", enem: "2025 ou 2026", aceita2026: true, resultado: "alguns dias depois do Enem",
    aviso: "Os cortes de referência são do último Sisu com esses cursos (2023), com 12 vagas de ampla. Agora são 25.",
    cursos: [
      { curso: "Ciência da Computação", chave: "cc", onde: "Macapá · Vespertino", vagas: 50, ac: 25, ref: { valor: 819.07, nome: "Sisu 2023" } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Macapá · Noturno", vagas: 50, ac: 25, ref: { valor: 807.24, nome: "Sisu 2023" } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Macapá · Matutino", vagas: 50, ac: 25, ref: { valor: 783.5, nome: "Sisu 2023" } },
    ],
    inscricao: "https://depsec.unifap.br/concursos/processos/6b0eaf7830a89f87deb4cf72",
    fonte: { rotulo: "resumo do Edital nº 10/2026", url: "https://www.pebsp.com/unifap-abre-1-625-vagas-em-38-cursos-de-graduacao-gratuitos-em-2027-dcs/" },
  },
  {
    exame: "unesp-enem", ciclo: "Ingresso 2027", inst: "unesp", sigla: "Unesp", titulo: "Unesp-Enem 2027",
    pesos: [2, 1, 1, 2, 2], regra: "Exatas: Linguagens, Matemática e Redação valem 2; Humanas e Natureza valem 1. Média simples mínima de 400.",
    taxa: "R$ 20 (pagar até 15/01)", enem: "2025 ou 2026 (vale a melhor)", aceita2026: true, resultado: "27/01/2027",
    aviso: "Só dá para escolher um curso, e são poucas vagas em cada um: veja o número no Anexo I da resolução. Não encontramos cortes de edições passadas.",
    cursos: [
      { curso: "Ciência da Computação", chave: "cc", onde: "Bauru, Presidente Prudente, Rio Claro e São José do Rio Preto" },
      { curso: "Sistemas de Informação", chave: "si", onde: "Bauru" },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Bauru, Guaratinguetá e Ilha Solteira" },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Bauru, Guaratinguetá e Ilha Solteira" },
      { curso: "Engenharia Civil", chave: "civil", onde: "Bauru, Guaratinguetá e Ilha Solteira" },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Bauru, Guaratinguetá e Itapeva" },
    ],
    inscricao: "https://www.vunesp.com.br/VNSP2604",
    fonte: { rotulo: "resumo da Resolução Unesp nº 27/2026", url: "https://www.pebsp.com/unesp-oferece-726-vagas-em-cursos-de-graduacao-com-ingresso-pelo-enem-dcs/" },
  },
  {
    exame: "pss-enem-ufpr", ciclo: "Ingresso 2027", inst: "ufpr", sigla: "UFPR", titulo: "PSS Enem UFPR 2027",
    pesos: [1, 1, 1, 1, 1], regra: "Soma das notas, sem pesos e sem nota mínima. Não tem cotas.",
    taxa: "Grátis", enem: "2022 a 2026 (você escolhe um)", aceita2026: true, resultado: "26/01/2027 (preliminar)",
    aviso: "A inscrição vai até 22/01 às 17h, depois de sair a nota do Enem (18/01). As vagas vão primeiro para a lista de espera do vestibular indígena. Em 2026, o curso teve só 1 vaga de ampla no Sisu, então o corte de referência é alto.",
    cursos: [
      { curso: "Engenharia de Produção", chave: "producao", onde: "Jandaia do Sul · Integral", vagas: 5, ref: { valor: 769.14, nome: "Sisu 2026" } },
    ],
    inscricao: "https://servicos.nc.ufpr.br/PortalNC/Concurso?concurso=PSSENEM2027",
    fonte: { rotulo: "Edital nº 138/2026", url: "https://servicos.nc.ufpr.br/PortalNC/PublicacaoDocumento?pub=9787" },
  },
  {
    exame: "maisenem-utfpr", ciclo: "Ingresso 2027", inst: "utfpr", sigla: "UTFPR", titulo: "MaisENEM UTFPR 2027/1",
    pesos: [1, 1, 1, 1, 1], regra: "Média com pesos por curso. Quem fez o vestibular da UTFPR passa na frente de quem usa o Enem.",
    taxa: "R$ 10 (pagar até 18/01)", enem: "2012 a 2025", aceita2026: false, resultado: "15/02/2027",
    aviso: "O Enem 2026 não vale aqui. Só serve para quem fez um Enem de 2012 a 2025 já tendo concluído o ensino médio até aquele ano. Guarde para o ano que vem.",
    cursos: [
      { curso: "Ciência da Computação", chave: "cc", onde: "Medianeira e Santa Helena", vagas: 7 },
      { curso: "Engenharia de Computação", chave: "eng-computacao", onde: "Pato Branco", vagas: 2 },
      { curso: "Engenharia de Software", chave: "software", onde: "Dois Vizinhos", vagas: 2 },
      { curso: "Sistemas de Informação", chave: "si", onde: "Francisco Beltrão e Londrina", vagas: 4 },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Londrina e Medianeira", vagas: 4 },
      { curso: "Engenharia Civil", chave: "civil", onde: "Apucarana, Campo Mourão, Guarapuava, Pato Branco e Toledo", vagas: 18 },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Apucarana, Cornélio Procópio, Medianeira e Pato Branco", vagas: 8 },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Cornélio Procópio, Guarapuava, Londrina e Pato Branco", vagas: 8 },
    ],
    inscricao: "https://www.utfpr.edu.br/cursos/estudenautfpr/maisenem",
    fonte: { rotulo: "resumo do Edital nº 65/2026", url: "https://www.pebsp.com/utfpr-oferece-258-vagas-em-80-ofertas-de-curso-em-3-formas-de-ingresso-dcs/" },
  },
];
