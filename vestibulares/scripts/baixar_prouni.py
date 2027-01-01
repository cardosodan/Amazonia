#!/usr/bin/env python3
"""
Guarda em .cache/prouni o painel público do ProUni (MEC) inteiro, uma edição por arquivo,
para scripts/gerar_outros.ts. Uso: python3 scripts/baixar_prouni.py

A leitura do painel é a de gerar_prouni.py; só a parte das funções é carregada, porque
aquele script atualiza data/prouniCortes.ts ao rodar.
"""
import concurrent.futures as cf, json, pathlib

AQUI = pathlib.Path(__file__).resolve().parent
m: dict = {}
exec((AQUI / "gerar_prouni.py").read_text(encoding="utf8").split("def simples(s)")[0], m)
pasta = AQUI.parent / ".cache" / "prouni"
pasta.mkdir(parents=True, exist_ok=True)


def baixar(ed):
    linhas = [x for x in m["consulta"](m["COLUNAS"], {"Selecione Edição": [ed]}) if x[5].upper() not in m["A_DISTANCIA"] and x[7] == "AMP"]
    (pasta / f"{ed}.json").write_text(json.dumps(linhas, ensure_ascii=False), encoding="utf8")
    return ed, len(linhas)


with cf.ThreadPoolExecutor(4) as ex:
    for ed, n in ex.map(baixar, m["EDICOES"]):
        print(ed, n, "ofertas presenciais, ampla")
