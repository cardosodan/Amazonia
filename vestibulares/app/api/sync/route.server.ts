import { apagarConvite, apagarSync, criarConvite, gravarSync, lerConvite, lerSync } from "@/lib/servidor-sync";

const LIMITE_CORPO = 300_000;
const JANELA_MS = 10 * 60 * 1000;
/** Pedidos por endereço a cada 10 minutos (por instância do servidor). Criar é o mais caro e o mais raro. */
const MAXIMO = { ler: 900, salvar: 150, criar: 12, vazio: 20 };
type Balde = keyof typeof MAXIMO;
const pedidos = new Map<string, { inicio: number; n: number }>();

const chaveDe = (req: Request, balde: Balde) => `${balde}|${req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?"}`;

/** Procurou demais por registros que não existem: provável tentativa de adivinhar ou de gastar o armazenamento. */
function tentouDemais(req: Request) {
  const p = pedidos.get(chaveDe(req, "vazio"));
  return !!p && Date.now() - p.inicio <= JANELA_MS && p.n >= MAXIMO.vazio;
}

function excedeu(req: Request, balde: Balde) {
  const chave = chaveDe(req, balde);
  const agora = Date.now();
  if (pedidos.size > 5000) for (const [k, v] of pedidos) if (agora - v.inicio > JANELA_MS) pedidos.delete(k);
  const p = pedidos.get(chave);
  if (!p || agora - p.inicio > JANELA_MS) {
    pedidos.set(chave, { inicio: agora, n: 1 });
    return false;
  }
  p.n++;
  return p.n > MAXIMO[balde];
}

/** Só aceita pedidos feitos pelo próprio site. */
function mesmaOrigem(req: Request) {
  const origem = req.headers.get("origin");
  if (!origem) return false;
  try {
    return new URL(origem).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

const responder = (corpo: object, status = 200) => Response.json(corpo, { status, headers: { "cache-control": "no-store" } });
function naoExiste(req: Request) {
  excedeu(req, "vazio");
  return responder({ apagado: true });
}

const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const DADOS = /^[A-Za-z0-9_-]{20,290000}$/;

const BALDE: Record<string, Balde> = { ler: "ler", "ler-convite": "ler", salvar: "salvar", apagar: "salvar", "apagar-convite": "salvar", criar: "criar", convidar: "criar" };

/**
 * Sincronização entre aparelhos. O `token` (32 bytes, derivado da chave) diz qual
 * registro é; os `dados` já chegam cifrados e o servidor não tem como abrir.
 */
export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return responder({ erro: "origem não permitida" }, 403);
  if (!(req.headers.get("content-type") ?? "").startsWith("application/json")) return responder({ erro: "formato inválido" }, 415);
  if (Number(req.headers.get("content-length") ?? 0) > LIMITE_CORPO) return responder({ erro: "grande demais" }, 413);
  const texto = await req.text();
  if (texto.length > LIMITE_CORPO) return responder({ erro: "grande demais" }, 413);
  let c: { acao?: unknown; token?: unknown; rev?: unknown; dados?: unknown; fresco?: unknown } | null;
  try {
    c = JSON.parse(texto);
  } catch {
    return responder({ erro: "json inválido" }, 400);
  }
  if (!c || typeof c !== "object" || typeof c.acao !== "string" || !Object.hasOwn(BALDE, c.acao)) return responder({ erro: "ação inválida" }, 400);
  if (typeof c.token !== "string" || !TOKEN.test(c.token)) return responder({ erro: "token inválido" }, 400);
  if (tentouDemais(req) || excedeu(req, BALDE[c.acao])) return responder({ erro: "muitos pedidos, tente mais tarde" }, 429);
  const { acao, token } = c;
  const dados = typeof c.dados === "string" && DADOS.test(c.dados) ? c.dados : null;
  const rev = Number.isSafeInteger(c.rev) && (c.rev as number) >= 0 ? (c.rev as number) : null;

  try {
    switch (acao) {
      case "ler": {
        const g = await lerSync(token, c.fresco === true);
        if (!g) return naoExiste(req);
        return responder(g.rev === rev ? { igual: true } : { rev: g.rev, dados: g.dados });
      }
      case "criar":
      case "salvar": {
        if (!dados || rev == null || (acao === "criar") !== (rev === 0)) return responder({ erro: "dados inválidos" }, 400);
        const r = await gravarSync(token, rev, dados);
        if (r.ok) return responder({ ok: true, rev: r.rev });
        return responder(r.atual ? { conflito: true, rev: r.atual.rev, dados: r.atual.dados } : { apagado: true });
      }
      case "apagar":
        await apagarSync(token);
        return responder({ ok: true });
      case "convidar":
        if (!dados || dados.length > 500) return responder({ erro: "dados inválidos" }, 400);
        await criarConvite(token, dados);
        return responder({ ok: true });
      case "ler-convite": {
        const d = await lerConvite(token);
        return d ? responder({ dados: d }) : naoExiste(req);
      }
      default:
        await apagarConvite(token);
        return responder({ ok: true });
    }
  } catch (e) {
    console.error("sync falhou", acao, (e as Error).constructor.name, (e as Error).message.slice(0, 200));
    return responder({ erro: "falha no servidor" }, 502);
  }
}
