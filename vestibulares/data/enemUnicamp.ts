/**
 * Enem-Unicamp: "nota padronizada da última pessoa matriculada" nos cursos de
 * engenharia e tecnologia, por segmento. Fonte oficial: Comvest/Unicamp,
 * páginas "Nota dos últimos matriculados – Enem Unicamp" de 2024, 2025 e 2026.
 * A nota padronizada usa a fórmula da Unicamp (pesos por curso), então a
 * comparação com a sua média é aproximada.
 * Valores: [Escola pública, PPI + escola pública]; null = sem matriculado no segmento.
 * Pesos (ordem LC, CH, CN, MT, RED) e notas mínimas: Manual do Ingresso Enem-Unicamp 2027, p. 12–14.
 * Inteligência Artificial e Ciência de Dados é curso novo em 2027 (sem histórico).
 */
export const FONTE_ENEM_UNICAMP = "https://www.comvest.unicamp.br/ingresso-2026/enem-2026/nota-das-ultimas-pessoas-matriculadas-enem-unicamp-2026/";
export const MANUAL_ENEM_UNICAMP = "https://www.comvest.unicamp.br/wp-content/uploads/2026/10/Manual-Enem-Unicamp-2027.pdf";
export const ANOS_ENEM_UNICAMP = [2024, 2025, 2026] as const;
export const ENEM_UNICAMP: { curso: string; notas: Record<number, [number | null, number | null]>; pesos: number[]; minimos: string }[] = [
  { curso: "Ciência da Computação (Noturno)", notas: { 2024: [738.4, 692.8], 2025: [740.9, 703.4], 2026: [746.0, 698.8] }, pesos: [2, 1, 3, 4, 1], minimos: "LC=550, MT=600, CN=550, CH=500, RED=500" },
  { curso: "Eng. Física / Física / Matemática / Mat. Aplicada e Computacional (Integral)", notas: { 2024: [672.1, 578.8], 2025: [671.6, 599.2], 2026: [663.8, 593.9] }, pesos: [1, 0, 1, 1, 0], minimos: "LC+MT+CN+CH ≥ 2000" },
  { curso: "Engenharia Agrícola (Integral)", notas: { 2024: [599.4, 396.0], 2025: [568.7, 522.3], 2026: [622.1, 467.3] }, pesos: [1, 1, 2, 2, 1], minimos: "todas ≥ 450" },
  { curso: "Engenharia Ambiental (Noturno)", notas: { 2024: [599.0, 521.6], 2025: [524.6, 522.2], 2026: [603.8, 543.0] }, pesos: [2, 1, 2, 3, 1], minimos: "todas ≥ 500" },
  { curso: "Engenharia Civil (Integral)", notas: { 2024: [707.5, 588.7], 2025: [660.0, 594.7], 2026: [663.8, 598.4] }, pesos: [1.5, 1, 1.5, 2, 1], minimos: "todas ≥ 450" },
  { curso: "Engenharia Elétrica (Integral)", notas: { 2024: [676.3, 639.6], 2025: [690.6, 626.1], 2026: [728.6, 648.4] }, pesos: [2, 1, 3, 4, 1], minimos: "LC=550, MT=600, CN=550, CH=500, RED=500" },
  { curso: "Engenharia Elétrica (Noturno)", notas: { 2024: [649.2, 587.0], 2025: [682.1, 627.8], 2026: [691.3, 669.6] }, pesos: [2, 1, 3, 4, 1], minimos: "LC=550, MT=600, CN=550, CH=500, RED=500" },
  { curso: "Engenharia Mecânica (Integral)", notas: { 2024: [677.7, 637.6], 2025: [693.8, 631.1], 2026: [698.9, 637.4] }, pesos: [2, 1, 3, 4, 0], minimos: "LC=550, MT=650, CN=600, CH=550, RED=550" },
  { curso: "Engenharia Química (Integral)", notas: { 2024: [667.3, 590.3], 2025: [678.8, 632.7], 2026: [711.9, 644.4] }, pesos: [2, 1, 3, 4, 1], minimos: "LC=550, MT=650, CN=600, CH=550, RED=600" },
  { curso: "Engenharia Química (Noturno)", notas: { 2024: [671.9, 595.8], 2025: [665.9, 641.1], 2026: [689.0, 626.1] }, pesos: [2, 1, 3, 4, 1], minimos: "LC=550, MT=650, CN=600, CH=550, RED=600" },
  { curso: "Engenharia de Alimentos (Integral)", notas: { 2024: [597.8, 562.2], 2025: [609.5, 557.7], 2026: [585.7, 538.6] }, pesos: [1, 1, 3, 3, 2], minimos: "LC=500, MT=550, CN=500, CH=500, RED=500" },
  { curso: "Engenharia de Alimentos (Noturno)", notas: { 2024: [617.3, 555.3], 2025: [614.9, 597.0], 2026: [625.8, 546.7] }, pesos: [1, 1, 3, 3, 2], minimos: "LC=500, MT=550, CN=500, CH=500, RED=500" },
  { curso: "Engenharia de Computação (Integral)", notas: { 2024: [738.9, 663.3], 2025: [728.6, 662.4], 2026: [748.1, 673.7] }, pesos: [2, 1, 3, 4, 1], minimos: "LC=550, MT=600, CN=550, CH=500, RED=500" },
  { curso: "Engenharia de Controle e Automação (Noturno)", notas: { 2024: [678.6, 657.7], 2025: [696.6, 636.8], 2026: [704.1, 659.1] }, pesos: [2, 1, 3, 4, 0], minimos: "LC=550, MT=650, CN=600, CH=550, RED=550" },
  { curso: "Engenharia de Manufatura (Integral)", notas: { 2024: [537.4, 553.3], 2025: [550.3, null], 2026: [550.7, null] }, pesos: [1, 1, 2, 3, 2], minimos: "LC=500, MT=600, CN=500, CH=500, RED=500" },
  { curso: "Engenharia de Produção (Integral)", notas: { 2024: [632.3, 572.3], 2025: [628.0, 595.4], 2026: [634.4, 539.2] }, pesos: [1, 1, 2, 3, 2], minimos: "LC=500, MT=600, CN=500, CH=500, RED=500" },
  { curso: "Engenharia de Telecomunicações (Integral)", notas: { 2024: [482.3, 483.8], 2025: [531.4, 481.9], 2026: [526.3, 418.9] }, pesos: [1, 1, 1, 1, 1], minimos: "todas ≥ 450" },
  { curso: "Engenharia de Transportes (Noturno)", notas: { 2024: [450.0, 437.2], 2025: [473.7, 615.5], 2026: [409.8, 515.1] }, pesos: [2, 1, 2, 3, 3], minimos: "MT=450, CN=350, RED=450" },
  { curso: "Sistemas de Informação (Integral)", notas: { 2024: [654.2, 616.1], 2025: [647.9, 597.1], 2026: [648.6, 545.1] }, pesos: [1, 1, 1, 1, 1], minimos: "MT=500, RED=500" },
  { curso: "Tecnologia em Análise e Desenvolvimento de Sistemas (Noturno)", notas: { 2024: [643.7, 581.0], 2025: [649.5, 589.1], 2026: [628.3, 558.4] }, pesos: [1, 1, 1, 1, 1], minimos: "MT=500, RED=500" },
  { curso: "Inteligência Artificial e Ciência de Dados (Integral)", notas: {}, pesos: [2, 1, 3, 4, 1], minimos: "LC=550, MT=600, CN=550, CH=500, RED=500" },
];
