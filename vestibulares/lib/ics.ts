import type { EventoComExame } from "./dominio";
import { diasDoAviso, type Compromisso } from "./avisos";
import { TIPOS_EVENTO } from "./dominio";
import { horaDeManaus } from "./format";

function esc(t: string) {
  return t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");
}

const diaValido = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso);

function proximoDia(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10).replace(/-/g, "");
}

/** Gera um arquivo .ics (eventos de dia inteiro) compatível com Google Agenda, Apple e Outlook. */
export function gerarICS(eventos: EventoComExame[]): string {
  const agora = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rumo 2027//Vestibulares//PT-BR",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:Vestibulares (Rumo 2027)",
  ];
  for (const ev of eventos) {
    if (!diaValido(ev.data)) continue;
    const titulo = `${ev.exameNome}: ${ev.titulo}${ev.confirmada ? "" : " (estimada)"}`;
    linhas.push(
      "BEGIN:VEVENT",
      `UID:${ev.id.replace(/[^\w.:-]/g, "-")}@rumo2027`,
      `DTSTAMP:${agora}`,
      `DTSTART;VALUE=DATE:${ev.data.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${proximoDia(ev.data)}`,
      `SUMMARY:${esc(titulo)}`,
      `DESCRIPTION:${esc(`${TIPOS_EVENTO[ev.tipo].rotulo}${ev.hora ? ` às ${ev.hora}` : ""}${ev.fechaEm ? `\nFecha às ${horaDeManaus(ev.fechaEm)} de Manaus.` : ""}${ev.confirmada ? "" : "\nData estimada: confirme no edital."}`)}`,
      `CATEGORIES:${esc(TIPOS_EVENTO[ev.tipo].rotulo)}`,
    );
    if (ev.tipo === "prova" || ev.tipo === "inscricao-fim") {
      linhas.push("BEGIN:VALARM", "TRIGGER:-P3D", "ACTION:DISPLAY", `DESCRIPTION:${esc(titulo)}`, "END:VALARM");
    }
    linhas.push("END:VEVENT");
  }
  linhas.push("END:VCALENDAR");
  return linhas.join("\r\n");
}

export function baixarArquivo(nome: string, conteudo: string, tipo: string) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Alarme às 8h do dia (d dias antes) para um evento de dia inteiro. */
function gatilho(d: number) {
  return d === 0 ? "PT8H" : `-PT${d * 24 - 8}H`;
}

/**
 * Calendário com os compromissos que você escolheu na página Avisos, cada um
 * com alarmes nas antecedências escolhidas. Os UIDs são estáveis: importar de
 * novo atualiza os eventos em vez de duplicar (no Google Agenda).
 */
export function gerarICSAvisos(itens: Compromisso[], antecedencias: number[], site: string): string {
  const agora = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rumo 2027//Avisos//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Rumo 2027 (avisos)",
    "X-WR-TIMEZONE:America/Manaus",
  ];
  for (const c of itens) {
    if (!diaValido(c.data)) continue;
    const titulo = `${c.titulo}${c.confirmada ? "" : " (estimada)"}`;
    linhas.push(
      "BEGIN:VEVENT",
      `UID:${c.id.replace(/[^\w.:-]/g, "-")}@rumo2027`,
      `DTSTAMP:${agora}`,
      `DTSTART;VALUE=DATE:${c.data.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${proximoDia(c.data)}`,
      `SUMMARY:${esc(titulo)}`,
      `DESCRIPTION:${esc(`${c.confirmada ? "Data confirmada." : "Data estimada: confira no site oficial."}${c.fechaEm ? ` Fecha às ${horaDeManaus(c.fechaEm)} de Manaus.` : ""}\nAbrir no Rumo 2027: ${site}${c.url}`)}`,
      `URL:${site}${c.url}`,
      "TRANSP:TRANSPARENT",
    );
    for (const d of diasDoAviso(c, antecedencias)) {
      linhas.push("BEGIN:VALARM", `TRIGGER:${gatilho(d)}`, "ACTION:DISPLAY", `DESCRIPTION:${esc(titulo)}`, "END:VALARM");
    }
    linhas.push("END:VEVENT");
  }
  linhas.push("END:VCALENDAR");
  return dobrar(linhas).join("\r\n");
}

/** Quebra linhas com mais de 75 octetos, como pede a RFC 5545. */
function dobrar(linhas: string[]) {
  const enc = new TextEncoder();
  return linhas.map((l) => {
    if (enc.encode(l).length <= 75) return l;
    const partes: string[] = [];
    let atual = "";
    for (const ch of l) {
      if (enc.encode(atual + ch).length > (partes.length ? 74 : 75)) {
        partes.push(atual);
        atual = "";
      }
      atual += ch;
    }
    partes.push(atual);
    return partes.join("\r\n ");
  });
}
