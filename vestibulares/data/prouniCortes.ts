/**
 * Cortes oficiais do ProUni 2026/1 na ampla concorrência, nas particulares do site (só presenciais),
 * tirados do painel público do MEC. `corte: null` = o MEC não mostra corte em nenhuma edição recente.
 * Gerado por scripts/gerar_prouni.py, que explica como incluir um curso.
 */
export const EDICAO_PROUNI = "2026/1";
export const FONTE_PROUNI = "https://app.powerbi.com/view?r=eyJrIjoiNjYzYzlmNjMtMWM0NS00MGEzLTg0NGUtMTRlNzMwNGUzNzgwIiwidCI6ImI4YzI1OTMyLTVlNzYtNGIyYi05YzUzLWQ0MTc0NWU5YzkyZCJ9&pageName=770a9251f6f1a310fafc";

export interface CorteProuni {
  id: string;
  sigla: string;
  curso: "eng-computacao" | "software" | "cc" | "si" | "mecanica" | "ia";
  campus: string;
  cidade: string;
  uf: string;
  turno: string;
  /** Tamanho da bolsa: 100 (integral) ou 50 (parcial). */
  bolsa: 100 | 50;
  corte: number | null;
  /** Edição do corte, só quando não é a 2026/1 (nela o painel mostra 450, a nota mínima, ou o curso não estava). */
  edicao?: keyof typeof SUBIDAS_PROUNI;
  /** O curso nem apareceu no ProUni 2026/1: pode não abrir de novo no começo do ano. */
  ausente?: boolean;
  /** Corte da cota (PPI) em 2026/1, só quando já passou da estimativa da ampla. */
  cota?: number;
}

/** Quantos pontos os cortes da ampla de 2026/1 ficaram acima dos de cada edição, nestas faculdades (mediana). */
export const SUBIDAS_PROUNI = {
  "2025/1": 18, // 46 cursos
  "2026/2": 30, // 26 cursos
  "2025/2": 42, // 31 cursos
} as const;

