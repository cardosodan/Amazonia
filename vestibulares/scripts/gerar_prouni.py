#!/usr/bin/env python3
"""
Gera data/prouniCortes.ts com as notas de corte do ProUni nas particulares do site.

Uso: python3 -I scripts/gerar_prouni.py <pasta com as páginas HTML salvas>

As páginas são as de cada curso em https://notasdecorte.com.br/prouni/<curso>
(o site reproduz os números divulgados pelo MEC), salvas como <curso>.html.
Só entra a ampla concorrência, sem EaD.
"""
import html, json, pathlib, re, sys, unicodedata

CURSOS = {
    "engenharia-de-computacao": "eng-computacao", "engenharia-de-software": "software", "ciencia-da-computacao": "cc",
    "sistemas-de-informacao": "si", "engenharia-mecanica": "mecanica",
}
CIDADES = {"Sao Paulo": "São Paulo", "Sao Bernardo do Campo": "São Bernardo do Campo"}


def sigla(i):
    if i.startswith("Universidade Presbiteriana Mackenzie"): return "Mackenzie"
    if "Inaciana" in i: return "FEI"
    if i.startswith("Fiap"): return "FIAP"
    if "Ibmec" in i: return "Ibmec"
    m = re.match(r"Pontifícia Universidade Católica (?:de|do) (.+)", i)
    return {"São Paulo": "PUC-SP", "Campinas": "PUC-Campinas", "Rio de Janeiro": "PUC-Rio", "Minas Gerais": "PUC Minas",
            "Rio Grande do Sul": "PUCRS", "Paraná": "PUCPR"}.get(m[1]) if m else None


def campus(c):
    for de, para in (("(marquês de Paranaguá)", ""), ("Campus ", ""), (" - Sede", ""), ("Pucpr - ", ""), ("Barra I - Ibmec", "Barra"),
                     ("Belo Horizonte - Funcionários", "Funcionários"), ("Fiap Rio de Janeiro - ", ""), ("Fiap - Porto Alegre - ", ""),
                     ("Central - Porto Alegre", ""), (" (edifício Dom Cabral)", ""), ("Unidade ", "")):
        c = c.replace(de, para)
    c = c.strip(" -")
    return "" if c in ("Curitiba",) else c


def slug(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


itens, edicao = {}, None
for arq, chave in CURSOS.items():
    t = (pathlib.Path(sys.argv[1]) / f"{arq}.html").read_text(encoding="utf8", errors="ignore")
    ed = re.search(r"em (20\d\d\.\d)", re.sub("<[^>]+>", "", t))[1]
    assert edicao in (None, ed), "páginas de edições diferentes"
    edicao = ed
    for tr in re.findall(r"(?s)<tr[^>]*>(.*?)</tr>", t):
        c = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "|", x))).strip(" |") for x in re.findall(r"(?s)<td[^>]*>(.*?)</td>", tr)]
        if len(c) < 6: continue
        inst, camp, local, turno, bolsa, nota = c[:6]
        s, cid, uf = sigla(inst), *local.rsplit(" - ", 1)
        m = re.match(r"(\d+)[\s|]+(AC|PPI|V)\b", nota)
        # PUC Minas e PUCPR: só os campi da capital, como no resto do site
        if not s or not m or "EaD" in turno or (uf not in ("SP", "RJ") and cid not in ("Belo Horizonte", "Curitiba", "Porto Alegre")): continue
        turno = turno.split(" · ")[-1]
        pct = 100 if bolsa == "Integral" else 50
        k = f"pu-{slug(s)}-{chave}-{slug(cid)}-{slug(campus(camp))}-{slug(turno)}-{pct}"
        x = itens.setdefault(k, {"id": k, "sigla": s, "curso": chave, "campus": campus(camp), "cidade": CIDADES.get(cid, cid), "uf": uf, "turno": turno, "bolsa": pct, "corte": None})
        if m[2] == "AC": x["corte"] = max(x["corte"] or 0, int(m[1]))

ordem = sorted(itens.values(), key=lambda x: (x["sigla"], x["curso"], -(x["corte"] or 0), x["id"]))
saida = pathlib.Path(__file__).resolve().parent.parent / "data" / "prouniCortes.ts"
saida.write_text(f'''/**
 * Notas de corte do ProUni {edicao.replace(".", "/")} na ampla concorrência, nas particulares do site
 * (sem EaD). `corte: null` = o curso teve bolsa, mas não achamos o corte da ampla.
 * Gerado por scripts/gerar_prouni.py. Não edite à mão.
 */
export const EDICAO_PROUNI = "{edicao.replace(".", "/")}";
export const FONTE_PROUNI = "https://notasdecorte.com.br/prouni";

export interface CorteProuni {{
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
}}

export const CORTES_PROUNI: CorteProuni[] = [
''' + "".join("  " + json.dumps(x, ensure_ascii=False) + ",\n" for x in ordem) + "];\n", encoding="utf8")
print(edicao, len(ordem), "itens")
