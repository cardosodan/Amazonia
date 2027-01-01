import { useEffect, useState } from "react";
import { carregarOutros } from "./outros";
import type { CursoOficial } from "./sisu";

/** Cursos do modo azul que também entram no Plano Sisu, pelo número do curso no Sisu. */
export const PLANO_EXTRA = { titulo: "Ciências Contábeis na UFRJ", ids: ["14364", "1125881"] };

export const ehExtra = (id: string | number) => PLANO_EXTRA.ids.includes(String(id));

/** Os dados desses cursos. Se não carregarem, o plano segue só com os outros. */
export function useCursosExtras(): CursoOficial[] {
  const [cursos, setCursos] = useState<CursoOficial[]>([]);
  useEffect(() => { carregarOutros().then((b) => setCursos(b.cursos.filter((c) => ehExtra(c.id)))).catch(() => {}); }, []);
  return cursos;
}
