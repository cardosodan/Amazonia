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
  /** Quando cada curso tem os próprios pesos (o processo fica com `pesos: null`). */
  pesos?: [number, number, number, number, number];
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
  /** A segunda seleção do mesmo ano: entra no lugar quando a primeira fecha. */
  depois?: { ciclo: string; titulo: string; resultado: string };
  inst: string;
  sigla: string;
  titulo: string;
  /** LC, CH, CN, MT, RED. `null`: não usa o Enem ou os pesos não foram confirmados. */
  pesos: [number, number, number, number, number] | null;
  /** Quando os pesos são de outra seleção, diz de qual. */
  pesosRotulo?: string;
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

// Fora do site a pedido (22/12/2026): Unipampa e UnDF. Não incluir de novo.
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
    aviso: "A inscrição foi até 23/12, às 12h de Brasília (11h de Manaus). A lista da 2ª fase sai em 20/01, com os 144 melhores pelo Enem, já contando as cotas. Quem estiver nela precisa marcar a entrevista até 22/01 e faz a entrevista online de 23 a 27/01. A matrícula no Rio vai de 29/01 a 05/02. Se a nota do Enem 2026 atrasar, quem só tem esse Enem fica de fora. As vagas de Teresina ainda dependem do MEC. Não achamos nota de corte publicada.",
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
  {
    // Cortes calculados: nota de cada convocado sem reserva (listas oficiais de 2026.2) com os pesos do edital.
    exame: "uerj-enem", ciclo: "Ingresso 2027/2", inst: "uerj", sigla: "UERJ", titulo: "Vagas que sobraram, pela nota do Enem",
    pesos: null, regra: "Cada curso tem os próprios pesos. Mínimos de 2026: 200 em cada prova objetiva e 300 na redação.",
    taxa: "R$ 55 (isenção em abril)", enem: "Em 2026: 2022 a 2025", aceita2026: true, resultado: "agosto (estimado)",
    notaCortes: "São de 2026/2, sem reserva de vagas. A UERJ não publica o corte: calculamos com as notas dos convocados e os pesos oficiais. Em Resende sobraram vagas, e o número é a menor nota chamada.",
    aviso: "Os cursos e as vagas mudam a cada ano, porque são as que sobraram. O pedido de isenção vem antes da inscrição: em 2026 foi de 11 a 14/04, para renda de até 1 salário mínimo por pessoa e ensino médio concluído. A entrada é no 2º semestre.",
    cursos: [
      { curso: "Análise e Desenvolvimento de Sistemas", chave: "ads", onde: "Rio de Janeiro (Zona Oeste) · Noite", pesos: [3, 1, 1, 3, 2], ref: { valor: 664, nome: "1ª chamada" }, chamadas: [{ nome: "Reclassificação", valor: 648 }, { nome: "Reclassificação especial", valor: 634.5 }] },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Rio de Janeiro (Zona Oeste) · Tarde e noite", ac: 13, pesos: [1, 1, 3, 3, 2], ref: { valor: 640.5, nome: "1ª chamada" }, chamadas: [{ nome: "Reclassificação", valor: 602 }, { nome: "Reclassificação especial", valor: 586.2 }] },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Nova Friburgo · Integral", pesos: [1, 1, 3, 3, 2], ref: { valor: 672.2, nome: "1ª chamada" }, chamadas: [{ nome: "Reclassificação", valor: 612.2 }, { nome: "Reclassificação especial", valor: 585.4 }] },
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Resende · Manhã e tarde", ac: 23, pesos: [1, 1, 3, 3, 2], ref: { valor: 428.6, nome: "Sobrou vaga" } },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Resende · Tarde e noite", ac: 26, pesos: [1, 1, 3, 3, 2], ref: { valor: 469.2, nome: "Sobrou vaga" } },
    ],
    inscricao: "https://www.vestibular.uerj.br/",
    fonte: { rotulo: "edital de 2026.2", url: "https://www.vestibular.uerj.br/anexos/266/Vagas_Remanescentes_2026.2_Edital_21-05-26.pdf" },
    fonteCortes: { rotulo: "listas oficiais de 2026.2", url: "https://www.vestibular.uerj.br/?page_id=16967" },
  },
  {
    exame: "uff-enem", ciclo: "Ingresso 2027/2", inst: "uff", sigla: "UFF", titulo: "Vagas que sobraram do Sisu (PSS)",
    pesos: [1, 1, 1, 1, 1], regra: "Média simples, sem pesos. Precisa de nota acima da mínima em todas as áreas e de 300 na redação.",
    taxa: "Não vimos cobrança no edital de 2026", enem: "Em 2026: 2021 a 2025 (vale a melhor)", aceita2026: true, resultado: "19/06/2027 (estimado)",
    notaCortes: "São de 2026, na ampla concorrência.",
    aviso: "São pouquíssimas vagas, e em 2025 não teve nenhum destes dois cursos. A pré-matrícula começa no dia do resultado e dura menos de uma semana. Quem está em outra pública ou no ProUni pode concorrer, mas precisa cancelar a outra matrícula em até 5 dias úteis depois de entrar.",
    cursos: [
      { curso: "Engenharia Mecânica", chave: "mecanica", onde: "Volta Redonda", ac: 4, ref: { valor: 689.18, nome: "1ª chamada" }, chamadas: [{ nome: "Última reclassificação", valor: 644.4 }] },
      { curso: "Engenharia de Produção", chave: "producao", onde: "Volta Redonda", ac: 3, ref: { valor: 698.82, nome: "1ª chamada" }, chamadas: [{ nome: "Última reclassificação", valor: 650.52 }] },
    ],
    inscricao: "https://portal.coseac.uff.br/",
    fonte: { rotulo: "edital e resultados de 2026", url: "https://portal.coseac.uff.br/project/pss2026/" },
  },
  {
    exame: "ufrn-enem", ciclo: "Ingresso 2027/2", inst: "ufrn", sigla: "UFRN", titulo: "Vagas que sobraram do Sisu",
    pesos: [1, 1, 1, 1, 1], regra: "Média simples, com mínimo de 500.",
    taxa: "R$ 30 (isenção: CadÚnico)", enem: "Em 2026: 2021 a 2025", aceita2026: true, resultado: "24/07/2027 (estimado)",
    aviso: "Os cursos e as vagas mudam a cada ano, porque são as que sobraram. Não achamos as notas de quem passou em 2026.",
    cursos: [
      { curso: "Engenharia Mecatrônica", onde: "Natal", vagas: 4, ac: 1 },
      { curso: "Engenharia de Computação", chave: "eng-computacao", onde: "Caicó", vagas: 10, ac: 4 },
    ],
    inscricao: "https://comperve.ufrn.br/",
    fonte: { rotulo: "Edital nº 010/2026", url: "https://comperve.ufrn.br/conteudo/extravestibular/vagasremanescentes202610/documentos/EDITAL-V-B-Edital_N%23%23_010%232026_$%23_Ocupa%C3%A7%C3%A3o_de_Vagas_Remanescentes_do_SISU_2026_(Divulgado_em_12_de_junho_de_2026).pdf" },
  },
  {
    exame: "ufu-enem", ciclo: "Ingresso 2027/1 (sobras do Sisu)", inst: "ufu", sigla: "UFU", titulo: "Vagas que sobraram do Sisu",
    depois: { ciclo: "Ingresso 2027/2 (sobras do vestibular)", titulo: "Vagas que sobraram do vestibular", resultado: "18/09/2027 (estimado)" },
    pesos: [1, 1, 1, 1, 1], regra: "Média simples, sem pesos.",
    taxa: "Grátis", enem: "Em 2026: 2021 a 2025", aceita2026: true, resultado: "17/04/2027 (estimado)",
    aviso: "São duas seleções por ano: uma em março, com as sobras do Sisu, e outra em agosto, com as sobras do vestibular. Não achamos a lista de cursos de 2026. Quando o edital sair, veja se tem algum da sua lista.",
    cursos: [],
    inscricao: "https://www.portalselecao.ufu.br",
    fonte: { rotulo: "Edital Dirps nº 23/2026", url: "https://www.portalselecao.ufu.br/servicos/ArquivoAdministrativo/download/cae582c97681e4f465420fadb30e84a4" },
  },
  {
    exame: "ufsc-enem", ciclo: "Ingresso 2027/2", inst: "ufsc", sigla: "UFSC", titulo: "Processo seletivo do 2º semestre",
    pesos: [1, 1, 1, 1, 1], regra: "Média das notas do Enem.",
    taxa: "Grátis", enem: "Em 2026: 2023 a 2025", aceita2026: true, resultado: "até 26/06/2027 (estimado)",
    aviso: "Em 2026 não teve curso de tecnologia nem Mecânica. O mais próximo da sua lista foi Contábeis, e não achamos a nota de corte.",
    cursos: [{ curso: "Ciências Contábeis", onde: "Florianópolis" }],
    inscricao: "https://processoseletivo20262.ufsc.br/",
    fonte: { rotulo: "Edital nº 07/2026", url: "https://processoseletivo20262.ufsc.br/files/2026/05/Edital-Processo-Seletivo-UFSC-2026-2.pdf" },
  },
  {
    exame: "ufscar-enem", ciclo: "Ingresso 2027", inst: "ufscar", sigla: "UFSCar", titulo: "Vagas restantes do Sisu",
    pesos: null, regra: "Uma chamada só, sem zero em nenhuma das cinco notas.",
    taxa: "Não vimos cobrança no edital de 2026", enem: "Últimos 5 anos", aceita2026: true, resultado: "10/04/2027 (estimado)",
    aviso: "Em 2026 não sobrou nada em tecnologia nem Mecânica, e a inscrição durou só 3 dias. Quem está na lista de espera da 4ª chamada do Sisu não pode participar.",
    cursos: [],
    inscricao: "https://www.ingresso.ufscar.br/",
    fonte: { rotulo: "Edital nº 4/2026", url: "https://www.ingresso.ufscar.br/pt-br/assets/arquivos/2026/vagas-restantes/vr26_edital-publi.pdf" },
  },
];
