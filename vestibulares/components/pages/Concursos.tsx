"use client";

import { BotaoInscrito } from "@/components/BotaoInscrito";
import { IconChevronRight, IconExternal } from "@/components/icons";
import { Aviso, Badge, Card, Carregando, LinkButton, PageHeader, Vazio } from "@/components/ui";
import { CICLO_CONCURSO, CONCURSOS, PREVISTOS, type Concurso, type Previsto } from "@/data/concursos";
import { inscricaoFeita } from "@/lib/feitas";
import { dataCurta, diasAte, dinheiro, fechou, horaDeManaus } from "@/lib/format";
import { useEstado } from "@/lib/store";

const jaAbriu = (c: Concurso) => !c.abre || Date.now() >= Date.parse(c.abreEm ?? `${c.abre}T00:00:00-04:00`);

/** Concursos de nível médio ou técnico em mecatrônica, separados entre Manaus e fora. */
export function Concursos() {
  const estado = useEstado();
  if (!estado) return <Carregando />;

  // primeiro os que já aceitam inscrição, pelo prazo; depois os que ainda vão abrir, pela abertura
  const ordem = (c: Concurso) => (jaAbriu(c) ? `0${c.fecha}` : `1${c.abre}`);
  const naoFechados = CONCURSOS.filter((c) => !fechou({ fim: c.fecha, fechaEm: c.fechaEm })).sort((a, b) => ordem(a).localeCompare(ordem(b)));
  // quem se inscreveu ainda precisa ver a prova e o resultado depois que fecha
  const fechados = CONCURSOS.filter((c) => fechou({ fim: c.fecha, fechaEm: c.fechaEm }));
  const inscritos = fechados.filter((c) => inscricaoFeita(estado, c.id, CICLO_CONCURSO));
  const encerrados = fechados.filter((c) => !inscritos.includes(c));
  const previstos = [
    { titulo: "Amazonas", lista: PREVISTOS.filter((p) => p.grupo === "manaus") },
    { titulo: "Outros estados e nacionais", lista: PREVISTOS.filter((p) => p.grupo === "fora") },
    { titulo: "Pedem faculdade", lista: PREVISTOS.filter((p) => p.grupo === "superior") },
  ].filter((g) => g.lista.length);

  return (
    <div>
      <PageHeader titulo="Concursos" sub="Para quem tem ensino médio ou técnico em mecatrônica. A prova é em Manaus, menos nos que têm o selo “Prova fora de Manaus”." />
      <Secao separa titulo="Para trabalhar em Manaus" lista={naoFechados.filter((c) => c.manaus)} />
      <Secao separa titulo="Para trabalhar fora de Manaus" lista={naoFechados.filter((c) => !c.manaus)} />
      {naoFechados.length === 0 && <Vazio titulo="Nenhum concurso aberto agora" texto="Os próximos aparecem aqui quando o edital sair." />}
      <Secao titulo="Você se inscreveu" lista={inscritos} />

      {previstos.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-[20px] font-bold text-ink">Previstos, ainda sem edital <span className="tnum text-[15px] font-medium text-ink-3">{PREVISTOS.length}</span></h2>
          <p className="mt-1 text-[13.5px] text-ink-2">Toque em um para ver vagas, salário e o que falta sair.</p>
          {previstos.map((g) => (
            <div key={g.titulo} className="mt-5">
              <h3 className="mb-2.5 text-[15px] font-semibold text-ink-2">{g.titulo} <span className="tnum font-medium text-ink-3">{g.lista.length}</span></h3>
              <Card className="py-1!">
                <ul className="divide-y divide-line">{g.lista.map((p) => <LinhaPrevisto key={p.nome} p={p} />)}</ul>
              </Card>
            </div>
          ))}
        </section>
      )}

      {encerrados.length > 0 && (
        <details className="mt-6">
          <summary className="cursor-pointer py-1.5 text-[14px] font-semibold text-accent-text">Encerrados ({encerrados.length})</summary>
          <ul className="mt-2 space-y-1.5 text-[13.5px] text-ink-2">
            {encerrados.map((c) => <li key={c.id}><b className="font-medium text-ink">{c.nome}</b>: {c.cargo}. Fechou em {dataCurta(c.fecha)}.</li>)}
          </ul>
        </details>
      )}

      <p className="mt-6 text-[12.5px] leading-relaxed text-ink-3">
        Dados conferidos nos editais em 28 e 29/12/2026. Os previstos vêm de notícias de sites de concursos e podem mudar: datas e cidades da prova só saem com o edital. Os horários são de Manaus. A maioria dos concursos exige 18 anos para assumir. Confira o edital antes de pagar.
      </p>
    </div>
  );
}

