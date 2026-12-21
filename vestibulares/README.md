# Rumo 2027 · Central de vestibulares (engenharia e tecnologia)

Site pessoal (e aberto para quem quiser usar) para organizar vestibulares fora de Manaus, com foco **só em engenharias e cursos de tecnologia**.

## Páginas

- **Painel**: contagem para o Enem, inscrições abertas agora, prazos, tarefas.
- **Inscrições**: um quadro por faculdade ou programa, com selo *Pública*, *Bolsa* ou *Particular*, situação (aberta / abre em X dias / encerrada), janelas por ciclo (confirmada ou estimada) e link oficial. Inclui vagas olímpicas (USP, Unicamp, Unesp, UFCG), Enem-USP e Enem-Unicamp.
- **Notas por acertos**: em qualquer simulador dá para digitar a nota oficial ou quantas questões acertou em cada área. O site estima a nota pela TRI (mediana de quem teve os mesmos acertos) e mostra a faixa típica.
- **Onde eu passo**: sua nota contra os cortes oficiais do Sisu em ~29 públicas de ponta (ou todas), contra o Enem-Unicamp (2024–2026, pesos do manual 2027) e o ProUni nas particulares top.
- **Vestibulares**, **Calendário** (exporta .ics), **Sisu & notas de corte**, **ProUni & Fies**, **Faculdades**, **Simulados**, **Custos & viagens**, **Ajustes**.

Os dados pessoais ficam só no `localStorage` do navegador (com backup em JSON em Ajustes).

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # exportação estática em out/
```

Para publicar numa subpasta (ex.: GitHub Pages), defina `NEXT_PUBLIC_BASE_PATH=/caminho` no build.

## Dados

| Dado | Fonte | Como atualizar |
|---|---|---|
| Notas de corte, vagas, inscritos, pesos e mínimos do Sisu 2019–2026 | Relatórios oficiais do MEC (índice `sisu.mec.gov.br/static/pdf/json_arquivos.json`) | `python3 scripts/baixar_sisu.py && python3 scripts/gerar_sisu.py` (gera `public/data/sisu-tech.json`) |
| Nota da última pessoa matriculada no Enem-Unicamp 2024–2026 e pesos 2027 | Comvest/Unicamp (páginas oficiais e Manual Enem-Unicamp 2027) | `data/enemUnicamp.ts` |
| Nota estimada por número de acertos (0–45) em cada área | Notas oficiais de todos os presentes no Enem 2020–2025 (microdados do Inep), agrupadas pelo projeto [Meu ENEM](https://github.com/Abuhlaurent/meu-enem) (MIT) | `python3 scripts/gerar_acertos.py <meu-enem>/resultados` (gera `data/acertosTri.ts`) |
| Calendários e taxas | Editais e notícias; o que não saiu em edital fica marcado como **estimado** | `data/exames.ts` |

O repositório [maiakanegae/sisu-data](https://github.com/maiakanegae/sisu-data) (MIT) serviu de referência para encontrar os relatórios oficiais do Sisu.

Sempre confirme datas, taxas e regras nos editais oficiais.
