import type { Documento, GrupoDocumentos } from "@/data/documentos";
import type { AppState } from "./types";

const chave = (g: GrupoDocumentos, d: Documento) => `${g.exameId}|${g.ciclo}|${d.id}`;

/** Você marcou que este documento está pronto? */
export const documentoPronto = (estado: AppState, g: GrupoDocumentos, d: Documento): boolean => !!estado.documentosProntos?.[chave(g, d)];

/** Altera o rascunho do estado (use dentro de `atualizar`). */
export function marcarDocumento(s: AppState, g: GrupoDocumentos, d: Documento, pronto: boolean) {
  s.documentosProntos = { ...s.documentosProntos, [chave(g, d)]: pronto };
}
