import type { TipoEvento } from "./types";

/**
 * Prazos de quem já se inscreveu: documentos, matrícula, lista de espera,
 * isenção. Só aparecem para quem marcou "Já fiz a inscrição". Os horários são de
 * Manaus (1 hora a menos que Brasília).
 */
export interface PrazoDepois {
  id: string;
  tipo: Extract<TipoEvento, "matricula" | "pagamento" | "outro">;
  titulo: string;
  /** O que fazer, no texto da notificação. */
  dica?: string;
  data: string;
}

const CHAMADO = "Só para quem foi chamado.";

/** Unesp-Enem e Unesp Olimpíadas têm as mesmas chamadas. */
const MATRICULAS_UNESP: PrazoDepois[] = [
  { id: "mat1", tipo: "matricula", titulo: "1ª chamada: a matrícula virtual fecha às 22h59", dica: `${CHAMADO} Abriu em 28/01.`, data: "2027-02-01" },
  { id: "mat2", tipo: "matricula", titulo: "2ª chamada: a matrícula virtual fecha às 22h59", dica: `${CHAMADO} Abriu em 03/02.`, data: "2027-02-04" },
  { id: "mat3", tipo: "matricula", titulo: "3ª chamada: a matrícula virtual fecha às 22h59", dica: `${CHAMADO} Abriu em 11/02.`, data: "2027-02-12" },
  { id: "mat4", tipo: "matricula", titulo: "4ª chamada: a matrícula virtual fecha às 22h59", dica: `${CHAMADO} Abriu em 16/02.`, data: "2027-02-17" },
  { id: "mat5", tipo: "matricula", titulo: "5ª chamada: a matrícula virtual fecha às 22h59", dica: `${CHAMADO} Abriu em 19/02.`, data: "2027-02-22" },
  { id: "interesse-ini", tipo: "outro", titulo: "Abre a confirmação de interesse nas vagas que sobraram", dica: "Não foi chamado? Confirme na Área do Candidato da Vunesp até 28/02 e guarde o protocolo.", data: "2027-02-24" },
  { id: "interesse", tipo: "outro", titulo: "Último dia para confirmar interesse nas vagas que sobraram", dica: "Na Área do Candidato da Vunesp. Só vale com o número de protocolo.", data: "2027-02-28" },
  { id: "adicional", tipo: "outro", titulo: "Começa a convocação das vagas que sobraram", dica: "Só para quem confirmou interesse.", data: "2027-03-04" },
];

