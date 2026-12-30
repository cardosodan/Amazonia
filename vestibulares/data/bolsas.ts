/**
 * Bolsas de cada particular do site, lidas nos editais oficiais em 23/12/2026.
 *
 * O selo de chance mede só a quantidade de bolsas da própria faculdade, separada
 * por quem entra pelo Enem e por quem faz a prova. O ProUni fica à parte.
 * Critério:
 * - boa: dezenas de bolsas nos cursos do site, ou uma parte grande da turma
 * - média: algumas por curso, ou por faixa de nota
 * - péssima: uma por curso, só os primeiros lugares, só para devolver depois, ou nenhuma
 * - sem número: a faculdade não divulga, ou não encontramos, quantas são
 */
export type Chance = "boa" | "media" | "pessima" | "sem-numero";

export interface TipoBolsa {
  nome: string;
  /** Quanto cobre. */
  valor: string;
  quantas: string;
  /** Como se disputa: nota do Enem, prova da faculdade, qualquer uma, ou o processo próprio. */
  via: "enem" | "prova" | "ambos" | "processo";
  quem: string;
  /** Só quando a regra exclui quem não se encaixa. */
  escola?: "publica" | "publica-ou-bolsista" | "publica-ou-qualquer-bolsa";
  como: string;
  manter?: string;
  /** Último dia para pedir, do ciclo mais recente. */
  fim?: string;
  /** Hora exata em que fecha, com fuso, quando o edital diz. */
  fechaEm?: string;
  prazo?: string;
  /** Financiamento: o valor é devolvido depois. */
  devolve?: boolean;
  regra?: Regra;
  /** A inscrição ainda não abriu. */
  aindaNao?: boolean;
  /** O que sai do bolso para concorrer. */
  pagar: Pagar;
}

/** O que dá para conferir com o perfil da pessoa. */
export interface Regra {
  /** Teto de renda por pessoa, em salários mínimos, e o que cada faixa dá. Da menor para a maior. */
  faixas?: [ate: number, valor: string][];
  rendaMin?: number;
  /** Quem passa do teto ainda pode pedir (o texto diz como). */
  acima?: string;
  /** Teto da renda da família toda, em reais. */
  rendaFamiliarMax?: number;
  /** Média simples mínima no Enem. */
  enemMin?: number;
  /** Quanto a nota do Enem dá. Da maior para a menor. */
  degraus?: [de: number, valor: string][];
  /** Só para quem mora nesta região. */
  regiao?: string;
  /** Não serve para ninguém nos cursos do site. */
  nao?: string;
  /** Serve, mas com uma condição que o site não consegue conferir. */
  depende?: string;
}

export interface Pagar {
  /** Curto, para o selo: "R$ 300", "Grátis", "Não achamos". */
  taxa: string;
  gratis?: boolean;
  texto: string;
}

/** Como não pagar a taxa do vestibular (ou pagar menos). */
export interface Isencao {
  /** "nao" = o edital não prevê; "sem-dado" = não conseguimos ver. */
  tem: "sim" | "desconto" | "gratis" | "nao" | "sem-dado";
  quem: string;
  escola?: "publica-ou-bolsista" | "publica-ou-qualquer-bolsa";
  rendaMax?: number;
  /** Quem fez escola pública não precisa comprovar renda. */
  publicaSemRenda?: boolean;
  /** Onde pedir (ou onde concorrer sem pagar). */
  link?: { nome: string; url: string };
  /** Condição de quem fez particular com bolsa, que o site não consegue conferir. */
  seBolsista?: string;
  passos?: string[];
  prazo?: string;
}

export type Nota = "sim" | "depende" | "nao";
export interface Vale { nota: Nota; motivo: string; /** Com esta média no Enem, a resposta muda. */ seMedia?: { min: number; nota: Nota; motivo: string } }

export interface BolsasDaFaculdade {
  resumo: string;
  /** Vale a pena tentar a bolsa? "agora" só enquanto houver algo aberto ou para abrir logo. */
  vale: { agora?: Vale; depois: Vale };
  isencao: Isencao;
  /** Quando abre a próxima edição. */
  abre?: string;
  /** Não tem inscrição aberta, mas pode ter até esta data (ou sem data). */
  emBreve?: { ate?: string; texto: string };
  /** Existe bolsa com prazo aberto, mas não dá mais para chegar nela entrando agora. */
  semTempo?: boolean;
  enem?: { chance: Chance; motivo: string };
  prova?: { chance: Chance; motivo: string };
  tipos: TipoBolsa[];
  prouni?: string;
  /** O que não deu para confirmar. */
  duvidas?: string[];
  fontes: { nome: string; url: string }[];
}

export const CONFERIDO_EM = "2026-12-23";

/** A mesma regra para todos os cursos: só muda o formulário. */
const isencaoFgv = (url: string): Isencao => ({ tem: "sim", escola: "publica-ou-bolsista", seBolsista: "se a bolsa da escola foi dada pela condição socioeconômica", quem: "Quem fez todo o médio em escola pública, ou em particular com bolsa de 100% dada pela condição socioeconômica. Bolsa só por desempenho não vale.", passos: ["Peça à escola uma declaração em papel timbrado, com carimbo e assinatura da direção. Ela precisa dizer que a bolsa foi integral, durante todo o médio, e dada pela sua condição socioeconômica.", "Se fez escola pública e já concluiu, basta o histórico escolar assinado e carimbado.", "Anexe o documento na própria inscrição, em vestibular.fgv.br.", "Acompanhe a resposta em “Acompanhe sua Inscrição”. Ela pode levar 7 dias úteis. Se negarem, dá para pagar a taxa."], prazo: "Pela nota do Enem, até 05/01/2027. A inscrição fecha em 08/01, então envie o quanto antes.", link: { nome: "Pedir na inscrição da FGV", url } });
const PRAZO_FGV = { fim: "2027-01-08", fechaEm: "2027-01-08T17:00:00-04:00", prazo: "É o prazo de quem entra pelo Enem." };
const TAXA_FGV = { taxa: "R$ 135", texto: "É a taxa pelo Enem. Ela só volta se você pedir em até 7 dias. O pedido da bolsa vem só depois do resultado." };

