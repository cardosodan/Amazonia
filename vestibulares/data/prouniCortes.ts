/**
 * Notas de corte do ProUni 2026/1 na ampla concorrência, nas particulares do site
 * (sem EaD). `corte: null` = sem corte da ampla publicado.
 * Gerado por scripts/gerar_prouni.py. Não edite à mão.
 */
export const EDICAO_PROUNI = "2026/1";
export const FONTE_PROUNI = "https://notasdecorte.com.br/prouni";

export interface CorteProuni {
  id: string;
  sigla: string;
  curso: "eng-computacao" | "software" | "cc" | "si" | "mecanica";
  campus: string;
  cidade: string;
  uf: string;
  turno: string;
  /** Tamanho da bolsa: 100 (integral) ou 50 (parcial). */
  bolsa: 100 | 50;
  corte: number | null;
  /** Só quando o corte não é da última edição, que só teve corte de cota publicado. */
  ano?: number;
}

/** Quanto os cortes da ampla subiram de 2025/1 para 2026/1 nestas faculdades (mediana de 35 cursos). */
export const SUBIDA_DESDE_2025 = 20;

export const CORTES_PROUNI: CorteProuni[] = [
  {"id": "pu-fei-cc-sao-paulo-liberdade-vespertino-100", "sigla": "FEI", "curso": "cc", "campus": "Liberdade", "cidade": "São Paulo", "uf": "SP", "turno": "Vespertino", "bolsa": 100, "corte": 687},
  {"id": "pu-fei-cc-sao-bernardo-do-campo-sede-noturno-100", "sigla": "FEI", "curso": "cc", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 686},
  {"id": "pu-fei-cc-sao-bernardo-do-campo-sede-noturno-50", "sigla": "FEI", "curso": "cc", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Noturno", "bolsa": 50, "corte": 656},
  {"id": "pu-fei-cc-sao-paulo-liberdade-noturno-100", "sigla": "FEI", "curso": "cc", "campus": "Liberdade", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": null},
  {"id": "pu-fei-mecanica-sao-bernardo-do-campo-sede-noturno-100", "sigla": "FEI", "curso": "mecanica", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 693},
  {"id": "pu-fei-mecanica-sao-bernardo-do-campo-sede-matutino-50", "sigla": "FEI", "curso": "mecanica", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Matutino", "bolsa": 50, "corte": 668},
  {"id": "pu-fei-mecanica-sao-bernardo-do-campo-sede-noturno-50", "sigla": "FEI", "curso": "mecanica", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Noturno", "bolsa": 50, "corte": 646},
  {"id": "pu-fei-mecanica-sao-bernardo-do-campo-sede-matutino-100", "sigla": "FEI", "curso": "mecanica", "campus": "Sede", "cidade": "São Bernardo do Campo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 622, "ano": 2025},
  {"id": "pu-fiap-cc-sao-paulo-paulista-noturno-100", "sigla": "FIAP", "curso": "cc", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 698},
  {"id": "pu-fiap-cc-porto-alegre-instituto-caldeira-semipresencial-100", "sigla": "FIAP", "curso": "cc", "campus": "Instituto Caldeira", "cidade": "Porto Alegre", "uf": "RS", "turno": "Semipresencial", "bolsa": 100, "corte": 688},
  {"id": "pu-fiap-cc-rio-de-janeiro-botafogo-semipresencial-100", "sigla": "FIAP", "curso": "cc", "campus": "Botafogo", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Semipresencial", "bolsa": 100, "corte": 683},
  {"id": "pu-fiap-cc-sao-paulo-paulista-matutino-100", "sigla": "FIAP", "curso": "cc", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 680},
  {"id": "pu-fiap-cc-sao-paulo-sede-noturno-100", "sigla": "FIAP", "curso": "cc", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 657},
  {"id": "pu-fiap-cc-sao-paulo-sede-matutino-100", "sigla": "FIAP", "curso": "cc", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 642},
  {"id": "pu-fiap-eng-computacao-sao-paulo-sede-matutino-100", "sigla": "FIAP", "curso": "eng-computacao", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 669},
  {"id": "pu-fiap-eng-computacao-sao-paulo-sede-noturno-100", "sigla": "FIAP", "curso": "eng-computacao", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 646},
  {"id": "pu-fiap-si-sao-paulo-sede-noturno-100", "sigla": "FIAP", "curso": "si", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 685},
  {"id": "pu-fiap-si-sao-paulo-paulista-matutino-100", "sigla": "FIAP", "curso": "si", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 673},
  {"id": "pu-fiap-software-porto-alegre-instituto-caldeira-semipresencial-100", "sigla": "FIAP", "curso": "software", "campus": "Instituto Caldeira", "cidade": "Porto Alegre", "uf": "RS", "turno": "Semipresencial", "bolsa": 100, "corte": 707},
  {"id": "pu-fiap-software-sao-paulo-paulista-noturno-100", "sigla": "FIAP", "curso": "software", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 698},
  {"id": "pu-fiap-software-rio-de-janeiro-botafogo-semipresencial-100", "sigla": "FIAP", "curso": "software", "campus": "Botafogo", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Semipresencial", "bolsa": 100, "corte": 695},
  {"id": "pu-fiap-software-sao-paulo-paulista-matutino-100", "sigla": "FIAP", "curso": "software", "campus": "Paulista", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 684},
  {"id": "pu-fiap-software-sao-paulo-sede-noturno-100", "sigla": "FIAP", "curso": "software", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 672},
  {"id": "pu-fiap-software-sao-paulo-sede-matutino-100", "sigla": "FIAP", "curso": "software", "campus": "Sede", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 654},
  {"id": "pu-ibmec-eng-computacao-rio-de-janeiro-barra-integral-100", "sigla": "Ibmec", "curso": "eng-computacao", "campus": "Barra", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Integral", "bolsa": 100, "corte": 693},
  {"id": "pu-ibmec-eng-computacao-sao-paulo-faria-lima-integral-100", "sigla": "Ibmec", "curso": "eng-computacao", "campus": "Faria Lima", "cidade": "São Paulo", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 686},
  {"id": "pu-ibmec-eng-computacao-belo-horizonte-funcionarios-integral-100", "sigla": "Ibmec", "curso": "eng-computacao", "campus": "Funcionários", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Integral", "bolsa": 100, "corte": 635},
  {"id": "pu-ibmec-software-rio-de-janeiro-barra-integral-100", "sigla": "Ibmec", "curso": "software", "campus": "Barra", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Integral", "bolsa": 100, "corte": 735},
  {"id": "pu-ibmec-software-belo-horizonte-funcionarios-integral-100", "sigla": "Ibmec", "curso": "software", "campus": "Funcionários", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Integral", "bolsa": 100, "corte": 679, "ano": 2025},
  {"id": "pu-ibmec-software-sao-paulo-faria-lima-integral-100", "sigla": "Ibmec", "curso": "software", "campus": "Faria Lima", "cidade": "São Paulo", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 669},
  {"id": "pu-mackenzie-cc-barueri-alphaville-noturno-100", "sigla": "Mackenzie", "curso": "cc", "campus": "Alphaville", "cidade": "Barueri", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 725},
  {"id": "pu-mackenzie-cc-sao-paulo-higienopolis-matutino-100", "sigla": "Mackenzie", "curso": "cc", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 689, "ano": 2025},
  {"id": "pu-mackenzie-eng-computacao-sao-paulo-higienopolis-noturno-100", "sigla": "Mackenzie", "curso": "eng-computacao", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 718},
  {"id": "pu-mackenzie-eng-computacao-sao-paulo-higienopolis-vespertino-100", "sigla": "Mackenzie", "curso": "eng-computacao", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Vespertino", "bolsa": 100, "corte": 713},
  {"id": "pu-mackenzie-mecanica-sao-paulo-higienopolis-integral-100", "sigla": "Mackenzie", "curso": "mecanica", "campus": "Higienópolis", "cidade": "São Paulo", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 711},
  {"id": "pu-mackenzie-si-barueri-alphaville-noturno-100", "sigla": "Mackenzie", "curso": "si", "campus": "Alphaville", "cidade": "Barueri", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 693},
  {"id": "pu-maua-cc-sao-caetano-do-sul-matutino-100", "sigla": "Mauá", "curso": "cc", "campus": "", "cidade": "São Caetano do Sul", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": null},
  {"id": "pu-maua-cc-sao-paulo-integral-100", "sigla": "Mauá", "curso": "cc", "campus": "", "cidade": "São Paulo", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": null},
  {"id": "pu-maua-eng-computacao-sao-caetano-do-sul-integral-100", "sigla": "Mauá", "curso": "eng-computacao", "campus": "", "cidade": "São Caetano do Sul", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": null},
  {"id": "pu-maua-mecanica-sao-caetano-do-sul-integral-100", "sigla": "Mauá", "curso": "mecanica", "campus": "", "cidade": "São Caetano do Sul", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": null},
  {"id": "pu-maua-si-sao-caetano-do-sul-matutino-100", "sigla": "Mauá", "curso": "si", "campus": "", "cidade": "São Caetano do Sul", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": null},
  {"id": "pu-puc-minas-cc-belo-horizonte-coracao-eucaristico-matutino-100", "sigla": "PUC Minas", "curso": "cc", "campus": "Coração Eucarístico", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 738},
  {"id": "pu-puc-minas-cc-belo-horizonte-lourdes-matutino-100", "sigla": "PUC Minas", "curso": "cc", "campus": "Lourdes", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 730},
  {"id": "pu-puc-minas-eng-computacao-belo-horizonte-coracao-eucaristico-noturno-100", "sigla": "PUC Minas", "curso": "eng-computacao", "campus": "Coração Eucarístico", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 735},
  {"id": "pu-puc-minas-eng-computacao-belo-horizonte-lourdes-matutino-100", "sigla": "PUC Minas", "curso": "eng-computacao", "campus": "Lourdes", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 703},
  {"id": "pu-puc-minas-mecanica-belo-horizonte-coracao-eucaristico-noturno-100", "sigla": "PUC Minas", "curso": "mecanica", "campus": "Coração Eucarístico", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 732},
  {"id": "pu-puc-minas-mecanica-belo-horizonte-sao-gabriel-matutino-100", "sigla": "PUC Minas", "curso": "mecanica", "campus": "São Gabriel", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 714},
  {"id": "pu-puc-minas-si-belo-horizonte-sao-gabriel-noturno-100", "sigla": "PUC Minas", "curso": "si", "campus": "São Gabriel", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 733},
  {"id": "pu-puc-minas-si-belo-horizonte-barreiro-noturno-100", "sigla": "PUC Minas", "curso": "si", "campus": "Barreiro", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 720, "ano": 2025},
  {"id": "pu-puc-minas-si-belo-horizonte-sao-gabriel-matutino-100", "sigla": "PUC Minas", "curso": "si", "campus": "São Gabriel", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 719},
  {"id": "pu-puc-minas-software-belo-horizonte-lourdes-noturno-100", "sigla": "PUC Minas", "curso": "software", "campus": "Lourdes", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Noturno", "bolsa": 100, "corte": 726},
  {"id": "pu-puc-minas-software-belo-horizonte-coracao-eucaristico-matutino-100", "sigla": "PUC Minas", "curso": "software", "campus": "Coração Eucarístico", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 714, "ano": 2025},
  {"id": "pu-puc-minas-software-belo-horizonte-lourdes-matutino-100", "sigla": "PUC Minas", "curso": "software", "campus": "Lourdes", "cidade": "Belo Horizonte", "uf": "MG", "turno": "Matutino", "bolsa": 100, "corte": 697},
  {"id": "pu-puc-campinas-eng-computacao-campinas-sede-integral-100", "sigla": "PUC-Campinas", "curso": "eng-computacao", "campus": "Sede", "cidade": "Campinas", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 680, "ano": 2025},
  {"id": "pu-puc-campinas-mecanica-campinas-sede-integral-100", "sigla": "PUC-Campinas", "curso": "mecanica", "campus": "Sede", "cidade": "Campinas", "uf": "SP", "turno": "Integral", "bolsa": 100, "corte": 668, "ano": 2025},
  {"id": "pu-puc-campinas-si-campinas-sede-noturno-100", "sigla": "PUC-Campinas", "curso": "si", "campus": "Sede", "cidade": "Campinas", "uf": "SP", "turno": "Noturno", "bolsa": 100, "corte": 681},
  {"id": "pu-puc-campinas-software-campinas-sede-matutino-100", "sigla": "PUC-Campinas", "curso": "software", "campus": "Sede", "cidade": "Campinas", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 697},
  {"id": "pu-puc-rio-eng-computacao-rio-de-janeiro-gavea-integral-100", "sigla": "PUC-Rio", "curso": "eng-computacao", "campus": "Gávea", "cidade": "Rio de Janeiro", "uf": "RJ", "turno": "Integral", "bolsa": 100, "corte": 727},
  {"id": "pu-puc-sp-cc-sao-paulo-consolacao-matutino-100", "sigla": "PUC-SP", "curso": "cc", "campus": "Consolação", "cidade": "São Paulo", "uf": "SP", "turno": "Matutino", "bolsa": 100, "corte": 693, "ano": 2025},
  {"id": "pu-pucpr-cc-curitiba--matutino-100", "sigla": "PUCPR", "curso": "cc", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 100, "corte": 700},
  {"id": "pu-pucpr-cc-curitiba--noturno-100", "sigla": "PUCPR", "curso": "cc", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 100, "corte": 694, "ano": 2025},
  {"id": "pu-pucpr-cc-curitiba--noturno-50", "sigla": "PUCPR", "curso": "cc", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 50, "corte": 630},
  {"id": "pu-pucpr-mecanica-curitiba--noturno-100", "sigla": "PUCPR", "curso": "mecanica", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 100, "corte": 709},
  {"id": "pu-pucpr-mecanica-curitiba--matutino-100", "sigla": "PUCPR", "curso": "mecanica", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 100, "corte": 684},
  {"id": "pu-pucpr-mecanica-curitiba--matutino-50", "sigla": "PUCPR", "curso": "mecanica", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 50, "corte": 643},
  {"id": "pu-pucpr-software-curitiba--noturno-100", "sigla": "PUCPR", "curso": "software", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 100, "corte": 682},
  {"id": "pu-pucpr-software-curitiba--matutino-100", "sigla": "PUCPR", "curso": "software", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 100, "corte": 676, "ano": 2025},
  {"id": "pu-pucpr-software-curitiba--noturno-50", "sigla": "PUCPR", "curso": "software", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Noturno", "bolsa": 50, "corte": 630},
  {"id": "pu-pucpr-software-curitiba--matutino-50", "sigla": "PUCPR", "curso": "software", "campus": "", "cidade": "Curitiba", "uf": "PR", "turno": "Matutino", "bolsa": 50, "corte": 611, "ano": 2025},
  {"id": "pu-pucrs-cc-porto-alegre--integral-100", "sigla": "PUCRS", "curso": "cc", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Integral", "bolsa": 100, "corte": 726, "ano": 2025},
  {"id": "pu-pucrs-eng-computacao-porto-alegre--integral-100", "sigla": "PUCRS", "curso": "eng-computacao", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Integral", "bolsa": 100, "corte": 763},
  {"id": "pu-pucrs-mecanica-porto-alegre--noturno-100", "sigla": "PUCRS", "curso": "mecanica", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Noturno", "bolsa": 100, "corte": 680, "ano": 2025},
  {"id": "pu-pucrs-si-porto-alegre--noturno-100", "sigla": "PUCRS", "curso": "si", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Noturno", "bolsa": 100, "corte": 651},
  {"id": "pu-pucrs-software-porto-alegre--noturno-100", "sigla": "PUCRS", "curso": "software", "campus": "", "cidade": "Porto Alegre", "uf": "RS", "turno": "Noturno", "bolsa": 100, "corte": 694},
];
