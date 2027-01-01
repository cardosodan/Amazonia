"""Cortes do Enem-USP (ampla concorrência) em TODOS os cursos, para o modo azul.

PDFs oficiais da Fuvest em .cache/usp: chamada1.pdf e chamada3.pdf (2026),
chamada7-2025.pdf e resolucao27.pdf (pesos do Anexo II, Enem-USP 2027).
Escreve .cache/usp.json, que scripts/gerar_outros.ts usa. Precisa do pdftotext.
"""
import json
import os
import re
import subprocess

import gerar_sisu as g

USP = os.path.join(g.AQUI, "..", ".cache", "usp")
SAIDA = os.path.join(g.AQUI, "..", ".cache", "usp.json")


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


def main() -> None:
    c3, c1, c25, unid = chamada("chamada3.pdf"), chamada("chamada1.pdf"), chamada("chamada7-2025.pdf"), pesos_usp()
    # os códigos da Fuvest mudam de um ano para o outro: 2025 casa por curso, unidade, grau e turno
    de25 = {(chave(c["curso"]), chave(c["unidade"]), chave(c["grau"]), c["turno"]): c["corte"] for c in c25.values()}
    saida, sem = [], []
    for cod, c in c3.items():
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
                gr = set(chave(c["grau"]).split())
                t = [x for x in t if gr == {w for w in ("BACHARELADO", "LICENCIATURA") if w in g.norm(x["nome"])}] or t
            ops = t
        if not ops or any(o["p"] != ops[0]["p"] for o in ops):
            sem.append((siglas[0], c["curso"], c["grau"], c["turno"], [o["nome"] for o in ops]))
            continue
        saida.append({
            "curso": c["curso"], "grau": c["grau"], "turno": c["turno"], "unidade": re.sub(r" - .*", "", c["unidade"]), "cidade": CIDADES[siglas[0]],
            "pesos": ops[0]["p"], "min": ops[0]["min"], "c1": c1.get(cod, {}).get("corte"), "c3": c["corte"],
            "c25": de25.get((chave(c["curso"]), chave(c["unidade"]), chave(c["grau"]), c["turno"])),
        })
    with open(SAIDA, "w", encoding="utf-8") as f:
        json.dump(saida, f, ensure_ascii=False)
    print(f"USP: {len(saida)} cursos, {sum(x['c25'] is not None for x in saida)} com 2025; sem par: {sem}")


if __name__ == "__main__":
    main()