function Secao({ titulo, lista, separa }: { titulo: string; lista: Concurso[]; separa?: boolean }) {
  if (!lista.length) return null;
  const grupos = separa
    ? [{ nome: "Inscrições abertas", itens: lista.filter(jaAbriu) }, { nome: "Ainda não abriram", itens: lista.filter((c) => !jaAbriu(c)) }].filter((g) => g.itens.length)
    : [{ nome: "", itens: lista }];
  return (
    <section className="mt-6 first-of-type:mt-0">
      <h2 className="font-display text-[20px] font-bold text-ink">{titulo} <span className="tnum text-[15px] font-medium text-ink-3">{lista.length}</span></h2>
      {grupos.map((g) => (
        <div key={g.nome} className="mt-3 not-first-of-type:mt-6">
          {g.nome && <h3 className="mb-2.5 text-[15px] font-semibold text-ink-2">{g.nome} <span className="tnum font-medium text-ink-3">{g.itens.length}</span></h3>}
          <div className="grid gap-4 lg:grid-cols-2 lg:items-start">{g.itens.map((c) => <Ficha key={c.id} c={c} separa={separa} />)}</div>
        </div>
      ))}
    </section>
  );
}

function Prazo({ c }: { c: Concurso }) {
  if (fechou({ fim: c.fecha, fechaEm: c.fechaEm })) return <Badge>Encerrado</Badge>;
  if (!jaAbriu(c)) {
    const d = diasAte(c.abre!);
    return <Badge tom="info">{d <= 0 ? "Abre hoje" : d === 1 ? "Abre amanhã" : `Abre ${dataCurta(c.abre!)}`}</Badge>;
  }
  const d = diasAte(c.fecha);
  return <Badge tom={d <= 3 ? "perigo" : d <= 7 ? "alerta" : "sucesso"}>{d === 0 ? "Fecha hoje" : d === 1 ? "Fecha amanhã" : `Até ${dataCurta(c.fecha)} · ${d} dias`}</Badge>;
}

function Dado({ nome, children, largo }: { nome: string; children: React.ReactNode; largo?: boolean }) {
  return <div className={largo ? "col-span-2" : undefined}><dt className="text-[12px] text-ink-3">{nome}</dt><dd className="font-medium text-ink">{children}</dd></div>;
}

const NAO_SAIU = "Ainda não saiu";

function LinhaPrevisto({ p }: { p: Previsto }) {
  return (
    <li>
      <details className="group text-[13.5px] leading-relaxed">
        <summary className="flex cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink">{p.nome}</span>
            <span className="block text-ink-2">{p.cargo}</span>
            <span className="block text-[12.5px] text-ink-3">{p.fase}</span>
          </span>
          <IconChevronRight size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-90 motion-reduce:transition-none" />
        </summary>
        <dl className="space-y-2.5 pb-1 text-[13px]">
          <Dado nome="Escolaridade">{p.escolaridade ?? NAO_SAIU}</Dado>
          <Dado nome="Vagas">{p.vagas ?? NAO_SAIU}</Dado>
          <Dado nome="Salário">{p.salario ?? NAO_SAIU}</Dado>
          <Dado nome="Banca">{p.banca ?? "Ainda não foi escolhida"}</Dado>
          <Dado nome="Edital, inscrição, taxa e prova">{p.quando ?? "Ainda não saíram"}</Dado>
          {p.nota && <Dado nome="Bom saber">{p.nota}</Dado>}
        </dl>
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="mb-2 inline-block py-1.5 font-medium text-accent-text underline-offset-2 hover:underline">Ver a notícia<span className="sr-only"> sobre {p.nome}</span></a>
      </details>
    </li>
  );
}

