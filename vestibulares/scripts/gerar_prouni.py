#!/usr/bin/env python3
"""
Atualiza data/prouniCortes.ts com os cortes oficiais do ProUni, direto do painel público do MEC.

Uso: python3 -I scripts/gerar_prouni.py

O painel (PAINEL, abaixo) é o que a Busca Avançada do MEC abre. O script faz a mesma
consulta que a página faz ao mostrar a tabela. Só atualiza os cursos que já estão em
data/prouniCortes.ts; os outros das mesmas faculdades ele lista no fim, sem incluir.
Para incluir um, ponha a linha dele lá com "corte": null e rode de novo.

Só vale a ampla concorrência em cursos presenciais. O 450 é a nota mínima do ProUni e
aparece no painel até em Medicina, então não conta como corte: nesse caso entra a
edição seguinte da lista EDICOES.
"""
import json, pathlib, re, statistics, unicodedata, urllib.request

CHAVE = "663c9f63-1c45-40a3-844e-14e7304e3780"  # id público do relatório, vem no próprio link
PAINEL = "https://app.powerbi.com/view?r=eyJrIjoiNjYzYzlmNjMtMWM0NS00MGEzLTg0NGUtMTRlNzMwNGUzNzgwIiwidCI6ImI4YzI1OTMyLTVlNzYtNGIyYi05YzUzLWQ0MTc0NWU5YzkyZCJ9&pageName=770a9251f6f1a310fafc"
API = "https://wabi-brazil-south-d-primary-api.analysis.windows.net/public/reports/querydata?synchronous=true"
MODELO = 651913
MINIMA = 450

# A primeira é a que o site mostra; as outras entram, nesta ordem, quando falta corte nela.
EDICOES = ["1-2026", "1-2025", "2-2026", "2-2025"]

CURSOS = {
    "ENGENHARIA DE COMPUTAÇÃO": "eng-computacao", "ENGENHARIA DA COMPUTAÇÃO": "eng-computacao", "ENGENHARIA DE SOFTWARE": "software",
    "CIÊNCIA DA COMPUTAÇÃO": "cc", "CIÊNCIAS DA COMPUTAÇÃO": "cc", "SISTEMAS DE INFORMAÇÃO": "si", "ENGENHARIA MECÂNICA": "mecanica",
    "INTELIGÊNCIA ARTIFICIAL": "ia",  # tecnólogo, só na FAAP
}
# Trecho do nome no painel -> sigla no site
SIGLAS = {
    "PRESBITERIANA MACKENZIE": "Mackenzie", "INACIANA": "FEI", "ARMANDO ALVARES PENTEADO": "FAAP", "FIAP - CENTRO": "FIAP", "IBMEC": "Ibmec", "MAUÁ DE TECNOLOGIA": "Mauá",
    "CATÓLICA DE SÃO PAULO": "PUC-SP", "CATÓLICA DE CAMPINAS": "PUC-Campinas", "CATÓLICA DO RIO DE JANEIRO": "PUC-Rio",
    "CATÓLICA DE MINAS GERAIS": "PUC Minas", "CATÓLICA DO RIO GRANDE DO SUL": "PUCRS", "CATÓLICA DO PARANÁ": "PUCPR",
}
A_DISTANCIA = {"EAD", "SEMIPRESENCIAL", "CURSO A DISTÂNCIA"}
COLUNAS = ["NOME_IES", "NOME_CAMPUS", "Selecione Município", "Selecione UF", "Selecione Curso", "TURNO", "TIPO_BOLSA", "TIPO_COTA", "NOTA_CORTE", "CODIGO_CURSO"]


def consulta(colunas, filtros):
    """Lê a tabela do painel e desfaz a compactação do Power BI (dicionários e valores repetidos)."""
    col = lambda p: {"Column": {"Expression": {"SourceRef": {"Source": "d"}}, "Property": p}}
    q = {
        "Version": 2, "From": [{"Name": "d", "Entity": "Dados Painel PROUNI", "Type": 0}],
        "Select": [{**col(p), "Name": f"d.{p}"} for p in colunas],
        "Where": [{"Condition": {"In": {"Expressions": [col(k)], "Values": [[{"Literal": {"Value": "'" + v.replace("'", "''") + "'"}}] for v in vs]}}} for k, vs in filtros.items()],
        "OrderBy": [{"Direction": 1, "Expression": col(colunas[0])}],
    }
    linhas, seguinte = [], None
    while True:
        janela = {"Count": 30000, **({"RestartTokens": seguinte} if seguinte else {})}
        binding = {"Primary": {"Groupings": [{"Projections": list(range(len(colunas)))}]}, "DataReduction": {"DataVolume": 6, "Primary": {"Window": janela}}, "Version": 1}
        corpo = {"version": "1.0.0", "queries": [{"Query": {"Commands": [{"SemanticQueryDataShapeCommand": {"Query": q, "Binding": binding}}]}, "QueryId": ""}], "cancelQueries": [], "modelId": MODELO}
        r = urllib.request.Request(API, json.dumps(corpo).encode(), {"Content-Type": "application/json", "X-PowerBI-ResourceKey": CHAVE})
        ds = json.load(urllib.request.urlopen(r, timeout=50))["results"][0]["result"]["data"]["dsr"]["DS"][0]
        dic, antes, esquema = ds.get("ValueDicts", {}), [], None
        for x in ds["PH"][0]["DM0"]:
            esquema = x.get("S", esquema)
            valores, repete, nulo, linha = iter(x.get("C", [])), x.get("R", 0), x.get("Ø", 0), []
            for i, s in enumerate(esquema):
                if nulo >> i & 1: linha.append(None)
                elif repete >> i & 1: linha.append(antes[i])
                else:
                    v = x[s["N"]] if s["N"] in x else next(valores)
                    linha.append(dic[s["DN"]][v] if "DN" in s and isinstance(v, int) else v)
            antes = linha
            linhas.append(linha)
        seguinte = ds.get("RT")
        if not seguinte: return linhas