export const DEPOIS_DA_INSCRICAO: Record<string, PrazoDepois[]> = {
  // a bolsa cheia da Flint só vale para quem for admitido até 01/03
  "j27-eua-umflint": [
    { id: "identidade", tipo: "outro", titulo: "Resolva a confirmação de identidade", dica: "A tela só aceita passaporte. Não tem? Pergunte por e-mail (international.flint@umich.edu) se dá para usar outro documento ou uma chamada de vídeo.", data: "2027-01-05" },
    { id: "passaporte", tipo: "outro", titulo: "A Flint respondeu sobre a identidade? Se não, decida se tira o passaporte", dica: "Custa R$ 257,25 e costuma sair em 6 a 10 dias úteis depois do atendimento na Polícia Federal. Veja antes a resposta sobre a bolsa.", data: "2027-01-15" },
    { id: "docs", tipo: "outro", titulo: "Envie o que falta: histórico traduzido, MET e passaporte", dica: "Sem o histórico, a universidade não avalia você. Veja também se chegou e-mail da Persona para confirmar sua identidade.", data: "2027-01-08" },
    { id: "conferir", tipo: "outro", titulo: "Confira na sua conta se não falta nenhum documento", dica: "As maiores bolsas são para quem for admitido até 01/03.", data: "2027-02-01" },
    { id: "admitido", tipo: "outro", titulo: "Último dia para ser admitido e concorrer às maiores bolsas", dica: "Não respondeu ainda? Escreva para international.flint@umich.edu.", data: "2027-03-01" },
  ],
  // calendário da Fuvest, igual em duas fontes: vestibulandoweb.com.br e querobolsa.com.br
  "j27-usp": [
    { id: "mat1", tipo: "matricula", titulo: "1ª chamada: a pré-matrícula fecha às 11h", dica: `${CHAMADO} Abriu em 28/01.`, data: "2027-02-02" },
    { id: "mat2", tipo: "matricula", titulo: "2ª chamada: a pré-matrícula fecha às 11h", dica: `${CHAMADO} Abriu em 12/02.`, data: "2027-02-16" },
    { id: "mat3", tipo: "matricula", titulo: "3ª chamada: a pré-matrícula fecha às 11h", dica: `${CHAMADO} Abriu em 22/02.`, data: "2027-02-23" },
    { id: "espera-ini", tipo: "outro", titulo: "Abre o pedido da lista de espera (só até 02/03, 11h)", dica: "Não foi chamado? Peça na Área do Candidato da Fuvest.", data: "2027-03-01" },
    { id: "espera", tipo: "outro", titulo: "Último dia para pedir a lista de espera, até 11h", dica: "Peça na Área do Candidato da Fuvest. Sem o pedido, você não entra na lista.", data: "2027-03-02" },
    { id: "efetiva", tipo: "matricula", titulo: "A efetivação da matrícula fecha às 11h", dica: "Quem fez a pré-matrícula e não efetiva perde a vaga. Abriu em 26/02.", data: "2027-03-03" },
    { id: "efetiva-espera", tipo: "matricula", titulo: "Lista de espera: a efetivação da matrícula fecha às 11h", dica: `${CHAMADO} Abriu em 30/03.`, data: "2027-04-01" },
  ],
  // Manual do Candidato, páginas 3 e 18
  "j27-unesp": MATRICULAS_UNESP,
  // Manual das Olimpíadas Científicas, páginas 3 e 4: o mesmo calendário
  "j27-vounesp": [
    { id: "recurso", tipo: "outro", titulo: "Último dia de recurso da pontuação", dica: "Só se os pontos da sua medalha vieram errados. Não dá para trocar documento.", data: "2027-01-19" },
    ...MATRICULAS_UNESP,
  ],
  // cronograma do edital do PSS Enem 2027
  "j27-ufpr": [
    { id: "docs", tipo: "matricula", titulo: "O envio dos documentos fecha às 10h59", dica: "Vale para os aprovados e para a lista de espera. Abriu em 02/02.", data: "2027-02-04" },
    { id: "docs-res", tipo: "outro", titulo: "Sai a conferência dos seus documentos", dica: "Se algo foi recusado, o recurso é em 18 e 19/02.", data: "2027-02-17" },
    { id: "confirma", tipo: "matricula", titulo: "Último dia para confirmar a matrícula na coordenação do curso", dica: `${CHAMADO} Começou em 01/03.`, data: "2027-03-03" },
    { id: "confirma2", tipo: "matricula", titulo: "2ª chamada complementar: último dia para confirmar a matrícula", dica: `${CHAMADO} Começou em 11/03.`, data: "2027-03-15" },
  ],
  "j27-unir": [
    { id: "espera-ini", tipo: "outro", titulo: "Abre a manifestação de interesse da lista de espera", dica: "Não foi chamado? Quem não faz até 15/02 sai da lista.", data: "2027-02-05" },
    { id: "espera", tipo: "outro", titulo: "Último dia para manifestar interesse na lista de espera", dica: "Quem não faz sai da lista.", data: "2027-02-15" },
  ],
  // Edital nº 06/2026, itens 2.14 e 12.2.1
  "j27-udesc": [
    { id: "redacao", tipo: "outro", titulo: "Compare suas redações do Enem", dica: "A de 2026 foi maior? Troque o ano na sua inscrição até 25/01.", data: "2027-01-18" },
    { id: "docs", tipo: "outro", titulo: "Último dia para corrigir a inscrição, até 22h59", dica: "Confira se o histórico e o certificado de conclusão estão anexados.", data: "2027-01-25" },
    { id: "recurso", tipo: "outro", titulo: "Último dia de recurso, até 17h59", dica: "Só se a sua inscrição não foi aceita.", data: "2027-02-02" },
    { id: "email", tipo: "outro", titulo: "Fique de olho no e-mail: a UDESC chama por lá", dica: "Quem não responde à manifestação de interesse é eliminado.", data: "2027-02-08" },
  ],
  // Edital nº 108/2026-GR/UEA, itens 5.7 e 5.8
  "j27-uea": [
    { id: "recurso", tipo: "outro", titulo: "Último dia de recurso, se a matrícula foi indeferida", dica: "Leve o formulário da UEA à unidade do seu curso ou envie pelo Protocolo Virtual do Amazonas.", data: "2027-01-15" },
  ],
  // Resolução nº 260/2026-Consun: resultado em até 15 dias úteis, matrícula em 2 dias úteis
  "j27-pucpr": [
    { id: "portal1", tipo: "outro", titulo: "Veja se o resultado saiu no Portal do Candidato", dica: "Quem passa tem só 2 dias úteis para pagar a matrícula. Olhe todo dia.", data: "2027-02-05" },
    { id: "portal2", tipo: "outro", titulo: "Veja se o resultado saiu no Portal do Candidato", dica: "Quem passa tem só 2 dias úteis para pagar a matrícula. Olhe todo dia.", data: "2027-02-12" },
    { id: "portal3", tipo: "outro", titulo: "Veja se o resultado saiu no Portal do Candidato", dica: "É o prazo máximo de quem se inscreveu em 29/01.", data: "2027-02-19" },
  ],
  "j27-espm": [
    { id: "cancelar", tipo: "outro", titulo: "Último dia para cancelar e pedir a taxa de volta", data: "2027-01-18" },
    { id: "bolsa", tipo: "outro", titulo: "Último dia da inscrição na bolsa, que é separada", data: "2027-01-19" },
    { id: "renda", tipo: "outro", titulo: "Último dia para enviar os documentos de renda", dica: "Só para quem foi pré-selecionado para a bolsa.", data: "2027-01-25" },
  ],
};

