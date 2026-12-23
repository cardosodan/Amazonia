"use client";

import { instalar, linkChrome, useCelular, useInstalar, type ModoInstalar } from "@/lib/instalar";
import { atualizar } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { IconDownload, IconPhone, IconX } from "./icons";
import { avisar } from "./Toasts";
import { Button, Card } from "./ui";

function PassosIos() {
  return (
    <ol className="mt-2 space-y-1 text-[13px] text-ink-2">
      <li><span className="font-semibold text-ink">1.</span> Abra este site no <strong>Safari</strong>.</li>
      <li><span className="font-semibold text-ink">2.</span> Toque em <strong>Compartilhar</strong> (o quadrado com a seta para cima).</li>
      <li><span className="font-semibold text-ink">3.</span> Escolha <strong>Adicionar à Tela de Início</strong>.</li>
    </ol>
  );
}

function PassosAndroid() {
  return (
    <ol className="mt-2 space-y-1 text-[13px] text-ink-2">
      <li><span className="font-semibold text-ink">1.</span> Abra este site no <strong>Chrome</strong>.</li>
      <li><span className="font-semibold text-ink">2.</span> Toque no menu <strong>⋮</strong>, no canto de cima.</li>
      <li><span className="font-semibold text-ink">3.</span> Escolha <strong>Adicionar à tela inicial</strong> (ou <strong>Instalar app</strong>) e confirme em <strong>Instalar</strong>.</li>
    </ol>
  );
}

/** O que fazer para instalar neste aparelho. No computador, mostra os dois celulares. */
function ComoInstalar({ modo, tamanho }: { modo: ModoInstalar; tamanho?: "sm" }) {
  if (modo === "prompt") return <Button className="mt-2.5" tamanho={tamanho} variante="primario" onClick={onInstalar}><IconDownload size={16} /> Instalar</Button>;
  if (modo === "ios") return <PassosIos />;
  if (modo === "android") return <PassosAndroid />;
  if (modo === "android-outro") return (
    <>
      <Button className="mt-2.5" tamanho={tamanho} variante="primario" onClick={() => { window.location.href = linkChrome(); }}>Abrir no Chrome</Button>
      <PassosAndroid />
    </>
  );
  return null;
}

async function onInstalar() {
  if (await instalar()) avisar("Pronto! O Rumo 2027 está na sua tela inicial");
}

/** Bloco de Ajustes: instalar o site como app. */
export function InstalarAjustes() {
  const modo = useInstalar();
  const celular = useCelular();
  return (
    <div className="rounded-2xl bg-surface-2 p-4">
      <p className="flex items-center gap-2 text-[14px] font-semibold"><IconPhone size={16} /> Instalar como app</p>
      {modo === "instalado" ? (
        <p className="mt-0.5 text-[13px] text-ink-2">Já está instalado neste aparelho.</p>
      ) : (
        <>
          <p className="mt-0.5 text-[13px] text-ink-2">Funciona no Android e no iPhone: fica na tela inicial e abre em tela cheia.{modo === "ios" && " No iPhone, é o que libera as notificações."}</p>
          <ComoInstalar modo={modo} />
        </>
      )}
      {/* no computador: como fazer em cada celular */}
      {!celular && (
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div><p className="text-[13px] font-semibold">No Android</p><PassosAndroid /></div>
          <div><p className="text-[13px] font-semibold">No iPhone</p><PassosIos /></div>
        </div>
      )}
    </div>
  );
}

/** Convite discreto no Painel, só no celular e só quando dá para instalar. */
export function InstalarConvite({ estado }: { estado: AppState }) {
  const modo = useInstalar();
  if (estado.instalarOculto || modo === "instalado" || modo === "indisponivel") return null;
  return (
    <Card className="relative mt-4 lg:hidden">
      <button
        type="button"
        onClick={() => atualizar((s) => { s.instalarOculto = true; })}
        className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-ink-3 hover:bg-surface-2"
        aria-label="Não mostrar de novo"
      >
        <IconX size={16} />
      </button>
      <div className="flex gap-3 pr-8">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent font-display text-[16px] font-extrabold text-accent-ink">R</span>
        <div className="min-w-0">
          <p className="font-display text-[15.5px] font-bold">Coloque o Rumo na tela inicial</p>
          <p className="text-[13px] text-ink-2">Abre como app, em tela cheia{modo === "ios" ? ", e libera as notificações no iPhone" : ""}.</p>
          <ComoInstalar modo={modo} tamanho="sm" />
        </div>
      </div>
    </Card>
  );
}
