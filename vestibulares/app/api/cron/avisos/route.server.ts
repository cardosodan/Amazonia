import { apagarRegistro, apagarSobrasDaSincronizacao, enviar, hojeManaus, lerRegistro, salvarRegistro, segredoConfere, todosCaminhos } from "@/lib/servidor-avisos";

export const maxDuration = 60;

/** Dias de tolerância: se o cron falhar um dia, o aviso ainda sai no seguinte. */
const TOLERANCIA = 2;

function menosDias(iso: string, n: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

/** Roda uma vez por dia (vercel.json) e manda os avisos do dia. */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (!segredoConfere(auth?.startsWith("Bearer ") ? auth.slice(7) : null, process.env.CRON_SECRET)) {
    return Response.json({ erro: "não autorizado" }, { status: 401 });
  }
  const hoje = hojeManaus();
  const limite = menosDias(hoje, TOLERANCIA);
  const abandono = menosDias(hoje, 60);
  const fim = Date.now() + 45_000;
  let enviados = 0;
  let removidos = 0;

  /** Um aparelho: manda o que é de hoje e anota o que já foi. */
  async function cuidar(p: string) {
    const reg = await lerRegistro(p);
    if (!reg) return;
    const jaFoi = new Set(reg.enviados);
    const devidos = reg.lembretes.filter((l) => l.quando <= hoje && l.quando >= limite && !jaFoi.has(l.id));
    if (!devidos.length) {
      // sem nada pela frente e sem abrir o site há muito tempo: sai da lista
      if (reg.atualizadoEm.slice(0, 10) < abandono && !reg.lembretes.some((l) => l.quando >= hoje)) {
        await apagarRegistro(reg.subscription.endpoint);
        removidos++;
      }
      return;
    }

    // até 12 chegam um por um; num dia mais cheio, os 11 primeiros (resultados e prazos na frente) e um resumo do resto
    const separados = devidos.length <= 12 ? devidos : devidos.slice(0, 11);
    const resto = devidos.slice(separados.length);
    const notificacoes = [
      ...separados.map((l) => ({ titulo: l.titulo, corpo: l.corpo, url: l.url, tag: l.id })),
      ...(resto.length ? [{ titulo: `Mais ${resto.length} avisos hoje`, corpo: resto.map((l) => l.titulo).join(" · ").slice(0, 400), url: "/avisos/", tag: `resumo-${hoje}` }] : []),
    ];

    let expirou = false;
    let feitos = 0;
    for (const n of notificacoes) {
      if (Date.now() > fim) break;
      const r = await enviar(reg.subscription, n);
      if (r === "expirada") { expirou = true; break; }
      if (r === "ok") enviados++;
      feitos++;
    }
    if (expirou) {
      await apagarRegistro(reg.subscription.endpoint);
      removidos++;
      return;
    }
    // se o tempo acabou no meio, o que faltou sai amanhã
    for (const l of feitos === notificacoes.length ? devidos : devidos.slice(0, feitos)) jaFoi.add(l.id);
    const ids = new Set(reg.lembretes.map((l) => l.id));
    await salvarRegistro({ ...reg, enviados: [...jaFoi].filter((id) => ids.has(id)) });
  }

  // vários aparelhos ao mesmo tempo, e em ordem sorteada: um lento ou com erro não segura a fila dos outros
  const fila = (await todosCaminhos()).map((p) => ({ p, s: Math.random() })).sort((a, b) => a.s - b.s).map((x) => x.p);
  await Promise.all(Array.from({ length: 10 }, async () => {
    while (fila.length && Date.now() < fim) {
      const p = fila.pop()!;
      await cuidar(p).catch((e) => console.error("aviso falhou", (e as Error).message));
    }
  }));
  const faltaram = fila.length;
  if (faltaram) console.error("avisos: faltou tempo para", faltaram, "aparelhos");
  await apagarSobrasDaSincronizacao().catch(() => {});
  return Response.json({ hoje, enviados, removidos, faltaram });
}
