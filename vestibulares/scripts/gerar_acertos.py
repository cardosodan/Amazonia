"""
Gera data/acertosTri.ts: nota estimada do Enem por número de acertos (0–45) em
cada área, a partir das tabelas do projeto Meu ENEM (MIT,
https://github.com/Abuhlaurent/meu-enem), que agrupam a nota oficial de todos
os presentes do Enem 2020–2025 (microdados do Inep) por número de acertos.

Método (o mesmo do Meu ENEM): estimativa = média das medianas dos anos;
faixa = menor p25 até o maior p75 desses anos. A estimativa é forçada a ser
não decrescente (mais acertos nunca baixam a nota estimada).

Uso: python3 scripts/gerar_acertos.py /caminho/para/meu-enem/resultados
"""
import csv
import glob
import sys
from collections import defaultdict
from pathlib import Path

AREAS = {"LC": "ling", "CH": "hum", "CN": "nat", "MT": "mat"}

def main(pasta: str) -> None:
    linhas = []
    arquivos = sorted(glob.glob(str(Path(pasta) / "acertos_20*.csv")))
    for f in arquivos:
        with open(f, newline="") as fh:
            linhas += list(csv.DictReader(fh))
    anos = sorted({int(r["ano"]) for r in linhas})
    por = defaultdict(list)
    for r in linhas:
        por[(r["area"], int(r["acertos"]))].append(r)

    saida = {}
    for area, chave in AREAS.items():
        tabela, maior = [], 0.0
        for k in range(46):
            rs = por.get((area, k), [])
            med = sum(float(r["p50"]) for r in rs) / len(rs)
            maior = max(maior, med)
            lo = min(float(r["p25"]) for r in rs)
            hi = max(float(r["p75"]) for r in rs)
            tabela.append((round(maior, 1), round(min(lo, maior), 1), round(max(hi, maior), 1)))
        saida[chave] = tabela

    out = Path(__file__).resolve().parent.parent / "data" / "acertosTri.ts"
    with open(out, "w") as fh:
        fh.write("/**\n")
        fh.write(" * Nota estimada do Enem por número de acertos (índice 0–45), por área.\n")
        fh.write(f" * [estimativa, faixa mínima, faixa máxima]. Base: notas oficiais de todos os presentes no Enem {anos[0]}–{anos[-1]}\n")
        fh.write(" * (microdados do Inep), agrupadas pelo projeto Meu ENEM (MIT): https://github.com/Abuhlaurent/meu-enem\n")
        fh.write(" * Estimativa = média das medianas dos anos; faixa = menor p25 a maior p75. Gerado por scripts/gerar_acertos.py.\n")
        fh.write(" */\n")
        fh.write(f'export const ANOS_ACERTOS = "{anos[0]}–{anos[-1]}";\n')
        fh.write("export const ACERTOS_TRI: Record<\"ling\" | \"hum\" | \"nat\" | \"mat\", [number, number, number][]> = {\n")
        for chave, tabela in saida.items():
            fh.write(f"  {chave}: [\n")
            for i in range(0, 46, 5):
                fh.write("    " + ", ".join(f"[{a}, {b}, {c}]" for a, b, c in tabela[i:i + 5]) + ",\n")
            fh.write("  ],\n")
        fh.write("};\n")
    print(f"ok: {out} ({len(arquivos)} arquivos, anos {anos[0]}–{anos[-1]})")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "resultados")
