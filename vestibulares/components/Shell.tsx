"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useEstado } from "@/lib/store";
import { useSaida } from "@/lib/saida";
import { proximaProva } from "@/lib/dominio";
import { dataCurta, diasAte } from "@/lib/format";
import { cx } from "./ui";
import { SincronizarAvisos } from "./SincronizarAvisos";
import { BuscaOutros } from "./BuscaOutros";
import { BuscaRapida, abrirBusca, type ItemNav } from "./BuscaRapida";
import { VoltarAoTopo } from "./VoltarAoTopo";
import { Toasts } from "./Toasts";
import { Offline } from "./Offline";
import { compartilharSite } from "@/lib/compartilhar";
import { definirTema, useTema, type Tema } from "@/lib/tema";
// guarda o convite de instalação do navegador desde a primeira página aberta
import "@/lib/instalar";
import {
  IconBell, IconBook, IconBriefcase, IconBuilding, IconCalendar, IconCap, IconChart, IconCheck, IconClipboard, IconCompass, IconFile, IconFlag, IconGift, IconHome, IconList, IconMedal, IconMonitor, IconMoon, IconSearch,
  IconSettings, IconShare, IconStar, IconSun, IconTarget, IconTrophy, IconWallet, IconX,
} from "./icons";

const NAV = [
  { href: "/", rotulo: "Painel", icone: IconHome, chaves: "inicio home resumo contagem tarefas" },
  { href: "/minhas-inscricoes", rotulo: "Minhas inscrições", icone: IconCheck, chaves: "onde estou inscrito inscrita feitas ja fiz resultado" },
  { href: "/inscricoes", rotulo: "Inscrições", icone: IconClipboard, chaves: "abertas prazos datas" },
  { href: "/documentos", rotulo: "Documentos", icone: IconFile, chaves: "hungria historico certificado traducao rg identidade carta motivacao falta pronto" },
  { href: "/vestibulares", rotulo: "Vestibulares", icone: IconList, chaves: "acompanhar checklist status" },
  { href: "/calendario", rotulo: "Calendário", icone: IconCalendar, chaves: "datas provas agenda mes" },
  { href: "/avisos", rotulo: "Avisos", icone: IconBell, chaves: "notificacao lembrete celular google agenda" },
  { href: "/chances", rotulo: "Onde eu passo", icone: IconCompass, chaves: "chances aprovacao usp unicamp enem-usp federais" },
  { href: "/plano-sisu", rotulo: "Plano Sisu", icone: IconStar, chaves: "primeira segunda opcao escolher curso estrategia sugestao" },
  { href: "/plano-prouni", rotulo: "Plano ProUni", icone: IconBook, chaves: "primeira segunda opcao bolsa mackenzie puc fei fiap ibmec estrategia" },
  { href: "/bolsas", rotulo: "Bolsas", icone: IconCap, chaves: "bolsa desconto merito social renda taxa isencao inteli insper maua faap espm mackenzie puc" },
  { href: "/vagas-olimpicas", rotulo: "Vagas olímpicas", icone: IconMedal, chaves: "obs obgp olimpiada saber geopolitica medalha unesp ufabc" },
  { href: "/concursos", rotulo: "Concursos", icone: IconBriefcase, chaves: "concurso publico emprego trabalho edital banco central seduc cetesb coren ensino medio tecnico mecatronica estado" },
  { href: "/resultados", rotulo: "Resultados", icone: IconFlag, chaves: "resultado data quando sai lista chamada divulgacao nota" },
  { href: "/aprovacoes", rotulo: "Aprovações", icone: IconTrophy, chaves: "passei aprovado chamada lista espera matricula anotar" },
  { href: "/sisu", rotulo: "Sisu & notas de corte", icone: IconTarget, chaves: "nota corte pesos simulador federais" },
  { href: "/prouni", rotulo: "ProUni & Fies", icone: IconGift, chaves: "bolsa financiamento particular" },
  { href: "/faculdades", rotulo: "Faculdades", icone: IconBuilding, chaves: "universidades comparar favoritas" },
  { href: "/simulados", rotulo: "Simulados", icone: IconChart, chaves: "notas evolucao acertos tri grafico" },
  { href: "/valores", rotulo: "Valores das inscrições", icone: IconWallet, chaves: "taxa preco custo dinheiro isencao" },
  { href: "/ajustes", rotulo: "Ajustes", icone: IconSettings, chaves: "perfil nome backup exportar importar tema escola" },
] as const;