/** Um aviso só para todos os cursos da FGV em que a pessoa se inscreveu: o cronograma é o mesmo. */
export const DEPOIS_FGV: PrazoDepois[] = [
  { id: "isencao-olhada", tipo: "outro", titulo: "Veja se a isenção já foi respondida em cada curso", dica: "Recusaram um documento? Dá para tentar corrigir até 05/01. Está em “Acompanhe sua Inscrição”, no site da FGV.", data: "2027-01-04" },
  { id: "isencao-comeca", tipo: "outro", titulo: "Veja se a isenção foi aprovada em cada curso", dica: "A resposta sai em uns 7 dias úteis, às vezes antes. Já chegou? Marque “Isenção aprovada” na página da FGV do site. Está em “Acompanhe sua Inscrição”, no site da FGV.", data: "2027-01-06" },
  { id: "isencao-resposta", tipo: "outro", titulo: "Veja de novo se a isenção foi aprovada em cada curso", dica: "Negaram? O último dia para pagar é 08/01, até 17h de Manaus. Está em “Acompanhe sua Inscrição”, no site da FGV.", data: "2027-01-07" },
  { id: "pagar", tipo: "pagamento", titulo: "Último dia para pagar a taxa, até 17h", dica: "Até 17h de Manaus. Quem teve a isenção aprovada não paga.", data: "2027-01-08" },
];

/** UFABC: o edital das vagas olímpicas de 2027 ainda não saiu. Datas pelo de 2026 (06/01, 12/01 e 10/02). */
export const LEMBRETES_UFABC: (PrazoDepois & { estimada?: boolean })[] = [
  { id: "edital", tipo: "outro", titulo: "Veja se saiu o edital das vagas olímpicas", dica: "O de 2026 saiu em 6 de janeiro e aceitou a OBS. O link está em Vagas olímpicas.", data: "2027-01-06" },
  { id: "abre", tipo: "outro", titulo: "As inscrições das vagas olímpicas devem abrir", dica: "Em 2026 abriram neste dia. Confira na página da UFABC.", data: "2027-01-12", estimada: true },
  { id: "abriu", tipo: "outro", titulo: "Já se inscreveu nas vagas olímpicas?", dica: "Em 2026 as inscrições foram de 12/01 a 10/02. Confira na página da UFABC.", data: "2027-01-25" },
  { id: "fecha", tipo: "outro", titulo: "As inscrições das vagas olímpicas devem fechar", dica: "Em 2026 fecharam neste dia. Confira a data na página da UFABC.", data: "2027-02-10", estimada: true },
];

/** Conferir a resposta dos e-mails mandados às faculdades. Avisam só no dia e somem sozinhos. */
const maua = { exameId: "maua", exameNome: "Mauá", tipo: "outro" as const, titulo: "Veja se responderam o e-mail da bolsa social" };
const inteli = { exameId: "inteli", exameNome: "Inteli", tipo: "outro" as const, titulo: "Veja se responderam o e-mail da lista de espera" };
export const LEMBRETES_EMAIL: (PrazoDepois & { exameId: string; exameNome: string })[] = [
  { ...maua, id: "resposta-2912", dica: "Olhe também o spam. O plantão da Mauá vai até 30/12.", data: "2026-12-29" },
  { ...inteli, id: "resposta-2912", dica: "Olhe também o spam. Sem resposta, tente o WhatsApp do Inteli: (11) 97687-3515.", data: "2026-12-29" },
  { ...maua, id: "resposta-3012", dica: "Olhe também o spam. É o último dia de plantão: depois, a Mauá só volta em 04/01.", data: "2026-12-30" },
  { ...maua, id: "resposta-0401", dica: "A Mauá voltou do recesso hoje. Sem resposta, mande de novo ou ligue: 0800 019 3100.", data: "2027-01-04" },
  { ...inteli, id: "resposta-0401", dica: "Olhe também o spam. Sem resposta, tente o WhatsApp do Inteli: (11) 97687-3515.", data: "2027-01-04" },
];
