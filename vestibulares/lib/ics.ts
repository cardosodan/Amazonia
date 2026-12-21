import type { EventoComExame } from "./dominio";
import { TIPOS_EVENTO } from "./dominio";

function esc(t: string) {
  return t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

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
    const titulo = `${ev.exameNome}: ${ev.titulo}${ev.confirmada ? "" : " (estimada)"}`;
    linhas.push(
      "BEGIN:VEVENT",
      `UID:${ev.id}@rumo2027`,
      `DTSTAMP:${agora}`,
      `DTSTART;VALUE=DATE:${ev.data.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${proximoDia(ev.data)}`,
      `SUMMARY:${esc(titulo)}`,
      `DESCRIPTION:${esc(`${TIPOS_EVENTO[ev.tipo].rotulo}${ev.hora ? ` às ${ev.hora}` : ""}${ev.confirmada ? "" : "\nData estimada: confirme no edital."}`)}`,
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
