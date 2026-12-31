"use client";

import { DOCUMENTOS, type GrupoDocumentos } from "@/data/documentos";
import { documentoPronto } from "@/lib/documentos";
import { useEstado } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { BotaoDocumento, BotaoInscrito } from "../BotaoInscrito";
import { IconExternal } from "../icons";
import { Badge, Card, CardHeader, Carregando, PageHeader, Progresso, linkSeguro } from "../ui";

function Grupo({ g, estado }: { g: GrupoDocumentos; estado: AppState }) {
  const contam = g.documentos.filter((d) => !d.opcional);
  const prontos = contam.filter((d) => documentoPronto(estado, g, d)).length;
  return (
    <Card>
      <CardHeader titulo={g.nome} sub={g.sub} acao={<span className="tnum text-[14px] font-semibold text-ink-2">{prontos} de {contam.length} prontos</span>} />
      <Progresso pct={(prontos / contam.length) * 100} rotulo={`${g.nome}: documentos prontos`} />
      <ul className="mt-3 divide-y divide-line">
        {g.documentos.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-snug text-ink">{d.pergunta}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-ink-3">{d.dica}</p>
              {d.semAtraso && <Badge tom="alerta" className="mt-1.5">Não dá para enviar depois</Badge>}
              {d.opcional && <Badge className="mt-1.5">Só se faltar algum</Badge>}
            </div>
            <BotaoDocumento grupo={g} documento={d} />
          </li>
        ))}
        <li className="flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="text-[15px] font-semibold leading-snug text-ink">Já anexou tudo e enviou a inscrição?</p>
            <p className="mt-0.5 text-[13px] leading-snug text-ink-3">Só salvar não vale: é preciso clicar em enviar. Ao marcar, os lembretes de preparação param.</p>
          </div>
          <BotaoInscrito exameId={g.exameId} ciclo={g.ciclo} nome={g.nome} curto />
        </li>
      </ul>
      <p className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3">
        {g.links.map((l) => (
          <a key={l.url} href={linkSeguro(l.url)} target="_blank" rel="noopener noreferrer" className="toque inline-flex items-center gap-1.5 py-1 text-[13.5px] font-medium text-accent-text hover:underline">
            {l.nome} <IconExternal size={12} />
          </a>
        ))}
      </p>
    </Card>
  );
}

export function Documentos() {
  const estado = useEstado();
  if (!estado) return <Carregando />;
  return (
    <>
      <PageHeader titulo="Documentos" sub="Marque o que já está pronto. Fica salvo só neste aparelho." />
      <div className="space-y-4">{DOCUMENTOS.map((g) => <Grupo key={g.exameId} g={g} estado={estado} />)}</div>
    </>
  );
}
