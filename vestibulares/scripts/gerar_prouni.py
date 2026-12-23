#!/usr/bin/env python3
"""
Gera data/prouniCortes.ts com as notas de corte do ProUni nas particulares do site.

Uso: python3 -I scripts/gerar_prouni.py <pasta com as páginas HTML salvas>

As páginas são as de cada curso em https://notasdecorte.com.br/prouni/<curso>
(o site reproduz os números divulgados pelo MEC), salvas como <curso>.html.
Só entra a ampla concorrência em cursos presenciais (sem EaD nem semipresencial).
"""
import html, json, pathlib, re, statistics, sys, unicodedata

# Cursos que em 2026/1 só tiveram corte de cota publicado: vale o da ampla de 2025/1
# (Notas de Corte e Quero Bolsa, que reproduzem o MEC). Conferidos em 22/12/2026.
# Quando a fonte de 2025 traz duas linhas para o mesmo curso, fica a mais alta.
CORTES_2025 = {
    "pu-mackenzie-cc-sao-paulo-higienopolis-matutino-100": 689,
    "pu-puc-sp-cc-sao-paulo-consolacao-matutino-100": 693,
    "pu-puc-campinas-eng-computacao-campinas-sede-integral-100": 680,
    "pu-puc-campinas-mecanica-campinas-sede-integral-100": 668,
    "pu-fei-mecanica-sao-bernardo-do-campo-sede-matutino-100": 622,
    "pu-ibmec-software-belo-horizonte-funcionarios-integral-100": 679,
    "pu-puc-minas-si-belo-horizonte-barreiro-noturno-100": 720,
    "pu-puc-minas-software-belo-horizonte-coracao-eucaristico-matutino-100": 714,
    "pu-pucpr-cc-curitiba--noturno-100": 694,
    "pu-pucpr-software-curitiba--matutino-100": 676,
    "pu-pucpr-software-curitiba--matutino-50": 611,
    "pu-pucrs-cc-porto-alegre--integral-100": 726,
    "pu-pucrs-mecanica-porto-alegre--noturno-100": 680,
}

# A Mauá entrou no ProUni em 2026/2, sem corte publicado. Cursos e turnos: https://maua.br/graduacao/maua-para-todos
MAUA = [("eng-computacao", "São Caetano do Sul", "Integral"), ("mecanica", "São Caetano do Sul", "Integral"), ("cc", "São Caetano do Sul", "Matutino"),
        ("si", "São Caetano do Sul", "Matutino"), ("cc", "São Paulo", "Integral")]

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


itens, edicao, subidas = {}, None, []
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
        if not s or not m or "EaD" in turno or "Semipresencial" in turno or (uf not in ("SP", "RJ") and cid not in ("Belo Horizonte", "Curitiba", "Porto Alegre")): continue
        turno = turno.split(" · ")[-1]
        pct = 100 if bolsa == "Integral" else 50
        k = f"pu-{slug(s)}-{chave}-{slug(cid)}-{slug(campus(camp))}-{slug(turno)}-{pct}"
        x = itens.setdefault(k, {"id": k, "sigla": s, "curso": chave, "campus": campus(camp), "cidade": CIDADES.get(cid, cid), "uf": uf, "turno": turno, "bolsa": pct, "corte": None})
        if m[2] == "AC":
            x["corte"] = max(x["corte"] or 0, int(m[1]))
            antes = re.search(r"Nota de corte no ProUni 2025\.1: (\d+)", tr)
            if antes: subidas.append(int(m[1]) - int(antes[1]))

for k, v in CORTES_2025.items():
    x = itens[k]
    if x["corte"] is None: x.update(corte=v, ano=2025)
for chave, cid, turno in MAUA:
    k = f"pu-maua-{chave}-{slug(cid)}-{slug(turno)}-100"
    itens[k] = {"id": k, "sigla": "Mauá", "curso": chave, "campus": "", "cidade": cid, "uf": "SP", "turno": turno, "bolsa": 100, "corte": None}
subida = round(statistics.median(subidas))
ordem = sorted(itens.values(), key=lambda x: (x["sigla"], x["curso"], -(x["corte"] or 0), x["id"]))
saida = pathlib.Path(__file__).resolve().parent.parent / "data" / "prouniCortes.ts"
saida.write_text(f'''/**
 * Notas de corte do ProUni {edicao.replace(".", "/")} na ampla concorrência, nas particulares do site
 * (só presenciais). `corte: null` = sem corte da ampla publicado.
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
  /** Só quando o corte não é da última edição, que só teve corte de cota publicado. */
  ano?: number;
}}

/** Quanto os cortes da ampla subiram de 2025/1 para {edicao.replace(".", "/")} nestas faculdades (mediana de {len(subidas)} cursos). */
export const SUBIDA_DESDE_2025 = {subida};

export const CORTES_PROUNI: CorteProuni[] = [
''' + "".join("  " + json.dumps(x, ensure_ascii=False) + ",\n" for x in ordem) + "];\n", encoding="utf8")
print(edicao, len(ordem), "itens; subida mediana", subida, "em", len(subidas), "; sem corte:", [x["id"] for x in ordem if x["corte"] is None])
