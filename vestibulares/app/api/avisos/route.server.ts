import { apagarRegistro, caminho, enviar, lerRegistro, salvarRegistro, validarLembretes, validarSubscription } from "@/lib/servidor-avisos";

/**
 * Guarda (ou apaga) a inscrição de notificações deste aparelho e a lista de
 * avisos que ele quer receber. Corpo: { acao: "salvar" | "teste" | "remover", subscription, lembretes }.
 */
export async function POST(req: Request) {
  const tamanho = Number(req.headers.get("content-length") ?? 0);
  if (tamanho > 400_000) return Response.json({ erro: "grande demais" }, { status: 413 });
  let corpo: { acao?: string; subscription?: unknown; lembretes?: unknown };
  try {
    corpo = await req.json();
  } catch {
    return Response.json({ erro: "json inválido" }, { status: 400 });
  }
  const sub = validarSubscription(corpo.subscription);
  if (!sub) return Response.json({ erro: "inscrição inválida" }, { status: 400 });

  if (corpo.acao === "remover") {
    await apagarRegistro(sub.endpoint);
    return Response.json({ ok: true });
  }

  if (corpo.acao === "teste") {
    const r = await enviar(sub, {
      titulo: "Avisos ligados",
      corpo: "Pronto! Os lembretes do Rumo 2027 vão chegar assim, às 8h (horário de Manaus).",
      url: "/avisos/",
      tag: "teste",
    });
    return Response.json({ ok: r === "ok", resultado: r }, { status: r === "ok" ? 200 : 502 });
  }

  const lembretes = validarLembretes(corpo.lembretes);
  const anterior = await lerRegistro(caminho(sub.endpoint));
  const ids = new Set(lembretes.map((l) => l.id));
  await salvarRegistro({
    subscription: sub,
    lembretes,
    enviados: (anterior?.enviados ?? []).filter((id) => ids.has(id)),
    atualizadoEm: new Date().toISOString(),
  });
  return Response.json({ ok: true, total: lembretes.length });
}
