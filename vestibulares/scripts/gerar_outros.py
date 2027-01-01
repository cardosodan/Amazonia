"""Gera public/data/outros-cursos.json: a nota de corte mais recente de TODOS os
cursos (ampla concorrência), para a página "Outros cursos".

  - Sisu: os mesmos relatórios oficiais do MEC usados por gerar_sisu.py.
  - USP: PDFs oficiais da Fuvest em .cache/usp (chamada3.pdf, e chamada1.pdf
    quando ninguém foi chamado na 3ª) e os pesos do Anexo II da resolução do
    Enem-USP 2027 (resolucao27.pdf).

O site tira desta lista os cursos que já aparecem nas outras páginas.
Uso:  python3 scripts/gerar_outros.py   (precisa do pdftotext)
"""
import datetime as dt
import json
import os
import re
import subprocess

import gerar_sisu as g

USP = os.path.join(g.AQUI, "..", ".cache", "usp")
SAIDA = os.path.join(g.AQUI, "..", "public", "data", "outros-cursos.json")
ANO = 2026


def sisu() -> list[dict]:
    cursos: dict[tuple, dict] = {}
    for r in g.linhas(os.path.join(g.CACHE, f"{ANO}_notas.xlsx")):
        if not g.eh_ampla(r.get("TIPO_CONCORRENCIA"), r.get("DS_MOD_CONCORRENCIA")) or g.excluida(r.get("SG_IES"), r.get("NO_IES")):
            continue
        corte = g.num(r.get("NU_NOTACORTE"))
        if not corte or corte <= 0:
            continue
        cid = g.inteiro(r.get("CO_IES_CURSO"))
        turno, campus = str(r.get("DS_TURNO") or "").strip(), g.titulo(r.get("NO_CAMPUS"))
        c = cursos.setdefault((cid, turno, campus), {
            "cod": cid, "ies": str(r.get("SG_IES") or "").strip(), "iesNome": g.titulo(r.get("NO_IES")),
            "curso": g.titulo(r.get("NO_CURSO")), "grau": str(r.get("DS_GRAU") or "").strip(), "turno": turno,
            "cidade": str(r.get("NO_MUNICIPIO_CAMPUS") or "").strip(), "uf": str(r.get("SG_UF_CAMPUS") or "").strip(),
            "corte": corte, "vagas": 0,
        })
        c["corte"] = min(c["corte"], corte)
        c["vagas"] += g.inteiro(r.get("QT_VAGAS_CONCORRENCIA"))
    pesos: dict[int, tuple] = {}
    for r in g.linhas(os.path.join(g.CACHE, f"{ANO}_vagas.xlsx")):
        cid = g.inteiro(r.get("CO_IES_CURSO"))
        if cid in pesos:
            continue
        n = lambda *ks: next((g.num(r[k]) or 0 for k in ks if k in r), 0)  # noqa: E731
        p = [n("PESO_LINGUAGENS"), n("PESO_CIENCIAS_HUMANAS"), n("PESO_CIENCIAS_NATUREZA"), n("PESO_MATEMATICA"), n("PESO_REDACAO")]
        mn = [
            n("NOTA_MINIMA_LINGUAGENS"), n("NOTA_MINIMA_CIENCIAS_HUMANAS"), n("NOTA_MINIMA_CIENCIAS_NATUREZA"), n("NOTA_MINIMA_MATEMATICA"),
            n("NOTA_MINIMA_REDACAO", "NOTA_MÍNIMA_REDACAO"), n("NU_MEDIA_MINIMA_ENEM"),
        ]
        pesos[cid] = ([round(x, 2) for x in p], [round(x) if x >= 1 else 0 for x in mn])
    saida, sem = [], 0
    for c in cursos.values():
        pw = pesos.get(c.pop("cod"))
        if not pw or not sum(pw[0]):
            sem += 1  # sem peso não dá para calcular a nota
            continue
        saida.append({**c, "corte": round(c["corte"], 2), "pesos": pw[0], "min": pw[1]})
    print(f"Sisu {ANO}: {len(saida)} cursos ({sem} sem pesos, fora)")
    return saida