const TEMAS: { valor: Tema; rotulo: string; icone: typeof IconSun }[] = [
  { valor: "sistema", rotulo: "Automático", icone: IconMonitor },
  { valor: "claro", rotulo: "Claro", icone: IconSun },
  { valor: "escuro", rotulo: "Escuro", icone: IconMoon },
];

/** Três botões pequenos: automático (segue o aparelho), claro, escuro. */
export function SeletorTema({ escuro = true }: { escuro?: boolean }) {
  const tema = useTema();
  return (
    <div role="radiogroup" aria-label="Tema" className={cx("flex rounded-full p-1", escuro ? "bg-white/[0.07]" : "bg-surface-2")}>
      {TEMAS.map(({ valor, rotulo, icone: Icone }) => {
        const at = tema === valor;
        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={at}
            title={rotulo}
            onClick={() => definirTema(valor)}
            className={cx(
              "flex h-7 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-[12px] font-medium transition-colors duration-200",
              at
                ? escuro ? "bg-frame-ink text-frame" : "bg-ink text-surface"
                : escuro ? "text-frame-ink-2 hover:text-frame-ink" : "text-ink-3 hover:text-ink",
            )}
          >
            <Icone size={14} />
            <span className={at ? "" : "sr-only"}>{rotulo}</span>
          </button>
        );
      })}
    </div>
  );
}

function BotaoBusca() {
  return (
    <button
      type="button"
      onClick={abrirBusca}
      className="group mx-1 mb-4 flex h-10 w-[calc(100%-0.5rem)] items-center gap-2.5 rounded-full border border-frame-line bg-white/[0.04] px-3.5 text-[13.5px] text-frame-ink-2 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-frame-ink"
    >
      <IconSearch size={16} />
      Buscar
      <span className="ml-auto rounded-md border border-frame-line px-1.5 py-px text-[11px] font-semibold tracking-wide">Ctrl K</span>
    </button>
  );
}

function ativo(pathname: string, href: string) {
  const p = pathname.replace(/\/$/, "") || "/";
  return href === "/" ? p === "/" : p === href || p.startsWith(href + "/");
}

/** Página do modo azul: os cursos fora do foco. Não entra no menu nem na busca. */
const OUTROS = "/outros-cursos/";
/** Menu do modo azul. */
const NAV_AZUL: readonly ItemNav[] = [
  { href: "/outros-cursos", rotulo: "Resumo", icone: IconHome },
  { href: "/outros-cursos/cursos", rotulo: "Onde eu passo", icone: IconCompass },
  { href: "/outros-cursos/faculdades", rotulo: "Faculdades", icone: IconBuilding },
  { href: "/outros-cursos/notas-de-corte", rotulo: "Notas de corte", icone: IconTarget },
  { href: "/outros-cursos/prouni", rotulo: "ProUni", icone: IconGift },
  { href: "/outros-cursos/usp", rotulo: "USP pelo Enem", icone: IconCap },
  { href: "/outros-cursos/minha-lista", rotulo: "Minha lista", icone: IconStar },
];
/** Última página aberta em cada modo, para voltar a ela. */
const ultima = { verde: "/", azul: OUTROS };

/** Item marcado no menu: no modo azul, "Resumo" só na própria página. */
const marcado = (pathname: string, href: string) => (href === "/outros-cursos" ? pathname.replace(/\/$/, "") === href : ativo(pathname, href));

/** Liga e desliga o modo azul, que mostra só os cursos fora do foco. */
function useModo(pathname: string) {
  const router = useRouter();
  const azul = ativo(pathname, OUTROS.slice(0, -1));
  useEffect(() => { ultima[azul ? "azul" : "verde"] = pathname; }, [azul, pathname]);
  const trocar = () => {
    const html = document.documentElement;
    html.classList.add("trocando-tema");
    window.setTimeout(() => html.classList.remove("trocando-tema"), 900);
    router.push(azul ? ultima.verde : ultima.azul);
  };
  return { azul, trocar };
}

/** Chave do topo do celular: verde = meu foco, azul = outros cursos. */
function ChaveModo({ azul, trocar }: { azul: boolean; trocar: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={azul}
      aria-label="Ver só os cursos fora do meu foco"
      onClick={trocar}
      className="ml-auto flex h-9 shrink-0 items-center gap-2 rounded-full bg-white/10 px-1.5 text-[13.5px] font-medium text-frame-ink transition active:scale-95"
    >
      <span className="relative block h-6 w-10 rounded-full bg-accent">
        <span className={cx("absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300", azul && "translate-x-4")} />
      </span>
    </button>
  );
}

