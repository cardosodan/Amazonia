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

/** Cadastro completo (inclui as que não têm nenhum dos cursos do site). */
export const INSTITUICOES_TODAS: Instituicao[] = [
  // ---------------------------------------------------------------- privadas SP
  {
    id: "inteli", nome: "Inteli", sigla: "Inteli", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Processo seletivo próprio"], custo: 4,
    cursos: ["Eng. de Computação", "Eng. de Software", "Ciência da Computação", "Sistemas de Informação"],
    destaque: "Ensino 100% por projetos com empresas parceiras, desde o 1º módulo.",
    bolsas: "Programa de bolsas por necessidade que pode cobrir mensalidade, moradia, alimentação e transporte.",
    site: "https://www.inteli.edu.br", exames: ["inteli"],
  },
  {
    id: "insper", nome: "Insper", sigla: "Insper", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem"], custo: 4,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Mecânica"],
    destaque: "Engenharia com laboratórios maker (FabLab) e projetos com empresas.",
    bolsas: "Programa de bolsas por necessidade financeira, que pode cobrir até 100% da mensalidade.",
    site: "https://www.insper.edu.br", exames: ["insper"],
  },
  {
    id: "fiap", nome: "FIAP", sigla: "FIAP", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular online", "Enem"], custo: 2,
    cursos: ["Eng. de Software", "Ciência da Computação", "Sistemas de Informação"],
    destaque: "Foco total em tecnologia, com desafios práticos ligados ao mercado.",
    bolsas: "Descontos e bolsas por desempenho no vestibular ou no Enem.",
    site: "https://www.fiap.com.br", exames: ["fiap"],
  },
  {
    id: "mackenzie", nome: "Universidade Presbiteriana Mackenzie", sigla: "Mackenzie", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Escola de Engenharia tradicional no centro de SP.",
    bolsas: "Bolsas filantrópicas por renda, além do ProUni.",
    site: "https://www.mackenzie.br", exames: ["mackenzie"],
  },
  {
    id: "pucsp", nome: "PUC-SP", sigla: "PUC-SP", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Ciência da Computação"],
    destaque: "Universidade tradicional, com Ciência da Computação no campus Consolação.",
    site: "https://www.pucsp.br", exames: ["pucsp"],
  },
  {
    id: "faap", nome: "FAAP", sigla: "FAAP", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem"], custo: 4,
    cursos: ["Eng. de Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Campus em Higienópolis com escola de engenharia e cursos de computação.",
    bolsas: "Concurso de bolsas por mérito no vestibular (há bolsas de até 100% para os primeiros colocados). Não encontramos participação no ProUni.",
    site: "https://www.faap.br", exames: ["faap"],
  },
  {
    id: "fei", nome: "Centro Universitário FEI", sigla: "FEI", tipo: "privada", cidade: "São Bernardo do Campo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Polo automotivo do ABC, com equipes de competição como Fórmula SAE e Baja.",
    site: "https://portal.fei.edu.br", exames: ["fei"],
  },
  {
    id: "maua", nome: "Instituto Mauá de Tecnologia", sigla: "Mauá", tipo: "privada", cidade: "São Caetano do Sul", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "Fies"], custo: 3,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Muitos laboratórios e parcerias com a indústria.",
    bolsas: "Bolsas sociais por renda e bolsas de excelência acadêmica para ingressantes pelo vestibular. Aceita Fies.",
    site: "https://maua.br", exames: ["maua"],
  },
  {
    id: "espm", nome: "ESPM", sigla: "ESPM", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni"], custo: 4,
    cursos: ["Sistemas de Informação"],
    destaque: "Escola de negócios para quem quer tecnologia aplicada a negócios e marketing digital.",
    site: "https://www.espm.br", exames: ["espm"],
  },
  // ---------------------------------------------------------------- privadas RJ e outras
  {
    id: "link", nome: "Link School of Business / Link School of Technology", sigla: "Link", tipo: "privada", cidade: "São Paulo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Processo seletivo próprio (online + entrevista)"], custo: 4,
    cursos: ["Ciência da Computação"],
    destaque: "Escola focada em empreendedorismo e tecnologia, com imersões internacionais.",
    bolsas: "Sistema próprio de bolsas (indique o interesse na inscrição). Reportagens citam cerca de 350 bolsistas entre 950 alunos.",
    site: "https://lsb.edu.br", exames: ["link"],
  },
  {
    id: "pucminas", nome: "PUC Minas", sigla: "PUC Minas", tipo: "privada", cidade: "Belo Horizonte", uf: "MG", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Eng. de Computação", "Eng. de Software", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Grande oferta de engenharias e computação em BH.",
    site: "https://www.pucminas.br",
  },
  {
    id: "puccamp", nome: "PUC-Campinas", sigla: "PUC-Campinas", tipo: "privada", cidade: "Campinas", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Campinas é polo de tecnologia, perto da Unicamp e de centros de pesquisa.",
    site: "https://www.puc-campinas.edu.br",
  },
  {
    id: "fgv-emap", nome: "FGV (Fundação Getulio Vargas)", sigla: "FGV", tipo: "privada", cidade: "São Paulo / Rio de Janeiro", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Enem"], custo: 4,
    cursos: ["Administração (EAESP, São Paulo)", "Direito (FGV Direito SP e Rio)"],
    destaque: "A FGV não tem nenhum dos seus cursos nem Ciências Contábeis. As alternativas são Administração na EAESP e Direito, ambos entre os mais fortes do país.",
    bolsas: "Bolsas e crédito educativo próprios da FGV.",
    site: "https://vestibular.fgv.br", exames: ["fgv"],
  },
  {
    id: "pucrio", nome: "PUC-Rio", sigla: "PUC-Rio", tipo: "privada", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Enem", "Vestibular próprio", "ProUni", "Fies"], custo: 4,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Referência em engenharia e computação no Rio, com muita pesquisa (o Lua nasceu lá).",
    bolsas: "Bolsas de ação social próprias da universidade, além do ProUni.",
    site: "https://www.puc-rio.br", exames: ["pucrio"],
  },
  {
    id: "ibmec", nome: "Ibmec", sigla: "Ibmec", tipo: "privada", cidade: "Rio de Janeiro / SP / BH / Brasília", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Vestibular agendado", "Enem", "Histórico escolar"], custo: 3,
    cursos: ["Eng. de Produção", "Eng. de Computação", "Eng. de Software"],
    destaque: "Vários campi e vestibular agendado ao longo do ano.",
    bolsas: "Bolsas por desempenho no vestibular ou no Enem.",
    site: "https://www.ibmec.br", exames: ["ibmec"],
  },
  {
    id: "pucrs", nome: "PUCRS", sigla: "PUCRS", tipo: "privada", cidade: "Porto Alegre", uf: "RS", regiao: "Sul",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Eng. de Computação", "Eng. de Software", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Escola Politécnica integrada ao parque tecnológico Tecnopuc.",
    site: "https://www.pucrs.br",
  },
  {
    id: "pucpr", nome: "PUCPR", sigla: "PUCPR", tipo: "privada", cidade: "Curitiba", uf: "PR", regiao: "Sul",
    ingresso: ["Vestibular próprio", "Enem", "ProUni", "Fies"], custo: 3,
    cursos: ["Eng. de Computação", "Eng. de Software", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Escola Politécnica em Curitiba, uma capital de custo de vida moderado.",
    site: "https://www.pucpr.br",
  },
  // ---------------------------------------------------------------- públicas com vestibular próprio
  {
    id: "usp", nome: "Universidade de São Paulo", sigla: "USP", tipo: "estadual", cidade: "São Paulo / São Carlos / Lorena", uf: "SP", regiao: "Sudeste",
    ingresso: ["Fuvest", "Enem-USP", "Provão Paulista (escola pública SP)"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "A Poli e o ICMC estão entre as melhores escolas de engenharia e computação da América Latina. A USP saiu do Sisu depois de 2022.",
    site: "https://www.usp.br", exames: ["fuvest", "enem-usp"], sisu: ["USP"],
  },
  {
    id: "unicamp", nome: "Unicamp", sigla: "Unicamp", tipo: "estadual", cidade: "Campinas / Limeira", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular Comvest", "Enem-Unicamp"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Instituto de Computação e FEEC de ponta, em um polo de tecnologia.",
    site: "https://www.unicamp.br", exames: ["unicamp", "enem-unicamp"],
  },
  {
    id: "unesp", nome: "Unesp", sigla: "Unesp", tipo: "estadual", cidade: "Vários campi", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular Vunesp", "Unesp-Enem", "Vagas olímpicas"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Muitos campi no interior de SP, com custo de vida bem menor que na capital.",
    site: "https://www.unesp.br", exames: ["unesp-enem", "vo-unesp", "unesp"],
  },
  {
    id: "fatec", nome: "Fatec (Centro Paula Souza)", sigla: "Fatec", tipo: "estadual", cidade: "Dezenas de cidades", uf: "SP", regiao: "Sudeste",
    ingresso: ["Vestibular próprio"], custo: 0,
    cursos: [],
    destaque: "Tecnólogos gratuitos de 3 anos, com foco prático e boa aceitação no mercado.",
    site: "https://www.cps.sp.gov.br/fatec", exames: ["fatec"],
  },
  // ---------------------------------------------------------------- federais via Sisu
  {
    id: "ufrj", nome: "UFRJ", sigla: "UFRJ", tipo: "federal", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Escola Politécnica e Instituto de Computação de destaque no país.",
    site: "https://ufrj.br", exames: ["sisu"], sisu: ["UFRJ"],
  },
  {
    id: "ufmg", nome: "UFMG", sigla: "UFMG", tipo: "federal", cidade: "Belo Horizonte", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Um dos departamentos de computação mais fortes do Brasil, em BH, com custo de vida moderado. No Sisu 2026, Ciência da Computação e Sistemas de Informação tiveram uma entrada só.",
    site: "https://ufmg.br", exames: ["sisu"], sisu: ["UFMG"],
  },
  {
    id: "ufsc", nome: "UFSC", sigla: "UFSC", tipo: "federal", cidade: "Florianópolis", uf: "SC", regiao: "Sul",
    ingresso: ["Sisu", "Vestibular próprio"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Eng. de Computação (Araranguá)"],
    destaque: "Florianópolis é um polo de startups de tecnologia. 70% das vagas são do vestibular próprio, com prova em Santa Catarina.",
    site: "https://ufsc.br", exames: ["sisu"], sisu: ["UFSC"],
  },
  {
    id: "ufabc", nome: "UFABC", sigla: "UFABC", tipo: "federal", cidade: "Santo André / São Bernardo", uf: "SP", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["BC&T (entrada para Ciência da Computação, Eng. de Informação e Eng. de Gestão)"],
    destaque: "Não se entra direto no curso: você entra no Bacharelado em Ciência e Tecnologia (BC&T) pelo Sisu e, durante ele, escolhe a graduação. Dos seus cursos, dá para seguir para Ciência da Computação; Eng. de Informação é a mais parecida com Computação e Eng. de Gestão, com Produção. Fica na Grande SP.",
    site: "https://www.ufabc.edu.br", exames: ["sisu"], sisu: ["UFABC"],
  },
  {
    id: "utfpr", nome: "UTFPR", sigla: "UTFPR", tipo: "federal", cidade: "Curitiba e mais 12 campi", uf: "PR", regiao: "Sul",
    ingresso: ["Sisu", "MaisENEM", "Vestibular próprio"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. de Software", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Análise e Desenv. de Sistemas"],
    destaque: "Universidade tecnológica com o maior número de cursos de tecnologia no Sisu.",
    site: "https://www.utfpr.edu.br", exames: ["sisu", "maisenem-utfpr"], sisu: ["UTFPR"],
  },
  {
    id: "ufscar", nome: "UFSCar", sigla: "UFSCar", tipo: "federal", cidade: "São Carlos / Sorocaba", uf: "SP", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "São Carlos é a 'capital da tecnologia': USP e UFSCar na mesma cidade.",
    site: "https://www.ufscar.br", exames: ["sisu"], sisu: ["UFSCAR"],
  },
  {
    id: "ufrgs", nome: "UFRGS", sigla: "UFRGS", tipo: "federal", cidade: "Porto Alegre", uf: "RS", regiao: "Sul",
    ingresso: ["Sisu", "Vestibular próprio"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Instituto de Informática muito bem avaliado. 70% das vagas são do vestibular próprio, e 30%, do Sisu.",
    site: "https://www.ufrgs.br", exames: ["sisu"], sisu: ["UFRGS"],
  },
  {
    id: "ufpe", nome: "UFPE", sigla: "UFPE", tipo: "federal", cidade: "Recife", uf: "PE", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "CIn-UFPE, ligado ao Porto Digital, um dos maiores polos de TI do país.",
    site: "https://www.ufpe.br", exames: ["sisu"], sisu: ["UFPE"],
  },
  {
    id: "unb", nome: "UnB", sigla: "UnB", tipo: "federal", cidade: "Brasília", uf: "DF", regiao: "Centro-Oeste",
    ingresso: ["PAS", "Vestibular próprio", "Sisu", "Acesso Enem"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. de Software", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Novidade: no Sisu 2027 a UnB ampliou a oferta para 1.886 vagas no 1º semestre. Para o 2º semestre há o Acesso Enem, seleção própria, gratuita e online, só com a nota do Enem.",
    site: "https://www.unb.br", exames: ["acesso-enem-unb", "sisu"], sisu: ["UNB"],
  },
  // ---------------------------------------------------------------- Manaus
  {
    id: "ufam", nome: "UFAM", sigla: "UFAM", tipo: "federal", cidade: "Manaus", uf: "AM", regiao: "Norte",
    ingresso: ["Sisu", "PSC (seriado)"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. de Software", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Sistemas de Informação (Itacoatiara)"],
    destaque: "Plano B em casa, perto do Polo Industrial de Manaus. No Sisu 2026, Ciência da Computação apareceu com o nome “Computação”.",
    site: "https://www.ufam.edu.br", exames: ["ufam", "sisu"], sisu: ["UFAM"],
  },
  {
    id: "uea", nome: "UEA (Escola Superior de Tecnologia)", sigla: "UEA", tipo: "estadual", cidade: "Manaus", uf: "AM", regiao: "Norte",
    ingresso: ["Vestibular próprio", "SIS (seriado)"], custo: 0,
    cursos: ["Eng. de Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "A EST tem parcerias com empresas do Polo Industrial.",
    site: "https://www.uea.edu.br", exames: ["uea"],
  },

  // ---------------------------------------------------------------- mais públicas de ponta (Sisu)
  {
    id: "ufba", nome: "Universidade Federal da Bahia", sigla: "UFBA", tipo: "federal", cidade: "Salvador", uf: "BA", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Escola Politécnica tradicional e Instituto de Computação em Salvador.",
    site: "https://www.ufba.br", exames: ["sisu"], sisu: ["UFBA"],
  },
  {
    id: "ufc", nome: "Universidade Federal do Ceará", sigla: "UFC", tipo: "federal", cidade: "Fortaleza", uf: "CE", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Eng. de Software (Russas/Quixadá)", "Sistemas de Informação (Quixadá/Crateús)"],
    destaque: "Centro de Tecnologia grande em Fortaleza, com engenharias e computação.",
    site: "https://www.ufc.br", exames: ["sisu"], sisu: ["UFC"],
  },
  {
    id: "ufpr", nome: "Universidade Federal do Paraná", sigla: "UFPR", tipo: "federal", cidade: "Curitiba", uf: "PR", regiao: "Sul",
    ingresso: ["Sisu", "PSS Enem", "Vestibular próprio"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Eng. de Software (Jandaia do Sul)", "Análise e Desenv. de Sistemas"],
    destaque: "Setor de Tecnologia tradicional em Curitiba, polo de software do Sul.",
    site: "https://www.ufpr.br", exames: ["pss-enem-ufpr", "sisu"], sisu: ["UFPR"],
  },
  {
    id: "uff", nome: "Universidade Federal Fluminense", sigla: "UFF", tipo: "federal", cidade: "Niterói", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Escola de Engenharia em Niterói, ao lado do Rio de Janeiro.",
    site: "https://www.uff.br", exames: ["sisu"], sisu: ["UFF"],
  },
  {
    id: "ufv", nome: "Universidade Federal de Viçosa", sigla: "UFV", tipo: "federal", cidade: "Viçosa", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Sistemas de Informação (Rio Paranaíba)"],
    destaque: "Campus universitário no interior de MG, com custo de vida baixo.",
    site: "https://www.ufv.br", exames: ["sisu"], sisu: ["UFV"],
  },
  {
    id: "ufu", nome: "Universidade Federal de Uberlândia", sigla: "UFU", tipo: "federal", cidade: "Uberlândia", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção (Ituiutaba)"],
    destaque: "Faculdades de Engenharia Elétrica, Mecânica e Computação bem avaliadas.",
    site: "https://www.ufu.br", exames: ["sisu"], sisu: ["UFU"],
  },
  {
    id: "ufg", nome: "Universidade Federal de Goiás", sigla: "UFG", tipo: "federal", cidade: "Goiânia", uf: "GO", regiao: "Centro-Oeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. de Software", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção (Aparecida de Goiânia)"],
    destaque: "Instituto de Informática forte; oferece quase todos os cursos da sua lista.",
    site: "https://www.ufg.br", exames: ["sisu"], sisu: ["UFG"],
  },
  {
    id: "ufrn", nome: "Universidade Federal do Rio Grande do Norte", sigla: "UFRN", tipo: "federal", cidade: "Natal", uf: "RN", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Sistemas de Informação (Caicó)"],
    destaque: "Instituto Metrópole Digital (IMD), referência em TI no Nordeste.",
    site: "https://www.ufrn.br", exames: ["sisu"], sisu: ["UFRN"],
  },
  {
    id: "ufms", nome: "Universidade Federal de Mato Grosso do Sul", sigla: "UFMS", tipo: "federal", cidade: "Campo Grande", uf: "MS", regiao: "Centro-Oeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Eng. de Software", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Faculdade de Computação forte em Campo Grande.",
    site: "https://www.ufms.br", exames: ["sisu"], sisu: ["UFMS"],
  },
  {
    id: "ufcg", nome: "Universidade Federal de Campina Grande", sigla: "UFCG", tipo: "federal", cidade: "Campina Grande", uf: "PB", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Computação e Engenharia Elétrica de destaque nacional.",
    site: "https://portal.ufcg.edu.br", exames: ["sisu"], sisu: ["UFCG"],
  },
  {
    id: "unifesp", nome: "Universidade Federal de São Paulo", sigla: "Unifesp", tipo: "federal", cidade: "Osasco", uf: "SP", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciências Contábeis (Osasco)"],
    destaque: "Não tem nenhum dos seus cursos no Sisu (as engenharias entram pelo BCT em São José dos Campos). A alternativa é Ciências Contábeis, no campus Osasco, na Grande SP.",
    site: "https://www.unifesp.br", exames: ["sisu"], sisu: ["UNIFESP"],
  },
  {
    id: "ufsm", nome: "Universidade Federal de Santa Maria", sigla: "UFSM", tipo: "federal", cidade: "Santa Maria", uf: "RS", regiao: "Sul",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Centro de Tecnologia completo no interior do RS.",
    site: "https://www.ufsm.br", exames: ["sisu"], sisu: ["UFSM"],
  },
  {
    id: "ufjf", nome: "Universidade Federal de Juiz de Fora", sigla: "UFJF", tipo: "federal", cidade: "Juiz de Fora", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Faculdade de Engenharia com ciclo básico comum.",
    site: "https://www.ufjf.br", exames: ["sisu"], sisu: ["UFJF"],
  },
  {
    id: "uerj", nome: "Universidade do Estado do Rio de Janeiro", sigla: "UERJ", tipo: "estadual", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Vestibular próprio", "Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Estadual do Rio. No Sisu 2026 só entraram Produção e Mecânica (Resende e Nova Friburgo). Computação, Elétrica e Civil foram pelo vestibular estadual. Para 2027, a Uerj aprovou mais vagas no Sisu (417).",
    site: "https://www.uerj.br", exames: ["sisu"], sisu: ["UERJ"],
  },
  {
    id: "ufes", nome: "Universidade Federal do Espírito Santo", sigla: "UFES", tipo: "federal", cidade: "Vitória", uf: "ES", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Sistemas de Informação (Alegre)"],
    destaque: "Centro Tecnológico em Vitória.",
    site: "https://www.ufes.br", exames: ["sisu"], sisu: ["UFES"],
  },
  {
    id: "ufpb", nome: "Universidade Federal da Paraíba", sigla: "UFPB", tipo: "federal", cidade: "João Pessoa", uf: "PB", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. de Computação", "Ciência da Computação", "Eng. Elétrica", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção", "Sistemas de Informação (Rio Tinto)"],
    destaque: "Centro de Informática forte em computação; engenharias no Centro de Tecnologia.",
    site: "https://www.ufpb.br", exames: ["sisu"], sisu: ["UFPB"],
  },
  // ------------------------------------------- top 50 públicas do RUF 2025 (data/ruf.ts)
  {
    id: "ufla", nome: "Universidade Federal de Lavras", sigla: "UFLA", tipo: "federal", cidade: "Lavras", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. Civil", "Eng. Mecânica"],
    destaque: "Campus único em Lavras, no sul de Minas.",
    site: "https://ufla.br", exames: ["sisu"], sisu: ["UFLA"],
  },
  {
    id: "uem", nome: "Universidade Estadual de Maringá", sigla: "UEM", tipo: "estadual", cidade: "Maringá", uf: "PR", regiao: "Sul",
    ingresso: ["Vestibular próprio", "PAS", "Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Software", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção", "Eng. de Computação (Umuarama)"],
    destaque: "Estadual do Paraná. Parte das vagas vai para o Sisu; o resto, para o vestibular próprio.",
    site: "https://www.uem.br", exames: ["sisu"], sisu: ["UEM"],
  },
  {
    id: "uel", nome: "Universidade Estadual de Londrina", sigla: "UEL", tipo: "estadual", cidade: "Londrina", uf: "PR", regiao: "Sul",
    ingresso: ["Vestibular próprio", "Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil", "Eng. Elétrica"],
    destaque: "Estadual do Paraná. Poucas vagas no Sisu; a maior parte é pelo vestibular próprio.",
    site: "https://portal.uel.br", exames: ["sisu"], sisu: ["UEL"],
  },
  {
    id: "ufpa", nome: "Universidade Federal do Pará", sigla: "UFPA", tipo: "federal", cidade: "Belém", uf: "PA", regiao: "Norte",
    ingresso: ["Processo seletivo próprio (nota do Enem)"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. de Computação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção (Abaetetuba/Capanema)"],
    destaque: "Não usa o Sisu: tem processo seletivo próprio com a nota do Enem, e a inscrição fecha em novembro, antes de sair a nota. Confira no edital os cursos e as vagas de cada ano.",
    site: "https://ufpa.br", exames: ["ufpa"],
  },
  {
    id: "unifap", nome: "Universidade Federal do Amapá", sigla: "Unifap", tipo: "federal", cidade: "Macapá", uf: "AP", regiao: "Norte",
    ingresso: ["Processo seletivo próprio (nota do Enem)"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil", "Eng. Elétrica"],
    destaque: "Não oferta estes cursos no Sisu desde 2023: tem processo seletivo próprio e gratuito com a nota do Enem, e a inscrição fecha em dezembro.",
    site: "https://www.unifap.br", exames: ["unifap-enem"],
  },
  {
    id: "impatech", nome: "IMPA Tech (Instituto de Matemática Pura e Aplicada)", sigla: "IMPA Tech", tipo: "federal", cidade: "Rio de Janeiro", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Nota de Matemática do Enem e entrevista online"], custo: 0,
    cursos: ["Matemática da Tecnologia e Inovação"],
    destaque: "Curso gratuito do IMPA. Não é um dos cursos do site: entra porque a 1ª fase usa só a nota de Matemática do Enem.",
    site: "https://impatech.edu.br", exames: ["impa-tech"],
  },
  {
    id: "unifesspa", nome: "Universidade Federal do Sul e Sudeste do Pará", sigla: "Unifesspa", tipo: "federal", cidade: "Marabá", uf: "PA", regiao: "Norte",
    ingresso: ["Processo seletivo próprio (nota do Enem)"], custo: 0,
    cursos: ["Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Computação", "Sistemas de Informação"],
    destaque: "Saiu do Sisu para o ingresso de 2027: seleção própria e gratuita pela nota do Enem.",
    site: "https://www.unifesspa.edu.br", exames: ["unifesspa-enem"],
  },
  {
    id: "ufopa", nome: "Universidade Federal do Oeste do Pará", sigla: "Ufopa", tipo: "federal", cidade: "Santarém", uf: "PA", regiao: "Norte",
    ingresso: ["Processo seletivo próprio (nota do Enem)"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. Mecânica", "Eng. Civil", "Eng. de Produção"],
    destaque: "Seleção própria e gratuita pela nota do Enem. Civil e Produção ficam em Itaituba.",
    site: "https://www.ufopa.edu.br", exames: ["ufopa-enem"],
  },
  {
    id: "unipampa", nome: "Universidade Federal do Pampa", sigla: "Unipampa", tipo: "federal", cidade: "Alegrete", uf: "RS", regiao: "Sul",
    ingresso: ["Nota do Enem (inscrição própria)"], custo: 0,
    cursos: ["Eng. de Software", "Ciência da Computação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Computação (Bagé)", "Eng. de Produção (Bagé)"],
    destaque: "Tem inscrição própria pelo Enem, grátis e fora do Sisu. As engenharias ficam em Alegrete, no interior gaúcho.",
    site: "https://unipampa.edu.br", exames: ["unipampa-enem"],
  },
  {
    id: "ufsb", nome: "Universidade Federal do Sul da Bahia", sigla: "UFSB", tipo: "federal", cidade: "Itabuna", uf: "BA", regiao: "Nordeste",
    ingresso: ["Processo seletivo próprio (nota do Enem)"], custo: 0,
    cursos: ["Eng. de Transportes e Logística", "Bacharelado Interdisciplinar em Ciências"],
    destaque: "A seleção própria pelo Enem não tem nenhum dos cursos do site: mostramos os mais próximos.",
    site: "https://www.ufsb.edu.br", exames: ["ufsb-enem"],
  },
  {
    id: "uems", nome: "Universidade Estadual de Mato Grosso do Sul", sigla: "UEMS", tipo: "estadual", cidade: "Dourados", uf: "MS", regiao: "Centro-Oeste",
    ingresso: ["Processo seletivo próprio (nota do Enem)"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. Civil"],
    destaque: "O ProUEMS seleciona pela nota do Enem, mas confira no edital se ele inclui estes cursos.",
    site: "https://www.uems.br", exames: ["prouems"],
  },
  {
    id: "uffs", nome: "Universidade Federal da Fronteira Sul", sigla: "UFFS", tipo: "federal", cidade: "Chapecó", uf: "SC", regiao: "Sul",
    ingresso: ["Processo seletivo próprio (nota do Enem)"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil"],
    destaque: "Além do Sisu, tem seleção própria pela nota do Enem, com 1 vaga de ampla por curso.",
    site: "https://www.uffs.edu.br", exames: ["seletivo-uffs"],
  },
  {
    id: "unir", nome: "Universidade Federal de Rondônia", sigla: "UNIR", tipo: "federal", cidade: "Porto Velho", uf: "RO", regiao: "Norte",
    ingresso: ["Processo seletivo próprio (nota do Enem)"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil", "Eng. Elétrica", "Eng. de Produção (Cacoal)"],
    destaque: "Bacharelados por seleção própria e gratuita com a nota do Enem, sem gastar o Sisu. As vagas por curso estão no Edital nº 08/2026.",
    site: "https://www.unir.br", exames: ["unir-enem"],
  },
  {
    id: "ufs", nome: "Universidade Federal de Sergipe", sigla: "UFS", tipo: "federal", cidade: "São Cristóvão (Grande Aracaju)", uf: "SE", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. de Computação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção"],
    destaque: "Campus principal em São Cristóvão, colado em Aracaju.",
    site: "https://www.ufs.br", exames: ["sisu"], sisu: ["UFS"],
  },
  {
    id: "ufpel", nome: "Universidade Federal de Pelotas", sigla: "UFPel", tipo: "federal", cidade: "Pelotas", uf: "RS", regiao: "Sul",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Eng. Civil", "Eng. de Produção"],
    destaque: "No sul do Rio Grande do Sul.",
    site: "https://portal.ufpel.edu.br", exames: ["sisu"], sisu: ["UFPEL"],
  },
  {
    id: "ufal", nome: "Universidade Federal de Alagoas", sigla: "UFAL", tipo: "federal", cidade: "Maceió", uf: "AL", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. de Computação", "Eng. Civil", "Eng. Elétrica (Rio Largo)", "Eng. de Produção (Penedo/Delmiro Gouveia)", "Sistemas de Informação (Penedo)"],
    destaque: "Campus A. C. Simões, em Maceió.",
    site: "https://ufal.br", exames: ["sisu"], sisu: ["UFAL"],
  },
  {
    id: "ufop", nome: "Universidade Federal de Ouro Preto", sigla: "UFOP", tipo: "federal", cidade: "Ouro Preto / João Monlevade", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. de Computação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção"],
    destaque: "Escola de Minas em Ouro Preto, com tradição em engenharia; computação e elétrica também em João Monlevade.",
    site: "https://ufop.br", exames: ["sisu"], sisu: ["UFOP"],
  },
  {
    id: "ufmt", nome: "Universidade Federal de Mato Grosso", sigla: "UFMT", tipo: "federal", cidade: "Cuiabá / Várzea Grande", uf: "MT", regiao: "Centro-Oeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. de Computação", "Eng. Civil", "Eng. Elétrica"],
    destaque: "Engenharias em Cuiabá; Eng. de Computação em Várzea Grande, na Grande Cuiabá.",
    site: "https://www.ufmt.br", exames: ["sisu"], sisu: ["UFMT"],
  },
  {
    id: "uenf", nome: "Universidade Estadual do Norte Fluminense Darcy Ribeiro", sigla: "UENF", tipo: "estadual", cidade: "Campos dos Goytacazes", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil", "Eng. de Produção"],
    destaque: "Estadual do Rio, no norte fluminense.",
    site: "https://uenf.br", exames: ["sisu"], sisu: ["UENF"],
  },
  {
    id: "udesc", nome: "Universidade do Estado de Santa Catarina", sigla: "UDESC", tipo: "estadual", cidade: "Joinville", uf: "SC", regiao: "Sul",
    ingresso: ["Vestibular próprio", "Sisu", "Histórico escolar"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção", "Análise e Desenv. de Sistemas", "Eng. de Software (Ibirama)", "Sistemas de Informação (Caçador)"],
    destaque: "As engenharias ficam no Centro de Ciências Tecnológicas, em Joinville (polo industrial de SC).",
    site: "https://www.udesc.br", exames: ["sisu", "udesc-historico"], sisu: ["UDESC"],
  },
  {
    id: "ufpi", nome: "Universidade Federal do Piauí", sigla: "UFPI", tipo: "federal", cidade: "Teresina", uf: "PI", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção", "Sistemas de Informação (Picos)"],
    destaque: "Centro de Tecnologia em Teresina.",
    site: "https://ufpi.br", exames: ["sisu"], sisu: ["UFPI"],
  },
  {
    id: "unioeste", nome: "Universidade Estadual do Oeste do Paraná", sigla: "Unioeste", tipo: "estadual", cidade: "Cascavel / Foz do Iguaçu", uf: "PR", regiao: "Sul",
    ingresso: ["Vestibular próprio", "Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica"],
    destaque: "Estadual do Paraná, com engenharias em Cascavel e Foz do Iguaçu.",
    site: "https://www.unioeste.br", exames: ["sisu"], sisu: ["UNIOESTE"],
  },
  {
    id: "unifal", nome: "Universidade Federal de Alfenas", sigla: "Unifal", tipo: "federal", cidade: "Alfenas / Poços de Caldas", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Eng. Civil", "Eng. de Produção"],
    destaque: "Computação em Alfenas; engenharias no campus de Poços de Caldas.",
    site: "https://www.unifal-mg.edu.br", exames: ["sisu", "unifal-remanescentes"], sisu: ["UNIFAL-MG"],
  },
  {
    id: "furg", nome: "Universidade Federal do Rio Grande", sigla: "FURG", tipo: "federal", cidade: "Rio Grande", uf: "RS", regiao: "Sul",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Sistemas de Informação", "Eng. de Computação", "Eng. Civil", "Eng. Mecânica", "Eng. de Produção (Santo Antônio da Patrulha)"],
    destaque: "No litoral sul do RS, perto do porto de Rio Grande.",
    site: "https://www.furg.br", exames: ["sisu"], sisu: ["FURG"],
  },
  {
    id: "ufrrj", nome: "Universidade Federal Rural do Rio de Janeiro", sigla: "UFRRJ", tipo: "federal", cidade: "Seropédica / Nova Iguaçu", uf: "RJ", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação"],
    destaque: "Ciência da Computação no campus de Nova Iguaçu; Sistemas de Informação em Seropédica.",
    site: "https://portal.ufrrj.br", exames: ["sisu"], sisu: ["UFRRJ"],
  },
  {
    id: "ufma", nome: "Universidade Federal do Maranhão", sigla: "UFMA", tipo: "federal", cidade: "São Luís / Balsas", uf: "MA", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. Elétrica", "Eng. Civil (Balsas)"],
    destaque: "Eng. Elétrica em São Luís e em Balsas; Eng. Civil em Balsas, no sul do Maranhão. Ciência da Computação apareceu no Sisu até 2025.",
    site: "https://portalpadrao.ufma.br", exames: ["sisu"], sisu: ["UFMA"],
  },
  {
    id: "ufrpe", nome: "Universidade Federal Rural de Pernambuco", sigla: "UFRPE", tipo: "federal", cidade: "Recife / Cabo de Santo Agostinho", uf: "PE", regiao: "Nordeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Computação (Belo Jardim)"],
    destaque: "Computação em Recife; engenharias no campus do Cabo de Santo Agostinho, na Grande Recife.",
    site: "https://www.ufrpe.br", exames: ["sisu"], sisu: ["UFRPE"],
  },
  {
    id: "uftm", nome: "Universidade Federal do Triângulo Mineiro", sigla: "UFTM", tipo: "federal", cidade: "Uberaba", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção"],
    destaque: "Instituto de Ciências Tecnológicas em Uberaba.",
    site: "https://www.uftm.edu.br", exames: ["sisu"], sisu: ["UFTM"],
  },
  {
    id: "unifei", nome: "Universidade Federal de Itajubá", sigla: "Unifei", tipo: "federal", cidade: "Itajubá / Itabira", uf: "MG", regiao: "Sudeste",
    ingresso: ["Sisu"], custo: 0,
    cursos: ["Ciência da Computação", "Sistemas de Informação", "Eng. de Computação", "Eng. Civil", "Eng. Elétrica", "Eng. Mecânica", "Eng. de Produção", "Eng. de Software (Pouso Alegre)"],
    destaque: "Universidade focada em engenharia, uma das mais antigas do país na área.",
    site: "https://unifei.edu.br", exames: ["sisu"], sisu: ["UNIFEI"],
  },
  // ---------------------------------------------------------------- exterior
  {
    id: "portugal", nome: "Universidades portuguesas (via Enem)", sigla: "Portugal", tipo: "internacional", cidade: "Lisboa, Porto, Coimbra, Braga, Aveiro", uf: "PT", regiao: "Exterior",
    ingresso: ["Enem"], custo: 2,
    cursos: ["Eng. Informática (≈ Computação)", "Eng. Eletrotécnica (≈ Elétrica)", "Eng. Mecânica", "Eng. e Gestão Industrial (≈ Produção)"],
    destaque: "Engenharia na Europa usando a nota do Enem. As propinas para internacionais variam por universidade.",
    site: "https://www.study-research.pt", exames: ["portugal"],
  },
  {
    id: "eua", nome: "Universidades nos EUA (via SAT)", sigla: "EUA", tipo: "internacional", cidade: "Vários estados", uf: "US", regiao: "Exterior",
    ingresso: ["SAT", "Inglês (DET/TOEFL)", "Common App"], custo: 4,
    cursos: ["Computer Science", "Electrical / Mechanical / Civil Engineering"],
    destaque: "Muitas universidades oferecem ajuda financeira (need-based aid) para estudantes internacionais.",
    bolsas: "Need-based aid e merit scholarships. Algumas universidades cobrem quase todo o custo para quem tem baixa renda.",
    site: "https://www.commonapp.org", exames: ["sat", "ingles"],
  },
];

/** O que o site mostra: só faculdades com algum dos cursos escolhidos (lib/cursos.ts). */
export const INSTITUICOES = INSTITUICOES_TODAS.filter((i) => i.cursos.length > 0);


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
