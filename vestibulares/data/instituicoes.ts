/**
 * Instituições com cursos fortes de ENGENHARIA e TECNOLOGIA.
 * "custo" é uma faixa relativa de mensalidade (0 = gratuita … 4 = mais cara),
 * não um preço. Confirme valores no site de cada instituição.
 * "sisu" liga a instituição à sigla usada nos relatórios oficiais do Sisu, e a
 * página Faculdades mostra os números reais (cursos e notas de corte).
 */
export interface Instituicao {
  id: string;
  nome: string;
  sigla: string;
  tipo: "federal" | "estadual" | "privada" | "internacional";
  cidade: string;
  uf: string;
  regiao: "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul" | "Exterior";
  ingresso: string[];
  custo: 0 | 1 | 2 | 3 | 4;
  cursos: string[];
  destaque: string;
  bolsas?: string;
  site: string;
  exames?: string[];
  sisu?: string[];
}

export const INSTITUICOES: Instituicao[] = [
  // ---------------------------------------------------------------- privadas SP
  {
    id: "inteli", nome: "Inteli", sigla: "Inteli", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Processo seletivo próprio"], custo: 4,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Eng. de Software", "Sistemas de Informação", "Administração Tech"],
    destaque: "Ensino 100% por projetos com empresas parceiras, desde o 1º módulo.",
    bolsas: "Programa de bolsas por necessidade que pode cobrir mensalidade, moradia, alimentação e transporte.",
    site: "https://www.inteli.edu.br", exames: ["inteli"],
  },
  {
    id: "insper", nome: "Insper", sigla: "Insper", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem"], custo: 4,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Eng. Mecânica", "Eng. Mecatrônica"],
    destaque: "Engenharia com laboratórios maker (FabLab) e projetos com empresas.",
    bolsas: "Programa de bolsas por necessidade financeira, que pode cobrir até 100% da mensalidade.",
    site: "https://www.insper.edu.br", exames: ["insper"],
  },
  {
    id: "fiap", nome: "FIAP", sigla: "FIAP", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular online", "Enem"], custo: 2,
    cursos: ["Eng. de Software", "Ciência da Computação", "Sistemas de Informação", "Inteligência Artificial", "Tecnólogos (ADS, Defesa Cibernética…)"],
    destaque: "Foco total em tecnologia, com desafios práticos ligados ao mercado.",
    bolsas: "Descontos e bolsas por desempenho no vestibular ou no Enem.",
    site: "https://www.fiap.com.br", exames: ["fiap"],
  },
  {
    id: "mackenzie", nome: "Universidade Presbiteriana Mackenzie", sigla: "Mackenzie", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Engenharias (Civil, Elétrica, Mecânica, Produção, Materiais, Computação)", "Ciência da Computação", "Sistemas de Informação"],
    destaque: "Escola de Engenharia tradicional no centro de SP.",
    bolsas: "Bolsas filantrópicas por renda, além do ProUni.",
    site: "https://www.mackenzie.br", exames: ["mackenzie"],
  },
  {
    id: "pucsp", nome: "PUC-SP", sigla: "PUC-SP", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Ciência da Computação", "Cursos de tecnologia (confira a oferta)"],
    destaque: "Universidade tradicional, com Ciência da Computação no campus Consolação.",
    site: "https://www.pucsp.br", exames: ["pucsp"],
  },
  {
    id: "faap", nome: "FAAP", sigla: "FAAP", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem"], custo: 4,
    cursos: ["Engenharias", "Ciência da Computação (confira a oferta)"],
    destaque: "Campus em Higienópolis com escola de engenharia e cursos de computação.",
    bolsas: "Concurso de bolsas por mérito no vestibular (há bolsas de até 100% para os primeiros colocados). Não encontramos participação no ProUni.",
    site: "https://www.faap.br", exames: ["faap"],
  },
  {
    id: "fei", nome: "Centro Universitário FEI", sigla: "FEI", tipo: "privada", cidade: "São Bernardo do Campo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Eng. Mecânica / Automotiva", "Eng. Elétrica", "Eng. de Robôs", "Eng. de Computação", "Ciência da Computação"],
    destaque: "Polo automotivo do ABC, com equipes de competição como Fórmula SAE e Baja.",
    site: "https://portal.fei.edu.br", exames: ["fei"],
  },
  {
    id: "maua", nome: "Instituto Mauá de Tecnologia", sigla: "Mauá", tipo: "privada", cidade: "São Caetano do Sul", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "Fies"], custo: 3,
    cursos: ["Eng. de Computação", "Eng. de Controle e Automação", "Eng. Química", "Eng. de Alimentos", "Ciência da Computação"],
    destaque: "Muitos laboratórios e parcerias com a indústria.",
    bolsas: "Bolsas sociais por renda e bolsas de excelência acadêmica para ingressantes pelo vestibular. Aceita Fies.",
    site: "https://maua.br", exames: ["maua"],
  },
  {
    id: "espm", nome: "ESPM", sigla: "ESPM", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni"], custo: 4,
    cursos: ["Sistemas de Informação / tecnologia e negócios (confira a oferta)"],
    destaque: "Escola de negócios para quem quer tecnologia aplicada a negócios e marketing digital.",
    site: "https://www.espm.br", exames: ["espm"],
  },
  // ---------------------------------------------------------------- privadas RJ e outras
  {
    id: "link", nome: "Link School of Business / Link School of Technology", sigla: "Link", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Processo seletivo próprio (online + entrevista)"], custo: 4,
    cursos: ["Ciência da Computação (Link School of Technology)", "Administração com foco em empreendedorismo"],
    destaque: "Escola focada em empreendedorismo e tecnologia, com imersões internacionais.",
    bolsas: "Sistema próprio de bolsas (indique o interesse na inscrição). Reportagens citam cerca de 350 bolsistas entre 950 alunos.",
    site: "https://lsb.edu.br", exames: ["link"],
  },
  {
    id: "salvadorarena", nome: "Faculdade Engenheiro Salvador Arena", sigla: "Salvador Arena", tipo: "privada", cidade: "São Bernardo do Campo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Processo seletivo próprio (Vunesp)"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. de Controle e Automação", "Eng. de Alimentos"],
    destaque: "Faculdade privada 100% gratuita, mantida pela Fundação Salvador Arena, com cursos no grupo de excelência do MEC. Cerca de 40 vagas por curso a cada semestre.",
    bolsas: "Ensino gratuito para todos os alunos.",
    site: "https://www.faculdadesalvadorarena.org.br", exames: ["salvadorarena"],
  },
  {
    id: "pucminas", nome: "PUC Minas", sigla: "PUC Minas", tipo: "privada", cidade: "Belo Horizonte", uf: "MG", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Ciência da Computação", "Eng. de Software", "Engenharias"],
    destaque: "Grande oferta de engenharias e computação em BH.",
    site: "https://www.pucminas.br",
  },
  {
    id: "puccamp", nome: "PUC-Campinas", sigla: "PUC-Campinas", tipo: "privada", cidade: "Campinas", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Engenharias"],
    destaque: "Campinas é polo de tecnologia, perto da Unicamp e de centros de pesquisa.",
    site: "https://www.puc-campinas.edu.br",
  },
  {
    id: "fgv-emap", nome: "FGV EMAp (Escola de Matemática Aplicada)", sigla: "FGV", tipo: "privada", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "Olimpíadas"], custo: 4,
    cursos: ["Ciência de Dados e Inteligência Artificial", "Matemática Aplicada"],
    destaque: "Turmas pequenas e muita matemática, para quem quer dados e IA a fundo.",
    bolsas: "Bolsas e crédito educativo próprios da FGV.",
    site: "https://emap.fgv.br", exames: ["fgv"],
  },
  {
    id: "pucrio", nome: "PUC-Rio", sigla: "PUC-Rio", tipo: "privada", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Enem", "Vestibular próprio", "ProUni", "Fies"], custo: 4,
    cursos: ["Eng. de Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção", "Eng. Química", "Ciência da Computação"],
    destaque: "Referência em engenharia e computação no Rio, com muita pesquisa (o Lua nasceu lá).",
    bolsas: "Bolsas de ação social próprias da universidade, além do ProUni.",
    site: "https://www.puc-rio.br", exames: ["pucrio"],
  },
  {
    id: "ibmec", nome: "Ibmec", sigla: "Ibmec", tipo: "privada", cidade: "Rio de Janeiro / SP / BH / Brasília", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Vestibular agendado", "Enem", "Histórico escolar"], custo: 3,
    cursos: ["Engenharias", "Ciência da Computação / Ciência de Dados (varia por campus)"],
    destaque: "Vários campi e vestibular agendado ao longo do ano.",
    bolsas: "Bolsas por desempenho no vestibular ou no Enem.",
    site: "https://www.ibmec.br", exames: ["ibmec"],
  },
  {
    id: "pucrs", nome: "PUCRS", sigla: "PUCRS", tipo: "privada", cidade: "Porto Alegre", uf: "RS", regiao: "Sul",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Ciência da Computação", "Eng. de Software", "Eng. de Computação", "Engenharias"],
    destaque: "Escola Politécnica integrada ao parque tecnológico Tecnopuc.",
    site: "https://www.pucrs.br",
  },
  {
    id: "pucpr", nome: "PUCPR", sigla: "PUCPR", tipo: "privada", cidade: "Curitiba", uf: "PR", regiao: "Sul",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Ciência da Computação", "Eng. de Software", "Engenharias"],
    destaque: "Escola Politécnica em Curitiba, uma capital de custo de vida moderado.",
    site: "https://www.pucpr.br",
  },
  // ---------------------------------------------------------------- públicas com vestibular próprio
  {
    id: "usp", nome: "Universidade de São Paulo", sigla: "USP", tipo: "estadual", cidade: "São Paulo / São Carlos / Lorena", uf: "SP", regiao: "Sudeste",
    ingresso: ["Fuvest", "Vagas olímpicas", "Provão Paulista (escola pública SP)"], custo: 0,
    cursos: ["Escola Politécnica (todas as engenharias)", "Ciência da Computação (IME, ICMC)", "Eng. de Computação", "Sistemas de Informação (EACH, ICMC)"],
    destaque: "A Poli e o ICMC estão entre as melhores escolas de engenharia e computação da América Latina. A USP saiu do Sisu depois de 2022.",
    site: "https://www.usp.br", exames: ["fuvest", "enem-usp", "olimpicas-usp"], sisu: ["USP"],
  },
  {
    id: "unicamp", nome: "Unicamp", sigla: "Unicamp", tipo: "estadual", cidade: "Campinas / Limeira", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular Comvest", "Enem-Unicamp", "Vagas olímpicas"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Controle e Automação"],
    destaque: "Instituto de Computação e FEEC de ponta, em um polo de tecnologia.",
    site: "https://www.unicamp.br", exames: ["unicamp", "enem-unicamp", "olimpicas"],
  },
  {
    id: "unesp", nome: "Unesp", sigla: "Unesp", tipo: "estadual", cidade: "Vários campi", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular Vunesp"], custo: 0,
    cursos: ["Engenharias (Bauru, Guaratinguetá, Ilha Solteira, São José dos Campos…)", "Ciência da Computação", "Sistemas de Informação"],
    destaque: "Muitos campi no interior de SP, com custo de vida bem menor que na capital.",
    site: "https://www.unesp.br", exames: ["unesp", "olimpicas-unesp"],
  },
  {
    id: "ita", nome: "ITA", sigla: "ITA", tipo: "federal", cidade: "São José dos Campos", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio"], custo: 0,
    cursos: ["Eng. Aeronáutica", "Eng. Aeroespacial", "Eng. de Computação", "Eng. Eletrônica", "Eng. Mecânica-Aeronáutica", "Eng. Civil-Aeronáutica"],
    destaque: "Ensino gratuito com moradia no campus, no coração da indústria aeroespacial.",
    site: "https://www.ita.br", exames: ["ita"],
  },
  {
    id: "ime", nome: "IME", sigla: "IME", tipo: "federal", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Vestibular próprio"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Nuclear", "Eng. Química"],
    destaque: "Engenharia militar de excelência, com opção de carreira civil.",
    site: "https://www.ime.eb.mil.br", exames: ["ime"],
  },
  {
    id: "fatec", nome: "Fatec (Centro Paula Souza)", sigla: "Fatec", tipo: "estadual", cidade: "Dezenas de cidades", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio"], custo: 0,
    cursos: ["Análise e Desenvolvimento de Sistemas", "Ciência de Dados", "Segurança da Informação", "Jogos Digitais", "Mecatrônica"],
    destaque: "Tecnólogos gratuitos de 3 anos, com foco prático e boa aceitação no mercado.",
    site: "https://www.cps.sp.gov.br/fatec", exames: ["fatec"],
  },
  // ---------------------------------------------------------------- federais via Sisu
  {
    id: "ufrj", nome: "UFRJ", sigla: "UFRJ", tipo: "federal", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação e Informação", "Eng. Eletrônica e de Computação", "Escola Politécnica"],
    destaque: "Escola Politécnica e Instituto de Computação de destaque no país.",
    site: "https://ufrj.br", exames: ["sisu"], sisu: ["UFRJ"],
  },
  {
    id: "ufmg", nome: "UFMG", sigla: "UFMG", tipo: "federal", cidade: "Belo Horizonte", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação e Sistemas de Informação", "Eng. de Computação", "Engenharias"],
    destaque: "Um dos departamentos de computação mais fortes do Brasil, em BH, com custo de vida moderado.",
    site: "https://ufmg.br", exames: ["sisu"], sisu: ["UFMG"],
  },
  {
    id: "ufsc", nome: "UFSC", sigla: "UFSC", tipo: "federal", cidade: "Florianópolis", uf: "SC", regiao: "Sul",
    ingresso: ["Sisu", "Vestibular próprio"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. de Controle e Automação", "Eng. Eletrônica"],
    destaque: "Florianópolis é um polo de startups de tecnologia.",
    site: "https://ufsc.br", exames: ["sisu"], sisu: ["UFSC"],
  },
  {
    id: "ufabc", nome: "UFABC", sigla: "UFABC", tipo: "federal", cidade: "Santo André / São Bernardo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Bacharelado em Ciência e Tecnologia (entrada para Computação e 8 engenharias)"],
    destaque: "Você entra no BC&T e escolhe a engenharia ou a Computação depois. Fica na Grande SP.",
    site: "https://www.ufabc.edu.br", exames: ["sisu"], sisu: ["UFABC"],
  },
  {
    id: "utfpr", nome: "UTFPR", sigla: "UTFPR", tipo: "federal", cidade: "Curitiba e mais 12 campi", uf: "PR", regiao: "Sul",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. de Software", "Sistemas de Informação", "Engenharias", "Tecnólogos"],
    destaque: "Universidade tecnológica com o maior número de cursos de tecnologia no Sisu.",
    site: "https://www.utfpr.edu.br", exames: ["sisu"], sisu: ["UTFPR"],
  },
  {
    id: "unifei", nome: "Unifei", sigla: "Unifei", tipo: "federal", cidade: "Itajubá / Itabira", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Controle e Automação"],
    destaque: "Universidade focada em engenharia, numa cidade pequena e barata.",
    site: "https://unifei.edu.br", exames: ["sisu"], sisu: ["UNIFEI"],
  },
  {
    id: "ufscar", nome: "UFSCar", sigla: "UFSCar", tipo: "federal", cidade: "São Carlos / Sorocaba", uf: "SP", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Eng. de Materiais", "Eng. de Produção"],
    destaque: "São Carlos é a 'capital da tecnologia': USP e UFSCar na mesma cidade.",
    site: "https://www.ufscar.br", exames: ["sisu"], sisu: ["UFSCAR"],
  },
  {
    id: "ufrgs", nome: "UFRGS", sigla: "UFRGS", tipo: "federal", cidade: "Porto Alegre", uf: "RS", regiao: "Sul",
    ingresso: ["Sisu", "Vestibular próprio"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Engenharias"],
    destaque: "Instituto de Informática muito bem avaliado.",
    site: "https://www.ufrgs.br", exames: ["sisu"], sisu: ["UFRGS"],
  },
  {
    id: "ufpe", nome: "UFPE", sigla: "UFPE", tipo: "federal", cidade: "Recife", uf: "PE", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. da Computação", "Sistemas de Informação", "Engenharias"],
    destaque: "CIn-UFPE, ligado ao Porto Digital, um dos maiores polos de TI do país.",
    site: "https://www.ufpe.br", exames: ["sisu"], sisu: ["UFPE"],
  },
  {
    id: "unb", nome: "UnB", sigla: "UnB", tipo: "federal", cidade: "Brasília", uf: "DF", regiao: "Centro-Oeste",
    ingresso: ["PAS", "Vestibular próprio", "Sisu (poucas vagas)"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Eng. de Software", "Inteligência Artificial"],
    destaque: "No Sisu 2026 ofereceu poucas vagas de tecnologia, entre elas Inteligência Artificial. A maior parte entra por PAS e vestibular.",
    site: "https://www.unb.br", exames: ["sisu"], sisu: ["UNB"],
  },
  {
    id: "cefetmg", nome: "CEFET-MG", sigla: "CEFET-MG", tipo: "federal", cidade: "Belo Horizonte e interior", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. Mecatrônica", "Eng. Elétrica", "Eng. de Materiais"],
    destaque: "Tradição em educação tecnológica.",
    site: "https://www.cefetmg.br", exames: ["sisu"], sisu: ["CEFET/MG"],
  },
  // ---------------------------------------------------------------- Manaus
  {
    id: "ufam", nome: "UFAM", sigla: "UFAM", tipo: "federal", cidade: "Manaus", uf: "AM", regiao: "Norte",
    ingresso: ["Sisu", "PSC (seriado)"], custo: 0,
    cursos: ["Computação", "Eng. da Computação", "Engenharias", "Sistemas de Informação"],
    destaque: "Plano B em casa, perto do Polo Industrial de Manaus.",
    site: "https://www.ufam.edu.br", exames: ["ufam", "sisu"], sisu: ["UFAM"],
  },
  {
    id: "uea", nome: "UEA (Escola Superior de Tecnologia)", sigla: "UEA", tipo: "estadual", cidade: "Manaus", uf: "AM", regiao: "Norte",
    ingresso: ["Vestibular próprio", "SIS (seriado)"], custo: 0,
    cursos: ["Engenharias (EST)", "Eng. de Computação", "Sistemas de Informação"],
    destaque: "A EST tem parcerias com empresas do Polo Industrial.",
    site: "https://www.uea.edu.br", exames: ["uea"],
  },
  {
    id: "ifam", nome: "IFAM", sigla: "IFAM", tipo: "federal", cidade: "Manaus e interior", uf: "AM", regiao: "Norte",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Engenharias", "Tecnólogos em TI"],
    destaque: "Instituto federal com cursos de tecnologia no Sisu.",
    site: "https://www.ifam.edu.br", exames: ["sisu"], sisu: ["IFAM"],
  },
  // ---------------------------------------------------------------- mais públicas de ponta (Sisu)
  {
    id: "ufba", nome: "Universidade Federal da Bahia", sigla: "UFBA", tipo: "federal", cidade: "Salvador", uf: "BA", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Engenharias (Escola Politécnica)"],
    destaque: "Escola Politécnica tradicional e Instituto de Computação em Salvador.",
    site: "https://www.ufba.br", exames: ["sisu"], sisu: ["UFBA"],
  },
  {
    id: "ufc", nome: "Universidade Federal do Ceará", sigla: "UFC", tipo: "federal", cidade: "Fortaleza", uf: "CE", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Eng. de Teleinformática", "Engenharias"],
    destaque: "Centro de Tecnologia grande, com campus de engenharia também em Sobral, Crateús, Quixadá e Russas.",
    site: "https://www.ufc.br", exames: ["sisu"], sisu: ["UFC"],
  },
  {
    id: "ufpr", nome: "Universidade Federal do Paraná", sigla: "UFPR", tipo: "federal", cidade: "Curitiba", uf: "PR", regiao: "Sul",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Informática Biomédica", "Engenharias"],
    destaque: "Setor de Tecnologia tradicional em Curitiba, polo de software do Sul.",
    site: "https://www.ufpr.br", exames: ["sisu"], sisu: ["UFPR"],
  },
  {
    id: "uff", nome: "Universidade Federal Fluminense", sigla: "UFF", tipo: "federal", cidade: "Niterói", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Engenharias"],
    destaque: "Escola de Engenharia em Niterói, ao lado do Rio de Janeiro.",
    site: "https://www.uff.br", exames: ["sisu"], sisu: ["UFF"],
  },
  {
    id: "ufv", nome: "Universidade Federal de Viçosa", sigla: "UFV", tipo: "federal", cidade: "Viçosa", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Engenharias (Elétrica, Mecânica, Civil, Química…)"],
    destaque: "Campus universitário no interior de MG, com custo de vida baixo.",
    site: "https://www.ufv.br", exames: ["sisu"], sisu: ["UFV"],
  },
  {
    id: "ufu", nome: "Universidade Federal de Uberlândia", sigla: "UFU", tipo: "federal", cidade: "Uberlândia", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Engenharias"],
    destaque: "Faculdades de Engenharia Elétrica, Mecânica e Computação bem avaliadas.",
    site: "https://www.ufu.br", exames: ["sisu"], sisu: ["UFU"],
  },
  {
    id: "ufg", nome: "Universidade Federal de Goiás", sigla: "UFG", tipo: "federal", cidade: "Goiânia", uf: "GO", regiao: "Centro-Oeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Software", "Inteligência Artificial", "Engenharias"],
    destaque: "Instituto de Informática com bacharelado em Inteligência Artificial.",
    site: "https://www.ufg.br", exames: ["sisu"], sisu: ["UFG"],
  },
  {
    id: "ufrn", nome: "Universidade Federal do Rio Grande do Norte", sigla: "UFRN", tipo: "federal", cidade: "Natal", uf: "RN", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Software", "Bacharelado em TI", "Engenharias"],
    destaque: "Instituto Metrópole Digital (IMD), referência em TI no Nordeste.",
    site: "https://www.ufrn.br", exames: ["sisu"], sisu: ["UFRN"],
  },
  {
    id: "ufcg", nome: "Universidade Federal de Campina Grande", sigla: "UFCG", tipo: "federal", cidade: "Campina Grande", uf: "PB", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Elétrica", "Engenharias"],
    destaque: "Computação e Engenharia Elétrica de destaque nacional. Tem vagas olímpicas.",
    site: "https://portal.ufcg.edu.br", exames: ["sisu", "olimpicas-ufcg"], sisu: ["UFCG"],
  },
  {
    id: "unifesp", nome: "Universidade Federal de São Paulo", sigla: "Unifesp", tipo: "federal", cidade: "São José dos Campos", uf: "SP", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Ciência e Tecnologia (BCT)"],
    destaque: "Instituto de Ciência e Tecnologia em São José dos Campos, polo aeroespacial.",
    site: "https://www.unifesp.br", exames: ["sisu"], sisu: ["UNIFESP"],
  },
  {
    id: "ufsm", nome: "Universidade Federal de Santa Maria", sigla: "UFSM", tipo: "federal", cidade: "Santa Maria", uf: "RS", regiao: "Sul",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Engenharias"],
    destaque: "Centro de Tecnologia completo no interior do RS.",
    site: "https://www.ufsm.br", exames: ["sisu"], sisu: ["UFSM"],
  },
  {
    id: "ufjf", nome: "Universidade Federal de Juiz de Fora", sigla: "UFJF", tipo: "federal", cidade: "Juiz de Fora", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Engenharias"],
    destaque: "Faculdade de Engenharia com ciclo básico comum.",
    site: "https://www.ufjf.br", exames: ["sisu"], sisu: ["UFJF"],
  },
  {
    id: "uerj", nome: "Universidade do Estado do Rio de Janeiro", sigla: "UERJ", tipo: "estadual", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Engenharias"],
    destaque: "Estadual do Rio. Parte das vagas de tecnologia aparece no Sisu; confira também o vestibular estadual próprio.",
    site: "https://www.uerj.br", exames: ["sisu"], sisu: ["UERJ"],
  },
  {
    id: "cefetrj", nome: "CEFET/RJ Celso Suckow da Fonseca", sigla: "CEFET-RJ", tipo: "federal", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Engenharias"],
    destaque: "Tradição em engenharia e ensino técnico no Rio.",
    site: "https://www.cefet-rj.br", exames: ["sisu"], sisu: ["CEFET/RJ"],
  },
  {
    id: "ufes", nome: "Universidade Federal do Espírito Santo", sigla: "UFES", tipo: "federal", cidade: "Vitória", uf: "ES", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Engenharias"],
    destaque: "Centro Tecnológico em Vitória.",
    site: "https://www.ufes.br", exames: ["sisu"], sisu: ["UFES"],
  },
  {
    id: "ufpb", nome: "Universidade Federal da Paraíba", sigla: "UFPB", tipo: "federal", cidade: "João Pessoa", uf: "PB", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Ciência de Dados e IA", "Engenharias"],
    destaque: "Centro de Informática com graduação em Ciência de Dados e Inteligência Artificial.",
    site: "https://www.ufpb.br", exames: ["sisu"], sisu: ["UFPB"],
  },
  {
    id: "ufop", nome: "Universidade Federal de Ouro Preto", sigla: "UFOP", tipo: "federal", cidade: "Ouro Preto", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Minas", "Eng. Metalúrgica", "Engenharias"],
    destaque: "Escola de Minas, a escola de engenharia mais antiga em funcionamento no país.",
    site: "https://www.ufop.br", exames: ["sisu"], sisu: ["UFOP"],
  },
  // ---------------------------------------------------------------- exterior
  {
    id: "portugal", nome: "Universidades portuguesas (via Enem)", sigla: "Portugal", tipo: "internacional", cidade: "Lisboa, Porto, Coimbra, Braga, Aveiro", uf: "PT", regiao: "Exterior",
    ingresso: ["Enem"], custo: 2,
    cursos: ["Engenharia Informática", "Eng. Eletrotécnica", "Eng. Mecânica", "Eng. e Gestão Industrial"],
    destaque: "Engenharia na Europa usando a nota do Enem. As propinas para internacionais variam por universidade.",
    site: "https://www.study-research.pt", exames: ["portugal"],
  },
  {
    id: "eua", nome: "Universidades nos EUA (via SAT)", sigla: "EUA", tipo: "internacional", cidade: "Vários estados", uf: "US", regiao: "Exterior",
    ingresso: ["SAT", "Inglês (DET/TOEFL)", "Common App"], custo: 4,
    cursos: ["Computer Science", "Electrical / Mechanical / Aerospace Engineering"],
    destaque: "Muitas universidades oferecem ajuda financeira (need-based aid) para estudantes internacionais.",
    bolsas: "Need-based aid e merit scholarships. Algumas universidades cobrem quase todo o custo para quem tem baixa renda.",
    site: "https://www.commonapp.org", exames: ["sat", "ingles"],
  },
];

/**
 * Selo curto mostrado nos quadros: pública, particular com bolsa (ProUni ou
 * programa próprio cadastrado) ou particular sem bolsa conhecida.
 */
export function seloInstituicao(i: Instituicao): { rotulo: "Pública" | "Bolsa" | "Particular" | "Exterior"; tom: "acento" | "roxo" | "neutro" | "info" } {
  if (i.tipo === "federal" || i.tipo === "estadual") return { rotulo: "Pública", tom: "acento" };
  if (i.tipo === "internacional") return { rotulo: "Exterior", tom: "info" };
  return temBolsa(i) ? { rotulo: "Bolsa", tom: "roxo" } : { rotulo: "Particular", tom: "neutro" };
}

export function temBolsa(i: Instituicao): boolean {
  return i.tipo === "privada" && (!!i.bolsas || i.ingresso.includes("ProUni"));
}

export const CUSTO_ROTULO = ["Gratuita", "$", "$$", "$$$", "$$$$"];
export const TIPO_ROTULO: Record<Instituicao["tipo"], string> = {
  federal: "Federal",
  estadual: "Estadual",
  privada: "Privada",
  internacional: "Exterior",
};