# ---------------------------------------------------------------- USP
CIDADES = {
    "EACH": "São Paulo", "ECA": "São Paulo", "EE": "São Paulo", "EEFE": "São Paulo", "EEFERP": "Ribeirão Preto", "EEL": "Lorena",
    "EERP": "Ribeirão Preto", "EESC": "São Carlos", "EP": "São Paulo", "ESALQ": "Piracicaba", "FAU": "São Paulo", "FCF": "São Paulo",
    "FCFRP": "Ribeirão Preto", "FD": "São Paulo", "FDRP": "Ribeirão Preto", "FE": "São Paulo", "FEASP": "São Paulo", "FEARP": "Ribeirão Preto",
    "FFCLRP": "Ribeirão Preto", "FFLCH": "São Paulo", "FM": "São Paulo", "FMBRU": "Bauru", "FMRP": "Ribeirão Preto", "FMVZ": "São Paulo",
    "FO": "São Paulo", "FOB": "Bauru", "FORP": "Ribeirão Preto", "FSP": "São Paulo", "FZEA": "Pirassununga", "IAG": "São Paulo",
    "IAU": "São Carlos", "IB": "São Paulo", "ICB": "São Paulo", "ICMC": "São Carlos", "IF": "São Paulo", "IFSC": "São Carlos",
    "IGC": "São Paulo", "IME": "São Paulo", "IO": "São Paulo", "IP": "São Paulo", "IQ": "São Paulo", "IQSC": "São Carlos", "IRI": "São Paulo",
}


def chave(s: str) -> str:
    return re.sub(r"[^A-Z0-9]+", " ", g.norm(s)).strip()


# a resolução e a lista de chamados escrevem estes nomes de jeitos diferentes
IGUAIS = {
    "METEREOLOGIA": "METEOROLOGIA",
    "COMUNICACAO SOCIAL HAB EDITORACAO": "COMUNICACAO SOCIAL HAB EM EDITORACAO",
    "COM SOCIAL HAB PUBLICIDADE E PROPAGANDA": "COMUNICACAO SOCIAL HAB PUBLICIDADE E PROPAGANDA",
    "FACULDADE DE ECONOMIA ADMINISTRACAO CONTABILIDADE E ATUARIA": "FACULDADE DE ECONOMIA ADMINISTRACAO E CONTABILIDADE",
}


def igual(s: str) -> str:
    return IGUAIS.get(chave(s), chave(s))


def texto(nome: str) -> str:
    return subprocess.run(["pdftotext", "-layout", os.path.join(USP, nome), "-"], capture_output=True, text=True, check=True).stdout


def chamada(nome: str) -> dict[str, dict]:
    """código Fuvest -> curso, unidade e ponto final mínimo da ampla concorrência."""
    out = {}
    linhas = texto(nome).split("\n")
    for i, l in enumerate(linhas):
        if "modalidade " not in l:
            continue
        bloco = "\n".join(linhas[i : i + 6])
        cod = re.search(r"código fuvest: (\S+)", bloco).group(1)
        v = re.search(r"pontos finais\s+(\S+)", bloco).group(1)
        # o nome do curso às vezes ocupa duas linhas
        cab = linhas[i - 1].strip()
        if not re.search(r" - \(", cab):
            cab = linhas[i - 2].strip() + " " + cab
        m = re.match(r"(.+?)(?: -)? \(([^()]*(?:Bachar|Licenc)[^()]*)\) - (\S+)$", cab.strip())
        if not m:
            raise SystemExit(f"{nome}: não entendi o curso {cab!r}")
        out[cod] = {
            "curso": m.group(1), "grau": m.group(2), "turno": m.group(3), "unidade": re.split(r"\s{2,}", l.strip())[0],
            "corte": None if v == "-" else float(v.replace(".", "").replace(",", ".")),
        }
    return out