/** A mesma troca, na barra lateral do computador. */
function ModoLateral({ azul, trocar }: { azul: boolean; trocar: () => void }) {
  return (
    <div role="group" aria-label="Cursos mostrados" className="mx-1 mb-3 flex rounded-full bg-white/[0.07] p-1">
      {[{ v: false, r: "Meu foco" }, { v: true, r: "Outros cursos" }].map(({ v, r }) => (
        <button
          key={r}
          type="button"
          aria-pressed={azul === v}
          onClick={() => { if (azul !== v) trocar(); }}
          className={cx("h-8 flex-1 rounded-full text-[13px] font-medium transition-colors", azul === v ? "bg-accent font-semibold text-accent-ink" : "text-frame-ink-2 hover:text-frame-ink")}
        >
          {r}
        </button>
      ))}
    </div>
  );
}

function ProximaProva() {
  const estado = useEstado();
  if (!estado) return <div className="h-[78px] animate-pulse rounded-2xl bg-white/5" />;
  const prova = proximaProva(estado);
  if (!prova) return null;
  const d = diasAte(prova.data);
  return (
    <Link href="/calendario" className="levanta block rounded-2xl bg-accent p-3.5 text-accent-ink shadow-accent">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] opacity-70">Próxima prova</p>
      <p className="mt-1 truncate font-display text-[15px] font-bold">{prova.exameNome}</p>
      <p className="tnum text-[12.5px]">
        {dataCurta(prova.data)} · <span className="font-bold">{d === 0 ? "hoje" : `${d} dias`}</span>
        {!prova.confirmada && <span className="opacity-70"> · estimada</span>}
      </p>
    </Link>
  );
}

