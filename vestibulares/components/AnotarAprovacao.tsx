"use client";

import { useState } from "react";
import { EXAMES } from "@/data/exames";
import { soltarConfete } from "@/lib/confete";
import type { Tom } from "@/lib/dominio";
import { uid } from "@/lib/format";
import { RESULTADOS_2027 } from "@/lib/janeiro";
import { atualizar, useEstado } from "@/lib/store";
import type { Aprovacao, SituacaoAprovacao } from "@/lib/types";
import { IconTrash } from "./icons";
import { avisar } from "./Toasts";
import { Button, Field, Input, Painel, Segmented, Textarea } from "./ui";

export const SITUACOES: Record<SituacaoAprovacao, { rotulo: string; tom: Tom }> = {
  aprovado: { rotulo: "Passei", tom: "sucesso" },
  espera: { rotulo: "Lista de espera", tom: "alerta" },
  matriculado: { rotulo: "Matrícula feita", tom: "acento" },
  recusado: { rotulo: "Não vou", tom: "neutro" },
};

const CURSOS = ["Engenharia de Produção", "Engenharia Civil", "Engenharia Elétrica", "Engenharia Mecânica", "Engenharia de Computação", "Engenharia de Software", "Ciência da Computação", "Sistemas de Informação", "Análise e Desenvolvimento de Sistemas"];

/** Processos que levam a várias faculdades: a pessoa escreve qual foi. */
export const VARIAS = ["sisu", "prouni", "fies", "portugal"];

export const novaAprovacao = (de: Partial<Aprovacao> = {}): Aprovacao => ({ id: "", onde: "", curso: "", processo: "", situacao: "aprovado", colocacao: "", nota: "", obs: "", ...de });

/** Painel para anotar ou editar uma aprovação. `form` nulo = fechado. */
export function AnotarAprovacao({ form, onFechar }: { form: Aprovacao | null; onFechar: () => void }) {
  const lista = useEstado()?.aprovacoes ?? [];
  const salvar = (a: Aprovacao) => {
    const novo = !a.id;
    const antes = lista.find((x) => x.id === a.id);
    const limpo: Aprovacao = { ...a, id: a.id || uid("apr"), onde: a.onde.trim(), curso: a.curso.trim(), processo: a.processo.trim(), colocacao: a.colocacao.trim(), nota: a.nota.trim(), obs: a.obs.trim(), data: a.data || undefined, prazoMatricula: a.prazoMatricula || undefined };
    atualizar((s) => { s.aprovacoes = novo ? [...(s.aprovacoes ?? []), limpo] : (s.aprovacoes ?? []).map((x) => (x.id === limpo.id ? limpo : x)); });
    onFechar();
    if (limpo.situacao === "aprovado" && antes?.situacao !== "aprovado") {
      soltarConfete();
      avisar(`Parabéns pela aprovação: ${limpo.onde}!`, "estrela");
    } else avisar(novo ? "Anotado" : "Alterações salvas");
  };
  const apagar = (a: Aprovacao) => {
    if (!window.confirm(`Apagar "${a.onde}${a.curso ? ` – ${a.curso}` : ""}" das suas anotações?`)) return;
    atualizar((s) => { s.aprovacoes = (s.aprovacoes ?? []).filter((x) => x.id !== a.id); });
    onFechar();
    avisar("Anotação apagada", "info");
  };
  return (
    <Painel aberto={!!form} onFechar={onFechar} titulo={form?.id ? "Editar aprovação" : "Anotar aprovação"} largura="max-w-lg">
      {form && <Formulario key={form.id || "nova"} inicial={form} onSalvar={salvar} onApagar={form.id ? () => apagar(form) : undefined} />}
    </Painel>
  );
}

const PROCESSOS = [...Object.values(RESULTADOS_2027).map((r) => r.nome), ...EXAMES.map((e) => e.nome)];

function Formulario({ inicial, onSalvar, onApagar }: { inicial: Aprovacao; onSalvar: (a: Aprovacao) => void; onApagar?: () => void }) {
  const [a, setA] = useState(inicial);
  const muda = (p: Partial<Aprovacao>) => setA((x) => ({ ...x, ...p }));
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (a.onde.trim()) onSalvar(a); }}>
      <Segmented<SituacaoAprovacao>
        valor={a.situacao}
        onChange={(situacao) => muda({ situacao })}
        opcoes={(Object.keys(SITUACOES) as SituacaoAprovacao[]).map((valor) => ({ valor, rotulo: SITUACOES[valor].rotulo }))}
      />
      <Field label="Faculdade"><Input required maxLength={80} value={a.onde} onChange={(e) => muda({ onde: e.target.value })} placeholder="Ex.: Unesp, campus Bauru" /></Field>
      <Field label="Curso"><Input list="apr-cursos" maxLength={80} value={a.curso} onChange={(e) => muda({ curso: e.target.value })} placeholder="Ex.: Ciência da Computação" /></Field>
      <Field label="Processo"><Input list="apr-processos" maxLength={80} value={a.processo} onChange={(e) => muda({ processo: e.target.value })} placeholder="Ex.: Sisu 2027" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Saiu em"><Input type="date" value={a.data ?? ""} onChange={(e) => muda({ data: e.target.value })} /></Field>
        <Field label="Último dia da matrícula" hint="Vira aviso no celular. Com as notificações ligadas, só o nome da faculdade e esta data vão para o servidor de avisos."><Input type="date" value={a.prazoMatricula ?? ""} onChange={(e) => muda({ prazoMatricula: e.target.value })} /></Field>
        <Field label="Colocação"><Input maxLength={40} value={a.colocacao} onChange={(e) => muda({ colocacao: e.target.value })} placeholder="Ex.: 12º na ampla" /></Field>
        <Field label="Nota"><Input maxLength={40} inputMode="decimal" value={a.nota} onChange={(e) => muda({ nota: e.target.value })} placeholder="Ex.: 731,4" /></Field>
      </div>
      <Field label="Anotações"><Textarea maxLength={1000} value={a.obs} onChange={(e) => muda({ obs: e.target.value })} placeholder="Chamada, bolsa, documentos, links…" /></Field>
      <datalist id="apr-cursos">{CURSOS.map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id="apr-processos">{PROCESSOS.map((p) => <option key={p} value={p} />)}</datalist>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button type="submit" variante="primario" disabled={!a.onde.trim()}>Salvar</Button>
        {onApagar && <Button variante="perigo" onClick={onApagar}><IconTrash size={15} /> Apagar</Button>}
      </div>
    </form>
  );
}
