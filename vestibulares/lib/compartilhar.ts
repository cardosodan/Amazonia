"use client";

import { avisar } from "@/components/Toasts";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Endereço público do site (sem nada do usuário). */
export function enderecoSite() {
  return `${window.location.origin}${BASE}/`;
}

/**
 * Compartilha pelo menu do aparelho (WhatsApp, Telegram…) quando existe;
 * senão copia o texto. Só manda o que estiver em `texto`/`url`.
 */
export async function compartilhar({ titulo, texto, url }: { titulo: string; texto?: string; url?: string }) {
  const dados = { title: titulo, text: texto, url };
  if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(dados))) {
    try {
      await navigator.share(dados);
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return; // a pessoa fechou o menu
    }
  }
  await copiar([texto, url].filter(Boolean).join("\n"), url && !texto ? "Link copiado" : "Copiado. É só colar no WhatsApp.");
}

export async function copiar(conteudo: string, mensagem = "Copiado") {
  try {
    await navigator.clipboard.writeText(conteudo);
    avisar(mensagem, "sucesso");
  } catch {
    avisar("Não deu para copiar neste navegador.", "info");
  }
}

export function compartilharSite() {
  return compartilhar({
    titulo: "Rumo 2027",
    texto: "Site pra organizar os vestibulares de engenharia e tecnologia: prazos, notas de corte do Sisu e onde dá pra passar com a sua nota do Enem.",
    url: enderecoSite(),
  });
}