function TopoMobile({ pathname, azul, trocar }: { pathname: string; azul: boolean; trocar: () => void }) {
  // o menu fica aberto só na página em que foi aberto (fecha sozinho ao navegar)
  const [abertoEm, setAbertoEm] = useState<string | null>(null);
  const aberto = abertoEm === pathname;
  const fechar = useCallback(() => setAbertoEm(null), []);
  const { saindo, sair } = useSaida(aberto, fechar);
  const nav: readonly ItemNav[] = azul ? NAV_AZUL : NAV;
  const atual = nav.find((n) => marcado(pathname, n.href));
  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && sair();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aberto, sair]);
  return (
    <header className={cx("sticky top-0 z-40 bg-frame pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] lg:hidden", saindo && "saindo")}>
      <div className="flex h-14 items-center gap-2.5 bg-frame/90 px-3.5 text-frame-ink backdrop-blur-md">
        <Link href={azul ? OUTROS : "/"} className="flex shrink-0 items-center gap-2.5">
          <Marca />
          <span className="whitespace-nowrap font-display text-[17px] font-extrabold max-[359px]:sr-only">Rumo 2027</span>
        </Link>
        <ChaveModo azul={azul} trocar={trocar} />
        <button
          type="button"
          onClick={() => { fechar(); abrirBusca(); }}
          aria-label="Buscar"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-frame-ink transition active:scale-95"
        >
          <IconSearch size={17} />
        </button>
        <button
          type="button"
          onClick={() => (aberto ? sair() : setAbertoEm(pathname))}
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          className="flex h-9 min-w-0 items-center gap-2 rounded-full bg-white/10 px-3.5 text-[13.5px] font-medium text-frame-ink transition active:scale-95"
        >
          {aberto ? <IconX size={16} /> : <span aria-hidden className="flex w-4 flex-col gap-[3px]"><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /></span>}
          <span className="max-w-[9.5rem] truncate">{aberto ? "Fechar" : atual?.rotulo ?? "Menu"}</span>
        </button>
      </div>
      {aberto && (
        <>
          <div className="gaveta-fundo fixed inset-0 top-[calc(3.5rem+env(safe-area-inset-top))] bg-black/50 backdrop-blur-[2px]" onClick={sair} aria-hidden />
          <nav id="menu-mobile" aria-label="Principal" className="menu-entrada cascata absolute inset-x-1.5 top-full grid max-h-[calc(100dvh-4rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] grid-cols-2 gap-1.5 overflow-y-auto overscroll-contain rounded-[22px] bg-surface p-2.5 shadow-pop">
            {nav.map(({ href, rotulo, icone: Icone }) => (
              <Link
                key={href}
                href={href}
               
                onClick={fechar}
                aria-current={marcado(pathname, href) ? "page" : undefined}
                className={cx(
                  "flex min-h-12 items-center gap-2.5 rounded-2xl px-3 py-2 text-[14px] font-medium leading-tight transition active:scale-[0.97]",
                  marcado(pathname, href) ? "bg-ink text-surface" : "bg-surface-2 text-ink-2",
                )}
              >
                <Icone size={17} />
                <span className="min-w-0">{rotulo}</span>
              </Link>
            ))}
            <div className="col-span-2 mt-1 flex items-center gap-3 rounded-2xl bg-surface-2 py-2 pl-3.5 pr-2">
              <span className="text-[13px] font-medium text-ink-2">Tema</span>
              <div className="ml-auto w-[13.5rem]"><SeletorTema escuro={false} /></div>
            </div>
            <button
              type="button"
              onClick={() => { fechar(); compartilharSite(); }}
              className="col-span-2 flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-line px-3 text-[14px] font-medium text-ink-2 transition active:scale-[0.97]"
            >
              <IconShare size={16} /> Mandar o site para um amigo
            </button>
          </nav>
        </>
      )}
    </header>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { azul, trocar } = useModo(pathname);
  return (
    <div data-modo={azul ? "outros" : undefined} className="min-h-dvh bg-frame lg:grid lg:grid-cols-[252px_minmax(0,1fr)] lg:gap-3 lg:p-3">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2.5 focus:text-[14px] focus:font-semibold focus:text-accent-ink">Pular para o conteúdo</a>
      {/* Barra lateral (desktop), sobre a moldura escura */}
      <aside className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] flex-col text-frame-ink lg:flex">
        <Link href={azul ? OUTROS : "/"} className="flex items-center gap-2.5 px-3 pb-6 pt-3 [@media(max-height:860px)]:pb-4">
          <Marca />
          <span className="leading-tight">
            <span className="font-display block text-[17px] font-extrabold">Rumo 2027</span>
            <span className="block text-[12px] text-frame-ink-2">{azul ? "Fora do meu foco" : "Engenharia & tecnologia"}</span>
          </span>
        </Link>
        <ModoLateral azul={azul} trocar={trocar} />
        <BotaoBusca />
        <nav className="rolagem-escura flex-1 space-y-1 overflow-y-auto overscroll-contain px-1 [@media(max-height:860px)]:space-y-0.5" aria-label="Principal">
          {(azul ? NAV_AZUL : NAV).map(({ href, rotulo, icone: Icone }: ItemNav) => {
            const at = marcado(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={at ? "page" : undefined}
                className={cx(
                  "group flex h-10 items-center gap-3 rounded-full px-3.5 text-[14px] font-medium transition-colors duration-200 [@media(max-height:860px)]:h-9",
                  at ? "bg-frame-ink text-frame font-semibold" : "text-frame-ink-2 hover:bg-white/[0.07] hover:text-frame-ink",
                )}
              >
                <Icone size={17} className={cx("transition-transform duration-300", !at && "group-hover:translate-x-0.5")} />
                {rotulo}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-3 px-1 pb-1 pt-4">
          {!azul && <ProximaProva />}
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1"><SeletorTema /></div>
            <button
              type="button"
              onClick={() => compartilharSite()}
              title="Mandar o site para um amigo"
              aria-label="Mandar o site para um amigo"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[0.07] text-frame-ink-2 transition hover:bg-white/[0.12] hover:text-frame-ink active:scale-95"
            >
              <IconShare size={15} />
            </button>
          </div>
          <p className="px-2 text-[11.5px] leading-snug text-frame-ink-2 [@media(max-height:820px)]:hidden">Seus dados ficam salvos só neste navegador. Faça backup em Ajustes.</p>
        </div>
      </aside>
      {azul ? <BuscaOutros /> : <BuscaRapida nav={NAV} />}
      <Offline />
      <Toasts />
      <VoltarAoTopo />

      {/* Topo (mobile) */}
      <TopoMobile pathname={pathname} azul={azul} trocar={trocar} />

      <div className="ml-[max(0.375rem,env(safe-area-inset-left))] mr-[max(0.375rem,env(safe-area-inset-right))] min-h-[calc(100dvh-4rem)] rounded-[26px] bg-bg lg:mx-0 lg:min-h-[calc(100dvh-1.5rem)] lg:rounded-[30px]">
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 md:px-8 md:pt-10">
          <div key={pathname} className="entra-pagina">{children}</div>
          <SincronizarAvisos />
        </main>
      </div>
    </div>
  );
}

function Marca() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent font-display text-[16px] font-extrabold text-accent-ink shadow-accent">R</span>
  );
}
