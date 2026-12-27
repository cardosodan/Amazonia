"use client";

import { inscricaoFeita, marcarInscricao } from "@/lib/feitas";
import { atualizar, useEstado } from "@/lib/store";
import { IconCheck } from "./icons";
import { avisar } from "./Toasts";
import { cx } from "./ui";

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
        "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-accent",
        curto ? "h-9 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
        feita
          ? "bg-accent text-accent-ink"
          : escuro
            ? "border border-white/25 text-inv-ink hover:bg-white/[0.08]"
            : "border border-line-strong bg-surface text-ink hover:border-ink-3 hover:bg-surface-2",
        className,
      )}
    >
      <span aria-hidden className={cx("grid size-4 shrink-0 place-items-center rounded-[5px]", feita ? "" : "border-[1.5px] border-current opacity-60")}>{feita && <IconCheck size={15} />}</span>
      {feita ? (curto ? "Feita" : "Inscrição feita") : curto ? "Já fiz" : "Já fiz a inscrição"}
    </button>
  );
}
