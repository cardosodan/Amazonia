"use client";

import { canonico, juntar } from "./juntar";
import { lerEstado, substituirEstado } from "./store";
import { deBase64Url, paraBase64Url, passar } from "./transferencia";
import type { AppState } from "./types";

/**
 * Mantém os mesmos dados em mais de um aparelho.
 *
 * A chave nasce no primeiro aparelho e só passa para o outro dentro do link do
 * convite, depois do "#" (parte que o navegador não envia ao site). O servidor
 * guarda os dados já cifrados (AES-256-GCM) e não tem como abrir.
 */
const API = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/sync/`;
const CONEXAO = "rumo-vestibulares:sync";
const BASE = "rumo-vestibulares:sync-base";
const ANTES = "rumo-vestibulares:antes-de-sincronizar";

interface Conexao { chave: string; rev: number; desde: string }
export interface SituacaoSync { ligado: boolean; em?: number; erro?: string }

/* ------------------------------------------------------------- situação */

const DESLIGADO: SituacaoSync = { ligado: false };
let situacao: SituacaoSync | null = null;
const ouvintes = new Set<() => void>();

function mudarSituacao(s: SituacaoSync) {
  situacao = s;
  ouvintes.forEach((f) => f());
}

export function lerSituacao(): SituacaoSync {
  return (situacao ??= lerConexao() ? { ligado: true } : DESLIGADO);
}

export function aoMudarSituacao(f: () => void) {
  ouvintes.add(f);
  // conectou ou desconectou em outra aba
  const outraAba = (e: StorageEvent) => { if (e.key === CONEXAO) { situacao = null; f(); } };
  window.addEventListener("storage", outraAba);
  return () => { ouvintes.delete(f); window.removeEventListener("storage", outraAba); };
}

function lerConexao(): Conexao | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONEXAO) ?? "null") as Conexao | null;
    return c && typeof c.chave === "string" && typeof c.rev === "number" ? c : null;
  } catch {
    return null;
  }
}

const lerBase = (): unknown => { try { return JSON.parse(localStorage.getItem(BASE) ?? "null"); } catch { return null; } };

function guardar(c: Conexao, base: unknown) {
  // a base antes: se faltar espaço, a conexão não fica apontando para uma versão que não foi guardada
  localStorage.setItem(BASE, JSON.stringify(base));
  localStorage.setItem(CONEXAO, JSON.stringify(c));
}

function esquecer() {
  localStorage.removeItem(CONEXAO);
  localStorage.removeItem(BASE);
}

/* ------------------------------------------------------------- cifra */

export const suportaSync = () => typeof window !== "undefined" && !!window.crypto?.subtle && !!navigator.locks;

const nova = () => paraBase64Url(crypto.getRandomValues(new Uint8Array(32)));

/** Da chave saem duas: a que abre os dados (fica no aparelho) e a que diz ao servidor qual é o registro. */
async function derivar(chave: string) {
  const raiz = await crypto.subtle.importKey("raw", deBase64Url(chave), "HKDF", false, ["deriveKey", "deriveBits"]);
  const alg = (info: string) => ({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: new TextEncoder().encode(`rumo-sync:${info}`) });
  const cifra = await crypto.subtle.deriveKey(alg("dados"), raiz, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const token = paraBase64Url(new Uint8Array(await crypto.subtle.deriveBits(alg("registro"), raiz, 256)));
  return { cifra, token };
}

async function fechar(cifra: CryptoKey, valor: unknown) {
  const puro = new TextEncoder().encode(JSON.stringify(valor));
  const comprime = typeof CompressionStream !== "undefined";
  const corpo = comprime ? await passar(puro, new CompressionStream("deflate-raw")) : puro;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cifra, corpo as BufferSource));
  const tudo = new Uint8Array(13 + ct.length);
  tudo[0] = comprime ? 1 : 0;
  tudo.set(iv, 1);
  tudo.set(ct, 13);
  return paraBase64Url(tudo);
}

async function abrir(cifra: CryptoKey, texto: string): Promise<unknown> {
  const tudo = deBase64Url(texto);
  const corpo = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: tudo.slice(1, 13) }, cifra, tudo.slice(13)));
  return JSON.parse(new TextDecoder().decode(tudo[0] ? await passar(corpo, new DecompressionStream("deflate-raw")) : corpo));
}

/* ------------------------------------------------------------- servidor */

interface Resposta { ok?: true; igual?: true; conflito?: true; apagado?: true; rev?: number; dados?: string }

async function chamar(corpo: object): Promise<Resposta> {
  let r: Response;
  try {
    r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo), cache: "no-store" });
  } catch {
    throw new Error("Sem internet. Suas mudanças ficam guardadas aqui e vão quando a conexão voltar.");
  }
  if (r.status === 404) throw new Error("A sincronização só funciona no site publicado (rumo-vestibulares.vercel.app).");
  if (r.status === 429) throw new Error("Muitos pedidos seguidos. Tente de novo em alguns minutos.");
  if (!r.ok) throw new Error("O servidor não respondeu direito. O site tenta de novo sozinho.");
  return r.json();
}

/* ------------------------------------------------------------- dados */

/** O que é de cada aparelho e não deve ir para o outro. */
function comum(e: AppState): Partial<AppState> {
  const { ultimoBackup: _b, instalarOculto: _i, avisos, ...resto } = e;
  void _b; void _i;
  const { push: _p, hashCalendario: _h, ...geral } = avisos;
  void _p; void _h;
  return JSON.parse(JSON.stringify({ ...resto, avisos: geral }));
}

function valido(v: unknown): v is AppState {
  const o = v as AppState | null;
  return !!o && typeof o === "object" && !!o.acompanhamentos && typeof o.acompanhamentos === "object" && !!o.perfil && !!o.avisos;
}

/** Põe os dados que vieram, sem mexer no que é só deste aparelho. */
function aplicar(dados: unknown) {
  const d = structuredClone(dados) as AppState;
  const aqui = lerEstado();
  substituirEstado({ ...d, ultimoBackup: aqui.ultimoBackup, instalarOculto: aqui.instalarOculto, avisos: { ...d.avisos, push: aqui.avisos.push, hashCalendario: aqui.avisos.hashCalendario } });
}

/* ------------------------------------------------------------- ciclo */

/** Há mudança daqui que ainda não foi enviada. */
export const temPendencia = () => !!lerConexao() && canonico(comum(lerEstado())) !== canonico(lerBase());

async function ciclo(fresco: boolean): Promise<void> {
  for (let volta = 0; volta < 5; volta++) {
    const c = lerConexao();
    if (!c) return;
    const { cifra, token } = await derivar(c.chave);
    const enviado = comum(lerEstado());
    const mudou = canonico(enviado) !== canonico(lerBase());
    const r = await chamar(mudou ? { acao: "salvar", token, rev: c.rev, dados: await fechar(cifra, enviado) } : { acao: "ler", token, rev: c.rev, fresco });
    // desconectou enquanto esperava a resposta
    if (lerConexao()?.chave !== c.chave) return;
    if (r.igual) return;
    if (r.ok) { guardar({ ...c, rev: r.rev! }, enviado); return; }
    if (r.apagado) {
      esquecer();
      mudarSituacao({ ligado: false, erro: "A sincronização foi desligada no outro aparelho. Seus dados continuam aqui." });
      return;
    }
    if (typeof r.dados !== "string" || typeof r.rev !== "number") throw new Error("O servidor não respondeu direito. O site tenta de novo sozinho.");
    // a memória do servidor pode estar um pouco atrás do que já temos
    if (r.rev < c.rev) { if (fresco) throw new Error("O servidor devolveu uma versão antiga. O site tenta de novo sozinho."); return; }
    const veio = await abrir(cifra, r.dados);
    if (!valido(veio)) throw new Error("Não deu para ler o que veio do outro aparelho.");
    // o que mudou aqui enquanto a resposta vinha também entra na conta
    const agora = comum(lerEstado());
    const base = lerBase();
    const junto = canonico(agora) === canonico(base) ? veio : juntar(base, agora, veio);
    guardar({ ...c, rev: r.rev }, veio);
    if (canonico(junto) !== canonico(agora)) aplicar(junto);
    // sobrou mudança daqui (ou da atualização do site): manda na próxima volta
    if (canonico(comum(lerEstado())) === canonico(veio)) return;
  }
}

/** Envia e recebe. Uma aba de cada vez; se outra já está fazendo, espera a vez. */
export async function sincronizar(fresco = false) {
  if (!lerConexao()) return;
  try {
    await navigator.locks.request("rumo-sync", () => ciclo(fresco));
    if (lerConexao()) mudarSituacao({ ligado: true, em: Date.now() });
  } catch (e) {
    if (lerConexao()) mudarSituacao({ ligado: true, em: situacao?.em, erro: (e as Error).message });
  }
}

/* ------------------------------------------------------------- conectar */

/** Liga a sincronização (se ainda não estiver) e devolve o link para abrir no outro aparelho. */
export async function criarLinkConvite(): Promise<string> {
  let c = lerConexao();
  if (!c) {
    c = { chave: nova(), rev: 0, desde: new Date().toISOString() };
    const { cifra, token } = await derivar(c.chave);
    const dados = comum(lerEstado());
    const r = await chamar({ acao: "criar", token, rev: 0, dados: await fechar(cifra, dados) });
    if (!r.ok || !r.rev) throw new Error("Não deu para ligar a sincronização. Tente de novo.");
    guardar({ ...c, rev: r.rev }, dados);
    mudarSituacao({ ligado: true, em: Date.now() });
  }
  const segredo = nova();
  const convite = await derivar(segredo);
  const r = await chamar({ acao: "convidar", token: convite.token, dados: await fechar(convite.cifra, { chave: c.chave }) });
  if (!r.ok) throw new Error("Não deu para criar o link. Tente de novo.");
  return `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/ajustes/#sincronizar=${segredo}`;
}

