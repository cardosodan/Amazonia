import { CICLO_HUNGRIA, EDITAL_HUNGRIA, PORTAL_HUNGRIA } from "./hungria";

/** Um documento da inscrição, em forma de pergunta, para marcar quando estiver pronto. */
export interface Documento {
  id: string;
  /** Curto, para a mensagem e o leitor de tela. */
  nome: string;
  pergunta: string;
  dica: string;
  /** Texto do botão antes e depois de marcar. */
  botao: [string, string];
  /** Não aceita envio depois do prazo. */
  semAtraso?: boolean;
  /** Só para alguns casos: fica fora da conta do que falta. */
  opcional?: boolean;
}

export interface GrupoDocumentos {
  exameId: string;
  ciclo: string;
  nome: string;
  sub: string;
  links: { nome: string; url: string }[];
  documentos: Documento[];
}

const TENHO: [string, string] = ["Já tenho", "Tenho"];
const FIZ: [string, string] = ["Já fiz", "Pronto"];

/** Lista da Hungria conferida em 31/12/2026: telas de documentos e de tarefas do portal, edital e guia oficiais de 2027/28. */
export const DOCUMENTOS: GrupoDocumentos[] = [
  {
    exameId: "hungria",
    ciclo: CICLO_HUNGRIA,
    nome: "Bolsa da Hungria",
    sub: "Envie até 01/02, às 9h de Manaus. Cada arquivo pode ter até 4 MB.",
    links: [{ nome: "Portal de inscrição", url: PORTAL_HUNGRIA }, { nome: "Edital", url: EDITAL_HUNGRIA }],
    documentos: [
      { id: "historico", nome: "Histórico escolar", pergunta: "Já tem o histórico escolar completo?", dica: "Peça à escola o do ensino médio inteiro, com assinatura e carimbo.", botao: TENHO, semAtraso: true },
      { id: "historico-ingles", nome: "Histórico em inglês", pergunta: "Já tem o histórico em inglês?", dica: "O guia oficial pede tradução oficial e autenticada. Antes de pagar, veja se a escola emite em inglês e pergunte à universidade se ela aceita.", botao: TENHO, semAtraso: true },
      { id: "carta", nome: "Carta de motivação", pergunta: "Já escreveu a carta de motivação?", dica: "Em inglês, de 1.500 a 4.000 caracteres, direto no portal.", botao: FIZ, semAtraso: true },
      { id: "identidade", nome: "Identidade", pergunta: "Já tem o arquivo do RG ou da identidade nova?", dica: "Frente e verso. Vale para quem não tem passaporte. No portal, vai na tarefa “Passport”.", botao: TENHO },
      { id: "ingles", nome: "Certificado de inglês", pergunta: "Já tem o certificado de inglês?", dica: "Cada curso diz quais provas aceita. Confira na página do seu.", botao: TENHO },
      { id: "certificado", nome: "Certificado do ensino médio", pergunta: "Já tem o certificado do ensino médio?", dica: "Se ainda não saiu, dá para entregar até 01/08 com a declaração abaixo.", botao: TENHO },
      { id: "certificado-ingles", nome: "Certificado do ensino médio em inglês", pergunta: "Já tem esse certificado em inglês?", dica: "Vale a mesma regra de tradução do histórico.", botao: TENHO },
      { id: "segib", nome: "Parceria com a SEGIB", pergunta: "Já escolheu a SEGIB no portal?", dica: "Em Tasks, abra “Application framework (Brazil - SEGIB)”. Depois de enviar, não dá para trocar.", botao: FIZ, semAtraso: true },
      { id: "medico", nome: "Termo do atestado médico", pergunta: "Já leu e aceitou o termo do atestado médico?", dica: "Fica em Tasks. Agora é só o termo: o exame é para quem for selecionado.", botao: FIZ, semAtraso: true },
      { id: "declaracao", nome: "Declaração do que falta", pergunta: "Vai entregar algum depois? Já fez a declaração?", dica: "Assinada, dizendo que você entrega até 01/08/2027. Não serve para o histórico.", botao: FIZ, opcional: true },
    ],
  },
];
