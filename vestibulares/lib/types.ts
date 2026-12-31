export type Categoria =
  | "nacional"
  | "publica"
  | "privada"
  | "tecnologia"
  | "internacional"
  | "local";

/** Janela de inscrição publicada (ou estimada) de um ciclo específico. */
export interface Janela {
  ciclo: string;
  /** ISO; ausente quando só o prazo final foi divulgado. */
  ini?: string;
  fim: string;
  /** Hora exata em que fecha, com fuso ("2026-12-23T12:00:00-03:00"). Sem ela, vale o dia inteiro. */
  fechaEm?: string;
  confirmada: boolean;
  obs?: string;
}

/** Onde ver o resultado: o endereço e, em poucas palavras, como ele sai. */
export interface OndeResultado {
  url: string;
  como: string;
}

export type TipoEvento =
  | "inscricao-inicio"
  | "inscricao-fim"
  | "pagamento"
  | "prova"
  | "resultado"
  | "matricula"
  | "outro";

export interface Evento {
  id: string;
  tipo: TipoEvento;
  titulo: string;
  /** YYYY-MM-DD */
  data: string;
  /** HH:MM opcional */
  hora?: string;
  /** false = data estimada a partir de ciclos anteriores */
  confirmada: boolean;
}

export interface Exame {
  id: string;
  nome: string;
  instituicao: string;
  categoria: Categoria;
  cidades: string[];
  /** Onde a prova (ou a seleção) pode ser feita. "fora" = só presencial em outra cidade: o site não mostra a taxa. */
  prova?: "manaus" | "online" | "fora";
  resumo: string;
  formato: string;
  ingresso: string[];
  cursos: string[];
  taxa?: number;
  moeda?: "BRL" | "USD" | "EUR";
  taxaObs?: string;
  /** O que conferir antes de pagar a taxa, com a regra de devolução do edital. */
  antesDePagar?: string[];
  /** Como preencher a inscrição, na ordem das telas. */
  passoAPasso?: { texto: string; link?: { nome: string; url: string } }[];
  /** Cortes de quem não publica nota de corte, na média simples do Enem: reais de outro programa, mínimos do edital e chutes identificados. */
  estimativa?: {
    linhas: { curso: string; oque: string; de: number; ate?: number; chute?: boolean }[];
    base: string;
    /** Pesos LC, CH, CN, MT e redação, quando a conta não é a média simples. */
    pesos?: [number, number, number, number, number];
    /** Página de onde vieram os cortes reais. */
    fonte?: string;
  };
  periodo: { etapa: string; quando: string }[];
  dicas: string[];
  site: string;
  eventos: Omit<Evento, "id" | "confirmada">[];
  checklist?: string[];
  custom?: boolean;
  /** Janelas de inscrição de ciclos que não estão em `eventos` (ex.: o ciclo atual). */
  janelas?: Janela[];
  /** Pré-inscrição já aberta antes da inscrição oficial: o passo a passo aparece desde já. */
  preInscricao?: string;
  /** O que dá para fazer hoje num processo que ainda não tem data (ex.: cadastro de interesse no `site`). */
  semData?: string;
  /** Quem pode se inscrever, quando há restrição (escola pública, medalhistas…). */
  quemPode?: string;
}

export type Status =
  | "interesse"
  | "planejado"
  | "inscrito"
  | "pago"
  | "prova-feita"
  | "aprovado"
  | "espera"
  | "nao-aprovado"
  | "desistiu";

export interface ItemChecklist {
  id: string;
  texto: string;
  feito: boolean;
}

export interface Acompanhamento {
  exameId: string;
  status: Status;
  prioridade: 1 | 2 | 3;
  curso: string;
  eventos: Evento[];
  taxa: number | null;
  taxaPaga: boolean;
  checklist: ItemChecklist[];
  notas: string;
  criadoEm: string;
}

export interface NotasEnem {
  ling: number | null;
  hum: number | null;
  nat: number | null;
  mat: number | null;
  red: number | null;
}

export type Area = keyof NotasEnem;

/** Quantidade de acertos por área (0–45). A redação continua em nota. */
export interface Acertos {
  ling: number | null;
  hum: number | null;
  nat: number | null;
  mat: number | null;
}

export interface Simulado {
  id: string;
  data: string;
  tipo: "enem" | "sat" | "outro";
  nome: string;
  enem?: NotasEnem;
  /** Quando o simulado foi lançado por acertos, guarda os acertos originais. */
  acertos?: Acertos;
  sat?: { ebrw: number | null; math: number | null };
  outro?: { acertos: number | null; total: number | null };
  obs: string;
}

export type Pesos = Record<Area, number>;

