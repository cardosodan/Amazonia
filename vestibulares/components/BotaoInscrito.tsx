"use client";

import type { Documento, GrupoDocumentos } from "@/data/documentos";
import { documentoPronto, marcarDocumento } from "@/lib/documentos";
import { inscricaoFeita, isencaoAprovada, marcarInscricao, marcarIsencao } from "@/lib/feitas";
import { atualizar, useEstado } from "@/lib/store";
import { IconCheck } from "./icons";
import { avisar } from "./Toasts";
import { cx } from "./ui";

const base = "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-accent";
const desmarcado = "border border-line-strong bg-surface text-ink hover:border-ink-3 hover:bg-surface-2";

function Caixa({ marcada }: { marcada: boolean }) {
  return <span aria-hidden className={cx("grid size-4 shrink-0 place-items-center rounded-[5px]", marcada ? "" : "border-[1.5px] border-current opacity-60")}>{marcada && <IconCheck size={15} />}</span>;
}

/** Marca (ou desmarca) que a isenção da taxa desta inscrição foi aprovada. */
export function BotaoIsencao({ exameId, ciclo, nome, curto, className }: { exameId: string; ciclo: string; nome: string; curto?: boolean; className?: string }) {
  const estado = useEstado();
  if (!estado) return null;
  const sim = isencaoAprovada(estado, exameId, ciclo);
  const marcar = (v: boolean) => atualizar((s) => marcarIsencao(s, exameId, ciclo, v));
  return (
    <button
      type="button"
      aria-pressed={sim}
      aria-label={`${nome}: isenção aprovada`}
      title={sim ? "Toque para desmarcar" : undefined}
      onClick={() => {
        marcar(!sim);
        avisar(sim ? `${nome}: isenção desmarcada` : `${nome}: isenção aprovada, você não paga a taxa`, sim ? "info" : "sucesso", sim ? () => marcar(true) : undefined);
      }}
      className={cx(base, curto ? "h-9 px-3 text-[13px]" : "h-10 px-4 text-[14px]", sim ? "bg-accent text-accent-ink" : desmarcado, className)}
    >
      <Caixa marcada={sim} />
      Isenção aprovada
    </button>
  );
}

/** Marca (ou desmarca) que um documento da inscrição está pronto. */
export function BotaoDocumento({ grupo, documento }: { grupo: GrupoDocumentos; documento: Documento }) {
  const estado = useEstado();
  if (!estado) return null;
  const pronto = documentoPronto(estado, grupo, documento);
  const marcar = (v: boolean) => atualizar((s) => marcarDocumento(s, grupo, documento, v));
  return (
    <button
      type="button"
      aria-pressed={pronto}
      aria-label={`${documento.nome}: pronto`}
      title={pronto ? "Toque para desmarcar" : undefined}
      onClick={() => {
        marcar(!pronto);
        avisar(pronto ? `${documento.nome}: desmarcado` : `${documento.nome}: pronto`, pronto ? "info" : "sucesso", pronto ? () => marcar(true) : undefined);
      }}
      className={cx(base, "h-9 px-3 text-[13px]", pronto ? "bg-accent text-accent-ink" : desmarcado)}
    >
      <Caixa marcada={pronto} />
      {documento.botao[pronto ? 1 : 0]}
    </button>
  );
}

/** Marca (ou desmarca) que você já fez a inscrição deste vestibular neste ciclo. */
export function BotaoInscrito({ exameId, ciclo, nome, curto, escuro, className }: { exameId: string; ciclo: string; /** Para o leitor de tela e a mensagem. */ nome: string; /** "Já fiz" em vez de "Já fiz a inscrição". */ curto?: boolean; /** Sobre fundo escuro. */ escuro?: boolean; className?: string }) {
  const estado = useEstado();
  if (!estado) return null;
  const feita = inscricaoFeita(estado, exameId, ciclo);
  return (
    <button
      type="button"
      aria-pressed={feita}
      aria-label={`${nome}: já fiz a inscrição`}
      title={feita ? "Toque para desmarcar" : undefined}
      onClick={() => {
        atualizar((s) => marcarInscricao(s, exameId, ciclo, !feita));
        avisar(feita ? `${nome}: voltou para as que faltam fazer` : `${nome}: inscrição marcada como feita`, feita ? "info" : "sucesso", feita ? () => atualizar((s) => marcarInscricao(s, exameId, ciclo, true)) : undefined);
      }}
      className={cx(
        base,
        curto ? "h-9 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
        feita
          ? "bg-accent text-accent-ink"
          : escuro
            ? "border border-white/25 text-inv-ink hover:bg-white/[0.08]"
            : desmarcado,
        className,
      )}
    >
      <Caixa marcada={feita} />
      {feita ? (curto ? "Feita" : "Inscrição feita") : curto ? "Já fiz" : "Já fiz a inscrição"}
    </button>
  );
}
