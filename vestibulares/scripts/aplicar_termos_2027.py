"""Atualiza public/data/sisu-tech.json com os Termos de Adesão ao Sisu 2027.

Enquanto o MEC não publica a planilha "Vagas ofertadas" de 2027, os pesos, as
notas mínimas e as vagas vêm do termo (PDF) que cada universidade divulga. O
"Código" do curso no termo é o mesmo CO_IES_CURSO da base.

Uso:  python3 scripts/aplicar_termos_2027.py PASTA_COM_PDFS
Rode depois de gerar_sisu.py. Precisa do pdftotext (poppler).
"""
import collections
import glob
import json
import os
import re
import subprocess
import sys
import unicodedata

BASE = os.environ.get("SISU_SAIDA") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "data", "sisu-tech.json")
# gerar_sisu.py soma este valor ao código quando o curso tem mais de um turno ou polo.
SEPARA = 1_000_000_000
PAR = re.compile(r"(\d{1,2},\d{2})\s+(\d{1,4},\d{2})\s*$")


# Cursos do site que estreiam no Sisu em 2027 (código e-MEC → dados que o termo traz por extenso).
NOVOS = {
    112891: {
        "ies": "UNB", "iesNome": "Universidade de Brasília", "cat": "Pública Federal", "campus": "Campus UnB Gama (FCTE)",
        "cidade": "Brasília", "uf": "DF", "reg": "Centro_Oeste", "curso": "Engenharia de Software", "grau": "Bacharelado",
        "turno": "Integral", "area": "software", "semestres": 10,
    },
    1750906: {
        "ies": "UFC", "iesNome": "Universidade Federal do Ceará", "cat": "Pública Federal", "campus": "Campus da UFC em Russas",
        "cidade": "Russas", "uf": "CE", "reg": "Nordeste", "curso": "Engenharia de Computação", "grau": "Bacharelado",
        "turno": "Integral", "area": "computacao", "semestres": 10,
    },
    1750642: {
        "ies": "UFRJ", "iesNome": "Universidade Federal do Rio de Janeiro", "cat": "Pública Federal", "campus": "Centro Multidisciplinar de Macaé",
        "cidade": "Macaé", "uf": "RJ", "reg": "Sudeste", "curso": "Engenharia de Software", "grau": "Bacharelado",
        "turno": "Integral", "area": "software", "semestres": 10,
    },
    1750681: {
        "ies": "UFCG", "iesNome": "Universidade Federal de Campina Grande", "cat": "Pública Federal", "campus": "Campus de Pombal",
        "cidade": "Pombal", "uf": "PB", "reg": "Nordeste", "curso": "Ciência da Computação", "grau": "Bacharelado",
        "turno": "Noturno", "area": "computacao", "semestres": 9,
    },
}
NOVOS[1712096] = {
    "ies": "UFMT", "iesNome": "Universidade Federal de Mato Grosso", "cat": "Pública Federal", "campus": "Campus Universitário de Lucas do Rio Verde",
    "cidade": "Lucas do Rio Verde", "uf": "MT", "reg": "Centro_Oeste", "curso": "Engenharia de Software", "grau": "Bacharelado",
    "turno": "Noturno", "area": "software", "semestres": 8,
}
# UFLA, câmpus Paraíso: três engenharias novas, com as mesmas características.
for _cod, _curso, _area, _turno in (
    (1637306, "Engenharia de Produção", "mecanica", "Integral"),
    (1637309, "Engenharia de Software", "software", "Integral"),
    (1637302, "Engenharia Elétrica", "eletrica", "Integral"),
):
    NOVOS[_cod] = {
        "ies": "UFLA", "iesNome": "Universidade Federal de Lavras", "cat": "Pública Federal", "campus": "UFLA Campus Paraíso",
        "cidade": "São Sebastião do Paraíso", "uf": "MG", "reg": "Sudeste", "curso": _curso, "grau": "Bacharelado",
        "turno": _turno, "area": _area, "semestres": 10,
    }


def br(s: str) -> float:
    return float(s.replace(".", "").replace(",", "."))


def simples(s: str) -> str:
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def soma(partes: list[dict]) -> dict:
    """Junta as vagas de várias ofertas do mesmo código."""
    if any(p["pesos"] != partes[0]["pesos"] for p in partes):
        raise SystemExit(f"{partes[0]['curso']}: pesos diferentes no mesmo código")
    v = [None if all(p["v"][i] is None for p in partes) else sum(p["v"][i] or 0 for p in partes) for i in range(4)]
    return {**partes[0], "v": v}


def casar(ofertas: list[dict], partes: list[dict]) -> list[tuple[dict, dict | None]]:
    """Liga cada oferta da base (turno e câmpus) à do termo. None: não está no termo."""
    if len(ofertas) == 1:
        iguais = [p for p in partes if p["turno"] == ofertas[0]["turno"]]
        if len(partes) > 1 and len(iguais) != 1:
            print("  atenção: ofertas somadas", ofertas[0]["ies"], ofertas[0]["curso"], ofertas[0]["turno"], [p["turno"] for p in partes])
        return [(ofertas[0], iguais[0] if len(iguais) == 1 else soma(partes))]
    livres, pares, sobra = list(partes), [], []
    por_campus = len({o["turno"] for o in ofertas}) == 1
    for o in ofertas:
        p = next((p for p in livres if (simples(p["local"])[:20] == simples(o["campus"])[:20] if por_campus else p["turno"] == o["turno"])), None)
        if p:
            livres.remove(p)
            pares.append((o, p))
        else:
            sobra.append(o)
    # sobrou um de cada lado: é o mesmo curso com o turno escrito de outro jeito
    if len(sobra) == 1 and len(livres) == 1 and not por_campus:
        pares.append((sobra.pop(), livres.pop()))
    if livres:
        print("  atenção: ofertas do termo sem par", ofertas[0]["ies"], ofertas[0]["curso"], [(p["turno"], p["local"]) for p in livres])
    return pares + [(o, None) for o in sobra]