function Ficha({ c, separa }: { c: Concurso; separa?: boolean }) {
  // dentro de um grupo com título, o nome do concurso desce um nível
  const Titulo = separa ? "h4" : "h3";
  const aberto = jaAbriu(c) && !fechou({ fim: c.fecha, fechaEm: c.fechaEm });
  const quem = `${c.nome}, ${c.cargo}`;
  return (
    <Card>
      <article id={c.id}>
        <Titulo>
          <span className="font-display block text-[20px] font-bold leading-tight text-ink">{c.nome}</span>
          <span className="block text-[13.5px] text-ink-2">{c.cargo}</span>
        </Titulo>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Prazo c={c} />
          <Badge tom={c.pede === "tecnico" ? "roxo" : "neutro"}>{c.pede === "tecnico" ? "Técnico" : "Ensino médio"}</Badge>
          {c.provaFora && <Badge tom="alerta">Prova fora de Manaus</Badge>}
        </div>
        {c.bom && <p className="mt-3 text-[13.5px] font-semibold text-accent-text">{c.bom}</p>}
        {c.alerta && <div className="mt-3"><Aviso tom="alerta">{c.alerta}</Aviso></div>}
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
          <Dado nome="Salário">{c.salario ? dinheiro(c.salario) : "Não confirmado"}</Dado>
          <Dado nome="Taxa">{c.taxa ? dinheiro(c.taxa) : "Não confirmada"}</Dado>
          <Dado nome="Onde se trabalha" largo>{c.onde}</Dado>
          <Dado nome="Prova" largo>{c.prova ? `${dataCurta(c.prova.data)}. ${c.prova.onde}` : "Data não confirmada"}</Dado>
        </dl>
        <details className="mt-3">
          <summary className="cursor-pointer py-1.5 text-[14px] font-semibold text-accent-text">Vagas, isenção e resultado<span className="sr-only"> de {quem}</span></summary>
          <dl className="mt-1.5 space-y-2.5 text-[13px] leading-relaxed">
            <Dado nome="Vagas">{c.vagas}</Dado>
            {c.extras && <Dado nome="Além do salário">{c.extras}</Dado>}
            <Dado nome="Inscrição">
              {c.abre && `De ${dataCurta(c.abre)}${c.abreEm ? `, ${horaDeManaus(c.abreEm)},` : ""} até `}{c.abre ? dataCurta(c.fecha) : `Até ${dataCurta(c.fecha)}`}{c.fechaEm && `, ${horaDeManaus(c.fechaEm)}`}
            </Dado>
            {c.pagaAte && <Dado nome="Pagar a taxa">Até {dataCurta(c.pagaAte)}</Dado>}
            <Dado nome="Isenção da taxa">{c.isencao}</Dado>
            {c.questoes && <Dado nome="Como é a prova">{c.questoes}</Dado>}
            <Dado nome="Resultado">
              {c.resultado.data && `${dataCurta(c.resultado.data)}. `}{c.resultado.texto}{" "}
              <a href={c.resultado.url} target="_blank" rel="noopener noreferrer" className="text-accent-text underline underline-offset-2">Onde ver</a>
            </Dado>
            {c.nota && <Dado nome="Atenção">{c.nota}</Dado>}
            {c.falta && <Dado nome="Falta confirmar">{c.falta}</Dado>}
          </dl>
        </details>
        <div className="mt-3 flex flex-wrap gap-2">
          <LinkButton href={c.inscricao} variante={aberto ? "primario" : "secundario"}><IconExternal size={15} /> {aberto ? "Fazer inscrição" : "Site do concurso"}</LinkButton>
          {c.edital && <LinkButton href={c.edital}>Edital</LinkButton>}
          {jaAbriu(c) && <BotaoInscrito exameId={c.id} ciclo={CICLO_CONCURSO} nome={quem} />}
        </div>
      </article>
    </Card>
  );
}