def pesos_usp() -> dict[str, list[dict]]:
    """Anexo II: sigla da unidade -> cursos com pesos e mínimos (ordem LC, CH, CN, MT, RED)."""
    t = texto("resolucao27.pdf")
    linhas = t[t.index("ANEXO II - PESOS E NOTAS") :].split("\n")
    unidades: dict[str, dict] = {}
    atual, prova = None, re.compile(r"(Redação|Ciências da Natureza e suas|Ciências Humanas e suas|Linguagens, Códigos e suas|Matemática e suas|Média Mínima no ENEM)(?: Tecnologias)?\s+([\d,]+)(?:\s+([\d,]+))?\s*$")
    ordem = {"Linguagens": 0, "Ciências Humanas": 1, "Ciências da Natureza": 2, "Matemática": 3, "Redação": 4}
    nomes, p, mn = [], [0.0] * 5, [0.0] * 6
    f = lambda s: float(s.replace(",", "."))  # noqa: E731
    for l in linhas:
        u = re.match(r"\s*(\S.*?) \(([A-Za-z-]+)\)\s*$", l)
        if u and re.match(r"(Escola|Faculdade|Instituto)\b", u.group(1)):
            sig = u.group(2).upper().replace("-", "")
            atual = unidades.setdefault(sig, {"nome": u.group(1), "cursos": []})
            continue
        m = prova.search(l)
        if not m:
            continue
        esq = l[: m.start()].strip()
        if esq:
            nomes.append(esq)
        if m.group(1).startswith("Média"):
            mn[5] = f(m.group(2))
            atual["cursos"].append({"nome": " ".join(nomes), "p": p, "min": [round(x) if x >= 1 else 0 for x in mn]})
            nomes, p, mn = [], [0.0] * 5, [0.0] * 6
        else:
            i = next(v for k, v in ordem.items() if m.group(1).startswith(k))
            p[i], mn[i] = f(m.group(2)), f(m.group(3))
    return unidades


def usp() -> list[dict]:
    c3, c1, unid = chamada("chamada3.pdf"), chamada("chamada1.pdf"), pesos_usp()
    saida, sem = [], []
    for cod, c in c3.items():
        corte, ch = (c["corte"], 3) if c["corte"] else (c1.get(cod, {}).get("corte"), 1)
        if not corte:
            continue
        u = chave(re.sub(r" - .*", "", c["unidade"]))
        siglas = sorted((s for s, x in unid.items() if u == igual(x["nome"])), key=len)
        if not siglas:
            sem.append((c["unidade"], c["curso"], "unidade"))
            continue
        alvo = chave(c["curso"])
        ops = [x for x in unid[siglas[0]]["cursos"] if chave(x["nome"]).startswith("TODOS OS CURSOS") or igual(re.split(r" - (?=integral|matutino|vespertino|noturno|diurno)|\s-\s*$", x["nome"])[0]) == alvo]
        if len(ops) > 1:
            t = [x for x in ops if g.norm(c["turno"]) in g.norm(x["nome"])] or ops
            if len(t) > 1:
                gr = chave(c["grau"]).split()
                t = [x for x in t if set(gr) == {w for w in ("BACHARELADO", "LICENCIATURA") if w in g.norm(x["nome"])}] or t
            ops = t
        if not ops or any(o["p"] != ops[0]["p"] for o in ops):
            sem.append((siglas[0], c["curso"], c["grau"], c["turno"], [o["nome"] for o in ops]))
            continue
        saida.append({
            "ies": "USP", "iesNome": "Universidade de São Paulo", "curso": c["curso"], "grau": c["grau"], "turno": c["turno"],
            "cidade": CIDADES[siglas[0]], "uf": "SP", "corte": corte, "vagas": 0, "pesos": ops[0]["p"], "min": ops[0]["min"], "chamada": ch,
        })
    print(f"USP: {len(saida)} cursos; sem par: {len(sem)}")
    for s in sem:
        print("  ", s)
    return saida


def main() -> None:
    todos = sisu() + usp()
    lista = {k: sorted({c[k] for c in todos}) for k in ("curso", "grau", "turno", "cidade")}
    ies = sorted({(c["ies"], c["iesNome"]) for c in todos})
    pw = sorted({(tuple(c["pesos"]), tuple(c["min"])) for c in todos})
    ix = {k: {v: i for i, v in enumerate(vs)} for k, vs in lista.items()}
    ix_ies, ix_pw = {v: i for i, v in enumerate(ies)}, {v: i for i, v in enumerate(pw)}
    doc = {
        "geradoEm": dt.date.today().isoformat(), "ano": ANO, **lista, "ies": ies, "pesos": pw,
        # [curso, grau, turno, ies, cidade, uf, pesos, corte, vagas da ampla, chamada da USP (0 = Sisu)]
        "linhas": [
            [ix["curso"][c["curso"]], ix["grau"][c["grau"]], ix["turno"][c["turno"]], ix_ies[(c["ies"], c["iesNome"])], ix["cidade"][c["cidade"]], c["uf"],
             ix_pw[(tuple(c["pesos"]), tuple(c["min"]))], c["corte"], c["vagas"], c.get("chamada", 0)]
            for c in todos
        ],
    }
    with open(SAIDA, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(todos)} cursos -> {SAIDA} ({os.path.getsize(SAIDA) / 1e6:.2f} MB)")


if __name__ == "__main__":
    main()
