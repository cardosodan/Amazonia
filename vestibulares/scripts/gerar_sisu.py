"""Gera public/data/sisu-tech.json a partir dos relatórios oficiais do Sisu.

Filtra apenas cursos de engenharia e tecnologia e junta, por curso
(CO_IES_CURSO, código estável do e-MEC):
  - pesos e notas mínimas (relatório "Vagas ofertadas" mais recente)
  - histórico da chamada regular por ano: vagas, inscrições e nota de corte
    da ampla concorrência e totais (relatório "Inscrições e notas de corte")
  - todas as modalidades (cotas) do ano mais recente

Uso:  python3 scripts/baixar_sisu.py && python3 scripts/gerar_sisu.py
"""
import datetime as dt
import glob
import json
import os
import re
import unicodedata

import openpyxl

AQUI = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(AQUI, "..", ".cache", "sisu")
SAIDA = os.path.join(AQUI, "..", "public", "data", "sisu-tech.json")


def sem_acento(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def norm(s) -> str:
    return re.sub(r"\s+", " ", sem_acento(str(s or "")).upper()).strip()


# ---------------------------------------------------------------- filtro tech
INCLUIR = re.compile(
    r"ENGENHARIA|COMPUTA|SISTEMAS? DE INFORMA|SOFTWARE|INTELIGENCIA ARTIFICIAL|"
    r"CIENCIAS? D[EO]S? DADOS|ANALISE E DESENVOLVIMENTO DE SISTEMAS|"
    r"TECNOLOGIAS? DA INFORMA|REDES DE COMPUTADORES|TELEMATICA|TELECOMUNICA|"
    r"SEGURANCA DA INFORMA|CIBER|JOGOS DIGITAIS|SISTEMAS PARA INTERNET|BANCO DE DADOS|"
    r"MECATRONICA|AUTOMACAO|ROBOTICA|INFORMATICA|ELETRONICA|SISTEMAS EMBARCADOS|"
    r"CIENCIAS? E TECNOLOGIA|CIENCIA & TECNOLOGIA|MATEMATICA COMPUTACIONAL|"
    r"MATEMATICA APLICADA E COMPUTACIONAL|SISTEMAS ELETRICOS|INTERNET DAS COISAS"
)
EXCLUIR = re.compile(r"LICENCIATURA|PEDAGOGIA")

AREAS = [
    ("dados-ia", r"INTELIGENCIA ARTIFICIAL|CIENCIAS? D[EO]S? DADOS|MATEMATICA COMPUTACIONAL|MATEMATICA APLICADA E COMPUTACIONAL"),
    ("software", r"SOFTWARE|SISTEMAS? DE INFORMA|ANALISE E DESENVOLVIMENTO|SISTEMAS PARA INTERNET|TECNOLOGIAS? DA INFORMA|"
                 r"BANCO DE DADOS|JOGOS DIGITAIS|REDES DE COMPUTADORES|TELEMATICA|SEGURANCA DA INFORMA|CIBER|INFORMATICA|INTERNET DAS COISAS"),
    ("computacao", r"COMPUTA"),
    ("eletrica", r"ROBOS|REDES DE COMUNICA|ELETRICA|ELETRONICA|TELECOMUNICA|CONTROLE E AUTOMACAO|AUTOMACAO|MECATRONICA|ROBOTICA|EMBARCADOS|SISTEMAS ELETRICOS"),
    ("mecanica", r"MECANICA|PRODUCAO|AERONAUTICA|AEROESPACIAL|NAVAL|AUTOMOTIVA|MATERIAIS|METALURGICA|FERROVIARIA|MOBILIDADE|TRANSPORTES|LOGISTICA"),
    ("civil", r"CIVIL|AMBIENTAL|SANITARIA|MINAS|GEOLOGICA|CARTOGRAFICA|AGRIMENSURA|HIDRICA|AGRIMENSOR|ARQUITETURA|URBANA|GEOGRAFICA"),
    ("quimica", r"QUIMICA|ALIMENTOS|BIOPROCESSOS|BIOMEDICA|PETROLEO|ENERGIA|FISICA|NUCLEAR|BIOTECNOLOG|TEXTIL|BIOENGENHARIA|BIOSSISTEMAS|ACUSTICA|SAUDE|MATERIAIS"),
    ("agraria", r"AGRONOMICA|AGRONOMIA|FLORESTAL|PESCA|AGRICOLA|AQUICULTURA|ZOOTECNIA|MADEIRA"),
    ("interdisciplinar", r"CIENCIAS? E TECNOLOGIA|CIENCIA & TECNOLOGIA|ENGENHARIAS?$|AREA BASICA|ABI|INTERDISCIPLINAR"),
]


def area_de(curso_norm: str) -> str:
    for nome, rx in AREAS:
        if re.search(rx, curso_norm):
            return nome
    return "outras-eng"


# Faculdades sem nenhum dos cursos do site: entra a alternativa mais próxima
# (Ciências Contábeis; se não houver, Administração ou Direito).
ALTERNATIVAS = {"UNIFESP": re.compile(r"^CIENCIAS CONTABEIS")}


def eh_alternativa(sigla, curso, grau) -> bool:
    rx = ALTERNATIVAS.get(str(sigla or "").strip().upper())
    return bool(rx and rx.search(norm(curso)) and "LICENCIATURA" not in norm(grau))


def eh_tech(curso, grau) -> bool:
    c, g = norm(curso), norm(grau)
    return bool(INCLUIR.search(c)) and not EXCLUIR.search(g) and not EXCLUIR.search(c)


# ---------------------------------------------------------------- texto
MINUSCULAS = {"de", "da", "do", "das", "dos", "e", "em", "para", "a", "o", "com", "na", "no", "à", "ao"}
SIGLAS = {"ti", "ia", "ufrj", "ufmg", "usp", "ii", "iii", "iv", "abi", "ead", "bct", "bc&t", "ct", "ifsp", "if", "ufscar"}


def excluida(sigla, nome) -> bool:
    """Fora do site: todos os CEFETs e Institutos Federais."""
    n = norm(nome)
    sg = str(sigla or "").strip().upper()
    return (
        sg.startswith("CEFET") or sg.startswith("IF")
        or "INSTITUTO FEDERAL" in n or "CENTRO FEDERAL DE EDUCACAO TECNOLOGICA" in n
    )


def titulo(s) -> str:
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    palavras = []
    for i, p in enumerate(s.lower().split(" ")):
        if p in SIGLAS:
            palavras.append(p.upper())
        elif i > 0 and p in MINUSCULAS:
            palavras.append(p)
        else:
            palavras.append(p[:1].upper() + p[1:])
    out = " ".join(palavras)
    return re.sub(r"(?<=[-(/])(\w)", lambda m: m.group(1).upper(), out)


def num(v):
    if v is None:
        return None
    if isinstance(v, str):
        v = v.strip().replace(",", ".")
        if not v:
            return None
        try:
            v = float(v)
        except ValueError:
            return None
    return float(v)


def inteiro(v) -> int:
    n = num(v)
    return int(round(n)) if n is not None else 0


# ---------------------------------------------------------------- modalidades
COTAS_CURTAS = {
    "AC": "Ampla concorrência",
    "LB_PPI": "Escola pública + renda ≤ 1 SM + PPI",
    "LI_PPI": "Escola pública + PPI",
    "LB_Q": "Escola pública + renda ≤ 1 SM + quilombola",
    "LI_Q": "Escola pública + quilombola",
    "LB_PCD": "Escola pública + renda ≤ 1 SM + PcD",
    "LI_PCD": "Escola pública + PcD",
    "LB_EP": "Escola pública + renda ≤ 1 SM",
    "LI_EP": "Escola pública (qualquer renda)",
}


def rotulo_modalidade(tipo, desc) -> str:
    t = (str(tipo or "")).strip().upper()
    if t in COTAS_CURTAS:
        return COTAS_CURTAS[t]
    d = norm(desc)
    if d.startswith("AMPLA CONCORR"):
        return "Ampla concorrência"
    texto = re.sub(r"\s+", " ", str(desc or "")).strip()
    return texto if len(texto) <= 140 else texto[:137].rstrip() + "…"


def eh_ampla(tipo, desc) -> bool:
    return (str(tipo or "")).strip().upper() == "AC" or norm(desc).startswith("AMPLA CONCORR")


# ---------------------------------------------------------------- leitura
def linhas(caminho):
    wb = openpyxl.load_workbook(caminho, read_only=True)
    ws = max(wb.worksheets, key=lambda w: w.max_row or 0)
    it = ws.iter_rows(values_only=True)
    cab = [str(c).strip() if c is not None else "" for c in next(it)]
    for row in it:
        if row and any(v is not None for v in row):
            yield dict(zip(cab, row))


def ano_do_arquivo(caminho) -> int:
    return int(os.path.basename(caminho)[:4])


def main() -> None:
    cursos: dict[int, dict] = {}
    historico: dict[int, dict[int, list]] = {}
    modalidades_por_ano: dict[int, dict[int, list]] = {}
    tabela_mods: list[str] = []
    idx_mods: dict[str, int] = {}

    def mod_id(rotulo: str) -> int:
        if rotulo not in idx_mods:
            idx_mods[rotulo] = len(tabela_mods)
            tabela_mods.append(rotulo)
        return idx_mods[rotulo]

    arquivos_notas = sorted(glob.glob(os.path.join(CACHE, "20??-1_notas.xlsx")) + glob.glob(os.path.join(CACHE, "20??_notas.xlsx")))
    anos = []
    for caminho in arquivos_notas:
        ano = ano_do_arquivo(caminho)
        anos.append(ano)
        print("lendo notas", ano)
        for r in linhas(caminho):
            if not (eh_tech(r.get("NO_CURSO"), r.get("DS_GRAU")) or eh_alternativa(r.get("SG_IES"), r.get("NO_CURSO"), r.get("DS_GRAU"))):
                continue
            if excluida(r.get("SG_IES"), r.get("NO_IES")):
                continue
            cid = inteiro(r.get("CO_IES_CURSO"))
            if not cid:
                continue
            info = {
                "id": cid,
                "ies": str(r.get("SG_IES") or "").strip(),
                "iesNome": titulo(r.get("NO_IES")),
                "cat": str(r.get("DS_CATEGORIA_ADM") or "").strip(),
                "campus": titulo(r.get("NO_CAMPUS")),
                "cidade": str(r.get("NO_MUNICIPIO_CAMPUS") or "").strip(),
                "uf": str(r.get("SG_UF_CAMPUS") or "").strip(),
                "reg": str(r.get("DS_REGIAO_CAMPUS") or r.get("DS_REGIAO") or "").strip(),
                "curso": titulo(r.get("NO_CURSO")),
                "grau": str(r.get("DS_GRAU") or "").strip(),
                "turno": str(r.get("DS_TURNO") or "").strip(),
                "area": area_de(norm(r.get("NO_CURSO"))),
                "ultimoAno": ano,
            }
            if cid not in cursos or cursos[cid]["ultimoAno"] <= ano:
                cursos[cid] = info

            vagas = inteiro(r.get("QT_VAGAS_CONCORRENCIA") or r.get("QT_VAGAS_OFERTADAS"))
            insc = inteiro(r.get("QT_INSCRICAO"))
            corte = num(r.get("NU_NOTACORTE"))
            corte = round(corte, 2) if corte and corte > 0 else None
            tipo = r.get("TIPO_CONCORRENCIA")
            desc = r.get("DS_MOD_CONCORRENCIA")
            bonus = num(r.get("NU_PERCENTUAL_BONUS")) or 0

            h = historico.setdefault(cid, {}).setdefault(ano, [0, 0, 0, None, 0])
            h[0] += vagas
            h[1] += insc
            if eh_ampla(tipo, desc):
                h[2] += vagas
                h[4] += insc
                if corte is not None:
                    h[3] = corte if h[3] is None else min(h[3], corte)

            if vagas > 0:
                m = [rotulo_modalidade(tipo, desc), vagas, corte, insc]
                if bonus > 0:
                    m.append(round(bonus, 2))
                modalidades_por_ano.setdefault(cid, {}).setdefault(ano, []).append(m)

    # pesos: relatório de vagas mais recente em que o curso aparece
    arquivos_vagas = sorted(
        glob.glob(os.path.join(CACHE, "20??-1_vagas.xlsx")) + glob.glob(os.path.join(CACHE, "20??_vagas.xlsx")),
        key=ano_do_arquivo,
        reverse=True,
    )
    pesos: dict[int, dict] = {}
    for caminho in arquivos_vagas:
        ano = ano_do_arquivo(caminho)
        print("lendo pesos", ano)
        for r in linhas(caminho):
            cid = inteiro(r.get("CO_IES_CURSO"))
            if cid not in cursos or cid in pesos and pesos[cid]["ano"] != ano:
                continue
            if cid in pesos:
                continue

            def g(*nomes):
                for n in nomes:
                    if n in r:
                        return num(r[n]) or 0
                return 0

            p = [g("PESO_LINGUAGENS"), g("PESO_CIENCIAS_HUMANAS"), g("PESO_CIENCIAS_NATUREZA"), g("PESO_MATEMATICA"), g("PESO_REDACAO")]
            mn = [
                g("NOTA_MINIMA_LINGUAGENS"), g("NOTA_MINIMA_CIENCIAS_HUMANAS"), g("NOTA_MINIMA_CIENCIAS_NATUREZA"),
                g("NOTA_MINIMA_MATEMATICA"), g("NOTA_MINIMA_REDACAO", "NOTA_MÍNIMA_REDACAO"), g("NU_MEDIA_MINIMA_ENEM"),
            ]
            mn = [round(x) if x >= 1 else 0 for x in mn]
            pesos[cid] = {
                "ano": ano,
                "p": [round(x, 2) for x in p],
                "min": mn,
                "sem": inteiro(r.get("QT_SEMESTRE")),
                "vagasAut": inteiro(r.get("NU_VAGAS_AUTORIZADAS")),
            }

    saida = []
    for cid, info in cursos.items():
        h = historico.get(cid, {})
        ult = max(h) if h else None
        item = {k: v for k, v in info.items() if k != "ultimoAno"}
        pw = pesos.get(cid)
        if pw:
            item["pesos"] = pw["p"]
            item["min"] = pw["min"]
            item["pesosAno"] = pw["ano"]
            if pw["sem"]:
                item["semestres"] = pw["sem"]
        item["h"] = {str(a): v for a, v in sorted(h.items())}
        item["ult"] = ult
        if ult is not None:
            mods = [[mod_id(m[0]), *m[1:]] for m in modalidades_por_ano.get(cid, {}).get(ult, [])]
            item["m"] = sorted(mods, key=lambda m: (tabela_mods[m[0]] != "Ampla concorrência", -m[1]))
        saida.append(item)

    saida.sort(key=lambda c: (c["uf"], c["ies"], c["curso"], c["turno"]))
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    doc = {
        "geradoEm": dt.date.today().isoformat(),
        "fonte": "Relatórios oficiais do Portal Sisu/MEC (sisu.mec.gov.br › Relatórios): 'Inscrições e notas de corte' e 'Vagas ofertadas', edição principal de cada ano.",
        "anos": sorted(set(anos)),
        "mods": tabela_mods,
        "cursos": saida,
    }
    with open(SAIDA, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(saida)} cursos, {len(tabela_mods)} rótulos de modalidade -> {SAIDA} ({os.path.getsize(SAIDA)/1e6:.2f} MB)")


if __name__ == "__main__":
    main()
