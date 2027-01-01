"""Baixa os relatórios oficiais do Sisu (MEC) usados pela plataforma.

Fonte: índice público https://sisu.mec.gov.br/static/pdf/json_arquivos.json
(o mesmo que alimenta a página "Relatórios" do site do Sisu).

Uso:  python3 scripts/baixar_sisu.py [pasta_destino]
"""
import json
import os
import re
import sys
import urllib.parse
import urllib.request

INDICE = "https://sisu.mec.gov.br/static/pdf/json_arquivos.json"
DESTINO = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", ".cache", "sisu")

# Só a edição principal (janeiro) de cada ano entra no histórico.
QUERO = re.compile(
    r"^Sisu\+? (2019/1|2020/1|2021/1|2022/1|2023/1|2024|2025|2026)_(Inscrições e notas de corte|Vagas ofertadas)$"
)


def baixar(url: str, caminho: str) -> None:
    partes = urllib.parse.urlsplit(url)
    if partes.scheme != "https" or not (partes.hostname or "").endswith(".mec.gov.br"):
        raise SystemExit(f"Endereço inesperado no índice do MEC: {url}")
    url = urllib.parse.urlunsplit(partes._replace(path=urllib.parse.quote(partes.path)))
    req = urllib.request.Request(url, headers={"User-Agent": "rumo-vestibulares/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r, open(caminho, "wb") as f:
        f.write(r.read())


def main() -> None:
    os.makedirs(DESTINO, exist_ok=True)
    with urllib.request.urlopen(INDICE, timeout=60) as r:
        indice = json.load(r)
    for item in indice:
        nome = item["nome"].strip()
        m = QUERO.match(nome)
        if not m:
            continue
        ano = m.group(1).replace("/", "-")
        tipo = "notas" if "notas" in m.group(2) else "vagas"
        extra = "-mais" if nome.startswith("Sisu+") else ""
        caminho = os.path.join(DESTINO, f"{ano}{extra}_{tipo}.xlsx")
        if os.path.exists(caminho):
            print("já existe", caminho)
            continue
        print("baixando", nome)
        baixar(item["arquivo"], caminho)


if __name__ == "__main__":
    main()