export const BOLSAS: Record<string, BolsasDaFaculdade> = {
  inteli: {
    isencao: { tem: "sim", escola: "publica-ou-qualquer-bolsa", rendaMax: 3, quem: "Renda de até 3 salários mínimos por pessoa, com o médio em escola pública ou em particular com bolsa integral ou parcial. Precisa pedir a bolsa também.", passos: ["Na inscrição, marque “sim” no pedido de bolsa, na aba Dados Pessoais.", "Na aba de pagamento, marque que quer a isenção da taxa.", "Anexe a declaração de isenção preenchida e assinada. O modelo está no Anexo I do edital.", "A resposta chega por e-mail em até 5 dias úteis."], prazo: "Fecha antes da inscrição. Na última edição, foi de 05/08 a 28/09.", link: { nome: "Página da inscrição do Inteli", url: "https://www.inteli.edu.br/processo-seletivo/" } },
    vale: { depois: { nota: "sim", motivo: "Mais da metade dos alunos tem bolsa, e ela pode incluir moradia. Dá para pedir isenção da taxa." } },
    abre: "agosto de 2027",
    resumo: "Bolsa por necessidade, de 50% a 100%, que pode incluir moradia, alimentação, notebook e inglês. 52% dos alunos da graduação têm bolsa.",
    enem: { chance: "boa", motivo: "O Enem pode substituir a prova, e a bolsa é a mesma." },
    prova: { chance: "boa", motivo: "52% dos alunos da graduação são bolsistas." },
    tipos: [
      {
        nome: "Programa de Bolsas", valor: "100%, 75% ou 50%, e pode somar moradia, alimentação, notebook e inglês",
        quantas: "O edital não diz quantas. Hoje, 52% dos alunos da graduação têm bolsa.",
        via: "processo",
        quem: "Renda de até 1,5 salário mínimo por pessoa para 100% e até 3 para 50%. Quem ganha mais também pode pedir, com análise do caso. Não importa o tipo de escola.",
        como: "Só dá para pedir na inscrição do vestibular. Tem documentos, carta de recomendação, análise das contas pelo Open Finance e duas entrevistas.",
        manter: "Média geral de 7,0 ou mais, 80% de presença e nenhuma reprovação. Na terceira recuperação do curso, perde.",
        fim: "2026-10-05", prazo: "A próxima deve abrir em agosto de 2027.",
        regra: { faixas: [[1.5, "100%"], [3, "50%"]], acima: "Acima de 3 salários mínimos por pessoa, a Inteli analisa o caso." },
        pagar: { taxa: "R$ 300", texto: "Pedir a bolsa é grátis: a taxa é a do vestibular. Dá para pedir a taxa de volta em até 7 dias depois de pagar." },
      },
    ],
    duvidas: ["Quantas bolsas saem por turma."],
    fontes: [
      { nome: "Edital de bolsas 2027", url: "https://web.inteli.edu.br/hubfs/Gradua%C3%A7%C3%A3o/2027_Bolsas_Edital_Processo_Seletivo_Gradua%C3%A7%C3%A3o_Inteli.pdf" },
      { nome: "Regulamento", url: "https://www.inteli.edu.br/wp-content/uploads/2026/01/regulamento_do_programa_de_bolsas.pdf" },
      { nome: "Número de bolsistas (Catraca Livre)", url: "https://catracalivre.com.br/educacao/inteli-abre-inscricoes-para-bolsas-de-ate-100-para-cursos-de-graduacao/" },
    ],
  },
  insper: {
    isencao: { tem: "sim", escola: "publica-ou-bolsista", rendaMax: 2, quem: "Quem tem perfil de bolsa integral: renda de até 2 salários mínimos por pessoa, de 17 a 24 anos, com o médio em escola pública ou em particular com bolsa de 100%.", passos: ["Na inscrição, peça a bolsa integral. Depois não dá para trocar.", "Preencha os dados da família e envie a carta de recomendação de um professor ou da direção.", "O edital não explica o pedido da isenção em si. Pergunte ao Insper antes de pagar."], prazo: "Dentro da inscrição, que na última edição foi de 16/06 a 17/09.", link: { nome: "Página da inscrição do Insper", url: "https://www.insper.edu.br/pt/cursos/vestibular/inscricao" } },
    vale: { depois: { nota: "sim", motivo: "A bolsa de 100% vem com ajuda para morar em São Paulo, e quem tem esse perfil pode pedir isenção da taxa. Atenção: quem já concluiu mais de 1 semestre em outra faculdade perde o direito." } },
    abre: "junho de 2027",
    resumo: "Bolsa por necessidade: 100% com ajuda para morar em São Paulo, ou 50% e 75%. São cerca de 400 bolsistas em 4 mil alunos (10%).",
    enem: { chance: "media", motivo: "1 em cada 10 alunos tem bolsa, e há poucas vagas pelo Enem: 6 em Computação." },
    prova: { chance: "media", motivo: "1 em cada 10 alunos tem bolsa: cerca de 400 em 4 mil." },
    tipos: [
      {
        nome: "Bolsa integral", valor: "100%, mais auxílio para se manter. Não devolve.",
        quantas: "O edital não diz quantas saem por ano.",
        via: "ambos", escola: "publica-ou-bolsista",
        quem: "Renda de até 2 salários mínimos por pessoa, de 17 a 24 anos, com o médio em escola pública ou em particular com bolsa de 100%. Quem já concluiu mais de 1 semestre em outra faculdade não pode pedir.",
        como: "Só dá para pedir na inscrição do vestibular. Depois, não. Quem tem esse perfil também pode pedir isenção da taxa.",
        fim: "2026-09-17", prazo: "A próxima deve abrir em junho de 2027.",
        regra: { faixas: [[2, "100%"]] },
        pagar: { taxa: "R$ 380", texto: "Pedir a bolsa é grátis: a taxa é a do vestibular, e não é devolvida. A bolsa cobre também a matrícula." },
      },
      {
        nome: "Bolsa parcial", valor: "50% ou 75%. Não devolve.",
        quantas: "O edital não diz quantas saem por ano.",
        via: "ambos",
        quem: "Renda acima de 2 e até 4,5 salários mínimos por pessoa, de 17 a 24 anos e no máximo 1 semestre concluído em outra faculdade. Não dá auxílio para moradia.",
        como: "Pedida na inscrição, junto com o vestibular.",
        fim: "2026-09-17",
        regra: { rendaMin: 2, faixas: [[4.5, "50% ou 75%"]] },
        pagar: { taxa: "R$ 380", texto: "A taxa é a do vestibular, e não é devolvida. Você paga a parte da matrícula que a bolsa não cobre." },
      },
    ],
    duvidas: ["Quantas bolsas saem por ano e em cada curso."],
    fontes: [
      { nome: "Edital 2027.1", url: "https://cdn.blog.estrategiavestibulares.com.br/vestibulares/wp-content/uploads/2026/07/Edital-2027_1-insper.pdf" },
      { nome: "Número de bolsistas (IstoÉ Dinheiro, 2025)", url: "https://istoedinheiro.com.br/insper-alunos-bolsistas" },
    ],
  },
  fiap: {
    isencao: { tem: "nao", quem: "O manual não fala em isenção. Para não pagar nada, o caminho é o ProUni.", link: { nome: "Abrir o ProUni, que é grátis", url: "https://acessounico.mec.gov.br/prouni" } },
    vale: { depois: { nota: "nao", motivo: "Não há bolsa própria. Aqui, tente pelo ProUni." } },
    resumo: "Não achamos bolsa própria no manual. O caminho para bolsa é o ProUni.",
    enem: { chance: "pessima", motivo: "O manual não traz bolsa pela nota do Enem." },
    prova: { chance: "pessima", motivo: "O manual não traz bolsa pela nota da prova." },
    tipos: [
      {
        nome: "Plano Estendido", valor: "Não é bolsa: estica o pagamento do curso por mais tempo",
        quantas: "Não informado.", via: "ambos", quem: "Alunos matriculados.",
        como: "Pedido à própria FIAP.", devolve: true,
        regra: { depende: "Só para quem já é aluno." },
        pagar: { taxa: "R$ 90", texto: "É a taxa do vestibular. Depois, você paga a mensalidade, só que em mais parcelas." },
      },
    ],
    prouni: "Bolsas de 100% e de 50%.",
    duvidas: ["A FIAP faz campanhas de desconto que mudam ao longo do ano. Pergunte antes de se matricular."],
    fontes: [{ nome: "Site da FIAP", url: "https://www.fiap.com.br" }],
  },
  mackenzie: {
    isencao: { tem: "nao", quem: "O edital da rodada aberta não prevê isenção. Para não pagar nada, o caminho é o ProUni.", link: { nome: "Abrir o ProUni, que é grátis", url: "https://acessounico.mec.gov.br/prouni" } },
    vale: { depois: { nota: "depende", motivo: "A bolsa olha só a renda, não a nota. Mas são 120 para a universidade toda, e você precisa passar e fazer a pré-matrícula antes de pedir." } },
    abre: "setembro de 2027, com o vestibular", semTempo: true,
    resumo: "Bolsa filantrópica de 50% ou 100% por renda, com até 120 vagas para toda a universidade, e a Mackenzie pra Você, de 50%, para escola pública.",
    enem: { chance: "media", motivo: "A filantrópica olha a renda, não a nota: até 120 para toda a universidade, incluindo veteranos e pós." },
    prova: { chance: "media", motivo: "A filantrópica olha a renda, não a nota: até 120 para toda a universidade, incluindo veteranos e pós." },
    tipos: [
      {
        nome: "Filantrópica", valor: "100% ou 50%, no curso todo",
        quantas: "Até 120, divididas entre calouros, veteranos, pós e todas as unidades.",
        via: "ambos",
        quem: "Renda de até 1,5 salário mínimo por pessoa para 100%, e de 1,5 a 3 para 50%. Não importa o tipo de escola.",
        como: "Só depois de passar: é preciso ter pré-matrícula ativa e contrato assinado. Cada pessoa participa de uma chamada só.",
        manter: "Rendimento de pelo menos 75%.",
        fim: "2027-01-25",
        prazo: "São três chamadas: 10 a 17/12, 5 a 12/01 e 18 a 25/01. Quem entrar pela 2ª rodada só se matricula a partir de 02/02, depois da última. Nesse caso, resta tentar no semestre seguinte, já como aluno.",
        regra: { faixas: [[1.5, "100%"], [3, "50%"]], depende: "Só para quem já tem pré-matrícula. Quem se inscrever agora entra depois do prazo e só consegue pedir no semestre seguinte." },
        pagar: { taxa: "R$ 200", texto: "Pedir a bolsa é grátis: a taxa é a do vestibular, e o edital não fala em devolver. Com 100%, você não paga a matrícula. Com 50%, paga a metade que falta." },
      },
      {
        nome: "Mackenzie pra Você", valor: "50%, no curso todo",
        quantas: "Em Higienópolis: Computação 5 (noite), Eng. de Computação 8, Civil 10, Produção 10, Elétrica 6, Mecânica 6 e Sistemas 8. Em Alphaville: Computação 8 e Sistemas 8. Em Campinas: Produção 8.",
        via: "ambos", escola: "publica-ou-bolsista",
        quem: "Quem fez todo o médio em escola pública. Se sobrar vaga, pode ir para quem teve bolsa de 100% em particular durante todo o médio.",
        como: "Pela classificação na prova ou no Enem, só na 1ª rodada do vestibular.",
        fim: "2026-12-16", prazo: "A próxima deve abrir com o vestibular, em setembro de 2027.",
        regra: { depende: "Escola pública vem antes. Quem fez particular com bolsa de 100% só entra se sobrar vaga." },
        pagar: { taxa: "R$ 200", texto: "É a taxa do vestibular na rodada aberta agora. Você paga também a metade da matrícula e das mensalidades." },
      },
    ],
    prouni: "Participa. O número de bolsas por curso não é divulgado antes da inscrição.",
    fontes: [
      { nome: "Edital da filantrópica", url: "https://www.mackenzie.br/fileadmin/ARQUIVOS/Public/top/setor-bolsas/ARQUIVOS/EDITAL_GERSF_009.2026_-_Filantropia_Ensino_Superior_2027.01.pdf" },
      { nome: "Página de bolsas", url: "https://www.mackenzie.br/responsabilidade-social/coordenacao-de-bolsas-de-estudo/filantropia/graduacao" },
    ],
  },
  pucsp: {
    isencao: { tem: "nao", quem: "Os editais do vestibular e da entrada pelo Enem não preveem isenção. Para não pagar nada, o caminho é o ProUni.", link: { nome: "Abrir o ProUni, que é grátis", url: "https://acessounico.mec.gov.br/prouni" } },
    vale: { depois: { nota: "depende", motivo: "São poucas para a universidade toda, e você precisa se matricular antes de saber se ganhou." } },
    abre: "fim de janeiro, só para quem já se matriculou",
    resumo: "Bolsa filantrópica por renda, com 42 de 100% em 2026, e uma bolsa de mérito de 100% por campus.",
    enem: { chance: "media", motivo: "Foram 42 filantrópicas de 100% em 2026, somando todos os cursos." },
    prova: { chance: "media", motivo: "As mesmas 42 filantrópicas, mais uma de mérito por campus." },
    tipos: [
      {
        nome: "Filantrópica (Fundasp)", valor: "100%, ou 50% se sobrar",
        quantas: "42 de 100% em 2026, 13 delas para pretos, pardos e indígenas. Vale para todos os cursos.",
        via: "ambos",
        quem: "Renda de até 1,5 salário mínimo por pessoa para 100% e até 3 para 50%.",
        como: "Primeiro a matrícula, depois o pedido. A fila segue a colocação no vestibular ou a média do Enem.",
        manter: "Aprovação em 75% das matérias e documentos todo ano. Não dá para mudar de curso.",
        fim: "2026-02-11", prazo: "Em 2026, a inscrição foi de 29/01 a 11/02. O edital de 2027 ainda não saiu.",
        regra: { faixas: [[1.5, "100%"], [3, "50%, só se sobrar"]] },
        pagar: { taxa: "R$ 280", texto: "É a taxa do vestibular, e não é devolvida. Pelo Enem, são R$ 100. Cuidado: você precisa se matricular antes de pedir a bolsa, e ela pode não sair." },
      },
      {
        nome: "Mérito do 1º lugar", valor: "100%", quantas: "1 por campus.", via: "prova",
        quem: "O 1º lugar geral do Vestibular de Verão.", como: "Automática, pela classificação.", fim: "2026-10-02",
        pagar: { taxa: "R$ 280", texto: "É a taxa do vestibular, e não é devolvida." },
      },
      {
        nome: "Mérito por curso", valor: "50%", quantas: "1 por curso.", via: "prova", escola: "publica",
        quem: "O 1º lugar do curso, se fez o médio em escola pública.", como: "Pela classificação no vestibular.",
        manter: "Aprovação em 75% das matérias.", fim: "2026-10-02",
        pagar: { taxa: "R$ 280", texto: "É a taxa do vestibular, e não é devolvida. Você paga a outra metade da mensalidade." },
      },
      {
        nome: "Ser PUC", valor: "100% ou 50%, por 1 ano", quantas: "Varia a cada edital.", via: "ambos",
        quem: "Alunos com renda de até 1,5 salário mínimo por pessoa (100%) ou até 3 (50%).",
        como: "Por edital próprio, quando abre.", prazo: "Nenhum edital aberto agora.",
        regra: { faixas: [[1.5, "100%"], [3, "50%"]], depende: "Só para quem já é aluno, e quando abre edital." },
        pagar: { taxa: "Não achamos", texto: "Você já precisa ser aluno, então já pagou a taxa e a matrícula." },
      },
    ],
    prouni: "Participa.",
    fontes: [
      { nome: "Edital Fundasp 2026", url: "https://www.pucsp.br/sites/default/files/download/bolsas/2026/fundasp-graduacao/Edital-de-Bolsas-Fundasp-Graduacao-1o-Semestre-2026-Alunos-Ingressantes.pdf" },
      { nome: "Bolsa Ser PUC", url: "https://www.fundasp.org.br/ativa-e-solidaria/bolsa-estudo-ser-puc/" },
    ],
  },
  faap: {
    isencao: { tem: "nao", quem: "O edital só isenta quem já tem diploma ou vem transferido de outra faculdade. Para não pagar nada, o caminho é o ProUni.", link: { nome: "Abrir o ProUni, que é grátis", url: "https://acessounico.mec.gov.br/prouni" } },
    vale: { agora: { nota: "nao", motivo: "Com média abaixo de 750, você ainda paga 70% ou mais da mensalidade, e a taxa de R$ 190 não volta.", seMedia: { min: 750, nota: "sim", motivo: "Com a sua média, o desconto é de pelo menos 75%, garantido pela nota." } }, depois: { nota: "nao", motivo: "Com média abaixo de 750, você ainda paga 70% ou mais da mensalidade, e a taxa de R$ 190 não volta.", seMedia: { min: 750, nota: "sim", motivo: "Com a sua média, o desconto é de pelo menos 75%, garantido pela nota." } } },
    abre: "segundo semestre de 2027",
    resumo: "Todo aprovado pelo Enem com média de 550 ou mais ganha desconto: de 5% a 75%, e 100% acima de 800 para os 10 primeiros.",
    enem: { chance: "media", motivo: "O desconto é garantido pela nota, mas só é grande a partir de 750." },
    prova: { chance: "pessima", motivo: "Só os 10 primeiros colocados ganham, e só o 1º leva 100%." },
    tipos: [
      {
        nome: "Bolsa pela nota do Enem", valor: "5% (550 a 599), 15% (600 a 699), 30% (700 a 749), 75% (750 a 799) e 100% (800 ou mais)",
        quantas: "Sem limite até 75%. A de 100% é só para os 10 primeiros.",
        via: "enem", quem: "Qualquer aprovado. Conta a média simples de um dos últimos 5 Enems.",
        como: "Automática, sem análise de renda.",
        manter: "Média de 7,0 ou mais em todas as matérias e nenhuma reprovação. Vale o curso todo.",
        fim: "2027-03-01",
        regra: { enemMin: 550, degraus: [[800, "100%, se ficar entre os 10 primeiros"], [750, "75%"], [700, "30%"], [600, "15%"], [550, "5%"]] },
        pagar: { taxa: "R$ 190", texto: "A taxa não é devolvida. Depois, você paga a parte da mensalidade que a bolsa não cobre." },
      },
      {
        nome: "Bolsa pela prova", valor: "1º lugar 100%, 2º 80%, 3º 75%, 4º 70%, e segue caindo até 40% no 10º",
        quantas: "10.", via: "prova", quem: "Os 10 primeiros do vestibular presencial.", como: "Pela classificação.", fim: "2026-11-27",
        pagar: { taxa: "R$ 190", texto: "A taxa não é devolvida." },
      },
    ],
    prouni: "Só bolsas de 100%.",
    fontes: [{ nome: "Edital 2027.1", url: "https://www.faap.br/wp-content/uploads/2026/10/Edital_Processo_Seletivo_2027-1.pdf" }],
  },
  fei: {
    isencao: { tem: "nao", quem: "O edital e o manual não falam em isenção. Para não pagar nada, o caminho é o ProUni.", link: { nome: "Abrir o ProUni, que é grátis", url: "https://acessounico.mec.gov.br/prouni" } },
    vale: { depois: { nota: "nao", motivo: "São só 10 para todos os cursos. Aqui, o ProUni é bem melhor: foram 96 bolsas de 100% em 2026/1." } },
    abre: "setembro de 2027",
    resumo: "Bolsas de mérito de 100% para 10 pessoas: 7 pela prova e 3 pelo Enem. O volume maior está no ProUni.",
    enem: { chance: "pessima", motivo: "São só 3, somando todos os cursos." },
    prova: { chance: "pessima", motivo: "São só 7, somando todos os cursos." },
    tipos: [
      {
        nome: "Mérito pelo Enem", valor: "100%, no curso todo", quantas: "3, somando todos os cursos.", via: "enem",
        quem: "As 3 maiores notas do Enem 2026, com 70 pontos ou mais no cálculo da FEI. Só na 1ª opção de curso.",
        como: "Automática, pela classificação. Conta só quem se inscreveu na rodada normal, até 30/11. Nas vagas que sobraram, não há bolsa.",
        manter: "Média de 7,0 ou mais e aprovação em tudo. Se perder, pode recuperar quando a nota voltar.",
        fim: "2026-11-30", prazo: "A próxima deve abrir em setembro de 2027.",
        regra: { depende: "Depende da colocação e de 70 pontos no cálculo da FEI, que dá peso a cada prova." },
        pagar: { taxa: "R$ 50", texto: "É a taxa de quem entra pelo Enem. O edital não fala em devolver." },
      },
      {
        nome: "Mérito pela prova", valor: "100%, no curso todo", quantas: "7, somando todos os cursos.", via: "prova",
        quem: "Os 7 primeiros do vestibular, com 75 pontos ou mais.", como: "Automática, pela classificação.",
        manter: "As mesmas regras da bolsa pelo Enem.", fim: "2026-11-26",
        pagar: { taxa: "R$ 90", texto: "É a taxa da prova. O edital não fala em devolver." },
      },
      {
        nome: "Crédito Educativo (Fundacred)", valor: "50% da mensalidade, para pagar depois de formado", quantas: "Depende do orçamento do ano.", via: "ambos", devolve: true,
        quem: "Alunos matriculados, com renda familiar de até R$ 15.000 e fiador.",
        como: "Não tem juros, mas cobra 0,35% ao mês sobre as parcelas na hora de devolver.", fim: "2027-01-20",
        regra: { rendaFamiliarMax: 15000, depende: "Só para quem já está matriculado e tem fiador." },
        pagar: { taxa: "R$ 50 ou R$ 90", texto: "É a taxa para entrar, pelo Enem ou pela prova. Você paga metade da mensalidade durante o curso e a outra metade depois." },
      },
    ],
    prouni: "Em 2026/1, foram 96 bolsas de 100% e 96 de 50%. Em 2026/2, 29 de 100% e 28 de 50%.",
    fontes: [
      { nome: "Regulamento das bolsas de mérito", url: "https://fei.edu.br/sites/documentos/Portaria-P-27-2026-Bolsas-de-Merito-de-Desempenho-Academico1-2027.pdf" },
      { nome: "Edital 2027.1", url: "https://fei.edu.br/sites/documentos/1-27-Edital-de-Processo-Seletivo.pdf" },
      { nome: "Bolsas do ProUni 2026/1", url: "https://fei.edu.br/sites/documentos/Comunicado-R-02-2026-bolsas-PROUNI-1-sem-2026.pdf" },
    ],
  },
  maua: {
    isencao: { tem: "sim", escola: "publica-ou-bolsista", quem: "Quem fez o médio em escola pública ou em particular com bolsa de 100%. O edital da bolsa social fala também em bolsa parcial, então vale perguntar.", passos: ["Mande um e-mail para vestibular@maua.br pedindo a isenção.", "Anexe a declaração da escola que comprova a bolsa, ou o comprovante da escola pública.", "Se aprovarem, você recebe um cupom. Use-o na hora de pagar."], prazo: "O edital não dá uma data: peça antes de pagar. A regra é da 1ª rodada, então confirme no e-mail se vale nas vagas que sobraram.", link: { nome: "Pedir por e-mail à Mauá", url: "mailto:vestibular@maua.br?subject=Pedido%20de%20isen%C3%A7%C3%A3o%20da%20taxa%20do%20vestibular&body=Ol%C3%A1%21%20Gostaria%20de%20pedir%20a%20isen%C3%A7%C3%A3o%20da%20taxa%20de%20inscri%C3%A7%C3%A3o%20do%20vestibular.%20Fiz%20todo%20o%20ensino%20m%C3%A9dio%20em%20%5Bescola%20p%C3%BAblica%20/%20escola%20particular%20com%20bolsa%20de%20100%25%5D%20e%20envio%20o%20comprovante%20em%20anexo.%0A%0AA%20isen%C3%A7%C3%A3o%20vale%20tamb%C3%A9m%20para%20as%20vagas%20remanescentes%3F%0A%0ANome%20completo%3A%0ACPF%3A%0A%0AObrigado%28a%29%21" } },
    vale: { agora: { nota: "depende", motivo: "Em 29/12 a Mauá ainda não sabia se vai sobrar bolsa social. Espere a resposta: sem bolsa, você entra pagando a mensalidade cheia." }, depois: { nota: "sim", motivo: "São até 100 bolsas de 100% por renda, e quem teve bolsa na escola pode pedir isenção da taxa." } },
    abre: "setembro de 2027", emBreve: { ate: "2027-01-25", texto: "Pode ter sobrado bolsa social para quem entra até 25/01" },
    resumo: "Até 100 bolsas sociais de 100% por renda e 45 de excelência por nota: 10 de 100% e 35 de 50%.",
    enem: { chance: "boa", motivo: "13 por nota no Enem, mais até 100 sociais, que aceitam qualquer forma de entrada." },
    prova: { chance: "boa", motivo: "32 por nota na prova, mais até 100 sociais, que aceitam qualquer forma de entrada." },
    tipos: [
      {
        nome: "Bolsa social", valor: "100%", quantas: "Até 100.", via: "ambos", escola: "publica-ou-qualquer-bolsa",
        quem: "Renda de até 1,5 salário mínimo por pessoa e os 3 anos do médio em escola pública ou em particular com bolsa integral ou parcial. Pede nota 5,0 na prova ou média de 500 no Enem.",
        como: "Inscrição própria, depois do vestibular. Todos disputam a mesma lista.",
        manter: "Vale 1 ano e precisa ser renovada.",
        fim: "2026-12-13", prazo: "As que sobrarem podem ir para quem entrar pelas vagas remanescentes. Em 29/12 a Mauá ainda analisava os inscritos e não sabia se vai sobrar.",
        regra: { faixas: [[1.5, "100%"]], enemMin: 500 },
        pagar: { taxa: "R$ 130", texto: "É a taxa das vagas que sobraram. Não achamos regra de devolução. Pergunte em bolsas@maua.br se há bolsa antes de pagar." },
      },
      {
        nome: "Excelência acadêmica", valor: "100% ou 50%",
        quantas: "45. Pela prova presencial, 7 de 100% e 25 de 50%. Pelo Enem, 3 de 100% e 10 de 50%.", via: "ambos",
        quem: "Nota 7,0 na prova presencial, ou média simples de 700 no Enem 2023, 2024 ou 2025. O Enem 2026 não vale.",
        como: "Automática, pela classificação. Não vale para as vagas remanescentes.",
        manter: "Coeficiente de rendimento de 7,0 ou mais.", fim: "2026-11-25",
        regra: { depende: "Pelo Enem, só com 700 de média em 2023, 2024 ou 2025." },
        pagar: { taxa: "Não achamos", texto: "Quem concorre é da 1ª rodada, e não achamos a taxa dela. Nas vagas que sobraram, é R$ 130, sem esta bolsa." },
      },
      {
        nome: "Crédito Educativo (FMBR)", valor: "Até 50% da mensalidade, ou mais se for aprovado", quantas: "Depende do dinheiro do fundo.", via: "ambos", devolve: true,
        quem: "Aprovados que já pagaram a pré-matrícula, com fiador.",
        como: "Você começa a pagar até um ano depois de se formar, com correção pelo IPCA. A renovação é a cada período e pode mudar de valor.", fim: "2027-01-10",
        regra: { depende: "Só para quem já pagou a pré-matrícula e tem fiador." },
        pagar: { taxa: "R$ 130", texto: "Além da taxa, você paga a pré-matrícula antes de pedir." },
      },
    ],
    prouni: "Entrou no meio de 2026, com 49 bolsas de 100%. Falta confirmar 2027.",
    fontes: [
      { nome: "Edital da bolsa social", url: "https://d3ntm6wabt0juc.cloudfront.net/uploads/edital-11-2026-processo-seletivo-bolsa-social-processo-seletivo-de-verao-maua-2027-manifesto-1_20260908152001_pzLkt05D.pdf" },
      { nome: "Edital das bolsas de excelência", url: "https://d3ntm6wabt0juc.cloudfront.net/uploads/edital-12-2026-bolsas-de-estudo-excelencia-academica-processo-seletivo-de-verao-2027-manifesto-2_20260909090728_EOR9DN6Z.pdf" },
    ],
  },
  espm: {
    isencao: { tem: "desconto", rendaMax: 1.5, publicaSemRenda: true, quem: "Não há isenção total. A taxa cai para R$ 100, no Enem e na prova, para quem fez escola pública ou tem renda de até 1,5 salário mínimo por pessoa.", passos: ["Se você fez escola particular, digite o código na hora de pagar. Pelo Enem, é ESPM27-2701 em São Paulo e ESPM27 no Rio. Na prova, é ESPMVEST-2701 em São Paulo e ESPMVEST no Rio.", "Se fez escola pública, marque “rede pública” no formulário.", "Guarde os comprovantes de renda: a ESPM confere na matrícula."], prazo: "Até o fim da inscrição. Os códigos são da edição 2027.1 e devem mudar na próxima.", link: { nome: "Abrir as bolsas da ESPM", url: "https://www.espm.br/bolsas" } },
    vale: { agora: { nota: "depende", motivo: "Não vale pagar a taxa só por ela, porque é 1 bolsa por curso. Se você já pagou, vale pedir: a inscrição na bolsa é grátis." }, depois: { nota: "depende", motivo: "Pela prova há mais bolsas: 5 de 100% em São Paulo e 3 no Rio. Mas a prova é presencial. A taxa é de R$ 100 para renda baixa e de R$ 300 para os outros." } },
    abre: "agosto de 2027",
    resumo: "Pelo Enem, 1 bolsa de 100% por curso em cada rodada. Pela prova são mais: 5 de 100% em Sistemas de Informação (SP) e 3 em Computação (Rio).",
    enem: { chance: "pessima", motivo: "É 1 por curso em cada rodada." },
    prova: { chance: "media", motivo: "São 6 no curso de São Paulo e 4 no do Rio." },
    tipos: [
      {
        nome: "Bolsa Social pelo Enem", valor: "100%, no curso todo",
        quantas: "1 por curso em cada uma das 3 rodadas. São 51 no total da ESPM.", via: "enem",
        quem: "Renda de até 1,5 salário mínimo por pessoa. Não importa o tipo de escola.",
        como: "Leva a maior média entre quem comprovar a renda. É uma inscrição separada, em espm.br/bolsas: pagar a taxa não inscreve na bolsa.",
        manter: "Pode perder por mau desempenho.", fim: "2027-01-19",
        regra: { faixas: [[1.5, "100%"]] },
        pagar: { taxa: "R$ 100", texto: "Pedir a bolsa é grátis, mas só entra quem pagou a taxa do Enem: R$ 150, ou R$ 100 com o código para renda de até 1,5 salário mínimo por pessoa. A taxa volta se você cancelar até 18/01. A bolsa cobre a matrícula." },
      },
      {
        nome: "Bolsa Social pelo vestibular", valor: "100% ou 50%, no curso todo",
        quantas: "75 no total. Sistemas de Informação (SP): 5 de 100% e 1 de 50%. Computação (Rio): 3 de 100% e 1 de 50%.", via: "prova",
        quem: "Renda de até 1,5 salário mínimo por pessoa para 100%, e de 1,5 a 3 para 50%. Não importa o tipo de escola.",
        como: "Pelas melhores classificações na 1ª chamada do vestibular, que é presencial.",
        manter: "Pode perder por mau desempenho.", fim: "2026-11-30", prazo: "A próxima deve abrir em agosto de 2027.",
        regra: { faixas: [[1.5, "100%"], [3, "50%"]] },
        pagar: { taxa: "R$ 100 ou R$ 300", texto: "Pedir a bolsa é grátis, mas só entra quem pagou a taxa do vestibular: R$ 100 com renda de até 1,5 salário mínimo por pessoa, e R$ 300 acima disso. A bolsa vale também para a matrícula." },
      },
      {
        nome: "Bolsa restituível", valor: "30%, 50% ou 70%, para pagar depois de formado", quantas: "O edital não limita.", via: "ambos", devolve: true,
        quem: "Renda de 2 a 5 salários mínimos por pessoa e fiador.",
        como: "Você paga em 4 anos depois de se formar, sem juros, com correção pelo IPCA. Se o pedido for negado, dá para pedir a matrícula de volta até 12/02.", fim: "2027-01-19",
        regra: { rendaMin: 2, faixas: [[5, "30%, 50% ou 70%"]], depende: "Precisa de fiador." },
        pagar: { taxa: "R$ 150", texto: "É a taxa de quem entra pelo Enem. No vestibular, são R$ 300. Se a bolsa for negada, a matrícula é devolvida inteira se você pedir até 12/02." },
      },
    ],
    fontes: [
      { nome: "Edital da bolsa pelo Enem", url: "https://www.espm.br/wp-content/uploads/Edital-Bacharelado-Bolsa-Social-Meritocratca-ENEM-2027.1.pdf" },
      { nome: "Edital da bolsa pelo vestibular", url: "https://www.espm.br/wp-content/uploads/Edital-Bacharelado-Bolsa-Social-Meritocratica-Vestibular-2027.1-REV-20082026-v2.pdf" },
      { nome: "Edital da restituível", url: "https://www.espm.br/wp-content/uploads/Edital-Bacharelado-Bolsa-Parcial-Restituivel-2027.1-REV-20082026-v2-1.pdf" },
    ],
  },
  link: {
    isencao: { tem: "nao", quem: "O manual não prevê isenção, e a taxa de R$ 580 não volta." },
    vale: { depois: { nota: "nao", motivo: "A taxa é de R$ 580, a bolsa precisa ser devolvida e o edital é só de Administração." } },
    resumo: "Só bolsa parcial que você devolve depois, de 20% a 75%, e o edital é do curso de Administração.",
    prova: { chance: "pessima", motivo: "Não achamos bolsa sem devolução, nem edital de bolsa para Ciência da Computação." },
    tipos: [
      {
        nome: "Bolsa restituível", valor: "De 20% a 75%, para pagar depois de formado",
        quantas: "Até 15% das vagas, cerca de 30.", via: "processo", devolve: true,
        quem: "Quem comprovar necessidade, com fiador e nota promissória. O edital é só de Administração.",
        como: "Precisa marcar na inscrição. Quem marca disputa só as vagas com bolsa e, se for negado, não pode entrar pagando.",
        manter: "Passar em todas as matérias, com 85% de presença em cada uma.",
        fim: "2026-10-09", prazo: "Depois de formado, há 1 ano de folga e de 4 a 8 anos para pagar, com correção pelo IPCA.",
        regra: { nao: "O edital é só de Administração." },
        pagar: { taxa: "R$ 580", texto: "A taxa não é devolvida em nenhum caso." },
      },
    ],
    duvidas: ["Se Ciência da Computação tem alguma bolsa. Pergunte antes de pagar a taxa."],
    fontes: [{ nome: "Edital de bolsa restituível 2027.1", url: "https://linkschool.lsb.edu.br/hubfs/JORNADA%2027.1/_Edital%20de%20Bolsa%20de%20Estudo%20Restitu%C3%ADvel%202027.1.pdf" }],
  },
  pucminas: {
    isencao: { tem: "sem-dado", quem: "Não conseguimos abrir o edital das bolsas para ver se há taxa.", link: { nome: "Abrir as bolsas da PUC Minas", url: "https://www.pucminas.br/bolsa" } },
    vale: { agora: { nota: "sim", motivo: "É de 100% para renda de até 1,5 salário mínimo por pessoa e usa só a nota do Enem. Falta confirmar se vai valer o Enem 2026." }, depois: { nota: "sim", motivo: "É de 100% para renda de até 1,5 salário mínimo por pessoa e usa só a nota do Enem. Falta confirmar se vai valer o Enem 2026." } },
    abre: "começo e meio do ano", emBreve: { ate: "2027-02-28", texto: "Em 2026, a inscrição foi até 08/02" },
    resumo: "Bolsas sociais de 100% e 50% por renda, disputadas pela nota do Enem, em todos os campi.",
    enem: { chance: "sem-numero", motivo: "O número por curso sai no edital de cada semestre, e não conseguimos abrir o último." },
    tipos: [
      {
        nome: "Bolsa social", valor: "100% ou 50%", quantas: "O edital traz o número por curso, campus e turno. Não conseguimos abrir.", via: "enem",
        quem: "Renda de até 1,5 salário mínimo por pessoa para 100%, e de 1,5 a 3 para 50%.",
        como: "Inscrição própria em pucminas.br/bolsa. A fila segue a média do Enem. Em 2026, valeram as provas de 2016 a 2025.",
        fim: "2026-07-19", prazo: "Abre duas vezes por ano. No começo de 2026, foi até 08/02. O edital de 2027 ainda não apareceu: olhe o site em janeiro.",
        regra: { faixas: [[1.5, "100%"], [3, "50%"]] },
        pagar: { taxa: "Não achamos", texto: "Não conseguimos abrir o edital para ver se há taxa." },
      },
    ],
    prouni: "Participa.",
    duvidas: ["Quantas bolsas há em cada curso.", "Se vai aceitar o Enem 2026 e se cobra taxa."],
    fontes: [
      { nome: "Página das bolsas", url: "https://www.pucminas.br/bolsa" },
      { nome: "Aviso de fevereiro de 2026 (Arquidiocese de BH)", url: "https://arquidiocesebh.org.br/noticias/bolsas-sociais-processo-seletivo-para-a-puc-minas/" },
    ],
  },
  itec: {
    isencao: { tem: "sem-dado", quem: "O edital ainda não saiu.", link: { nome: "Fazer o cadastro de interesse", url: "https://admissoes.itec.org.br" } },
    vale: { agora: { nota: "sim", motivo: "Todas as 60 vagas têm 100%, com moradia e alimentação. Faça já o cadastro de interesse. O risco é o MEC demorar a autorizar." }, depois: { nota: "sim", motivo: "Todas as 60 vagas têm 100%, com moradia e alimentação. Faça já o cadastro de interesse. O risco é o MEC demorar a autorizar." } },
    emBreve: { texto: "Falta o MEC autorizar o curso" },
    resumo: "100% para os 60 alunos da primeira turma, com moradia, alimentação e notebook pelos 4 anos.",
    enem: { chance: "boa", motivo: "Todas as 60 vagas têm bolsa de 100%." },
    tipos: [
      {
        nome: "Bolsa para todos", valor: "100%, mais moradia, alimentação e notebook pelos 4 anos", quantas: "60, uma para cada vaga da primeira turma.", via: "enem",
        quem: "Qualquer aprovado, de qualquer escola e renda. É obrigatório morar no campus.",
        como: "Vem junto com a aprovação. Quem precisar pode pedir também um auxílio mensal.",
        aindaNao: true, prazo: "O edital só sai depois da autorização do MEC. O cadastro de interesse já está aberto.",
        pagar: { taxa: "Ainda não saiu", texto: "O edital ainda não saiu, então não dá para saber se vai ter taxa. O curso é de graça." },
      },
    ],
    duvidas: ["Quando o MEC autoriza o curso. Sem isso, a turma de 2027 pode atrasar."],
    fontes: [{ nome: "Site do ITEC", url: "https://admissoes.itec.org.br" }],
  },
  puccamp: {
    isencao: { tem: "gratis", quem: "O Vestibular Social já é grátis para todos. A inscrição normal, de R$ 58, não prevê isenção.", passos: ["Entre pelo site do Vestibular Social, e não pela inscrição normal.", "Envie os documentos de renda da família no formulário."], link: { nome: "Abrir o Vestibular Social", url: "https://vestibularsocial.puc-campinas.edu.br/" } },
    vale: { depois: { nota: "sim", motivo: "É só 1 bolsa por curso e turno, mas a inscrição é grátis e usa só a nota do Enem. Você não perde nada tentando." } },
    abre: "maio de 2027",
    resumo: "Vestibular Social pela nota do Enem: 1 bolsa por curso e turno, de 50% ou 100% conforme a renda.",
    enem: { chance: "pessima", motivo: "É 1 por curso e turno." },
    prova: { chance: "pessima", motivo: "Não achamos bolsa para quem entra pela prova." },
    tipos: [
      {
        nome: "Vestibular Social", valor: "100% ou 50%",
        quantas: "1 em cada: Civil manhã, Civil noite, Eng. de Computação, Produção, Software, Elétrica, Mecânica e Sistemas de Informação.", via: "enem",
        quem: "Renda de até 1,5 salário mínimo por pessoa para 100% e até 3 para 50%. Média de 450 ou mais no Enem.",
        como: "Inscrição grátis e separada da normal. Valeram os Enems de 2010 a 2025. Há lista de espera.",
        fim: "2026-12-15", prazo: "Resultado de 04/02 a 03/03. A próxima deve abrir em maio de 2027.",
        regra: { faixas: [[1.5, "100%"], [3, "50%"]], enemMin: 450 },
        pagar: { taxa: "Grátis", gratis: true, texto: "A inscrição é separada da normal, que custa R$ 58 e não dá esta bolsa." },
      },
    ],
    prouni: "Participa.",
    fontes: [{ nome: "Edital do Vestibular Social", url: "https://vestibularsocial.puc-campinas.edu.br/docs/25-11%20-%20Final%20_Edital%20007-2026%20_%20Normas%20do%20Vestibular%20Social%201%C2%BA%20semestre%20de%202027_revisado.pdf" }],
  },
  pucgoias: {
    isencao: { tem: "gratis", quem: "Pela nota do Enem, a inscrição é grátis para todos, na normal e no Vestibular Social. Com prova, custa R$ 60." },
    vale: { agora: { nota: "sim", motivo: "A inscrição é grátis, e o edital dá a bolsa a todos que cumprem as regras. Só que é de 50%, e é em Goiânia." }, depois: { nota: "sim", motivo: "A inscrição é grátis, e o edital dá a bolsa a todos que cumprem as regras. Só que é de 50%, e é em Goiânia." } },
    resumo: "Bolsa de 50% por renda no Vestibular Social, sem limite de quantidade, em Ciência da Computação e Engenharia de Computação.",
    enem: { chance: "boa", motivo: "O edital dá a bolsa a todos que passam e comprovam a renda." },
    prova: { chance: "boa", motivo: "O edital dá a bolsa a todos que passam e comprovam a renda." },
    tipos: [
      {
        nome: "Vestibular Social", valor: "50%", quantas: "O edital não põe limite: todos que cumprem as regras.", via: "ambos",
        quem: "Renda de até 1,5 salário mínimo por pessoa, sem outro diploma de faculdade. Só para os cursos do edital: Ciência da Computação e Engenharia de Computação estão, e ADS, Software, Civil, Elétrica e Produção não.",
        como: "É uma inscrição separada da normal. Depois de pagar a matrícula, que é a 1ª mensalidade cheia, você envia os documentos da família.",
        manter: "Passar em 75% das matérias do semestre e não mudar de turno.",
        fim: "2027-02-14", prazo: "Com o Enem 2026, dá para se inscrever a partir de 18/01.",
        regra: { faixas: [[1.5, "50%"]] },
        pagar: { taxa: "Grátis", gratis: true, texto: "Pelo Enem não há taxa. A 1ª mensalidade é paga inteira, na matrícula. Se negarem a bolsa, devolvem tudo a quem pede em até 7 dias depois da resposta." },
      },
    ],
    prouni: "Participa, com bolsas de 100%.",
    duvidas: ["As mensalidades de 2027. As que achamos são de 2026."],
    fontes: [
      { nome: "Edital do Vestibular Social 2027/1", url: "https://www.pucgoias.edu.br/estude-na-puc/wp-content/uploads/sites/25/2026/10/EDITAL-54-2026-VESTIBULAR-SOCIAL-2027-1-1-LDF-1.pdf" },
      { nome: "Edital do Vestibular Geral 2027/1", url: "https://www.pucgoias.edu.br/estude-na-puc/wp-content/uploads/sites/25/2026/09/EDITAL-53-2026-VESTIBULAR-GERAL-2027-1-1.pdf" },
      { nome: "Mensalidades de 2026", url: "https://www.pucgoias.edu.br/estude-na-puc/wp-content/uploads/sites/25/2026/01/PORTARIA-N.127-2025-GR-VALORES-2026-GRADUACAO-1.pdf" },
    ],
  },
  "fgv-emap": {
    isencao: isencaoFgv("https://processoseletivo.fgv.br/EGCDI/inscricao"),
    vale: { agora: { nota: "depende", motivo: "Vale se você conseguir a isenção da taxa, que vai até 05/01. São só 3 bolsas por nota, e a FGV não diz quantas dá por necessidade." }, depois: { nota: "depende", motivo: "São só 3 bolsas por nota, e a FGV não diz quantas dá por necessidade. Peça isenção da taxa." } },
    abre: "julho de 2027",
    resumo: "Em Ciência de Dados e IA, 100% por mérito para os 2 primeiros da prova e o 1º pelo Enem. Há também bolsa por necessidade, de 0% a 100%, sem número divulgado.",
    enem: { chance: "pessima", motivo: "Por mérito, só o 1º lugar. A bolsa por necessidade existe, mas a FGV não diz quantas são." },
    prova: { chance: "pessima", motivo: "Por mérito, só o 1º e o 2º lugar. A bolsa por necessidade existe, mas a FGV não diz quantas são." },
    tipos: [
      {
        nome: "Mérito", valor: "100%", quantas: "Em Ciência de Dados e IA, 3: os 2 primeiros da prova e o 1º pelo Enem.", via: "ambos",
        quem: "Qualquer pessoa, pela classificação.", como: "Automática.", fim: "2027-01-08", fechaEm: "2027-01-08T17:00:00-04:00", prazo: "É o prazo de quem entra pelo Enem.",
        pagar: { taxa: "R$ 135", texto: "É a taxa pelo Enem. No vestibular, são R$ 275. Ela só volta se você pedir em até 7 dias." },
      },
      {
        nome: "Demanda social", valor: "De 0% a 100%, conforme a análise", quantas: "Não divulgado.", via: "ambos",
        quem: "Quem comprovar necessidade. O edital não fixa um teto de renda.", como: "Só depois do resultado, com documentos da família.",
        manter: "É analisada de novo a cada semestre.", prazo: "As datas para quem entra pelo Enem ainda vão ser publicadas.",
        regra: { depende: "Não há teto de renda no edital: a FGV analisa cada família." },
        pagar: { taxa: "R$ 135", texto: "É a taxa pelo Enem. No vestibular, são R$ 275. Ela só volta se você pedir em até 7 dias. O pedido da bolsa vem só depois do resultado." },
      },
      {
        nome: "Restituível", valor: "Até 100%, para pagar depois de formado", quantas: "Não divulgado.", via: "ambos", devolve: true,
        quem: "Quem comprovar necessidade.", como: "Correção pelo IPCA.",
        regra: { depende: "Não há teto de renda no edital: a FGV analisa cada família." },
        pagar: { taxa: "R$ 135", texto: "É a taxa pelo Enem. No vestibular, são R$ 275. Depois de formado, você paga o que a bolsa cobriu." },
      },
    ],
    duvidas: ["Quantas bolsas por necessidade saem por ano."],
    fontes: [{ nome: "Edital de bolsas da EMAp 2027.1", url: "https://vestibular.fgv.br/sites/default/files/2026-07/materiais/emap_edital-bolsas_2027-1.pdf" }],
  },
  "fgv-eaesp": {
    isencao: isencaoFgv("https://processoseletivo.fgv.br/ECGA/inscricao"),
    vale: { agora: { nota: "depende", motivo: "Vale se você conseguir a isenção da taxa, que vai até 05/01. São até 8 bolsas de até 100% para o vestibular e o Enem juntos." }, depois: { nota: "depende", motivo: "São até 8 bolsas de até 100% para o vestibular e o Enem juntos. Peça isenção da taxa." } },
    abre: "julho de 2027",
    resumo: "Até 8 bolsas por necessidade, de até 100%, para renda de até 2 salários mínimos por pessoa. A bolsa por mérito é só de quem faz o vestibular.",
    enem: { chance: "media", motivo: "Até 8 bolsas por necessidade, divididas com quem faz o vestibular." },
    prova: { chance: "media", motivo: "As mesmas 8 por necessidade e mais 4 por mérito: 100%, 50%, 30% e 20%." },
    tipos: [
      {
        nome: "Socioeconômica", valor: "Até 100%, por 8 semestres", quantas: "Até 8, somando vestibular e Enem.", via: "ambos",
        quem: "Quem tem renda de até 2 salários mínimos por pessoa e ainda não fez outra faculdade.", como: "Só depois do resultado, com documentos da família. Quem estudou em particular com bolsa anexa a declaração da escola.",
        manter: "Média 6 por semestre.", ...PRAZO_FGV,
        regra: { faixas: [[2, "até 100%"]], depende: "São até 8 bolsas, pela renda e pela classificação." },
        pagar: TAXA_FGV,
      },
      {
        nome: "Mérito", valor: "100%, 50%, 30% ou 20%", quantas: "4: do 1º ao 4º lugar do vestibular.", via: "prova",
        quem: "Os 4 primeiros do vestibular. O Enem não conta.", como: "Automática.", fim: "2026-09-16",
        pagar: { taxa: "R$ 275", texto: "É a taxa do vestibular." },
      },
      {
        nome: "Restituível", valor: "De 20% a 70%, para pagar depois", quantas: "Não divulgado.", via: "ambos", devolve: true,
        quem: "Quem tem renda de até 7 salários mínimos por pessoa.", como: "Sem juros, corrigida pelo IPC-DI. Também pode cobrir moradia, transporte, alimentação e material.",
        regra: { faixas: [[7, "20% a 70%"]], depende: "Depende do dinheiro do fundo e de quantas pessoas pedem." },
        pagar: TAXA_FGV,
      },
    ],
    duvidas: ["O edital de bolsas que está no ar é o de 2026.2. O de 2027.1 pode mudar os números."],
    fontes: [{ nome: "Edital de bolsas da EAESP 2026.2", url: "https://vestibular.fgv.br/sites/default/files/2026-07/materiais/bolsas_eaesp-2026.2.pdf" }],
  },
  "fgv-eppg": {
    isencao: isencaoFgv("https://processoseletivo.fgv.br/EGAEB/inscricao"),
    vale: { agora: { nota: "depende", motivo: "Vale se você conseguir a isenção da taxa, que vai até 05/01. Os 5 primeiros pelo Enem ganham bolsa, mas só o 1º ganha 100%." }, depois: { nota: "depende", motivo: "Os 5 primeiros pelo Enem ganham bolsa, mas só o 1º ganha 100%. Peça isenção da taxa." } },
    abre: "julho de 2027",
    resumo: "Pelo Enem, bolsa por mérito para os 5 primeiros: 100%, 50%, 30%, 20% e 10%. Há também bolsa por necessidade, de 5% a 100%, sem número divulgado.",
    enem: { chance: "media", motivo: "São 5 bolsas por mérito para 15 vagas, mas só a do 1º lugar é de 100%." },
    prova: { chance: "media", motivo: "Outras 5 por mérito, com os mesmos valores." },
    tipos: [
      {
        nome: "Mérito", valor: "100%, 50%, 30%, 20% ou 10%", quantas: "5 pelo Enem e 5 pela prova.", via: "ambos",
        quem: "Do 1º ao 5º lugar de cada seleção.", como: "Pela classificação. Se alguém desiste, a bolsa não passa para o próximo.", manter: "Média geral 7.", ...PRAZO_FGV,
        pagar: { taxa: "R$ 135", texto: "É a taxa pelo Enem. Ela só volta se você pedir em até 7 dias." },
      },
      {
        nome: "Por necessidade", valor: "De 5% a 100%, conforme a análise", quantas: "Não divulgado.", via: "ambos",
        quem: "Quem comprovar necessidade. O edital não fixa um teto de renda.", como: "Só depois do resultado, com documentos da família. A classificação também conta.",
        manter: "Média 6 no ano, sem reprovar por falta.", prazo: "As datas para quem entra pelo Enem saem junto com o resultado.",
        regra: { depende: "Não há teto de renda no edital: a FGV analisa cada família." },
        pagar: TAXA_FGV,
      },
      {
        nome: "Restituível", valor: "De 5% a 100%, para pagar depois", quantas: "Não divulgado.", via: "ambos", devolve: true,
        quem: "Quem comprovar necessidade.", como: "Depende do dinheiro disponível no ano.",
        regra: { depende: "Não há teto de renda no edital: a FGV analisa cada família." },
        pagar: TAXA_FGV,
      },
    ],
    duvidas: ["Quantas bolsas por necessidade saem por ano."],
    fontes: [{ nome: "Edital de bolsas da EPPG 2027.1", url: "https://vestibular.fgv.br/sites/default/files/2026-08/materiais/eppg_editaldebolsas_2027-1.pdf" }],
  },
  pucrio: {
    isencao: { tem: "nao", quem: "O edital não prevê isenção da taxa de R$ 200. Para não pagar nada, o caminho é o ProUni.", link: { nome: "Abrir o ProUni, que é grátis", url: "https://acessounico.mec.gov.br/prouni" } },
    vale: { depois: { nota: "sim", motivo: "É a particular com mais bolsas pela prova: 61 por nota e 43 por renda nos cursos do site. Mas a prova é só no Rio." } },
    abre: "julho de 2027",
    resumo: "Muitas bolsas de mérito pela prova (até o 61º lugar) e, pelo Enem, até o 15º. Também há bolsas por renda em cada curso.",
    enem: { chance: "media", motivo: "15 de mérito, de 30% a 70%, e 13 por renda em Engenharia, Computação e IA." },
    prova: { chance: "boa", motivo: "61 de mérito e 43 por renda em Engenharia, Computação e IA." },
    tipos: [
      {
        nome: "Desempenho", valor: "Pela prova: 100% até o 5º lugar, 70% até o 12º, 50% até o 21º e 30% até o 61º. Pelo Enem: 70% para o 1º, 50% até o 4º e 30% até o 15º.",
        quantas: "61 pela prova e 15 pelo Enem, somando Engenharias, Computação e IA.", via: "ambos",
        quem: "Qualquer pessoa, só na 1ª opção de curso.", como: "Automática, pela classificação.",
        manter: "Aprovação em pelo menos 75% das matérias.", fim: "2026-09-07", prazo: "A próxima deve abrir em julho de 2027.",
        pagar: { taxa: "R$ 200", texto: "A taxa do vestibular não é devolvida. Você paga a parte da mensalidade que a bolsa não cobre." },
      },
      {
        nome: "Socioeconômica", valor: "Filantrópica de 100% ou 50%, e Bolsa PUC de 10% a 50%",
        quantas: "Pela prova: Engenharias 24 filantrópicas e 6 PUC, Computação 6 e 4, IA 2 e 1. Pelo Enem: Engenharias 6 e 2, Computação 2 e 1, IA 1 e 1.", via: "ambos",
        quem: "Na filantrópica, renda de até 1,5 salário mínimo por pessoa para 100% e até 3 para 50%. Quem já está matriculado em outra faculdade não pode pedir.",
        como: "Só na 1ª chamada e na 1ª opção. Há um limite de colocação: pelo Enem, 73º nas Engenharias, 16º em Computação e 11º em IA.",
        manter: "Aprovação em pelo menos 75% das matérias.", fim: "2026-09-07",
        regra: { faixas: [[1.5, "100%"], [3, "50%"]], acima: "Acima de 3 salários mínimos por pessoa, ainda dá para pedir a Bolsa PUC, de 10% a 50%." },
        pagar: { taxa: "R$ 200", texto: "A taxa não é devolvida, e você precisa se matricular antes de pedir. Quem tem renda de até 1,5 salário mínimo por pessoa pode pedir à PUC-Rio para se matricular sem pagar." },
      },
      {
        nome: "Behring Scholars", valor: "100%, 70%, 50% ou 30%", quantas: "Até 13 de 100%.", via: "ambos",
        quem: "Aprovados em Computação, Eng. de Computação ou IA.", como: "Formulário próprio, além do vestibular.", fim: "2026-10-21",
        pagar: { taxa: "R$ 200", texto: "É a taxa do vestibular, e não é devolvida. O formulário da bolsa vem à parte." },
      },
      {
        nome: "Transformação Social em IA", valor: "80%", quantas: "10.", via: "prova",
        quem: "Os 10 primeiros da prova em Inteligência Artificial.", como: "Pela classificação.", fim: "2026-09-07",
        pagar: { taxa: "R$ 200", texto: "É a taxa do vestibular, e não é devolvida. Você paga os 20% que faltam da mensalidade." },
      },
    ],
    prouni: "Participa.",
    fontes: [
      { nome: "Bolsas de desempenho", url: "https://www.puc-rio.br/vestibular/202612/pdf/IE03_2026-INSTRUCAO-ESPECIAL-Bolsas-de-Desempenho-V2.pdf" },
      { nome: "Behring Scholars", url: "https://www.puc-rio.br/vestibular/202612/pdf/Edital-Behring-Scholars-PUC-Rio-2027.1.pdf" },
      { nome: "Página do vestibular", url: "https://www.puc-rio.br/vestibular/" },
    ],
  },
  ibmec: {
    isencao: { tem: "nao", quem: "O edital não prevê isenção. Para não pagar nada, o caminho é o ProUni.", link: { nome: "Abrir o ProUni, que é grátis", url: "https://acessounico.mec.gov.br/prouni" } },
    vale: { agora: { nota: "nao", motivo: "Abaixo de 800 de média não há bolsa de 100%. O desconto menor ainda depende da colocação, e a taxa de R$ 100 não volta.", seMedia: { min: 751, nota: "depende", motivo: "Dá até 80%, mas só se você ficar entre os primeiros da unidade. A taxa de R$ 100 não volta." } }, depois: { nota: "nao", motivo: "Abaixo de 800 de média não há bolsa de 100%. O desconto menor ainda depende da colocação, e a taxa de R$ 100 não volta.", seMedia: { min: 751, nota: "depende", motivo: "Dá até 80%, mas só se você ficar entre os primeiros da unidade. A taxa de R$ 100 não volta." } } },
    abre: "agosto de 2027",
    resumo: "Mérito pelo Enem 2026, de 40% a 100%, conforme a média e a colocação na unidade. A de 100% é uma por unidade.",
    enem: { chance: "media", motivo: "82 nas 6 unidades, mas só 6 são de 100%." },
    prova: { chance: "media", motivo: "De 10 a 20 por unidade, mas só o 1º lugar leva 100%." },
    tipos: [
      {
        nome: "Mérito pelo Enem", valor: "100% (800 ou mais), 80% (751 a 799), 60% (701 a 750) e 40% (651 a 700)",
        quantas: "Barra 30, BH 18, Botafogo 12, Paulista 10, Faria Lima 6 e Brasília 6. A de 100% é só para o 1º de cada unidade.", via: "enem",
        quem: "Precisa da média e da colocação ao mesmo tempo. Só vale o Enem 2026.",
        como: "Taxa paga e dinâmica em grupo feita antes do resultado.", fim: "2027-01-20",
        regra: { enemMin: 651, degraus: [[800, "100%, se for o 1º da unidade"], [751, "até 80%, conforme a colocação"], [701, "até 60%, conforme a colocação"], [651, "até 40%, conforme a colocação"]] },
        pagar: { taxa: "R$ 100", texto: "A taxa não é devolvida em nenhum caso. Se a bolsa sair, você paga a 1ª mensalidade até 28/01 para garantir." },
      },
      {
        nome: "Mérito pelo vestibular", valor: "100% para o 1º da unidade, e 80%, 60%, 40% ou 30% para os seguintes",
        quantas: "Até o 20º lugar na Barra e em BH, e até o 10º nas outras.", via: "prova",
        quem: "Os primeiros de cada unidade.", como: "Pela classificação na prova, que é presencial e não acontece em Manaus.", fim: "2026-11-24", prazo: "Em São Paulo, fechou antes, em 27/10.",
        pagar: { taxa: "R$ 150 ou R$ 200", texto: "São R$ 200 em São Paulo e R$ 150 nas outras. A taxa não é devolvida." },
      },
      {
        nome: "Socioeconômica", valor: "100%", quantas: "2 no Rio e 1 em cada uma das outras unidades.", via: "ambos",
        quem: "Aprovados que comprovarem necessidade. O edital não fixa um teto de renda.", como: "Inscrição própria.",
        manter: "Aprovação em 80% das matérias.", fim: "2026-12-11",
        regra: { depende: "Não há teto de renda no edital: conta a renda, o histórico e a entrevista." },
        pagar: { taxa: "R$ 100", texto: "É a taxa pelo Enem. Na prova, são R$ 150, ou R$ 200 em São Paulo. A taxa não é devolvida, e só pede a bolsa quem já foi aprovado." },
      },
      {
        nome: "Olimpíadas", valor: "50% para o 1º, 40% para o 2º e 30% para o 3º", quantas: "3 no Brasil todo.", via: "processo",
        quem: "Os 3 melhores entre quem entra por olimpíadas.", como: "Pela classificação, com a dinâmica em grupo feita.", fim: "2027-01-08",
        regra: { depende: "Só com medalha numa olimpíada aceita pelo edital." },
        pagar: { taxa: "Não conferimos", texto: "Confira a taxa desta forma de entrada no edital." },
      },
    ],
    prouni: "Bolsas de 100%, poucas por curso e com cota separada. O número só aparece quando a inscrição abre. Falta confirmar 2027.",
    fontes: [{ nome: "Edital 2027.1", url: "https://cdn.portal.estacio.br/Edital_IBMEC_2027_1_retificado_2_4653c83587.pdf" }],
  },
  pucrs: {
    isencao: { tem: "nao", quem: "Só para quem passa na análise da bolsa Raízes, que é para moradores da região de Porto Alegre. Para não pagar nada, o caminho é o ProUni.", link: { nome: "Abrir o ProUni, que é grátis", url: "https://acessounico.mec.gov.br/prouni" } },
    vale: { depois: { nota: "nao", motivo: "A bolsa própria é só para quem mora na região de Porto Alegre. Aqui, tente pelo ProUni." } },
    resumo: "A bolsa própria de 100% é só para pretos, pardos e indígenas que moram e estudaram na região de Porto Alegre. Para os outros, o caminho é o ProUni.",
    enem: { chance: "pessima", motivo: "Pelo Enem, só a Raízes, que é para moradores da região de Porto Alegre." },
    prova: { chance: "pessima", motivo: "O manual do vestibular não traz bolsa por nota." },
    tipos: [
      {
        nome: "Raízes", valor: "100%", quantas: "39 na última edição divulgada, somando todos os cursos.", via: "enem",
        quem: "Só pretos, pardos e indígenas, com renda baixa, que moram e fizeram o médio na região de Porto Alegre.", como: "Inscrição própria, junto com a do vestibular pela nota do Enem.",
        regra: { regiao: "Porto Alegre" },
        pagar: { taxa: "Grátis", gratis: true, texto: "Quem passa na análise da Raízes não paga a taxa do vestibular, que é de R$ 60." },
      },
    ],
    prouni: "Só bolsas de 100%.",
    fontes: [{ nome: "Manual do vestibular 2027", url: "https://portal.pucrs.br/wp-content/uploads/2026/09/2026_09_24-vestibular_verao_2027-00-oc_10-demais_cursos-prova_5_dez-manual_do_candidato-v2.pdf" }],
  },
  pucpr: {
    isencao: { tem: "gratis", quem: "A inscrição do vestibular e a da bolsa social são grátis para todos.", link: { nome: "Abrir a bolsa social da PUCPR", url: "https://www.pucpr.br/bolsas-financiamentos-pucpr/bolsa-social/" } },
    vale: { depois: { nota: "depende", motivo: "A inscrição é grátis, mas a bolsa é de 50%: você ainda paga metade da mensalidade. Para 100%, tente pelo ProUni." } },
    resumo: "Bolsa social de 50% pela nota do Enem, com 6 por curso e turno no último edital. De 100%, só para o 1º lugar geral da prova e pelo ProUni.",
    enem: { chance: "media", motivo: "6 por curso e turno no último edital, todas de 50%." },
    prova: { chance: "pessima", motivo: "A de 100% é só para o 1º lugar geral." },
    tipos: [
      {
        nome: "Bolsa social", valor: "50%",
        quantas: "246 no edital do 2º semestre de 2025: 6 em cada turno de Computação, Eng. de Computação, Software, Sistemas, Civil, Mecânica e Produção, em Curitiba.", via: "enem",
        quem: "Renda de até 3 salários mínimos por pessoa e média de 450 no Enem, de 2013 em diante. As vagas saem por ordem de inscrição. Quem já se matriculou na PUCPR não pode pedir.",
        como: "Inscrição grátis e própria, com documentos da família. Não entre pelo vestibular antes, porque isso tira você da disputa.",
        manter: "Aprovação em 75% das matérias. São duas tolerâncias.",
        fim: "2025-08-11", prazo: "Só existe quando abre edital. O de 2027 ainda não apareceu.",
        regra: { faixas: [[3, "50%"]], enemMin: 450 },
        pagar: { taxa: "Grátis", gratis: true, texto: "A inscrição é grátis. Depois, você paga o boleto da matrícula e metade das mensalidades." },
      },
      {
        nome: "1º lugar geral", valor: "100%, no curso todo", quantas: "1.", via: "prova", quem: "O 1º lugar geral do vestibular.", como: "Automática.", fim: "2026-10-29",
        manter: "Aprovação em 75% das matérias.",
        pagar: { taxa: "Grátis", gratis: true, texto: "A inscrição do vestibular é grátis." },
      },
      {
        nome: "Mérito", valor: "30%", quantas: "Não divulgado.", via: "prova", quem: "Os melhores do vestibular.", como: "Pela classificação.", fim: "2026-10-29",
        manter: "Aprovação em 75% das matérias.",
        pagar: { taxa: "Grátis", gratis: true, texto: "A inscrição do vestibular é grátis. Depois, você paga 70% da mensalidade." },
      },
    ],
    prouni: "Mais de 3 mil bolsas em janeiro de 2026 e mais de 800 no meio do ano, somando todos os cursos.",
    duvidas: ["Se haverá edital de bolsa social para o 1º semestre de 2027."],
    fontes: [
      { nome: "Edital da bolsa social (2025)", url: "https://static.pucpr.br/pucpr/2025/07/edital-02-2025_processo-seletivo-bolsas-sociais-vf.pdf" },
      { nome: "Página da bolsa social", url: "https://www.pucpr.br/bolsas-financiamentos-pucpr/bolsa-social/" },
    ],
  },
};
