"use client";

import { BotaoInscrito } from "@/components/BotaoInscrito";
import { IconExternal } from "@/components/icons";
import { Aviso, Badge, Card, Carregando, LinkButton, PageHeader, Select, Vazio } from "@/components/ui";
import { CICLO_CONCURSO, CONCURSOS, PREVISTOS, UFS, type Concurso } from "@/data/concursos";
import { inscricaoFeita } from "@/lib/feitas";
import { useFiltro } from "@/lib/filtroUrl";
import { dataCurta, diasAte, dinheiro, fechou, horaDeManaus } from "@/lib/format";
import { useEstado } from "@/lib/store";

const SIGLAS = ["todos", ...UFS.map(([s]) => s)];
const jaAbriu = (c: Concurso) => !c.abre || Date.now() >= Date.parse(c.abreEm ?? `${c.abre}T00:00:00-04:00`);

/** Concursos de nível médio ou técnico em mecatrônica, com filtro por estado. */
export function Concursos() {
  const estado = useEstado();
  const [uf, setUf] = useFiltro<string>("uf", "todos", SIGLAS);
  if (!estado) return <Carregando />;

  const passa = (c: { ufs: string[] }) => uf === "todos" || c.ufs.includes(uf) || c.ufs.includes("BR");
  const naoFechou = CONCURSOS.filter((c) => !fechou({ fim: c.fecha, fechaEm: c.fechaEm })).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const vivos = naoFechou.filter(passa);
  const abertos = vivos.filter(jaAbriu);
  const embreve = vivos.filter((c) => !jaAbriu(c));
  // quem se inscreveu ainda precisa ver a prova e o resultado depois que fecha
  const fechados = CONCURSOS.filter((c) => fechou({ fim: c.fecha, fechaEm: c.fechaEm }) && passa(c));
  const inscritos = fechados.filter((c) => inscricaoFeita(estado, c.id, CICLO_CONCURSO));
  const encerrados = fechados.filter((c) => !inscritos.includes(c));
  const previstos = PREVISTOS.filter(passa);
  const nomeUf = UFS.find(([s]) => s === uf)?.[1];
  const soNacional = !!nomeUf && !vivos.some((c) => c.ufs.includes(uf));

  return (
    <div>
      <PageHeader titulo="Concursos" sub="Com prova em Manaus, para quem tem ensino médio ou técnico em mecatrônica. Nenhum exige faculdade." />
      <label className="mb-4 block max-w-sm">
        <span className="mb-1.5 block text-[13px] font-medium text-ink-2">Estado onde você quer trabalhar</span>
        <Select value={uf} onChange={(e) => setUf(e.target.value)}>
          <option value="todos">Todos os estados ({naoFechou.length})</option>
          {UFS.map(([s, nome]) => {
            const n = naoFechou.filter((c) => c.ufs.includes(s)).length;
            return <option key={s} value={s}>{nome}{n ? ` (${n})` : ""}</option>;
          })}
        </Select>
      </label>

      {soNacional && (
        <div className="mb-4">
          <Aviso>Nenhum concurso só de {nomeUf} na lista agora. Abaixo ficam os que valem para o país todo.</Aviso>
        </div>
      )}

      <Secao titulo="Abertos" lista={abertos} />
      <Secao titulo="Abrem em breve" lista={embreve} />
      {vivos.length === 0 && <Vazio titulo="Nenhum concurso aberto aqui" texto="Escolha outro estado para ver mais." />}
      <Secao titulo="Você se inscreveu" lista={inscritos} />

      {previstos.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-[20px] font-bold text-ink">Previstos, ainda sem edital</h2>
          <Card className="mt-3">
            <ul className="divide-y divide-line">
              {previstos.map((p) => (
                <li key={p.nome} className="py-3 text-[13.5px] leading-relaxed first:pt-0 last:pb-0">
                  <span className="block font-semibold text-ink">{p.nome}: {p.cargo}</span>
                  <span className="block text-ink-2">{p.situacao}</span>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 font-medium text-accent-text underline-offset-2 hover:underline">Ver a notícia<span className="sr-only"> sobre {p.nome}</span></a>
                </li>
              ))}
            </ul>
          </Card>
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
        Dados conferidos nos editais em 28 e 29/12/2026, menos os da Seduc-AM, que são da notícia. Nos previstos, as cidades da prova só saem com o edital. Os horários são de Manaus. A maioria dos concursos exige 18 anos para assumir. Confira o edital antes de pagar.
      </p>
    </div>
  );
}

function Secao({ titulo, lista }: { titulo: string; lista: Concurso[] }) {
  if (!lista.length) return null;
  return (
    <section className="mt-6 first-of-type:mt-0">
      <h2 className="font-display text-[20px] font-bold text-ink">{titulo} <span className="tnum text-[15px] font-medium text-ink-3">{lista.length}</span></h2>
      <div className="mt-3 grid gap-4 lg:grid-cols-2 lg:items-start">{lista.map((c) => <Ficha key={c.id} c={c} />)}</div>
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

function Ficha({ c }: { c: Concurso }) {
  const aberto = jaAbriu(c) && !fechou({ fim: c.fecha, fechaEm: c.fechaEm });
  const quem = `${c.nome}, ${c.cargo}`;
  return (
    <Card>
      <article id={c.id}>
        <h3>
          <span className="font-display block text-[20px] font-bold leading-tight text-ink">{c.nome}</span>
          <span className="block text-[13.5px] text-ink-2">{c.cargo}</span>
        </h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Prazo c={c} />
          <Badge tom={c.pede === "tecnico" ? "roxo" : "neutro"}>{c.pede === "tecnico" ? "Técnico" : "Ensino médio"}</Badge>
          <Badge>{c.ufs[0] === "BR" ? "Nacional" : c.ufs.join(", ")}</Badge>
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
