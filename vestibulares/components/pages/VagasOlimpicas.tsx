"use client";

import { BotaoInscrito } from "@/components/BotaoInscrito";
import { IconExternal } from "@/components/icons";
import { Aviso, Badge, Card, Carregando, LinkButton, PageHeader, Segmented } from "@/components/ui";
import { EXAMES } from "@/data/exames";
import { INSCRICAO_UNESP, MANUAL_UNESP, NAO_ACEITAM, UNESP_OUTROS, UNESP_PRINCIPAIS, type Olimpiada, type VagaUnesp } from "@/data/vagasOlimpicas";
import { useFiltro } from "@/lib/filtroUrl";
import { dataCurta, diasAte, fechou, hojeISO } from "@/lib/format";
import { useEstado } from "@/lib/store";

type Filtro = "todas" | Olimpiada;

const PONTOS = [["Ouro", 200], ["Prata", 170], ["Bronze", 140]] as const;

/** Vagas olímpicas que aceitam a OBS ou a OBGP. */
export function VagasOlimpicas() {
  const estado = useEstado();
  const [filtro, setFiltro] = useFiltro<Filtro>("ver", "todas", ["todas", "OBS", "OBGP"]);
  if (!estado) return <Carregando />;

  const j = EXAMES.find((e) => e.id === "vo-unesp")?.janelas?.[0];
  const dias = j ? diasAte(j.fim) : -1;
  const aberta = !!j && j.ini! <= hojeISO() && !fechou(j);
  const passa = (v: VagaUnesp) => filtro === "todas" || v.aceita.includes(filtro);
  const principais = UNESP_PRINCIPAIS.filter(passa);
  const outros = UNESP_OUTROS.filter(passa);

  return (
    <div>
      <PageHeader
        titulo="Vagas olímpicas"
        sub={<>Faculdades que aceitam a <b>OBS</b> (Olimpíada Brasileira do Saber) ou a <b>OBGP</b> (Olimpíada Brasileira de Geopolítica) no lugar da prova. Não gastam o Sisu.</>}
      />
      <Segmented<Filtro>
        className="mb-4"
        valor={filtro}
        onChange={setFiltro}
        opcoes={[{ valor: "todas", rotulo: "OBS ou OBGP" }, { valor: "OBS", rotulo: "Só OBS" }, { valor: "OBGP", rotulo: "Só OBGP" }]}
      />
      <div className="space-y-4">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <h2 className="min-w-0">
              <span className="font-display block text-[22px] font-bold leading-tight text-ink">Unesp</span>
              <span className="block text-[13px] text-ink-3">Olimpíadas Científicas 2027</span>
            </h2>
            {j && (
              <Badge tom={!aberta ? "neutro" : dias <= 3 ? "perigo" : "sucesso"}>
                {!aberta ? "Encerrada" : dias === 0 ? "Fecha hoje" : dias === 1 ? "Fecha amanhã" : `Até ${dataCurta(j.fim)} · ${dias} dias`}
              </Badge>
            )}
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px] sm:grid-cols-4">
            <div><dt className="text-[12px] text-ink-3">Taxa</dt><dd className="font-medium text-ink">Grátis</dd></div>
            <div><dt className="text-[12px] text-ink-3">Fecha</dt><dd className="font-medium text-ink">3 jan, 22h59 de Manaus</dd></div>
            <div><dt className="text-[12px] text-ink-3">Classificação prévia</dt><dd className="font-medium text-ink">18 jan</dd></div>
            <div><dt className="text-[12px] text-ink-3">1ª chamada</dt><dd className="font-medium text-ink">27 jan</dd></div>
          </dl>
          <div className="mt-4">
            <Aviso tom="alerta">
              <b>Precisa ter medalha.</b> Na OBS e na OBGP, só ouro, prata e bronze valem ponto. Menção honrosa e certificado de participação não contam.
            </Aviso>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2">
            {PONTOS.map(([nome, pts]) => (
              <div key={nome} className="rounded-xl bg-surface-2 px-3 py-2.5">
                <dt className="text-[12px] text-ink-3">{nome}</dt>
                <dd className="tnum font-display text-[20px] font-bold leading-tight text-ink">{pts}<span className="ml-1 text-[12px] font-medium text-ink-3">pontos</span></dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[12.5px] leading-relaxed text-ink-3">Entra quem tem mais pontos. No empate, passa a pessoa mais velha.</p>

          <h3 className="mt-5 text-[15px] font-semibold text-ink">Cursos do site</h3>
          <Lista vagas={principais} />
          {outros.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer py-1.5 text-[14px] font-semibold text-accent-text">Outras engenharias e Administração ({outros.length})</summary>
              <Lista vagas={outros} />
            </details>
          )}

          <h3 className="mt-5 text-[15px] font-semibold text-ink">Como se inscrever</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-ink-2">
            <li>Separe o certificado da medalha em PDF, JPG ou PNG, com até 500 KB. A medalha tem que ser do nível do ensino médio.</li>
            <li>Faça uma inscrição só, com até 2 cursos. Uma segunda inscrição anula as duas.</li>
            <li>Escolha uma olimpíada para cada curso. Pode ser a mesma nos dois, mas aí envie o arquivo nas duas opções.</li>
            <li>Confira o envio na Área do Candidato. Depois do prazo não dá para incluir nem trocar documento.</li>
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            {aberta && <LinkButton href={INSCRICAO_UNESP} variante="primario"><IconExternal size={15} /> Fazer inscrição</LinkButton>}
            <LinkButton href={MANUAL_UNESP}>Manual oficial</LinkButton>
            {aberta && <BotaoInscrito exameId="vo-unesp" ciclo={j.ciclo} nome="Unesp (olimpíadas)" />}
          </div>
        </Card>

        {filtro !== "OBGP" && (
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
              <h2 className="min-w-0">
                <span className="font-display block text-[22px] font-bold leading-tight text-ink">UFABC</span>
                <span className="block text-[13px] text-ink-3">Vagas Olímpicas</span>
              </h2>
              <Badge tom="alerta">Edital 2027 ainda não saiu</Badge>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
              Em 2026 aceitou a <b>OBS</b>, e a OBGP não estava na lista. Foram 10 vagas no BC&T, a entrada para Ciência da Computação: 6 em Santo André e 4 em São Bernardo.
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-ink-2">
              <li>As inscrições de 2026 foram de 12/01 a 10/02. As de 2027 devem abrir na mesma época, se o edital sair.</li>
              <li>Só medalha valia, e contava a melhor: ouro 200, prata 170 e bronze 140. Dava para mandar até 6 premiações, de 2023 a 2025, mas a soma só servia para desempatar.</li>
              <li>No BC&T da noite, todo mundo com 200 pontos foi chamado em 2026, nos dois campi. De manhã, a lista parou no meio de quem tinha 200.</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkButton href="https://prograd.ufabc.edu.br/vagas-olimpicas-principal"><IconExternal size={15} /> Página da UFABC</LinkButton>
            </div>
          </Card>
        )}

        <Card>
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <h2 className="min-w-0">
              <span className="font-display block text-[22px] font-bold leading-tight text-ink">UFC</span>
              <span className="block text-[13px] text-ink-3">Vagas Olímpicas 2027</span>
            </h2>
            <Badge>Encerrada em 23 nov</Badge>
          </div>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
            Aceita OBS e OBGP, mas em nenhum dos cursos do site. A única engenharia que aceitou foi a Metalúrgica, em Fortaleza, com 3 vagas. O próximo edital deve sair em novembro de 2027.
          </p>
        </Card>

        <p className="text-[12.5px] leading-relaxed text-ink-3">
          <b>Não aceitam nenhuma das duas</b> nas listas de 2027: {NAO_ACEITAM.join(", ").replace(/, ([^,]*)$/, " e $1")}. Outras universidades podem abrir vagas depois. Confira sempre o edital.
        </p>
      </div>
    </div>
  );
}

function Lista({ vagas }: { vagas: VagaUnesp[] }) {
  return (
    <ul className="mt-2 divide-y divide-line border-y border-line">
      {vagas.map((v) => (
        <li key={v.curso + v.cidade + v.periodo} className="flex items-start justify-between gap-3 py-2.5 text-[13.5px]">
          <span className="min-w-0">
            <span className="block font-medium text-ink">{v.curso}</span>
            <span className="block text-[12.5px] text-ink-3">{v.cidade} – SP · {v.periodo}</span>
            <span className="mt-1.5 flex flex-wrap gap-1.5">{v.aceita.map((o) => <Badge key={o} tom="acento">{o}</Badge>)}</span>
          </span>
          <span className="tnum shrink-0 text-right"><b className="text-[16px] text-ink">{v.vagas}</b><span className="block text-[12px] text-ink-3">vagas</span></span>
        </li>
      ))}
    </ul>
  );
}
