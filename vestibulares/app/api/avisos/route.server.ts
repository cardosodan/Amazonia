import { apagarRegistro, caminho, enviar, lerRegistro, salvarRegistro, todosCaminhos, validarLembretes, validarSubscription, type Notificacao } from "@/lib/servidor-avisos";

const LIMITE_CORPO = 400_000;

/** Limite simples por endereço (por instância do servidor): 30 pedidos a cada 10 minutos. */
const JANELA_MS = 10 * 60 * 1000;
const MAX_PEDIDOS = 30;
const pedidos = new Map<string, { inicio: number; n: number }>();

function excedeuLimite(req: Request) {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  const agora = Date.now();
  if (pedidos.size > 5000) for (const [k, v] of pedidos) if (agora - v.inicio > JANELA_MS) pedidos.delete(k);
  const p = pedidos.get(ip);
  if (!p || agora - p.inicio > JANELA_MS) {
    pedidos.set(ip, { inicio: agora, n: 1 });
    return false;
  }
  p.n++;
  return p.n > MAX_PEDIDOS;
}

/** Só aceita pedidos feitos pelo próprio site (outro site não consegue usar esta rota pelo navegador de alguém). */
function mesmaOrigem(req: Request) {
  const origem = req.headers.get("origin");
  if (!origem) return false;
  try {
    return new URL(origem).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

/** O site é para amigos: muito mais aparelhos que isto é abuso, e atrasaria os avisos de todo mundo. */
const MAX_APARELHOS = 1000;

const BOAS_VINDAS: Notificacao = {
  titulo: "Avisos ligados",
  corpo: "Pronto! Os lembretes do Rumo 2027 vão chegar assim, às 8h (horário de Manaus).",
  url: "/avisos/",
  tag: "teste",
};

const SEM_CACHE = { "cache-control": "no-store" };

/**
 * Guarda (ou apaga) a inscrição de notificações deste aparelho e a lista de
 * avisos que ele quer receber. Corpo: { acao: "salvar" | "teste" | "remover", subscription, lembretes }.
 */
export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return Response.json({ erro: "origem não permitida" }, { status: 403, headers: SEM_CACHE });
  if (excedeuLimite(req)) return Response.json({ erro: "muitos pedidos, tente mais tarde" }, { status: 429, headers: SEM_CACHE });
  if (!(req.headers.get("content-type") ?? "").startsWith("application/json")) return Response.json({ erro: "formato inválido" }, { status: 415, headers: SEM_CACHE });
  if (Number(req.headers.get("content-length") ?? 0) > LIMITE_CORPO) return Response.json({ erro: "grande demais" }, { status: 413, headers: SEM_CACHE });
  const texto = await req.text();
  if (texto.length > LIMITE_CORPO) return Response.json({ erro: "grande demais" }, { status: 413, headers: SEM_CACHE });
  let corpo: { acao?: string; subscription?: unknown; lembretes?: unknown };
  try {
    corpo = JSON.parse(texto);
  } catch {
    return Response.json({ erro: "json inválido" }, { status: 400, headers: SEM_CACHE });
  }
  if (!corpo || typeof corpo !== "object") return Response.json({ erro: "json inválido" }, { status: 400, headers: SEM_CACHE });
  if (!["salvar", "teste", "remover"].includes(corpo.acao ?? "")) return Response.json({ erro: "ação inválida" }, { status: 400, headers: SEM_CACHE });
  const sub = validarSubscription(corpo.subscription);
  if (!sub) return Response.json({ erro: "inscrição inválida" }, { status: 400, headers: SEM_CACHE });

  if (corpo.acao === "remover") {
    await apagarRegistro(sub.endpoint);
    return Response.json({ ok: true }, { headers: SEM_CACHE });
  }

  if (corpo.acao === "teste") {
    const r = await enviar(sub, BOAS_VINDAS);
    return Response.json({ ok: r === "ok", resultado: r }, { status: r === "ok" ? 200 : 502, headers: SEM_CACHE });
  }

  const lembretes = validarLembretes(corpo.lembretes);
  const anterior = await lerRegistro(caminho(sub.endpoint));
  if (!anterior) {
    // aparelho novo: só entra na lista se o serviço de notificações confirmar que ele existe
    if ((await todosCaminhos()).length >= MAX_APARELHOS) return Response.json({ erro: "limite de aparelhos" }, { status: 503, headers: SEM_CACHE });
    const r = await enviar(sub, BOAS_VINDAS);
    if (r !== "ok") return Response.json({ erro: "aparelho não confirmado", resultado: r }, { status: 502, headers: SEM_CACHE });
  }
  const ids = new Set(lembretes.map((l) => l.id));
  await salvarRegistro({
    subscription: sub,
    lembretes,
    enviados: (anterior?.enviados ?? []).filter((id) => ids.has(id)),
    atualizadoEm: new Date().toISOString(),
  });
  return Response.json({ ok: true, total: lembretes.length, novo: !anterior }, { headers: SEM_CACHE });
}
