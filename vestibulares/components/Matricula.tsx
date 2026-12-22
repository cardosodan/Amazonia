"use client";

import { useState } from "react";
import { atualizar } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { Card, CardHeader, Checkbox, cx } from "./ui";

/**
 * Documentos que as universidades públicas costumam pedir na matrícula do
 * Sisu. A lista exata (e se é presencial ou online) sai no edital de cada
 * universidade; isto é um ponto de partida para ir juntando com antecedência.
 */
const GRUPOS: { titulo: string; itens: { id: string; texto: string; obs?: string }[] }[] = [
  {
    titulo: "Para todo mundo",
    itens: [
      { id: "rg", texto: "Documento de identidade com foto (RG ou CNH)" },
      { id: "cpf", texto: "CPF" },
      { id: "certidao", texto: "Certidão de nascimento ou de casamento" },
      { id: "historico", texto: "Histórico escolar do ensino médio", obs: "Original e cópia. Peça na secretaria da escola com antecedência." },
      { id: "conclusao", texto: "Certificado de conclusão do ensino médio (ou diploma)" },
      { id: "eleitor", texto: "Título de eleitor e comprovante de quitação eleitoral", obs: "Para quem tem 18 anos ou mais. A certidão de quitação sai no site do TSE." },
      { id: "militar", texto: "Comprovante de alistamento ou reservista", obs: "Para homens com 18 anos ou mais." },
      { id: "foto", texto: "Foto 3x4 recente" },
      { id: "residencia", texto: "Comprovante de residência" },
    ],
  },
  {
    titulo: "Se você se inscrever por cota",
    itens: [
      { id: "escola-publica", texto: "Comprovação de todo o ensino médio em escola pública", obs: "Histórico ou declaração da escola mostrando as 3 séries." },
      { id: "renda", texto: "Documentos de renda de todos da casa", obs: "Carteira de trabalho, contracheques, extratos, declaração de IR. É a parte que mais demora: comece cedo." },
      { id: "autodeclaracao", texto: "Autodeclaração (pretos, pardos, indígenas ou quilombolas)", obs: "Muitas universidades fazem banca de heteroidentificação." },
      { id: "pcd", texto: "Laudo médico (pessoas com deficiência)" },
    ],
  },
  {
    titulo: "Para morar em outra cidade",
    itens: [
      { id: "assistencia", texto: "Ver o edital de assistência estudantil da universidade", obs: "Federais têm auxílio moradia, alimentação e transporte para estudantes de baixa renda (PNAES). Os prazos costumam ser logo no início do semestre." },
      { id: "ru", texto: "Conferir se tem restaurante universitário e casa do estudante" },
      { id: "moradia", texto: "Pesquisar moradia perto do campus (repúblicas, quartos)" },
      { id: "passagem", texto: "Planejar a passagem de Manaus até a cidade" },
    ],
  },
];

const TOTAL = GRUPOS.reduce((s, g) => s + g.itens.length, 0);

export function Matricula({ estado }: { estado: AppState }) {
  const feitos = new Set(estado.matricula ?? []);
  const [aberto, setAberto] = useState(feitos.size > 0);
  const marcar = (id: string, v: boolean) =>
    atualizar((s) => {
      const atual = new Set(s.matricula ?? []);
      if (v) atual.add(id);
      else atual.delete(id);
      s.matricula = [...atual];
    });
  const pct = Math.round((feitos.size / TOTAL) * 100);

  return (
    <Card className="mt-4">
      <CardHeader
        titulo="Se você passar: matrícula"
        sub="O que as públicas costumam pedir. A lista exata sai no edital de cada universidade, mas dá para ir juntando agora."
        acao={
          <button type="button" onClick={() => setAberto(!aberto)} aria-expanded={aberto} className="text-[13px] font-medium text-accent-text">
            {aberto ? "Fechar" : "Ver a lista"}
          </button>
        }
      />
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Documentos separados">
          <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <span className="tnum text-[12.5px] text-ink-3">{feitos.size} de {TOTAL}</span>
      </div>
      {aberto && (
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {GRUPOS.map((g) => (
            <div key={g.titulo}>
              <h3 className="mb-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-ink-3">{g.titulo}</h3>
              <ul className="space-y-1">
                {g.itens.map((i) => (
                  <li key={i.id}>
                    <Checkbox checked={feitos.has(i.id)} onChange={(v) => marcar(i.id, v)} riscado label={i.texto} />
                    {i.obs && <p className={cx("ml-[1.75rem] text-[12px] leading-snug text-ink-3", feitos.has(i.id) && "opacity-60")}>{i.obs}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
