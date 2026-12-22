import type { CursoSite } from "@/lib/cursos";

/**
 * Seleções de universidades públicas só pela nota do Enem, fora do Sisu, para
 * entrar em 2027. A inscrição é separada e não gasta as 2 opções do Sisu.
 * Enem-USP e Acesso Enem da UnB têm os próprios dados (enemUsp.ts e unb.ts).
 */
export interface CursoFora {
  curso: string;
  /** Um dos cursos do site. Sem chave, aparece o nome em `curso`. */
  chave?: CursoSite;
  onde: string;
  /** Vagas de ampla concorrência (só quando o edital separa). */
  ac?: number;
  vagas?: number;
  /** Corte que serve de referência, quando existe algum do mesmo curso. */
  ref?: { valor: number; nome: string };
  /** Nota do último aprovado em cada chamada da edição passada. */
  chamadas?: { nome: string; valor: number }[];
  /**
   * Unesp: nota ESTIMADA do último convocado (1ª chamada, última chamada e
   * última chamada da cota de escola pública), arredondada de 5 em 5. A curva
   * posição → nota vem das listas completas do PSS Enem UFPR 2026 em 11 cursos
   * de Exatas, +18 pontos pelos pesos da Unesp. Prevendo cada curso sem usar os
   * dados dele, o desvio foi de cerca de 25 pontos. Nos cortes reais da UFSCar no Sisu 2026,
   * que tem os mesmos pesos, a curva ficou de 7 a 24 pontos acima.
   */
  /**
   * Unesp: a lista oficial traz só a ordem de classificação, sem nota. Posição
   * geral do último convocado, na 1ª e na última chamada de 2026.
   */
  estimativa?: { primeira: number; ultima: number; publica: number };
  posicao?: { de: number; geral: [number, number]; publica: [number, number]; ppi: [number, number] };
}

