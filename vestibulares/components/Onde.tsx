import { CAPITAIS } from "@/lib/locais";

/** Cidade do curso. Fora da capital ela aparece em destaque, para ninguém achar que é na sede. */
export function Onde({ cidade, uf }: { cidade: string; uf: string }) {
  if (CAPITAIS[uf] === cidade) return <>{cidade} – {uf}</>;
  return <span className="font-semibold text-warn">{cidade} – {uf} (fora da capital)</span>;
}