def simples(s):
    return unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()


def sigla(ies):
    return next((v for k, v in SIGLAS.items() if k in ies.upper()), None)


# (sigla, curso, cidade, campus, turno, bolsa) -> {edição: {"AMP" | "PPI": maior corte}}
cortes = {}
for ed in EDICOES:
    nomes = [n for (n,) in consulta(["Selecione Curso"], {"Selecione Edição": [ed]}) if n and n.upper() in CURSOS]
    for ies, camp, cid, uf, curso, turno, bolsa, cota, nota, _ in consulta(COLUNAS, {"Selecione Edição": [ed], "Selecione Curso": nomes, "Selecione UF": ["SP", "RJ", "MG", "PR", "RS"]}):
        s = sigla(ies)
        if not s or turno.upper() in A_DISTANCIA or cota == "PCD": continue
        if (CURSOS[curso.upper()] == "ia") != (s == "FAAP"): continue
        k = (s, CURSOS[curso.upper()], simples(cid), simples(camp), simples(turno), 50 if "PARCIAL" in bolsa.upper() else 100)
        e = cortes.setdefault(k, {}).setdefault(ed, {})
        # dois códigos para o mesmo curso e turno: fica o corte mais alto
        if nota is not None and float(nota) > MINIMA: e[cota] = max(e.get(cota, 0), float(nota))

subidas = {}
for ed in EDICOES[1:]:
    d = [e[EDICOES[0]]["AMP"] - e[ed]["AMP"] for k, e in cortes.items() if k[1] != "ia" and "AMP" in e.get(EDICOES[0], {}) and "AMP" in e.get(ed, {})]
    subidas[ed] = round(statistics.median(d)), len(d)

bonita = lambda ed: "/".join(reversed(ed.split("-")))
saida = pathlib.Path(__file__).resolve().parent.parent / "data" / "prouniCortes.ts"
itens = [json.loads(l.strip().rstrip(",")) for l in saida.read_text(encoding="utf8").splitlines() if l.startswith('  {"id"')]
usados = set()
for x in itens:
    ks = [k for k in cortes if k[:3] == (x["sigla"], x["curso"], simples(x["cidade"])) and k[4:] == (simples(x["turno"]), x["bolsa"]) and simples(x["campus"]) in k[3]]
    assert len(ks) == 1, (x["id"], ks)
    usados.add(ks[0])
    eds = cortes[ks[0]]
    for c in ("edicao", "ausente", "cota", "corte"): x.pop(c, None)
    ed = next((e for e in EDICOES if "AMP" in eds.get(e, {})), None)
    x["corte"] = eds[ed]["AMP"] if ed else None
    if ed and ed != EDICOES[0]:
        x["edicao"] = bonita(ed)
        if EDICOES[0] not in eds: x["ausente"] = True
        cota = eds.get(EDICOES[0], {}).get("PPI", 0)
        if cota > x["corte"] + subidas[ed][0]: x["cota"] = cota

itens.sort(key=lambda x: (x["sigla"], x["curso"], -(x["corte"] or 0), x["id"]))
atual = bonita(EDICOES[0])
saida.write_text(f'''/**
 * Cortes oficiais do ProUni {atual} na ampla concorrência, nas particulares do site (só presenciais),
 * tirados do painel público do MEC. `corte: null` = o MEC não mostra corte em nenhuma edição recente.
 * Gerado por scripts/gerar_prouni.py, que explica como incluir um curso.
 */
export const EDICAO_PROUNI = "{atual}";
export const FONTE_PROUNI = "{PAINEL}";

export interface CorteProuni {{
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
  /** Edição do corte, só quando não é a {atual} (nela o painel mostra 450, a nota mínima, ou o curso não estava). */
  edicao?: keyof typeof SUBIDAS_PROUNI;
  /** O curso nem apareceu no ProUni {atual}: pode não abrir de novo no começo do ano. */
  ausente?: boolean;
  /** Corte da cota (PPI) em {atual}, só quando já passou da estimativa da ampla. */
  cota?: number;
}}

/** Quantos pontos os cortes da ampla de {atual} ficaram acima dos de cada edição, nestas faculdades (mediana). */
export const SUBIDAS_PROUNI = {{
''' + "".join(f'  "{bonita(e)}": {v}, // {n} cursos\n' for e, (v, n) in subidas.items()) + '''} as const;

export const CORTES_PROUNI: CorteProuni[] = [
''' + "".join("  " + json.dumps(x, ensure_ascii=False) + ",\n" for x in itens) + "];\n", encoding="utf8")
print(len(itens), "cursos; subidas", subidas)
print("De outra edição:", [(x["id"], x["edicao"], x["corte"], x.get("cota")) for x in itens if "edicao" in x])
print("Sem corte:", [x["id"] for x in itens if x["corte"] is None])
print("Fora do site:")
for k in sorted(set(cortes) - usados): print(" ", *k, {bonita(e): v.get("AMP") for e, v in cortes[k].items()})
