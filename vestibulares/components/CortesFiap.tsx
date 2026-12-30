import { EDICAO_PROUNI, FONTE_PROUNI } from "@/data/prouniCortes";
import { mediaEnem, notasDoSisu } from "@/lib/dominio";
import { numero } from "@/lib/format";
import { itensProuni, ordenar } from "@/lib/plano";
import type { AppState } from "@/lib/types";
import { cx } from "./ui";

/** Cortes oficiais das bolsas de 100% da FIAP, por unidade, da menor folga para a maior. */
export function CortesFiap({ estado, escuro }: { estado: AppState; escuro?: boolean }) {
  const itens = itensProuni(mediaEnem(notasDoSisu(estado)), false, 100).filter((i) => i.sigla === "FIAP").sort(ordenar);
  const fraco = escuro ? "text-inv-ink-2" : "text-ink-3";
  const unidades = [
    { nome: "Unidade Paulista", lista: itens.filter((i) => !i.incerto) },
    { nome: "Unidade Aclimação", obs: "Tem cursos presenciais em 2027, mas no 2º semestre de 2026 as bolsas daqui foram só dos online. Confirme antes de escolher.", lista: itens.filter((i) => i.incerto) },
  ];
  return (
    <div className={cx("mt-2 rounded-xl px-3 py-2.5", escuro ? "bg-white/[0.08]" : "bg-surface-2")}>
      <p className="text-[13px] font-semibold">Cortes do ProUni {EDICAO_PROUNI}, bolsa de 100%</p>
      {unidades.map((u) => (
        <div key={u.nome} className="mt-2">
          <p className="text-[12.5px] font-semibold">{u.nome}</p>
          {u.obs && <p className={cx("text-[12px] leading-snug", fraco)}>{u.obs}</p>}
          <ul className={cx("mt-1 divide-y", escuro ? "divide-white/10" : "divide-line")}>
            {u.lista.map((i) => (
              <li key={i.id} className="flex items-baseline justify-between gap-3 py-1.5 text-[13px]">
                <span className="min-w-0">{i.curso} <span className={fraco}>· {i.turno === "Matutino" ? "manhã" : "noite"}</span></span>
                <span className="tnum shrink-0 text-right">
                  <b>{numero(i.corte!, 1)}</b>
                  {i.margem != null && <span className={cx("ml-2", escuro ? "text-inv-ink" : i.margem >= 0 ? "text-success" : "text-danger")}>{i.margem >= 0 ? "+" : "−"}{numero(Math.abs(i.margem), 1)}<span className="sr-only"> de folga</span></span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className={cx("mt-1.5 text-[12px] leading-relaxed", fraco)}>
        {itens.some((i) => i.margem != null) ? "O número colorido é a sua folga. " : "Coloque suas notas do Enem para ver a sua folga. "}Ampla concorrência, <a href={FONTE_PROUNI} target="_blank" rel="noopener noreferrer" className="underline">painel do MEC</a>. O corte muda todo ano.
      </p>
    </div>
  );
}