def ler(pdf: str) -> tuple[str, dict[int, list[dict]]]:
    texto = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True, check=True).stdout
    if not re.search(r"Edição de 2027", texto):
        raise SystemExit(f"{pdf}: não é um termo de 2027")
    sigla = re.search(r"Sigla:\s*(\S+)", texto).group(1)
    out: dict[int, list[dict]] = {}
    linhas_lidas = 0
    # o nome pode ocupar várias linhas; o que confirma o começo é o código repetido
    inicios = list(re.finditer(r"(?m)^\s*(\d+) - (.*)\n(?:.*\n){0,16}?\s*Código: \1\b", texto))
    anunciados = int(re.search(r"(\d+) cursos participantes", texto).group(1))
    for i, ini in enumerate(inicios):
        b = texto[ini.start() : inicios[i + 1].start() if i + 1 < len(inicios) else len(texto)]
        cod, nome = int(ini.group(1)), ini.group(2).strip()
        corpo = b.split("PERCENTUAIS")[0]
        pares = [m.groups() for m in (PAR.search(l) for l in corpo.split("\n")) if m]
        if len(pares) != 5:
            raise SystemExit(f"{sigla} {cod} {nome}: esperava 5 pesos, achei {len(pares)}")
        # ordem no termo: Redação, Natureza, Humanas, Linguagens, Matemática
        red, nat, hum, lin, mat = [(br(p), br(m)) for p, m in pares]
        media = re.search(r"(?m)^.*\s-\s+(\d{1,4},\d{2})\s*$", corpo)
        ordem = [lin, hum, nat, mat, red]
        minimos = [m for _, m in ordem] + [br(media.group(1)) if media else 0]
        esq = " ".join(l[:88].strip() for l in corpo.split("\n"))
        v = re.search(r"Vagas ofertadas no Sisu:\s*(\d+) vagas?", esq)
        s1 = re.search(r"(\d+)\s+vagas?\s+no\s+1º", esq)
        s2 = re.search(r"(\d+)\s+vagas?\s+no\s+2º", esq)
        ac = re.search(r"\n\s*AC\s+(?:LI_EP|-)[^\n]*\n+\s*(\d+)", b)
        linhas_lidas += 1
        turno = re.search(r"Turno:\s*(\S+)", corpo)
        locais = re.findall(r"(?<!Total do )Local de Oferta: \d+ - ([^(\n]+)", texto[: ini.start()])
        out.setdefault(cod, []).append({
            "curso": nome,
            "turno": turno.group(1) if turno else "",
            "local": locais[-1].strip() if locais else "",
            "pesos": [round(p, 2) for p, _ in ordem],
            "min": [round(m) if m >= 1 else 0 for m in minimos],
            "v": [int(v.group(1)) if v else None, int(s1.group(1)) if s1 else None, int(s2.group(1)) if s2 else None, int(ac.group(1)) if ac else None],
        })
    if linhas_lidas != anunciados:
        print(f"  atenção: {sigla} anuncia {anunciados} cursos e li {linhas_lidas}")
    out["texto"] = texto  # type: ignore[assignment]
    return sigla, out


def main() -> None:
    with open(BASE, encoding="utf-8") as f:
        base = json.load(f)
    por_codigo = collections.defaultdict(list)
    for c in base["cursos"]:
        por_codigo[c["id"] % SEPARA].append(c)
    feitas = {}
    for pdf in sorted(glob.glob(os.path.join(sys.argv[1], "*.pdf"))):
        sigla, termo = ler(pdf)
        texto = termo.pop("texto")
        r = collections.Counter()
        for cod, partes in termo.items():
            if cod not in por_codigo and cod in NOVOS:
                t = soma(partes)
                c = {"id": cod, **NOVOS[cod], "pesos": t["pesos"], "min": t["min"], "pesosAno": 2027, "h": {}, "ult": None}
                base["cursos"].append(c)
                por_codigo[cod].append(c)
                r["novo"] += 1
            if cod not in por_codigo:
                continue
            for c, t in casar(por_codigo[cod], partes):
                if t is None:
                    c["fora27"] = True
                    r["saiu do Sisu 2027"] += 1
                    print("  saiu", sigla, c["curso"], c["cidade"], c["turno"], c["campus"])
                    continue
                r["na base"] += 1
                if c.get("pesosAno", 0) < 2027 and c.get("pesos") != t["pesos"]:
                    r["peso mudou"] += 1
                    if c.get("ult") == base["anos"][-1]:
                        c["p26"] = c.get("pesos")  # o corte de 2026 foi calculado com estes
                    print("  peso", sigla, c["curso"], c["cidade"], c.get("pesos"), "->", t["pesos"])
                if c.get("pesosAno", 0) < 2027 and c.get("min") != t["min"]:
                    r["mínimo mudou"] += 1
                c["pesos"], c["min"], c["pesosAno"], c["v27"] = t["pesos"], t["min"], 2027, t["v"]
        for c in base["cursos"]:
            if c["ies"] == sigla and not re.search(rf"\b{c['id'] % SEPARA}\b", texto) and c.get("ult") == base["anos"][-1]:
                c["fora27"] = True
                r["saiu do Sisu 2027"] += 1
                print("  saiu", sigla, c["curso"], c["cidade"])
        feitas[sigla] = len(termo)
        print(sigla, len(termo), "cursos no termo;", dict(r))
    base["termos27"] = sorted(set(base.get("termos27", [])) | set(feitas))
    with open(BASE, "w", encoding="utf-8") as f:
        json.dump(base, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
