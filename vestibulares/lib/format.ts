const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESES_LONGOS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export { MESES, MESES_LONGOS, DIAS };

/** Converte "YYYY-MM-DD" em Date local (meia-noite), sem problemas de fuso. */
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function hojeISO(): string {
  return toISO(new Date());
}

/** O prazo já acabou? Olha a hora exata quando ela é conhecida; sem ela, vale até 23h59 de Brasília (22h59 em Manaus). */
export function fechou(p: { fim: string; fechaEm?: string }, agora: Date = new Date()): boolean {
  return p.fim < toISO(agora) || agora.getTime() >= Date.parse(p.fechaEm ?? `${p.fim}T23:59:59-03:00`);
}

/** "11h", "22h59": a hora do fechamento em Manaus. */
export function horaDeManaus(instante: string): string {
  const [h, m] = new Date(instante).toLocaleTimeString("pt-BR", { timeZone: "America/Manaus", hour: "2-digit", minute: "2-digit", hour12: false }).split(":");
  return `${Number(h)}h${m === "00" ? "" : m}`;
}

export function diasAte(iso: string, base: Date = new Date()): number {
  const a = new Date(base.getFullYear(), base.getMonth(), base.getDate()).getTime();
  const b = parseISO(iso).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function dataCurta(iso: string): string {
  const d = parseISO(iso);
  return `${String(d.getDate()).padStart(2, "0")} ${MESES[d.getMonth()]}`;
}

export function dataMedia(iso: string): string {
  const d = parseISO(iso);
  return `${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}

export function dataLonga(iso: string): string {
  const d = parseISO(iso);
  return `${d.getDate()} de ${MESES_LONGOS[d.getMonth()]} de ${d.getFullYear()}`;
}

export function relativo(iso: string): string {
  const n = diasAte(iso);
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n === -1) return "ontem";
  if (n < 0) return `há ${-n} dias`;
  if (n < 45) return `em ${n} dias`;
  const meses = Math.round(n / 30);
  return `em ~${meses} ${meses === 1 ? "mês" : "meses"}`;
}

export function dinheiro(valor: number | null | undefined, moeda: "BRL" | "USD" | "EUR" = "BRL"): string {
  if (valor == null || Number.isNaN(valor)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: moeda,
    maximumFractionDigits: valor % 1 === 0 ? 0 : 2,
  }).format(valor);
}

export function numero(valor: number | null | undefined, casas = 1): string {
  if (valor == null || Number.isNaN(valor)) return "—";
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

export function uid(prefixo = "id"): string {
  return `${prefixo}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function parseNumero(texto: string): number | null {
  if (texto.trim() === "") return null;
  const n = Number(texto.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}
