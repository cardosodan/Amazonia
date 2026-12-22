"use client";

import { instalar, useInstalar } from "@/lib/instalar";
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

async function onInstalar() {
  if (await instalar()) avisar("Pronto! O Rumo 2027 está na sua tela inicial");
}

/** Bloco de Ajustes: instalar o site como app. */
export function InstalarAjustes() {
  const modo = useInstalar();
  return (
    <div className="rounded-2xl bg-surface-2 p-4">
      <p className="flex items-center gap-2 text-[14px] font-semibold"><IconPhone size={16} /> Instalar como app</p>
      {modo === "instalado" ? (
        <p className="mt-0.5 text-[13px] text-ink-2">Já está instalado neste aparelho.</p>
      ) : (
        <>
          <p className="mt-0.5 text-[13px] text-ink-2">Fica na tela inicial, abre em tela cheia e, no iPhone, é o que libera as notificações.</p>
          {modo === "prompt" && <Button className="mt-3" variante="primario" onClick={onInstalar}><IconDownload size={16} /> Instalar</Button>}
          {modo === "ios" && <PassosIos />}
          {modo === "indisponivel" && <p className="mt-2 text-[13px] text-ink-3">No Android, use o Chrome: menu ⋮ → Instalar app (ou Adicionar à tela inicial).</p>}
        </>
      )}
    </div>
  );
}

/** Convite discreto no Painel, só no celular e só quando dá para instalar. */
export function InstalarConvite({ estado }: { estado: AppState }) {
  const modo = useInstalar();
  if (estado.instalarOculto || (modo !== "prompt" && modo !== "ios")) return null;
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
          {modo === "prompt" ? <Button className="mt-2.5" tamanho="sm" variante="primario" onClick={onInstalar}><IconDownload size={15} /> Instalar</Button> : <PassosIos />}
        </div>
      </div>
    </Card>
  );
}
