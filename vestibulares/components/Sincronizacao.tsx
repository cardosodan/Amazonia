"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { totalFeitas } from "@/lib/feitas";
import { hojeISO } from "@/lib/format";
import { baixarArquivo } from "@/lib/ics";
import { suportePush } from "@/lib/push";
import { aoMudarSituacao, apagarCopiaAnterior, copiaAnterior, criarLinkConvite, desconectar, desligarTudo, lerConvite, lerSituacao, sincronizar, suportaSync, temCopiaAnterior, type Convite, type SituacaoSync } from "@/lib/sync";
import type { AppState } from "@/lib/types";
import { avisar } from "./Toasts";
import { Aviso, Badge, Button, Card, CardHeader, Input } from "./ui";

const NENHUMA: SituacaoSync = { ligado: false };

function ha(em: number, agora: number) {
  const s = Math.max(0, Math.round((agora - em) / 1000));
  return s < 10 ? "agora mesmo" : s < 60 ? `há ${s} segundos` : s < 3600 ? `há ${Math.round(s / 60)} min` : `há ${Math.round(s / 3600)} h`;
}

/** O que cada aparelho tem, para a pessoa conferir qual é o certo antes de trocar. */
function Resumo({ titulo, e, destaque }: { titulo: string; e: AppState; destaque?: boolean }) {
  const linhas: [string, string | number][] = [
    ["Nome", e.perfil.nome || "sem nome"],
    ["Vestibulares", Object.keys(e.acompanhamentos).length],
    ["Inscrições feitas", totalFeitas(e)],
    ["Cursos com estrela", e.sisu.favoritos.length + (e.favoritosProuni?.length ?? 0)],
    ["Simulados", e.simulados.length],
  ];
  return (
    <div className={`min-w-0 rounded-xl border p-3 ${destaque ? "border-success/50 bg-surface" : "border-line bg-surface-2"}`}>
      <p className="text-[13px] font-semibold">{titulo}</p>
      <dl className="mt-1.5 space-y-0.5 text-[12.5px]">
        {linhas.map(([r, v]) => <div key={r} className="flex justify-between gap-2"><dt className="text-ink-3">{r}</dt><dd className="tnum min-w-0 truncate font-medium">{v}</dd></div>)}
      </dl>
    </div>
  );
}

