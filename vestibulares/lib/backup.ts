import { hojeISO } from "./format";
import { baixarArquivo } from "./ics";
import { atualizar, exportarEstado } from "./store";

/** Baixa o arquivo de backup e anota a data. */
export function fazerBackup() {
  baixarArquivo(`rumo-2027-backup-${hojeISO()}.json`, exportarEstado(), "application/json");
  atualizar((s) => { s.ultimoBackup = hojeISO(); });
}