export interface CursoSisu {
  id: string;
  ies: string;
  iesNome: string;
  cidade: string;
  uf: string;
  regiao: string;
  curso: string;
  grau: string;
  turno: string;
  pesos: Pesos;
  corte: number;
  /** "modelo" = estimativa gerada; "usuario" = digitado/importado por você */
  fonte: "modelo" | "usuario";
  notaMinima?: number;
  redacaoMinima?: number;
}

export interface Tarefa {
  id: string;
  texto: string;
  data?: string;
  feito: boolean;
}

export interface Perfil {
  nome: string;
  cidadeOrigem: string;
  anoIngresso: number;
  cursosInteresse: string[];
  escola: "publica" | "privada-bolsa-integral" | "privada-bolsa-parcial" | "privada";
  rendaFamiliar: number | null;
  pessoasFamilia: number | null;
  salarioMinimo: number;
}

export type SituacaoAprovacao = "aprovado" | "espera" | "matriculado" | "recusado";

/** Uma aprovação (ou lista de espera) anotada por você. */
export interface Aprovacao {
  id: string;
  /** Faculdade: "USP", "Unesp – Bauru" */
  onde: string;
  curso: string;
  /** Por onde entrou: "Enem-USP 2027", "Sisu 2027" */
  processo: string;
  situacao: SituacaoAprovacao;
  /** Dia em que saiu o resultado (YYYY-MM-DD). */
  data?: string;
  colocacao: string;
  nota: string;
  /** Último dia para fazer a matrícula (vira aviso). */
  prazoMatricula?: string;
  obs: string;
}

export interface AppState {
  versao: 1;
  perfil: Perfil;
  acompanhamentos: Record<string, Acompanhamento>;
  examesCustom: Exame[];
  simulados: Simulado[];
  sisu: {
    fonte: "manual" | "acertos" | "ultimo" | "melhor";
    /** Acertos (0–45) por área, para estimar a nota pela TRI. */
    acertos: Acertos;
    notas: NotasEnem;
    favoritos: string[];
    cursosCustom: CursoSisu[];
    ajustes: Record<string, { corte?: number; pesos?: Pesos }>;
  };
  faculdadesFavoritas: string[];
  tarefas: Tarefa[];
  /** Notas de corte do ProUni anotadas por você (id da instituição → nota). */
  prouniCortes: Record<string, number | null>;
  avisos: ConfigAvisos;
  /** Novidades já aplicadas ao estado salvo (para não reaplicar). */
  migracoes?: string[];
  /** Data (ISO) do último backup exportado ou link de transferência gerado. */
  ultimoBackup?: string;
  /** Você fechou o guia "Primeiros passos" do Painel. */
  boasVindasOculta?: boolean;
  /** Você fechou o convite para instalar o site como app. */
  instalarOculto?: boolean;
  /** 1ª e 2ª opção planejadas para o Sisu (ids dos cursos oficiais; "" = vazia). */
  opcoesSisu?: string[];
  /** 1ª e 2ª opção planejadas para o ProUni (ids de data/prouniCortes.ts; "" = vazia). */
  opcoesProuni?: string[];
  /** Cursos do ProUni marcados com a estrela na aba Plano ProUni. */
  favoritosProuni?: string[];
  /** Documentos já separados para o ProUni. */
  docsProuni?: string[];
  /** Notas de corte parciais anotadas durante a inscrição do Sisu ou do ProUni (id do curso → por dia). */
  parciaisSisu?: Record<string, { data: string; nota: number }[]>;
  /** Itens já separados da lista de documentos da matrícula. */
  matricula?: string[];
  /** Suas aprovações, anotadas na aba Aprovações. */
  aprovacoes?: Aprovacao[];
  /** Inscrições que você marcou como feitas ("id do vestibular|ciclo"). */
  inscricoesFeitas?: Record<string, boolean>;
  /** Isenções da taxa que você marcou como aprovadas ("id do vestibular|ciclo"). */
  isencoesAprovadas?: Record<string, boolean>;
  /** Documentos que você marcou como prontos ("id do vestibular|ciclo|documento"). */
  documentosProntos?: Record<string, boolean>;
}

/** Que tipo de compromisso gera aviso. */
export type TipoAviso = "inscricao-inicio" | "inscricao-fim" | "pagamento" | "prova" | "resultado" | "matricula" | "tarefa";

export interface ConfigAvisos {
  tipos: TipoAviso[];
  /** Quantos dias antes avisar (0 = no próprio dia). */
  antecedencias: number[];
  /** Lembrete semanal enquanto uma inscrição ou fase está aberta (padrão: sim). */
  durante?: boolean;
  /** Datas de janeiro de 2027 para quem fez o Enem 2026 (padrão: sim). */
  janeiro?: boolean;
  /** Ids de compromissos silenciados. */
  silenciados: string[];
  /** Notificações no celular/computador (Web Push). */
  push: { ativo: boolean; hashEnviado?: string; enviadoEm?: string };
  /** Assinatura dos compromissos na última exportação para o calendário. */
  hashCalendario?: string;
}