/** Ajustes: os mesmos dados no celular e no computador. */
export function Sincronizacao({ estado }: { estado: AppState }) {
  const s = useSyncExternalStore(aoMudarSituacao, lerSituacao, () => NENHUMA);
  const [link, setLink] = useState<string | null>(null);
  const [colado, setColado] = useState("");
  const [convite, setConvite] = useState<Convite | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());

  const abrirConvite = useCallback(async (texto: string) => {
    setOcupado(true);
    setErro(null);
    try { setConvite(await lerConvite(texto)); } catch (e) { setErro((e as Error).message); }
    setOcupado(false);
  }, []);

  // abriu o link do outro aparelho: tira a chave do endereço e lê o convite
  useEffect(() => {
    const ver = () => {
      const h = window.location.hash;
      if (!h.includes("sincronizar=")) return;
      history.replaceState(null, "", window.location.pathname);
      void abrirConvite(h);
    };
    ver();
    window.addEventListener("hashchange", ver);
    return () => window.removeEventListener("hashchange", ver);
  }, [abrirConvite]);

  useEffect(() => {
    if (!s.ligado) return;
    const t = window.setInterval(() => setAgora(Date.now()), 5000);
    return () => window.clearInterval(t);
  }, [s.ligado]);

  if (!suportaSync()) return null;
  // no iPhone, o Safari e o app da tela inicial guardam os dados separados
  const noSafari = suportePush() === "instalar-iphone";

  const fazer = async (f: () => Promise<void>) => {
    setOcupado(true);
    setErro(null);
    try { await f(); } catch (e) { setErro((e as Error).message); }
    setOcupado(false);
  };
  const copiar = async (l: string) => {
    try { await navigator.clipboard.writeText(l); avisar("Link copiado"); } catch { /* o link está na tela para copiar à mão */ }
  };
  const criar = () => fazer(async () => { const l = await criarLinkConvite(); setLink(l); await copiar(l); });
  const compartilhar = () => { if (link) navigator.share?.({ url: link }).catch(() => {}); };

  return (
    <div id="sincronizar" className="scroll-mt-20"><Card>
      <CardHeader
        titulo="Celular e computador juntos"
        sub={s.ligado ? "O que você muda em um aparelho aparece no outro." : "Conecte os dois e o que você mudar em um aparece no outro."}
        acao={s.ligado ? <Badge tom={s.erro ? "alerta" : "sucesso"}>{s.erro ? "Com problema" : "Ligado"}</Badge> : undefined}
      />
      <div className="space-y-3">
        {(erro ?? s.erro) && <Aviso tom="alerta">{erro ?? s.erro}</Aviso>}

        {convite ? (
          <div>
            <p className="text-[14px] font-semibold">Trazer os dados do outro aparelho?</p>
            <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">Os dados daqui saem e entram os de lá. Depois disso, os dois ficam iguais. Confira se o de lá é o certo:</p>
            {noSafari && <div className="mt-2"><Aviso tom="alerta">Você está no Safari. O app da tela inicial guarda os dados separado: copie o link e cole dentro do app, em Ajustes.</Aviso></div>}
            <div className="mt-3 grid gap-2 min-[360px]:grid-cols-2">
              <Resumo titulo="No outro aparelho" e={convite.dados} destaque />
              <Resumo titulo="Neste aparelho" e={estado} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variante="primario" disabled={ocupado} onClick={() => fazer(async () => { await convite.aceitar(); setConvite(null); setLink(null); setColado(""); avisar("Aparelhos conectados"); })}>Sim, usar os do outro</Button>
              <Button disabled={ocupado} onClick={() => setConvite(null)}>Não, deixar como está</Button>
            </div>
          </div>
        ) : link ? (
          <div className="rounded-2xl bg-surface-2 p-4">
            <p className="text-[14px] font-semibold">Agora abra este link no outro aparelho</p>
            <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">Mande para você no WhatsApp ou por e-mail e abra no navegador que você usa lá. Vale 30 minutos e só uma vez. Não mande para mais ninguém: quem abrir vê e muda os seus dados.</p>
            <Input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="mt-2 text-[12px]" aria-label="Link para conectar o outro aparelho" />
            <div className="mt-2 flex flex-wrap gap-2">
              {typeof navigator.share === "function" && <Button variante="primario" onClick={compartilhar}>Mandar o link</Button>}
              <Button onClick={() => copiar(link)}>Copiar</Button>
              <Button onClick={() => setLink(null)}>Pronto</Button>
            </div>
          </div>
        ) : s.ligado ? (
          <>
            {s.em && !s.erro && <p className="text-[13px] text-ink-2" role="status">Última conferência: {ha(s.em, Math.max(agora, s.em))}.</p>}
            <div className="flex flex-wrap gap-2">
              <Button variante={s.erro ? "primario" : undefined} disabled={ocupado} onClick={() => fazer(() => sincronizar(true))}>Sincronizar agora</Button>
              <Button disabled={ocupado} onClick={criar}>Conectar outro aparelho</Button>
            </div>
            <details>
              <summary className="cursor-pointer py-1.5 text-[13px] font-medium text-accent-text">Desligar</summary>
              <div className="mt-2 space-y-2 text-[13px] leading-relaxed text-ink-2">
                <p>Seus dados continuam nos aparelhos. Eles só param de se atualizar juntos.</p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => { if (confirm("Parar de sincronizar só este aparelho? Os dados continuam aqui.")) desconectar(); }}>Só neste aparelho</Button>
                  <Button variante="perigo" disabled={ocupado} onClick={() => { if (confirm("Desligar em todos os aparelhos e apagar a cópia do servidor?")) void fazer(desligarTudo); }}>Em todos, e apagar do servidor</Button>
                </div>
              </div>
            </details>
          </>
        ) : (
          <>
            <ol className="list-decimal space-y-1 pl-5 text-[13.5px] leading-relaxed text-ink-2">
              <li>Comece pelo aparelho que está com <b className="text-ink">os dados certos</b>.{noSafari && " No iPhone, abra pelo app da tela inicial, não pelo Safari."}</li>
              <li>Toque em “Criar link” e abra o link no outro aparelho.</li>
              <li>Confirme lá. Os dois ficam iguais e passam a mudar juntos.</li>
            </ol>
            <Button variante="primario" disabled={ocupado} onClick={criar}>{ocupado ? "Só um instante…" : "Criar link neste aparelho"}</Button>
          </>
        )}

        {!convite && !link && !s.ligado && (
          <details>
            <summary className="cursor-pointer py-1.5 text-[13px] font-medium text-accent-text">Já tenho um link do outro aparelho</summary>
            <form className="mt-1 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void abrirConvite(colado); }}>
              <Input value={colado} onChange={(e) => setColado(e.target.value)} placeholder="Cole o link aqui" aria-label="Link do outro aparelho" className="min-w-0 flex-1 basis-48" />
              <Button type="submit" disabled={ocupado || !colado.trim()}>Abrir</Button>
            </form>
          </details>
        )}
        {s.ligado && !convite && temCopiaAnterior() && (
          <p className="text-[12.5px] leading-relaxed text-ink-3">
            O que estava aqui antes de conectar foi guardado.{" "}
            <button type="button" className="font-medium text-accent-text underline" onClick={() => { const c = copiaAnterior(); if (c) baixarArquivo(`rumo-2027-antes-de-conectar-${hojeISO()}.json`, c, "application/json"); }}>Baixar</button>{" ou "}
            <button type="button" className="font-medium text-accent-text underline" onClick={() => { if (confirm("Apagar a cópia do que estava neste aparelho antes de conectar?")) { apagarCopiaAnterior(); setAgora(Date.now()); } }}>apagar</button>.
          </p>
        )}
        <p className="text-[12.5px] leading-relaxed text-ink-3">Os dados saem daqui já embaralhados com uma chave que só os seus aparelhos têm. O servidor guarda só isso e não consegue ler.</p>
      </div>
    </Card></div>
  );
}