export interface Convite { dados: AppState; aceitar: () => Promise<void> }

const VENCIDO = "Esse link já foi usado ou passou de 30 minutos. Crie outro no aparelho que tem os dados certos.";

/** Lê o convite do link sem mudar nada aqui. Só `aceitar` troca os dados deste aparelho. */
export async function lerConvite(texto: string): Promise<Convite> {
  const segredo = texto.match(/sincronizar=([\w-]{43})(?![\w-])/)?.[1];
  if (!segredo) throw new Error("Esse link está incompleto. Copie o link inteiro.");
  const convite = await derivar(segredo);
  const r = await chamar({ acao: "ler-convite", token: convite.token });
  if (!r.dados) throw new Error(VENCIDO);
  const { chave } = (await abrir(convite.cifra, r.dados)) as { chave: string };
  if (lerConexao()?.chave === chave) throw new Error("Este aparelho já está conectado. Abra o link no outro.");
  const { cifra, token } = await derivar(chave);
  const g = await chamar({ acao: "ler", token, fresco: true });
  if (!g.dados || !g.rev) throw new Error(VENCIDO);
  const dados = await abrir(cifra, g.dados);
  if (!valido(dados)) throw new Error("Não deu para ler o que veio do outro aparelho.");
  return {
    dados,
    aceitar: async () => {
      await navigator.locks.request("rumo-sync", async () => {
        // cópia do que estava aqui, para dar para voltar atrás
        localStorage.setItem(ANTES, JSON.stringify(lerEstado()));
        guardar({ chave, rev: g.rev!, desde: new Date().toISOString() }, dados);
        aplicar(dados);
      });
      mudarSituacao({ ligado: true, em: Date.now() });
      await chamar({ acao: "apagar-convite", token: convite.token }).catch(() => {});
      await sincronizar(true);
    },
  };
}

/** Só este aparelho deixa de sincronizar. Os dados continuam nos dois. */
export function desconectar() {
  esquecer();
  mudarSituacao(DESLIGADO);
}

/** Desliga em todos e apaga a cópia cifrada do servidor. */
export async function desligarTudo() {
  const c = lerConexao();
  if (!c) return;
  const r = await chamar({ acao: "apagar", token: (await derivar(c.chave)).token });
  if (!r.ok) throw new Error("Não deu para apagar. Tente de novo.");
  desconectar();
}

/** O que estava neste aparelho antes de conectar. */
export const temCopiaAnterior = () => { try { return !!localStorage.getItem(ANTES); } catch { return false; } };

export function copiaAnterior(): string | null {
  return localStorage.getItem(ANTES);
}

export const apagarCopiaAnterior = () => localStorage.removeItem(ANTES);
