"use client";

import { useState } from "react";
import { inscricoesPossiveis } from "@/lib/minhasInscricoes";
import { useEstado } from "@/lib/store";
import { BotaoInscrito } from "../BotaoInscrito";
import { IconExternal } from "../icons";
import { Button, Card, Carregando, PageHeader, Vazio, linkSeguro } from "../ui";

export function MinhasInscricoes() {
  const estado = useEstado();
  const [marcando, setMarcando] = useState(false);
  if (!estado) return <Carregando />;
  const todas = inscricoesPossiveis(estado);
  const minhas = todas.filter((x) => x.feita);
  return (
    <>
      <PageHeader
        titulo="Minhas inscrições"
        sub={minhas.length ? `${minhas.length} ${minhas.length === 1 ? "inscrição feita" : "inscrições feitas"}, com o dia do resultado ao lado. “~” é data estimada.` : undefined}
        acao={<Button aria-expanded={marcando} aria-controls="marcar" onClick={() => setMarcando((v) => !v)}>{marcando ? "Pronto" : "Marcar inscrições"}</Button>}
      />
      {marcando ? (
        <Card>
          <ul id="marcar" className="divide-y divide-line">
            {[...todas].sort((a, b) => a.nome.localeCompare(b.nome)).map((x) => (
              <li key={`${x.exameId}|${x.ciclo}`} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                <span className="min-w-0 text-[14.5px] font-medium leading-snug text-ink">{x.nome}</span>
                <BotaoInscrito exameId={x.exameId} ciclo={x.ciclo} nome={x.nome} curto />
              </li>
            ))}
          </ul>
        </Card>
      ) : minhas.length === 0 ? (
        <Vazio
          titulo="Nenhuma inscrição marcada neste aparelho"
          texto="Marque onde você já se inscreveu para ver a lista e o dia de cada resultado."
          acao={<Button variante="primario" onClick={() => setMarcando(true)}>Marcar inscrições</Button>}
        />
      ) : (
        <Card>
          <ul className="divide-y divide-line">
            {minhas.map((x) => (
              <li key={`${x.exameId}|${x.ciclo}`} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0 text-[15px] font-semibold leading-snug text-ink">{x.nome}</span>
                {x.onde ? (
                  <a
                    href={linkSeguro(x.onde.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={[x.titulo, x.onde.como].filter(Boolean).join(" · ")}
                    aria-label={`${x.nome}: ${x.titulo || "resultado"}, ${x.quando}. Abrir a página do resultado`}
                    className="tnum inline-flex max-w-[45%] shrink-0 items-center gap-1 py-1 text-right text-[12.5px] text-ink-3 hover:text-ink hover:underline"
                  >
                    {x.quando} <IconExternal size={12} className="shrink-0" />
                  </a>
                ) : (
                  <span className="tnum max-w-[45%] shrink-0 text-right text-[12.5px] text-ink-3">{x.quando}</span>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
