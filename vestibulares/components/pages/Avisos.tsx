"use client";

import Link from "next/link";
import { useState } from "react";
import { atualizar, useEstado } from "@/lib/store";
import { ANTECEDENCIAS, TIPOS_AVISO, assinatura, assinaturaCalendario, compromissos, compromissosAtivos, lembretes } from "@/lib/avisos";
import { baixarArquivo, gerarICSAvisos } from "@/lib/ics";
import { ativarPush, desativarPush, noIphone, suportePush, testarPush } from "@/lib/push";
import { dataCurta, diasAte } from "@/lib/format";
import type { TipoAviso } from "@/lib/types";
import { ItemExpansivel } from "../ItemExpansivel";
import { IconBell, IconCheck, IconDownload, IconMail, IconPhone } from "../icons";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, Chip, PageHeader, Stat, Vazio, cx } from "../ui";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function quandoTexto(iso: string) {
  const n = diasAte(iso);
  return n === 0 ? "hoje" : n === 1 ? "amanhã" : `em ${n} dias`;
}

export function Avisos() {
  const estado = useEstado();
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState<{ tom: "sucesso" | "perigo" | "info"; texto: string } | null>(null);
  const [verTodos, setVerTodos] = useState(false);
  const [verAvisos, setVerAvisos] = useState(false);
  const [, setVersao] = useState(0);
  if (!estado) return <Carregando />;

  const cfg = estado.avisos;
  const todos = compromissos(estado).filter((c) => !c.marco?.feito);
  const ativos = compromissosAtivos(estado);
  const lista = lembretes(estado);
  const silenciados = todos.filter((c) => cfg.silenciados.includes(c.id));
  const visiveis = todos.filter((c) => !cfg.silenciados.includes(c.id));
  const suporte = suportePush();
  const ligado = cfg.push.ativo;
  const calMudou = !!cfg.hashCalendario && cfg.hashCalendario !== assinaturaCalendario(estado);

  const acao = async (fn: () => Promise<void>, ok: string) => {
    setOcupado(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ tom: "sucesso", texto: ok });
    } catch (e) {
      setMsg({ tom: "perigo", texto: (e as Error).message || "Não deu certo. Tente de novo." });
    } finally {
      setOcupado(false);
      setVersao((v) => v + 1);
    }
  };

  const alternarTipo = (t: TipoAviso) =>
    atualizar((s) => { s.avisos.tipos = s.avisos.tipos.includes(t) ? s.avisos.tipos.filter((x) => x !== t) : [...s.avisos.tipos, t]; });
  const alternarDias = (d: number) =>
    atualizar((s) => {
      const tem = s.avisos.antecedencias.includes(d);
      if (tem && s.avisos.antecedencias.length === 1) return; // pelo menos um
      s.avisos.antecedencias = tem ? s.avisos.antecedencias.filter((x) => x !== d) : [...s.avisos.antecedencias, d].sort((a, b) => b - a);
    });
  const silenciar = (id: string, sim: boolean) =>
    atualizar((s) => { s.avisos.silenciados = sim ? [...new Set([...s.avisos.silenciados, id])] : s.avisos.silenciados.filter((x) => x !== id); });

  const baixarCalendario = () => {
    const site = `${window.location.origin}${BASE}`;
    baixarArquivo("rumo-2027-avisos.ics", gerarICSAvisos(ativos, cfg.antecedencias, site), "text/calendar;charset=utf-8");
    atualizar((s) => { s.avisos.hashCalendario = assinaturaCalendario(s); });
  };

  const mostrados = verTodos ? visiveis : visiveis.slice(0, 25);

  return (
    <>
      <PageHeader
        kicker="Não esquecer"
        titulo="Avisos"
        sub="Escolha o que é importante e receba lembretes no celular ou no seu calendário, que também pode te mandar e-mail."
      />

      {msg && <div className="mb-4"><Aviso tom={msg.tom}>{msg.texto}</Aviso></div>}

      <div className="cascata grid gap-4 lg:grid-cols-2">
        <Card tom="escuro">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-ink"><IconPhone size={18} /></span>
            <div>
              <h2 className="font-display text-[19px] font-bold">Notificação no celular</h2>
              <p className="text-[13px] text-inv-ink/70">Chega às 8h (horário de Manaus), mesmo com o site fechado.</p>
            </div>
          </div>

          {ligado ? (
            <>
              <p className="flex items-center gap-2 text-[14.5px] font-semibold text-accent"><span className="pulso inline-block size-2 rounded-full bg-accent" /> Ligado neste aparelho</p>
              <p className="mt-1 text-[13px] text-inv-ink/70">
                {lista.length} aviso{lista.length === 1 ? "" : "s"} programado{lista.length === 1 ? "" : "s"}
                {lista[0] && <> · o próximo chega {quandoTexto(lista[0].quando)}</>}.
                {" "}A lista se atualiza sozinha quando você muda algo aqui no site.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variante="primario" disabled={ocupado} onClick={() => acao(testarPush, "Teste enviado. Deve chegar em alguns segundos.")}>Enviar um teste</Button>
                <Button
                  disabled={ocupado}
                  className="!border-white/20 !bg-transparent !text-inv-ink hover:!bg-white/10"
                  onClick={() => acao(async () => { await desativarPush(); atualizar((s) => { s.avisos.push = { ativo: false }; }); }, "Avisos desligados neste aparelho.")}
                >
                  Desligar
                </Button>
              </div>
            </>
          ) : suporte === "instalar-iphone" ? (
            <div className="space-y-2 text-[13.5px] text-inv-ink/85">
              <p>No iPhone, as notificações só funcionam com o site instalado na tela de início (iOS 16.4 ou mais novo):</p>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Abra este site no <strong>Safari</strong>.</li>
                <li>Toque em <strong>Compartilhar</strong> (o quadrado com a seta) e depois em <strong>Adicionar à Tela de Início</strong>.</li>
                <li>Abra o <strong>Rumo 2027</strong> pelo ícone novo, volte nesta página e toque em <strong>Ativar avisos neste aparelho</strong>. Um aviso de teste chega na hora.</li>
              </ol>
            </div>
          ) : suporte === "bloqueado" ? (
            <p className="text-[13.5px] text-inv-ink/85">As notificações deste site estão bloqueadas no navegador. Libere em <strong>Configurações do site → Notificações</strong> (no cadeado ao lado do endereço) e recarregue a página.</p>
          ) : suporte === "sem-suporte" ? (
            <p className="text-[13.5px] text-inv-ink/85">Este navegador não aceita notificações de sites. No Android use o Chrome; no iPhone, o Safari com o site na tela de início. Ou use o calendário ao lado.</p>
          ) : (
            <>
              <p className="text-[13.5px] text-inv-ink/85">Ative em cada aparelho onde quiser receber (celular, computador). Você vai receber um teste na hora para conferir.</p>
              <Button
                variante="primario"
                className="mt-4"
                disabled={ocupado || ativos.length === 0}
                onClick={() =>
                  acao(async () => {
                    await ativarPush(lista);
                    atualizar((s) => { s.avisos.push = { ativo: true, hashEnviado: assinatura(lista), enviadoEm: new Date().toISOString() }; });
                  }, "Pronto! Avisos ligados neste aparelho. Mandamos um teste agora.")
                }
              >
                <IconBell size={16} /> {ocupado ? "Ativando…" : "Ativar avisos neste aparelho"}
              </Button>
              {ativos.length === 0 && <p className="mt-2 text-[12.5px] text-inv-ink/60">Acompanhe algum vestibular primeiro.</p>}
            </>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-text"><IconMail size={18} /></span>
            <div>
              <h2 className="font-display text-[19px] font-bold">No calendário e por e-mail</h2>
              <p className="text-[13px] text-ink-3">Google Agenda, calendário do iPhone ou Outlook, com os alertas já configurados.</p>
            </div>
          </div>
          {calMudou && (
            <div className="mb-3"><Aviso tom="alerta">Suas datas mudaram desde a última vez que você baixou. Baixe de novo e importe na mesma agenda.</Aviso></div>
          )}
          <Button variante={calMudou || !cfg.hashCalendario ? "primario" : "secundario"} disabled={ativos.length === 0} onClick={baixarCalendario}>
            <IconDownload size={16} /> Baixar avisos (.ics) · {ativos.length} datas
          </Button>
          <details className="group mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-[13.5px] text-ink-2">
            <summary className="cursor-pointer font-semibold text-ink">Google Agenda, com aviso por e-mail</summary>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5">
              <li>No computador, abra <strong>calendar.google.com</strong> → engrenagem → <strong>Configurações</strong> → <strong>Adicionar agenda</strong> → <strong>Criar nova agenda</strong>. Chame de &quot;Rumo 2027&quot;.</li>
              <li>Nas configurações dessa agenda, em <strong>Notificações de eventos de dia inteiro</strong>, adicione <strong>E-mail</strong> e <strong>Notificação</strong> (ex.: 1 semana antes e 1 dia antes, às 8h).</li>
              <li>Vá em <strong>Importar e exportar</strong>, escolha o arquivo baixado e a agenda &quot;Rumo 2027&quot;.</li>
              <li>Pronto: o app do Google Agenda no celular avisa e o Gmail recebe o e-mail.</li>
            </ol>
          </details>
          <details className="mt-2 rounded-2xl bg-surface-2 px-4 py-3 text-[13.5px] text-ink-2">
            <summary className="cursor-pointer font-semibold text-ink">iPhone / calendário da Apple</summary>
            <p className="mt-2">Abra o arquivo no iPhone (pelo Safari ou pelo app Arquivos) e toque em <strong>Adicionar tudo</strong>. Os alertas que você escolheu abaixo já vêm junto, às 8h.</p>
          </details>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader titulo="O que avisar" sub="Vale para o celular e para o arquivo do calendário." />
        <label className="mb-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-surface-2 p-4">
          <input type="checkbox" className="mt-1 size-4 accent-[var(--accent)]" checked={cfg.janeiro !== false} onChange={(e) => { const v = e.target.checked; atualizar((s) => { s.avisos.janeiro = v; }); }} />
          <span className="min-w-0">
            <span className="block text-[14px] font-semibold text-ink">Fiz o Enem 2026: me avise das datas para entrar em 2027</span>
            <span className="block text-[12.5px] text-ink-3">Inscrições e o resultado de todos os processos: Enem, Sisu, ProUni, Enem-USP, Unesp, Unicamp, UFPR, PSC da UFAM e os outros do site. As datas também aparecem no Painel e no Calendário.</span>
          </span>
        </label>
        <p className="mb-2 text-[12.5px] font-semibold uppercase tracking-wide text-ink-3">Tipos</p>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(TIPOS_AVISO) as TipoAviso[]).map((t) => (
            <Chip key={t} ativo={cfg.tipos.includes(t)} onClick={() => alternarTipo(t)}>{TIPOS_AVISO[t]}</Chip>
          ))}
        </div>
        <p className="mb-2 mt-4 text-[12.5px] font-semibold uppercase tracking-wide text-ink-3">Quando</p>
        <div className="flex flex-wrap gap-1.5">
          {ANTECEDENCIAS.map((a) => (
            <Chip key={a.dias} ativo={cfg.antecedencias.includes(a.dias)} onClick={() => alternarDias(a.dias)}>{a.rotulo}</Chip>
          ))}
          <Chip ativo={cfg.durante !== false} onClick={() => atualizar((s) => { s.avisos.durante = s.avisos.durante === false; })}>Toda semana enquanto estiver aberto</Chip>
        </div>
        <p className="mt-2 text-[12.5px] text-ink-3">
          Para inscrições, os dias acima valem antes de abrir e antes de fechar. Quando você toca em &quot;Já fiz a inscrição&quot;, os avisos dela param. O do pagamento e o do resultado continuam. Resultado avisa na véspera e no dia. As chamadas seguintes (2ª, 3ª…) avisam só dos processos que você acompanha ou em que já se inscreveu.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
          <Stat rotulo="Datas importantes" valor={ativos.length} />
          <Stat rotulo="Avisos programados" valor={lista.length} />
          <Stat rotulo="Próximo aviso" valor={lista[0] ? dataCurta(lista[0].quando) : "—"} detalhe={lista[0] ? quandoTexto(lista[0].quando) : undefined} />
        </div>
      </Card>

      <Card className="mt-4">
        <CardHeader titulo="Como os avisos vão chegar" sub="Os próximos avisos, com o texto que aparece no celular. Chegam às 8h (horário de Manaus)." />
        {lista.length === 0 ? (
          <Vazio titulo="Nenhum aviso programado" texto="Acompanhe vestibulares para receber avisos." />
        ) : (
          <ul className="divide-y divide-line">
            {(verAvisos ? lista : lista.slice(0, 8)).map((l) => (
              <ItemExpansivel key={l.id} alvo={ativos.find((c) => l.id.startsWith(`${c.id}:`))?.alvo} href={l.url} nome={l.titulo} destaque={l.titulo} titulo={l.titulo} className="flex gap-3 py-2.5" classeBotao="block text-[14px] font-medium">
                {(clicavel) => <>
                <p className="tnum w-14 shrink-0 pt-0.5 text-[12.5px] font-semibold text-ink-3">{dataCurta(l.quando)}</p>
                <div className="min-w-0 flex-1">
                  {clicavel}
                  <p className="text-[12.5px] text-ink-3">{l.corpo}</p>
                </div>
                </>}
              </ItemExpansivel>
            ))}
          </ul>
        )}
        {lista.length > 8 && (
          <Button tamanho="sm" className="mt-3" onClick={() => setVerAvisos((v) => !v)}>{verAvisos ? "Mostrar menos" : `Ver todos (${lista.length})`}</Button>
        )}
      </Card>

      <Card className="mt-4">
        <CardHeader
          titulo="Próximas datas"
          sub={<>Vêm dos vestibulares que você acompanha em <Link href="/vestibulares" className="underline">Vestibulares</Link> e das suas tarefas com data. Silencie o que não quiser receber.</>}
        />
        {visiveis.length === 0 ? (
          <Vazio titulo="Nada por aqui ainda" texto="Acompanhe vestibulares ou crie tarefas com data no Painel." />
        ) : (
          <ul className="divide-y divide-line">
            {mostrados.map((c) => {
              const off = !cfg.tipos.includes(c.tipo);
              const n = diasAte(c.data);
              return (
                <ItemExpansivel key={c.id} alvo={c.alvo} href={c.url} nome={c.titulo} destaque={<>{c.titulo} · {dataCurta(c.data)}</>} titulo={c.titulo} className={cx("flex items-center gap-3 py-2.5", off && "opacity-50")} classeBotao="line-clamp-2 text-[14px] font-medium">
                  {(clicavel) => <>
                  <div className={cx("tnum w-14 shrink-0 rounded-xl py-1 text-center", n <= 7 ? "bg-danger-soft text-danger" : n <= 30 ? "bg-warn-soft text-warn" : "bg-surface-2 text-ink-2")}>
                    <p className="text-[15px] font-bold leading-tight">{dataCurta(c.data).split(" ")[0]}</p>
                    <p className="text-[11px] uppercase leading-tight">{dataCurta(c.data).split(" ")[1]}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    {clicavel}
                    <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-ink-3">
                      {quandoTexto(c.data)}
                      {!c.confirmada && <Badge tom="alerta">estimada</Badge>}
                      {off && <span>· tipo desligado</span>}
                    </p>
                  </div>
                  <Button tamanho="sm" variante="fantasma" onClick={() => silenciar(c.id, true)} aria-label={`Silenciar ${c.titulo}`}>Silenciar</Button>
                  </>}
                </ItemExpansivel>
              );
            })}
          </ul>
        )}
        {visiveis.length > 25 && (
          <Button tamanho="sm" className="mt-3" onClick={() => setVerTodos((v) => !v)}>{verTodos ? "Mostrar menos" : `Ver todas (${visiveis.length})`}</Button>
        )}
        {silenciados.length > 0 && (
          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-2 text-[13px] font-semibold text-ink-2">Silenciados ({silenciados.length})</p>
            <ul className="space-y-1">
              {silenciados.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 text-[13px] text-ink-3">
                  <span className="min-w-0 truncate">{dataCurta(c.data)} · {c.titulo}</span>
                  <Button tamanho="sm" variante="fantasma" onClick={() => silenciar(c.id, false)}><IconCheck size={14} /> Reativar</Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {noIphone() && !ligado && suporte !== "instalar-iphone" && (
        <p className="mt-4 text-[12.5px] text-ink-3">Dica: no iPhone, os avisos ficam em Ajustes → Notificações → Rumo 2027.</p>
      )}
    </>
  );
}