export const CORTES_PROUNI: CorteProuni[] = [
  {"id": "pu-faap-ia-sao-paulo-sede-noturno-100", "sigla": "FAAP", "curso": "ia", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 601.14},
  {"id": "pu-fei-cc-sao-paulo-liberdade-vespertino-100", "sigla": "FEI", "curso": "cc", "campus": "Liberdade", "cidade": "São Paulo", "uf": "SP", "turno": "Vespertino", "bolsa": 100, "corte": 686.52},
  {"id": "pu-fei-cc-sao-bernardo-do-campo-sede-noturno-100", "sigla": "FEI", "curso": "cc", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 685.8},
  {"id": "pu-fei-cc-sao-bernardo-do-campo-sede-noturno-50", "sigla": "FEI", "curso": "cc", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Noturno", "bolsa": 50, "corte": 655.78},
  {"id": "pu-fei-cc-sao-paulo-liberdade-noturno-100", "sigla": "FEI", "curso": "cc", "campus": "Liberdade", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 611.44, "edicao": "2025/2", "cota": 659.06},
  {"id": "pu-fei-mecanica-sao-bernardo-do-campo-sede-noturno-100", "sigla": "FEI", "curso": "mecanica", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 692.72},
  {"id": "pu-fei-mecanica-sao-bernardo-do-campo-sede-matutino-50", "sigla": "FEI", "curso": "mecanica", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Matutino", "bolsa": 50, "corte": 667.6},
  {"id": "pu-fei-mecanica-sao-bernardo-do-campo-sede-noturno-50", "sigla": "FEI", "curso": "mecanica", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Noturno", "bolsa": 50, "corte": 646.26},
  {"id": "pu-fei-mecanica-sao-bernardo-do-campo-sede-matutino-100", "sigla": "FEI", "curso": "mecanica", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 622.1, "edicao": "2025/1"},
  {"id": "pu-fiap-cc-sao-paulo-paulista-noturno-100", "sigla": "FIAP", "curso": "cc", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 697.9},
  {"id": "pu-fiap-cc-sao-paulo-paulista-matutino-100", "sigla": "FIAP", "curso": "cc", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 679.94},
  {"id": "pu-fiap-cc-sao-paulo-sede-noturno-100", "sigla": "FIAP", "curso": "cc", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 657.22},
  {"id": "pu-fiap-cc-sao-paulo-sede-matutino-100", "sigla": "FIAP", "curso": "cc", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 641.8},
  {"id": "pu-fiap-eng-computacao-sao-paulo-sede-matutino-100", "sigla": "FIAP", "curso": "eng-computacao", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 669.2},
  {"id": "pu-fiap-eng-computacao-sao-paulo-sede-noturno-100", "sigla": "FIAP", "curso": "eng-computacao", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 645.56},
  {"id": "pu-fiap-si-sao-paulo-sede-noturno-100", "sigla": "FIAP", "curso": "si", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 684.78},
  {"id": "pu-fiap-si-sao-paulo-paulista-matutino-100", "sigla": "FIAP", "curso": "si", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 672.78},
  {"id": "pu-fiap-software-sao-paulo-paulista-noturno-100", "sigla": "FIAP", "curso": "software", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 697.54},
  {"id": "pu-fiap-software-sao-paulo-paulista-matutino-100", "sigla": "FIAP", "curso": "software", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 683.5},
  {"id": "pu-fiap-software-sao-paulo-sede-noturno-100", "sigla": "FIAP", "curso": "software", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 672.1},
  {"id": "pu-fiap-software-sao-paulo-sede-matutino-100", "sigla": "FIAP", "curso": "software", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 653.82},
  {"id": "pu-ibmec-eng-computacao-rio-de-janeiro-barra-integral-100", "sigla": "Ibmec", "curso": "eng-computacao", "campus": "Barra", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Integral", "bolsa": 100, "corte": 693.02},
  {"id": "pu-ibmec-eng-computacao-sao-paulo-faria-lima-integral-100", "sigla": "Ibmec", "curso": "eng-computacao", "campus": "Faria Lima", "cidade": "São Paulo", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 685.96},
  {"id": "pu-ibmec-eng-computacao-belo-horizonte-funcionarios-integral-100", "sigla": "Ibmec", "curso": "eng-computacao", "campus": "Funcionários", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Integral", "bolsa": 100, "corte": 634.84},
  {"id": "pu-ibmec-mecanica-rio-de-janeiro-barra-integral-100", "sigla": "Ibmec", "curso": "mecanica", "campus": "Barra", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Integral", "bolsa": 100, "corte": 608.32, "edicao": "2025/1", "ausente": true},
  {"id": "pu-ibmec-software-rio-de-janeiro-barra-integral-100", "sigla": "Ibmec", "curso": "software", "campus": "Barra", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Integral", "bolsa": 100, "corte": 734.68},
  {"id": "pu-ibmec-software-belo-horizonte-funcionarios-integral-100", "sigla": "Ibmec", "curso": "software", "campus": "Funcionários", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Integral", "bolsa": 100, "corte": 679.94, "edicao": "2025/1"},
  {"id": "pu-ibmec-software-sao-paulo-faria-lima-integral-100", "sigla": "Ibmec", "curso": "software", "campus": "Faria Lima", "cidade": "São Paulo", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 669.1},
  {"id": "pu-mackenzie-cc-barueri-alphaville-noturno-100", "sigla": "Mackenzie", "curso": "cc", "campus": "Alphaville", "cidade": "Barueri", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 724.5},
  {"id": "pu-mackenzie-cc-sao-paulo-higienopolis-noturno-100", "sigla": "Mackenzie", "curso": "cc", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 691.52, "edicao": "2025/1", "ausente": true},
  {"id": "pu-mackenzie-cc-sao-paulo-higienopolis-matutino-100", "sigla": "Mackenzie", "curso": "cc", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 689.34, "edicao": "2025/1"},
  {"id": "pu-mackenzie-eng-computacao-sao-paulo-higienopolis-noturno-100", "sigla": "Mackenzie", "curso": "eng-computacao", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 717.5},
  {"id": "pu-mackenzie-eng-computacao-sao-paulo-higienopolis-vespertino-100", "sigla": "Mackenzie", "curso": "eng-computacao", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Vespertino", "bolsa": 100, "corte": 713.26},
  {"id": "pu-mackenzie-mecanica-sao-paulo-higienopolis-integral-100", "sigla": "Mackenzie", "curso": "mecanica", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 711.18},
  {"id": "pu-mackenzie-si-sao-paulo-higienopolis-matutino-100", "sigla": "Mackenzie", "curso": "si", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 694.92, "edicao": "2025/1"},
  {"id": "pu-mackenzie-si-barueri-alphaville-noturno-100", "sigla": "Mackenzie", "curso": "si", "campus": "Alphaville", "cidade": "Barueri", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 692.5},
  {"id": "pu-mackenzie-si-sao-paulo-higienopolis-noturno-100", "sigla": "Mackenzie", "curso": "si", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 676.38, "edicao": "2025/1", "ausente": true},
  {"id": "pu-maua-cc-sao-caetano-do-sul-matutino-100", "sigla": "Mauá", "curso": "cc", "campus": "", "cidade": "São Caetano do Sul", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 616.56, "edicao": "2026/2", "ausente": true},
  {"id": "pu-maua-cc-sao-paulo-integral-100", "sigla": "Mauá", "curso": "cc", "campus": "", "cidade": "São Paulo", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 613.98, "edicao": "2026/2", "ausente": true},
  {"id": "pu-maua-eng-computacao-sao-caetano-do-sul-integral-100", "sigla": "Mauá", "curso": "eng-computacao", "campus": "", "cidade": "São Caetano do Sul", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 653.94, "edicao": "2026/2", "ausente": true},
  {"id": "pu-maua-mecanica-sao-caetano-do-sul-integral-100", "sigla": "Mauá", "curso": "mecanica", "campus": "", "cidade": "São Caetano do Sul", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": null},
  {"id": "pu-maua-si-sao-caetano-do-sul-matutino-100", "sigla": "Mauá", "curso": "si", "campus": "", "cidade": "São Caetano do Sul", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": null},
  {"id": "pu-puc-minas-cc-belo-horizonte-coracao-eucaristico-matutino-100", "sigla": "PUC Minas", "curso": "cc", "campus": "Coração Eucarístico", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 737.64},
  {"id": "pu-puc-minas-cc-belo-horizonte-lourdes-matutino-100", "sigla": "PUC Minas", "curso": "cc", "campus": "Lourdes", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 729.92},
  {"id": "pu-puc-minas-eng-computacao-belo-horizonte-coracao-eucaristico-noturno-100", "sigla": "PUC Minas", "curso": "eng-computacao", "campus": "Coração Eucarístico", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 734.66},
  {"id": "pu-puc-minas-eng-computacao-belo-horizonte-lourdes-matutino-100", "sigla": "PUC Minas", "curso": "eng-computacao", "campus": "Lourdes", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 703.0},
  {"id": "pu-puc-minas-mecanica-belo-horizonte-coracao-eucaristico-noturno-100", "sigla": "PUC Minas", "curso": "mecanica", "campus": "Coração Eucarístico", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 731.94},
  {"id": "pu-puc-minas-mecanica-belo-horizonte-sao-gabriel-matutino-100", "sigla": "PUC Minas", "curso": "mecanica", "campus": "São Gabriel", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 713.56},
  {"id": "pu-puc-minas-si-belo-horizonte-sao-gabriel-noturno-100", "sigla": "PUC Minas", "curso": "si", "campus": "São Gabriel", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 732.6},
  {"id": "pu-puc-minas-si-belo-horizonte-barreiro-noturno-100", "sigla": "PUC Minas", "curso": "si", "campus": "Barreiro", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 720.2, "edicao": "2025/1"},
  {"id": "pu-puc-minas-si-belo-horizonte-sao-gabriel-matutino-100", "sigla": "PUC Minas", "curso": "si", "campus": "São Gabriel", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 719.12},
  {"id": "pu-puc-minas-software-belo-horizonte-lourdes-noturno-100", "sigla": "PUC Minas", "curso": "software", "campus": "Lourdes", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 726.2},
  {"id": "pu-puc-minas-software-belo-horizonte-coracao-eucaristico-matutino-100", "sigla": "PUC Minas", "curso": "software", "campus": "Coração Eucarístico", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 712.22, "edicao": "2025/1"},
  {"id": "pu-puc-minas-software-belo-horizonte-lourdes-matutino-100", "sigla": "PUC Minas", "curso": "software", "campus": "Lourdes", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 696.76},
  {"id": "pu-puc-campinas-eng-computacao-campinas-sede-integral-100", "sigla": "PUC-Campinas", "curso": "eng-computacao", "campus": "Sede", "cidade": "Campinas", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 679.7, "edicao": "2025/1"},
  {"id": "pu-puc-campinas-mecanica-campinas-sede-integral-100", "sigla": "PUC-Campinas", "curso": "mecanica", "campus": "Sede", "cidade": "Campinas", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 668.54, "edicao": "2025/1"},
  {"id": "pu-puc-campinas-si-campinas-sede-noturno-100", "sigla": "PUC-Campinas", "curso": "si", "campus": "Sede", "cidade": "Campinas", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 680.7},
  {"id": "pu-puc-campinas-software-campinas-sede-matutino-100", "sigla": "PUC-Campinas", "curso": "software", "campus": "Sede", "cidade": "Campinas", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 697.14},
  {"id": "pu-puc-rio-eng-computacao-rio-de-janeiro-gavea-integral-100", "sigla": "PUC-Rio", "curso": "eng-computacao", "campus": "Gávea", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Integral", "bolsa": 100, "corte": 727.28},
  {"id": "pu-puc-sp-cc-sao-paulo-consolacao-matutino-100", "sigla": "PUC-SP", "curso": "cc", "campus": "Consolação", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 693.34, "edicao": "2025/1", "cota": 733.28},
  {"id": "pu-pucpr-cc-curitiba--matutino-100", "sigla": "PUCPR", "curso": "cc", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 100, "corte": 699.58},
  {"id": "pu-pucpr-cc-curitiba--noturno-100", "sigla": "PUCPR", "curso": "cc", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 100, "corte": 693.52, "edicao": "2025/1"},
  {"id": "pu-pucpr-cc-curitiba--noturno-50", "sigla": "PUCPR", "curso": "cc", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 50, "corte": 630.22},
  {"id": "pu-pucpr-eng-computacao-curitiba--noturno-100", "sigla": "PUCPR", "curso": "eng-computacao", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 100, "corte": 681.56},
  {"id": "pu-pucpr-mecanica-curitiba--noturno-100", "sigla": "PUCPR", "curso": "mecanica", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 100, "corte": 708.9},
  {"id": "pu-pucpr-mecanica-curitiba--matutino-100", "sigla": "PUCPR", "curso": "mecanica", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 100, "corte": 683.92},
  {"id": "pu-pucpr-mecanica-curitiba--matutino-50", "sigla": "PUCPR", "curso": "mecanica", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 50, "corte": 643.06},
  {"id": "pu-pucpr-software-curitiba--noturno-100", "sigla": "PUCPR", "curso": "software", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 100, "corte": 682.48},
  {"id": "pu-pucpr-software-curitiba--matutino-100", "sigla": "PUCPR", "curso": "software", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 100, "corte": 676.18, "edicao": "2025/1"},
  {"id": "pu-pucpr-software-curitiba--noturno-50", "sigla": "PUCPR", "curso": "software", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 50, "corte": 630.28},
  {"id": "pu-pucpr-software-curitiba--matutino-50", "sigla": "PUCPR", "curso": "software", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 50, "corte": 611.42, "edicao": "2025/1"},
  {"id": "pu-pucrs-cc-porto-alegre--integral-100", "sigla": "PUCRS", "curso": "cc", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Integral", "bolsa": 100, "corte": 726.16, "edicao": "2025/1"},
  {"id": "pu-pucrs-eng-computacao-porto-alegre--integral-100", "sigla": "PUCRS", "curso": "eng-computacao", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Integral", "bolsa": 100, "corte": 763.06},
  {"id": "pu-pucrs-mecanica-porto-alegre--noturno-100", "sigla": "PUCRS", "curso": "mecanica", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Noturno", "bolsa": 100, "corte": 680.26, "edicao": "2025/1"},
  {"id": "pu-pucrs-si-porto-alegre--noturno-100", "sigla": "PUCRS", "curso": "si", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Noturno", "bolsa": 100, "corte": 651.14},
  {"id": "pu-pucrs-software-porto-alegre--noturno-100", "sigla": "PUCRS", "curso": "software", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Noturno", "bolsa": 100, "corte": 694.24},
];