export interface ProcessoFora {
  /** id em data/exames.ts (de onde vêm as datas) e o ciclo da janela. */
  exame: string;
  ciclo: string;
  inst: string;
  sigla: string;
  titulo: string;
  /** LC, CH, CN, MT, RED. `null`: não usa o Enem ou os pesos não foram confirmados. */
  pesos: [number, number, number, number, number] | null;
  /** Quando os pesos são de outra seleção, diz de qual. */
  pesosRotulo?: string;
  /** Campus do interior de universidade fora do top 50: fica num grupo à parte. */
  interior?: boolean;
  regra: string;
  taxa: string;
  enem: string;
  aceita2026: boolean;
  resultado: string;
  aviso?: string;
  /** O que os cortes de referência significam, quando não há margem calculada. */
  notaCortes?: string;
  cursos: CursoFora[];
  inscricao: string;
  fonte: { rotulo: string; url: string };
  fonteCortes?: { rotulo: string; url: string };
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
    aviso: "Só dá para escolher um curso. As notas com ~ são estimativas nossas, com erro típico de 25 a 30 pontos para mais ou para menos: a Unesp só divulga a ordem de classificação, e a conversão usa listas da UFPR com nota. A última chamada de 2026 foi a 4ª, e depois houve uma relação adicional com as vagas que sobraram.",
    cursos: [
      { curso: "Ciência da Computação", chave: "cc", onde: "Bauru · Integral", vagas: 3, ac: 1, estimativa: { primeira: 860, ultima: 815, publica: 740 }, posicao: { de: 594, geral: [1, 4], publica: [24, 55], ppi: [143, 178] } },
      { curso: "Ciência da Computação", chave: "cc", onde: "Rio Claro · Noturno", vagas: 3, ac: 1, estimativa: { primeira: 840, ultima: 790, publica: 760 }, posicao: { de: 322, geral: [1, 5], publica: [2, 19], ppi: [16, 56] } },
      { curso: "Ciência da Computação", chave: "cc", onde: "Rio Claro · Integral", vagas: 3, ac: 1, estimativa: { primeira: 840, ultima: 790, publica: 755 }, posicao: { de: 303, geral: [1, 5], publica: [4, 20], ppi: [59, 90] } },
      { curso: "Sistemas de Informação", chave: "si", onde: "Bauru · Noturno", vagas: 4, ac: 2, estimativa: { primeira: 820, ultima: 790, publica: 765 }, posicao: { de: 358, geral: [2, 6], publica: [8, 19], ppi: [107, 124] } },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Guaratinguetá · Integral", vagas: 3, ac: 1, estimativa: { primeira: 835, ultima: 790, publica: 680 }, posicao: { de: 238, geral: [1, 4], publica: [25, 71], ppi: [76, 181] } },
      { curso: "Ciência da Computação", chave: "cc", onde: "São José do Rio Preto · Integral", vagas: 4, ac: 2, estimativa: { primeira: 825, ultima: 785, publica: 735 }, posicao: { de: 452, geral: [2, 8], publica: [28, 48], ppi: [118, 202] } },
      { curso: "Ciência da Computação", chave: "cc", onde: "Presidente Prudente · Vespertino/noturno", vagas: 4, ac: 2, estimativa: { primeira: 815, ultima: 785, publica: 730 }, posicao: { de: 295, geral: [2, 6], publica: [10, 33], ppi: [16, 63] } },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Bauru · Vespertino/noturno", vagas: 4, ac: 2, estimativa: { primeira: 820, ultima: 780, publica: 715 }, posicao: { de: 376, geral: [2, 8], publica: [29, 60], ppi: [86, 207] } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Bauru · Integral", vagas: 6, ac: 3, estimativa: { primeira: 815, ultima: 775, publica: 685 }, posicao: { de: 492, geral: [3, 13], publica: [27, 141], ppi: [116, 244] } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Guaratinguetá · Integral", vagas: 5, ac: 2, estimativa: { primeira: 810, ultima: 770, publica: 690 }, posicao: { de: 254, geral: [2, 8], publica: [35, 67], ppi: [95, 184] } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Bauru · Integral", vagas: 6, ac: 3, estimativa: { primeira: 805, ultima: 765, publica: 685 }, posicao: { de: 329, geral: [3, 12], publica: [44, 89], ppi: [64, 236] } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Bauru · Integral", vagas: 6, ac: 3, estimativa: { primeira: 805, ultima: 765, publica: 690 }, posicao: { de: 329, geral: [3, 12], publica: [34, 82], ppi: [87, 160] } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Guaratinguetá · Integral", vagas: 4, ac: 2, estimativa: { primeira: 800, ultima: 760, publica: 700 }, posicao: { de: 172, geral: [2, 8], publica: [17, 36], ppi: [55, 123] } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Guaratinguetá · Integral", vagas: 4, ac: 2, estimativa: { primeira: 795, ultima: 760, publica: 720 }, posicao: { de: 141, geral: [2, 7], publica: [5, 21], ppi: [52, 88] } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Guaratinguetá · Noturno", vagas: 4, ac: 2, estimativa: { primeira: 800, ultima: 760, publica: 730 }, posicao: { de: 156, geral: [2, 8], publica: [17, 18], ppi: [49, 76] } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Ilha Solteira · Integral", vagas: 4, ac: 2, estimativa: { primeira: 785, ultima: 755, publica: 710 }, posicao: { de: 85, geral: [2, 5], publica: [7, 15], ppi: [22, 63] } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Ilha Solteira · Integral", vagas: 4, ac: 2, estimativa: { primeira: 790, ultima: 750, publica: 690 }, posicao: { de: 116, geral: [2, 8], publica: [15, 30], ppi: [48, 100] } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Ilha Solteira · Integral", vagas: 4, ac: 2, estimativa: { primeira: 780, ultima: 740, publica: 680 }, posicao: { de: 78, geral: [2, 8], publica: [20, 24], ppi: [76, 76] } },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Itapeva · Vespertino/noturno", vagas: 4, ac: 2, estimativa: { primeira: 785, ultima: 740, publica: 665 }, posicao: { de: 82, geral: [2, 9], publica: [7, 33], ppi: [46, 46] } },
    ],
    inscricao: "https://www.vunesp.com.br/VNSP2604",
    fonte: { rotulo: "listas oficiais do Unesp-Enem 2026", url: "https://vestibular.unesp.br/pagina/d7prxa/documentos-unesp-enem-2026" },
  },
  {
    exame: "pss-enem-ufpr", ciclo: "Ingresso 2027", inst: "ufpr", sigla: "UFPR", titulo: "PSS Enem UFPR 2027",
    pesos: [1, 1, 1, 1, 1], regra: "Soma das notas, sem pesos e sem nota mínima. Não tem cotas.",
    taxa: "Grátis", enem: "2022 a 2026 (você escolhe um)", aceita2026: true, resultado: "26/01/2027 (preliminar)",
    aviso: "A inscrição vai até 22/01 às 17h de Brasília, depois de sair a nota do Enem (18/01), e só dá para escolher um curso. O número da direita é a nota de quem ficou, em 2026, na última posição que cabe nas vagas de 2027 (o 5º lugar). Embaixo está até onde cada chamada de 2026 desceu, com mais vagas do que agora. As vagas vão primeiro para a lista de espera do vestibular indígena. Quem ficar na lista de espera também precisa enviar os documentos, de 02 a 04/02.",
    cursos: [
      { curso: "Engenharia de Produção", chave: "producao", onde: "Jandaia do Sul · Integral", vagas: 5, ref: { valor: 786.16, nome: "5º lugar em 2026" }, chamadas: [{ nome: "1ª chamada", valor: 743.34 }, { nome: "1ª complementar", valor: 711.86 }, { nome: "2ª complementar", valor: 645.68 }, { nome: "3ª complementar (última)", valor: 514.4 }] },
    ],
    inscricao: "https://servicos.nc.ufpr.br/PortalNC/Concurso?concurso=PSSENEM2027",
    fonte: { rotulo: "resultados do PSS Enem 2026", url: "https://servicos.nc.ufpr.br/PortalNC/Concurso?concurso=PSS+ENEM+2026" },
  },
  {
    exame: "impa-tech", ciclo: "Ingresso 2027", inst: "impatech", sigla: "IMPA Tech", titulo: "Processo Seletivo 2027, pela nota do Enem",
    pesos: [0, 0, 0, 1, 0], regra: "Na 1ª fase conta só a nota de Matemática do Enem.",
    taxa: "Grátis", enem: "2024 a 2026 (vale a melhor)", aceita2026: true, resultado: "29/01/2027",
    aviso: "A inscrição fecha em 23/12 às 12h de Brasília (11h de Manaus). A lista da 1ª fase sai em 20/01: os 144 melhores, já contando as cotas, fazem entrevista online de 23 a 27/01. Se a nota do Enem 2026 atrasar, quem só tem esse Enem fica de fora. As vagas de Teresina ainda dependem do MEC. Não achamos nota de corte publicada.",
    cursos: [
      { curso: "Matemática da Tecnologia e Inovação", onde: "Rio de Janeiro", vagas: 40 },
      { curso: "Matemática da Tecnologia e Inovação", onde: "Teresina", vagas: 20 },
    ],
    inscricao: "https://impatech.edu.br/processo-seletivo/atual/",
    fonte: { rotulo: "edital oficial 2027", url: "https://impatech.edu.br/wp-content/uploads/2026/11/Edital-IMPA_Tech_RJ-NE_2027_vs-2.0_-aprovada_site.docx.pdf" },
  },
  {
    exame: "unir-enem", ciclo: "Ingresso 2027", inst: "unir", sigla: "UNIR", titulo: "Processo Seletivo UNIR 2027",
    pesos: [1, 1, 1, 1, 1], regra: "Média simples, sem pesos. Zerar uma prova ou a redação elimina.",
    taxa: "Grátis", enem: "2024 a 2026 (vale a melhor)", aceita2026: true, resultado: "04/02/2027",
    aviso: "A inscrição vai até 20/01, depois de sair a nota do Enem (18/01). Só dá para escolher um curso neste edital. Ainda não temos a nota de corte de nenhum curso: a UNIR só publica as listas no portal dela. Em 2026, Computação teve 15,8 candidatos por vaga. Os cursos desta lista são os da edição 2026: confira campus e vagas no quadro do Edital nº 08/2026 (de 2027). Quem ficar na lista de espera precisa manifestar interesse de 05 a 15/02. Ciência da Computação em Ariquemes é curso novo e entra só pelo Sisu 2027.",
    cursos: [
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Porto Velho" },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Cacoal" },
      { curso: "Engenharia Civil", chave: "civil", onde: "Ji-Paraná · Integral · curso aberto em 2026" },
      { curso: "Engenharia Civil", chave: "civil", onde: "Porto Velho" },
      { curso: "Ciência da Computação", chave: "cc", onde: "Porto Velho" },
    ],
    inscricao: "https://processoseletivodiscente.unir.br/discente/",
    fonte: { rotulo: "resumo dos Editais nº 08 e 09/2026", url: "https://www.pebsp.com/unir-lanca-dois-editais-de-ingresso-em-cursos-de-graduacao-gratuitos-em-2027-dcs/" },
  },
  {
    exame: "unifal-remanescentes", ciclo: "Ingresso 2027", inst: "unifal", sigla: "Unifal", titulo: "Vagas remanescentes 2027, pelo histórico escolar",
    pesos: null, regra: "Conta a média do 3º ano do ensino médio em Português, Literatura, Redação e Matemática.",
    taxa: "R$ 50", enem: "Não usa: vale o histórico", aceita2026: true, resultado: "15/02/2027",
    aviso: "Inscrição até 11/01 às 18h de Brasília. O histórico escolar é uma das últimas modalidades da fila: antes vêm rematrícula, transferência, lista do Sisu e segundo diploma. Por isso, muitas destas vagas podem ser ocupadas antes. Confira no Edital nº 121/2026 se o curso aceita o histórico antes de pagar.",
    cursos: [
      { curso: "Eng. Civil", chave: "civil", onde: "Poços de Caldas · Integral", vagas: 51 },
      { curso: "Eng. de Produção", chave: "producao", onde: "Poços de Caldas · Integral", vagas: 29 },
      { curso: "Ciência da Computação", chave: "cc", onde: "Alfenas · Integral", vagas: 2 },
    ],
    inscricao: "https://www.unifal-mg.edu.br/dips/vagas-remanescentes/",
    fonte: { rotulo: "resumo do Edital nº 121/2026", url: "https://www.pebsp.com/ufvjm-e-unifal-mg-somam-4-762-vagas-remanescentes-de-graduacao-dcs/" },
  },
  {
    exame: "unifesspa-enem", ciclo: "Ingresso 2027", inst: "unifesspa", sigla: "Unifesspa", titulo: "Processo Seletivo Regular 2027", interior: true,
    pesos: [1.5, 1.5, 2.5, 2.5, 2], pesosRotulo: "Pesos 2026", regra: "Média com pesos. Os de 2027 estão na Resolução nº 966/2026, que não conseguimos abrir: aqui usamos os do Sisu 2026.",
    taxa: "Grátis", enem: "2024 a 2026 (vale a melhor)", aceita2026: true, resultado: "29/01/2027",
    notaCortes: "São do Sisu, na ampla concorrência. Em 2027 quem estudou na região de Marabá ou Redenção ganha 15% na nota. O número da direita é uma estimativa nossa: o corte de 2024, quando o bônus era de 20%, refeito com 15%. É a conta mais cautelosa. O corte de 2026, sem bônus, é o cenário mais otimista.",
    aviso: "Dá para escolher até 2 cursos. A inscrição vai até 11/01, antes de sair a nota do Enem 2026. Pelo menos metade das vagas é de cotas.",
    cursos: [
      { curso: "Eng. Civil", chave: "civil", onde: "Santana do Araguaia · Vespertino e noturno", vagas: 30, ref: { valor: 738.3, nome: "Estimativa 2027" }, chamadas: [{ nome: "Sisu 2024, com bônus de 20%", valor: 770.38 }, { nome: "Sisu 2026, sem bônus", valor: 669.37 }] },
      { curso: "Sistemas de Informação", chave: "si", onde: "Marabá · Noturno", vagas: 30, ref: { valor: 759.3, nome: "Estimativa 2027" }, chamadas: [{ nome: "Sisu 2024, com bônus de 20%", valor: 792.27 }, { nome: "Sisu 2026, sem bônus", valor: 688.91 }] },
      { curso: "Eng. Elétrica", chave: "eletrica", onde: "Marabá · Integral", vagas: 30, ref: { valor: 764.9, nome: "Estimativa 2027" }, chamadas: [{ nome: "Sisu 2024, com bônus de 20%", valor: 798.13 }, { nome: "Sisu 2026, sem bônus", valor: 715.48 }] },
      { curso: "Eng. Mecânica", chave: "mecanica", onde: "Marabá · Integral", vagas: 30, ref: { valor: 767.0, nome: "Estimativa 2027" }, chamadas: [{ nome: "Sisu 2024, com bônus de 20%", valor: 800.33 }, { nome: "Sisu 2026, sem bônus", valor: 716.13 }] },
      { curso: "Eng. Civil", chave: "civil", onde: "Marabá · Integral", vagas: 30, ref: { valor: 802.1, nome: "Estimativa 2027" }, chamadas: [{ nome: "Sisu 2024, com bônus de 20%", valor: 836.93 }, { nome: "Sisu 2026, sem bônus", valor: 709.25 }] },
      { curso: "Eng. de Computação", chave: "eng-computacao", onde: "Marabá · Integral", vagas: 30, ref: { valor: 822.0, nome: "Estimativa 2027" }, chamadas: [{ nome: "Sisu 2024, com bônus de 20%", valor: 857.75 }, { nome: "Sisu 2026, sem bônus", valor: 725.2 }] },
    ],
    inscricao: "https://uniplus.unifesspa.edu.br/",
    fonte: { rotulo: "resumo do Edital nº 50/2026", url: "https://www.pebsp.com/sem-prova-e-sem-taxas-universidade-federal-abre-1330-vagas-de-graduacao-dcs/" },
    fonteCortes: { rotulo: "relatórios do Sisu/MEC", url: "https://sisu.mec.gov.br/" },
  },
  {
    exame: "ufsb-enem", ciclo: "Ingresso 2027", inst: "ufsb", sigla: "UFSB", titulo: "Processo Seletivo 2027.1", interior: true,
    pesos: [1, 1, 1, 1, 1], regra: "Média simples, sem pesos.",
    taxa: "Grátis", enem: "2017 a 2026 (vale a melhor)", aceita2026: true, resultado: "22/01/2027 (1ª convocação)",
    notaCortes: "São do Sisu, na ampla concorrência, que tinha só 2 vagas. Servem de ideia, não de promessa.",
    aviso: "Esta seleção não tem nenhum dos cursos do site. Listamos os mais próximos.",
    cursos: [
      { curso: "Eng. de Transportes e Logística", onde: "Itabuna · Integral", vagas: 21, chamadas: [{ nome: "Sisu 2025", valor: 501.92 }, { nome: "Sisu 2026", valor: 610.34 }] },
      { curso: "Bacharelado Interdisciplinar em Ciências", onde: "Itabuna · Integral", vagas: 11 },
    ],
    inscricao: "https://www.pebsp.com/sem-taxas-universidade-federal-abre-472-vagas-em-cursos-de-graduacao-dcs/",
    fonte: { rotulo: "resumo do Edital nº 34/2026", url: "https://www.pebsp.com/sem-taxas-universidade-federal-abre-472-vagas-em-cursos-de-graduacao-dcs/" },
    fonteCortes: { rotulo: "relatórios do Sisu/MEC", url: "https://sisu.mec.gov.br/" },
  },
  {
    exame: "ufopa-enem", ciclo: "Ingresso 2027", inst: "ufopa", sigla: "Ufopa", titulo: "Processo Seletivo Regular 2027", interior: true,
    pesos: [1, 1, 1, 1, 1], regra: "Média simples, sem pesos. Redação abaixo de 400 ou média das quatro áreas abaixo de 400 elimina.",
    taxa: "Grátis", enem: "2023 a 2026 (vale a melhor)", aceita2026: true, resultado: "25/01/2027 (1ª chamada)",
    aviso: "Quem fez todo o ensino médio na região da Ufopa ganha 20% na nota, então a disputa é mais dura para quem é de fora. A inscrição fecha em 17/01, um dia antes da nota do Enem 2026. Não achamos nota de corte.",
    cursos: [
      { curso: "Ciência da Computação", chave: "cc", onde: "Santarém · Vespertino", vagas: 33, ac: 15 },
      { curso: "Sistemas de Informação", chave: "si", onde: "Santarém · Noturno", vagas: 28, ac: 13 },
      { curso: "Eng. Mecânica", chave: "mecanica", onde: "Santarém · Integral", vagas: 46, ac: 22 },
      { curso: "Eng. Civil", chave: "civil", onde: "Itaituba · Integral", vagas: 36, ac: 17 },
      { curso: "Eng. de Produção", chave: "producao", onde: "Itaituba · Integral", vagas: 36, ac: 17 },
      { curso: "Sistemas de Informação", chave: "si", onde: "Oriximiná · Matutino", vagas: 32, ac: 15 },
    ],
    inscricao: "https://psr2027.ufopa.edu.br/",
    fonte: { rotulo: "edital oficial", url: "https://proen.ufopa.edu.br/media/file/site/proen/documentos/2026/af6ce643-9e8f-4667-83a5-e7fe86b14c0c.pdf" },
  },
  {
    exame: "prouems", ciclo: "Ingresso 2027", inst: "uems", sigla: "UEMS", titulo: "ProUEMS 2027", interior: true,
    pesos: null, regra: "Média com pesos, que mudam conforme o curso. Zerar uma prova elimina.",
    taxa: "Grátis", enem: "2017 a 2026", aceita2026: true, resultado: "27/01/2027",
    aviso: "Não conseguimos abrir o Edital nº 145/2026 para confirmar os cursos e os pesos. A UEMS tem Computação e Sistemas em Dourados e Eng. Civil em Nova Andradina, mas eles podem estar só no vestibular com prova. Confira a lista antes de se inscrever.",
    cursos: [{ curso: "19 cursos: confira no edital", onde: "Mato Grosso do Sul", vagas: 340, ac: 179 }],
    inscricao: "https://estude.uems.br/prouems-enem",
    fonte: { rotulo: "resumo do ProUEMS 2027", url: "https://www.vestibulandoweb.com.br/vestibular/inscricao-vestibular-2027-uems/" },
  },
  {
    exame: "seletivo-uffs", ciclo: "Ingresso 2027", inst: "uffs", sigla: "UFFS", titulo: "Seletivo UFFS 2027.1", interior: true,
    pesos: [1, 1, 1, 1, 1], regra: "Média simples, sem pesos. Exige pelo menos 300 na redação e nenhuma prova zerada.",
    taxa: "Grátis", enem: "2017 a 2026, feito no ano em que você terminou o ensino médio ou depois", aceita2026: true, resultado: "até 03/02/2027",
    aviso: "É só 1 vaga de ampla concorrência por curso. Espere a nota do Enem sair em 18/01, porque o boletim vai junto na inscrição, que fecha em 22/01. Só dá para escolher um curso. Os outros cursos e campi estão no Anexo I do edital.",
    cursos: [{ curso: "Ciência da Computação", chave: "cc", onde: "Cerro Largo (RS) · curso novo", vagas: 5, ac: 1 }],
    inscricao: "https://www.uffs.edu.br/",
    fonte: { rotulo: "resumo do edital", url: "https://www.quentuchas.com.br/noticia/seletivo-uffs-2027-abertas-inscricoes-para-285-vagas-em-cursos-de-graduacao" },
  },
  {
    // Último chamado: menor nota da ampla concorrência nas listas de convocação de
    // 2026/1, cruzadas com a lista final de inscritos (só números, sem nomes).
    exame: "unipampa-enem", ciclo: "Ingresso 2027", inst: "unipampa", sigla: "Unipampa", titulo: "Ingresso por notas do Enem 2027/1", interior: true,
    pesos: [1, 1, 1, 1, 1], regra: "Média simples, sem pesos. Mínimo de 300 em cada prova e na redação.",
    taxa: "Grátis", enem: "2010 a 2026", aceita2026: true, resultado: "05/02/2027",
    notaCortes: "Menor nota chamada na ampla concorrência em 2026, contando todas as listas. Em Ciência da Computação, Civil, Elétrica e Mecânica, todos os inscritos na ampla foram chamados.",
    aviso: "Só dá para escolher um curso. A inscrição vai até 01/02, então espere a nota do Enem 2026 (18/01): o boletim vai junto, com identidade, CPF, histórico e certificado do ensino médio, e os documentos da cota, se usar. Se faltar algum documento, dá para assinar um termo e entregar depois. Quem passar precisa ir ao campus confirmar a matrícula, de 22/02 a 11/03. O edital não diz a hora em que a inscrição fecha: não deixe para o último dia.",
    cursos: [
      { curso: "Engenharia de Software", chave: "software", onde: "Alegrete · Noturno", vagas: 30, ac: 12, ref: { valor: 644.84, nome: "Corte 2026" } },
      { curso: "Engenharia de Computação", chave: "eng-computacao", onde: "Bagé · Noturno", vagas: 10, ac: 2, ref: { valor: 617.58, nome: "Corte 2026" } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Alegrete · Integral", vagas: 15, ac: 2, ref: { valor: 536.52, nome: "Corte 2026" } },
      { curso: "Ciência da Computação", chave: "cc", onde: "Alegrete · Noturno", vagas: 25, ac: 9, ref: { valor: 499.84, nome: "Corte 2026" } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Alegrete · Integral", vagas: 25, ac: 9, ref: { valor: 485.12, nome: "Corte 2026" } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Alegrete · Integral", vagas: 15, ac: 2, ref: { valor: 437.58, nome: "Corte 2026" } },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Bagé · Noturno", vagas: 10, ac: 2, ref: { valor: 401.22, nome: "Corte 2026" } },
    ],
    inscricao: "https://inscricoes.unipampa.edu.br/",
    fonte: { rotulo: "Edital nº 375/2026", url: "https://sites.unipampa.edu.br/ingresso/files/2026/12/sei_2254444_edital_gr_375.pdf" },
    fonteCortes: { rotulo: "listas de 2026/1", url: "https://sites.unipampa.edu.br/ingresso/ingresso-por-notas-do-enem-e-ensino-medio-2026-1/" },
  },
  {
    // Notas: 10º da lista geral do Edital 03/2026 (2026/2), que contava só o histórico.
    exame: "udesc-historico", ciclo: "Ingresso 2027", inst: "udesc", sigla: "UDESC", titulo: "Histórico escolar + redação do Enem 2027/1",
    pesos: null, regra: "Nota final = média do ensino médio (0 a 10) × 0,75 + redação do Enem (0 a 10) × 0,25. Uma redação 800 vale 2 pontos.",
    taxa: "Grátis", enem: "Qualquer edição desde 2009 (só a redação)", aceita2026: true, resultado: "05/02/2027",
    notaCortes: "É a nota do 10º colocado em 2026/2, em cursos com 9 ou 10 vagas (5 ou 6 de ampla). Naquela edição só contava o histórico, sem a redação. A lista anda depois das desistências.",
    aviso: "A inscrição fecha em 25/01 às 23h59 de Brasília, depois de sair a nota do Enem 2026 (18/01). Precisa ter terminado o ensino médio até o dia da inscrição e anexar histórico e certificado de conclusão: boletim não serve. A cota de escola pública pede os três anos em escola pública: bolsa em escola particular não conta.",
    cursos: [
      { curso: "Análise e Desenvolvimento de Sistemas", chave: "ads", onde: "Joinville · Noturno", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 9.43 }] },
      { curso: "Ciência da Computação", chave: "cc", onde: "Joinville · Integral", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 9.14 }] },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Joinville · Vespertino e noturno", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 9.08 }] },
      { curso: "Engenharia de Software", chave: "software", onde: "Ibirama · Noturno", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 8.97 }] },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Joinville · Integral", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 8.76 }] },
      { curso: "Sistemas de Informação", chave: "si", onde: "São Bento do Sul · Noturno", vagas: 9, ac: 5, chamadas: [{ nome: "10º em 2026/2", valor: 8.32 }] },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Joinville · Integral", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 8.15 }] },
      { curso: "Engenharia Civil", chave: "civil", onde: "Ibirama · Noturno", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 8.04 }] },
      { curso: "Engenharia Civil", chave: "civil", onde: "Joinville · Integral", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 7.91 }] },
      { curso: "Sistemas de Informação", chave: "si", onde: "Caçador · Noturno", vagas: 10, ac: 6, chamadas: [{ nome: "10º em 2026/2", valor: 7.39 }] },
    ],
    inscricao: "https://www.udesc.br/vestibular/historicoescolar2027-1",
    fonte: { rotulo: "Edital nº 06/2026", url: "https://www.udesc.br/arquivos/udesc/id_cpmenu/24379/Edital_06_2026___PSHE___2027_1___assinado_Reitor_1791924485586_24379.pdf" },
    fonteCortes: { rotulo: "lista geral de 2026/2", url: "https://www.udesc.br/arquivos/udesc/id_cpmenu/22487/Processo_Seletivo___Geral_1782931481018_22487.pdf" },
  },
  {
    exame: "maisenem-utfpr", ciclo: "Ingresso 2027", inst: "utfpr", sigla: "UTFPR", titulo: "MaisENEM UTFPR 2027/1",
    // Pesos: Anexo II(B) do Edital 65/2026, iguais nos 8 cursos. Cortes: menor nota
    // dos chamados na ampla, na 1ª chamada de 2026/2 (ou 2025/2, se não houve o curso).
    pesos: [1, 1, 2, 4, 1], regra: "Matemática vale 4, Natureza vale 2 e as outras valem 1.",
    taxa: "R$ 10 (pagar até 18/01)", enem: "2012 a 2025", aceita2026: false, resultado: "15/02/2027",
    aviso: "O Enem 2026 não vale aqui. E só vale um Enem feito no ano em que você terminou o ensino médio ou depois: quem terminou em 2026 não pode usar o de 2025 nem os anteriores (item 4.3 do edital).",
    notaCortes: "Menor nota chamada na ampla concorrência nas últimas edições. Desta vez deve ser mais difícil: quase todos os cursos têm só 1 vaga de ampla, e quem fez o vestibular da UTFPR passa na frente de quem usa o Enem.",
    cursos: [
      { curso: "Engenharia de Software", chave: "software", onde: "Dois Vizinhos · Noite", vagas: 2, ac: 1, ref: { valor: 636.23, nome: "2026/2" } },
      { curso: "Sistemas de Informação", chave: "si", onde: "Londrina · Noite", vagas: 2, ac: 1, ref: { valor: 597.92, nome: "2025/2" } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Guarapuava · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 577.64, nome: "2026/2" } },
      { curso: "Sistemas de Informação", chave: "si", onde: "Francisco Beltrão · Noite", vagas: 2, ac: 1, ref: { valor: 563.88, nome: "2026/2" } },
      { curso: "Ciência da Computação", chave: "cc", onde: "Santa Helena · Manhã e tarde", vagas: 5, ac: 1, ref: { valor: 546.48, nome: "2026/2" } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Toledo · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 504.6, nome: "2026/2" } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Pato Branco · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 498.81, nome: "2026/2" } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Cornélio Procópio · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 487.53, nome: "2026/2" } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Pato Branco · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 477.36, nome: "2026/2" } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Apucarana · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 468.7, nome: "2025/2" } },
      { curso: "Ciência da Computação", chave: "cc", onde: "Medianeira · Tarde", vagas: 2, ac: 1, ref: { valor: 468.44, nome: "2025/2" } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Apucarana · Tarde e noite", vagas: 2, ac: 1, ref: { valor: 468.32, nome: "2026/2" } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Cornélio Procópio · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 466.5, nome: "2025/2" } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Campo Mourão · Tarde e noite", vagas: 10, ac: 2, ref: { valor: 457.61, nome: "2026/2" } },
      { curso: "Engenharia Civil", chave: "civil", onde: "Guarapuava · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 449.53, nome: "2025/2" } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Pato Branco · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 446.78, nome: "2026/2" } },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Medianeira · Manhã", vagas: 2, ac: 1, ref: { valor: 437.04, nome: "2026/2" } },
      { curso: "Engenharia Elétrica", chave: "eletrica", onde: "Medianeira · Manhã", vagas: 2, ac: 1, ref: { valor: 431.41, nome: "2026/2" } },
      { curso: "Engenharia de Computação", chave: "eng-computacao", onde: "Pato Branco · Tarde e noite", vagas: 2, ac: 1, ref: { valor: 410.93, nome: "2026/2" } },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Londrina · Tarde e noite", vagas: 2, ac: 1, ref: { valor: 392.62, nome: "2025/2" } },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Londrina · Manhã e tarde", vagas: 2, ac: 1, ref: { valor: 164.98, nome: "2025/2" } },
    ],
    inscricao: "https://www.utfpr.edu.br/cursos/estudenautfpr/maisenem",
    fonte: { rotulo: "Edital nº 65/2026", url: "https://sei.utfpr.edu.br/sei/publicacoes/controlador_publicacoes.php?acao=publicacao_visualizar&id_documento=6775706&id_orgao_publicacao=0" },
    fonteCortes: { rotulo: "maiores e menores notas de 2026/2", url: "https://www.utfpr.edu.br/cursos/estudenautfpr/maisenem/edicoes/2026-2/estatisticas" },
  },
];
