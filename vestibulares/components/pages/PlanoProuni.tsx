"use client";

import { useMemo, useState } from "react";
import { EXAMES } from "@/data/exames";
import { EDICAO_PROUNI, FONTE_PROUNI, SUBIDA_DESDE_2025 } from "@/data/prouniCortes";
import { FONTE_RUF } from "@/data/ruf";
import { mediaEnem, notasDoSisu } from "@/lib/dominio";
import { dataCurta, dinheiro, hojeISO } from "@/lib/format";
import { RESULTADO_ENEM } from "@/lib/janeiro";
import { FOLGA_FILA, itensProuni, rendaEmSM } from "@/lib/plano";
import { atualizar, useEstado } from "@/lib/store";
import { DadosProuni } from "../DadosProuni";
import { DuasOpcoes } from "../DuasOpcoes";
import { NotasCard } from "../NotasCard";
import { EscolherOpcoes, Etapas, NotaDoPlano } from "../Plano";
import { Aviso, Card, CardHeader, Carregando, Checkbox, PageHeader, Segmented } from "../ui";

const PROUNI = EXAMES.find((e) => e.id === "prouni")!.janelas![0];

const DOCS: { id: string; texto: string; obs?: string; so?: "particular" }[] = [
  { id: "rg", texto: "RG e CPF seus e de todos da casa" },
  { id: "residencia", texto: "Comprovante de residência recente" },
  { id: "historico", texto: "Histórico e certificado do ensino médio" },
  { id: "bolsa", texto: "Declaração da escola sobre a sua bolsa", obs: "Precisa dizer que a bolsa foi de 100% e em quais anos. Peça agora, porque a escola fecha nas férias.", so: "particular" },
  { id: "renda", texto: "Comprovantes de renda de todos da casa", obs: "Contracheques, carteira de trabalho, extratos, Imposto de Renda. Quem não tem renda também precisa provar." },
];

export function PlanoProuni() {
  const estado = useEstado();
  const [escolhida, setEscolhida] = useState<"100" | "50" | null>(null);
  const sm = estado ? rendaEmSM(estado.perfil) : null;
  // quem passa de 1,5 salário por pessoa só pode pedir a bolsa de 50%
  const bolsa = escolhida ?? (sm != null && sm > 1.5 ? "50" : "100");
  const atras = !!estado && estado.perfil.escola !== "publica";
  const media = useMemo(() => (estado ? mediaEnem(notasDoSisu(estado)) : null), [estado]);
  const itens = useMemo(() => ({ "100": itensProuni(media, atras, 100), "50": itensProuni(media, atras, 50) }), [media, atras]);
  if (!estado) return <Carregando />;

  const p = estado.perfil;
  const notas = notasDoSisu(estado);
  const opcoes = estado.opcoesProuni ?? [];
  const docs = new Set(estado.docsProuni ?? []);
  const limite = p.salarioMinimo * 1.5;
  const est = !PROUNI.confirmada;
  const aberta = PROUNI.confirmada || hojeISO() <= PROUNI.fim;
  return (
    <>
      <PageHeader
        kicker={est ? `Deve abrir por volta de ${dataCurta(PROUNI.ini!)}` : `Inscrição de ${dataCurta(PROUNI.ini!)} a ${dataCurta(PROUNI.fim)}`}
        titulo="Plano ProUni"
        sub={`Escolha antes os 2 cursos que você vai pôr no ProUni. Os cortes são da ampla concorrência de ${EDICAO_PROUNI}; quando é de outro ano, está escrito.`}
      />
      <div className="mb-4">
        <Aviso tom="alerta">
          <b>Estes cortes não são oficiais.</b> Eles vêm do site particular <a href={FONTE_PROUNI} target="_blank" rel="noopener noreferrer" className="underline">Notas de Corte</a>, que diz usar dados do MEC. Confira os do seu curso na <a href="https://acessounico.mec.gov.br/busca" target="_blank" rel="noopener noreferrer" className="underline">Busca Avançada do MEC</a>, que mostra as edições anteriores. Na inscrição, siga o corte parcial que aparece no site do MEC. Ficar acima do corte de um ano passado não garante a bolsa.
        </Aviso>
      </div>
      {media != null ? <NotaDoPlano estado={estado} notas={notas} /> : <div className="mb-4"><NotasCard estado={estado} notas={notas} /></div>}

      <Card className="mb-4">
        <CardHeader titulo="Você pode concorrer?" sub="A renda decide o tamanho da bolsa. Esses dados ficam só no seu aparelho." />
        <DadosProuni p={p} />
        <div className="mt-4 space-y-2">
          {sm == null ? (
            <Aviso>Preencha a renda e as pessoas da casa. A bolsa de 100% é para renda de até {dinheiro(limite)} por pessoa, e a de 50%, até {dinheiro(limite * 2)}.</Aviso>
          ) : sm <= 1.5 ? (
            <Aviso tom="sucesso">Pela renda, você pode pedir a <b>bolsa de 100%</b>.</Aviso>
          ) : sm <= 3 ? (
            <Aviso tom="alerta">Pela renda, você só pode pedir a <b>bolsa de 50%</b>. A lista abaixo já mostra essas bolsas.</Aviso>
          ) : (
            <Aviso tom="perigo">Pela renda, você não entra no ProUni: passa de {dinheiro(limite * 2)} por pessoa. Aposte no Plano Sisu.</Aviso>
          )}
          {atras && <Aviso tom="info">Quem fez todo o ensino médio em escola pública é chamado antes, mesmo com nota menor. Por isso, aqui a chance só é &quot;alta&quot; com {20 + FOLGA_FILA} pontos de folga ou mais.</Aviso>}
        </div>
      </Card>

      <DuasOpcoes tipo="prouni" itens={[...itens["100"], ...itens["50"]]} opcoes={opcoes} parciais={estado.parciaisSisu ?? {}} vazio={(n) => <>Na lista abaixo, toque em <b className="text-ink-2">{n}ª</b> no curso que você quer aqui, ou use a sugestão.</>} />

      <div className="mb-4">
        <Segmented<"100" | "50"> valor={bolsa} onChange={setEscolhida} opcoes={[{ valor: "100", rotulo: "Bolsa de 100%" }, { valor: "50", rotulo: "Bolsa de 50%" }]} />
      </div>
      <EscolherOpcoes
        key={bolsa}
        tipo="prouni"
        itens={itens[bolsa]}
        opcoes={opcoes}
        favoritos={estado.favoritosProuni ?? []}
        onFav={(id) => atualizar((s) => { const f = s.favoritosProuni ?? []; s.favoritosProuni = f.includes(id) ? f.filter((x) => x !== id) : [...f, id]; })}
        ufInicial={bolsa === "100" ? "SP" : ""}
      />

      <Etapas
        titulo="Passo a passo do ProUni 2027"
        sub={est && aberta ? "O MEC ainda não publicou as datas. As marcadas como estimadas seguem o calendário de 2026." : undefined}
        etapas={[
          { quando: "Agora", titulo: "Junte os documentos", texto: "O prazo para comprovar tudo é curto. A lista está logo abaixo.", ate: RESULTADO_ENEM },
          { quando: dataCurta(RESULTADO_ENEM), titulo: "Troque a nota e revise", texto: "Coloque a nota oficial. O ProUni usa a melhor média entre as duas últimas edições do Enem.", ate: RESULTADO_ENEM },
          { quando: dataCurta(PROUNI.ini!), titulo: "Inscreva-se no primeiro dia", texto: "É de graça, com a conta gov.br. Pode se inscrever mesmo já estando no Sisu.", ate: PROUNI.ini, estimada: est },
          { quando: `Até ${dataCurta(PROUNI.fim)}`, titulo: "Acompanhe a nota parcial todo dia", texto: "Anote a nota de corte parcial em cada opção, lá em cima, e troque se ela passar da sua.", ate: PROUNI.fim, estimada: est },
          { quando: "Fevereiro", titulo: "1ª chamada, 2ª chamada e lista de espera", texto: "Se for chamado, leve os documentos à faculdade dentro do prazo. Se não for, espere a 2ª chamada e depois peça para entrar na lista de espera.", estimada: est },
          { quando: "Se passar nos dois", titulo: "Escolha um só", texto: "Não dá para usar a bolsa do ProUni e estar matriculado em uma pública ao mesmo tempo. A bolsa também não paga moradia nem comida." },
        ]}
      />

      <Card className="mt-4">
        <CardHeader titulo="Documentos do ProUni" sub="A lista exata sai no edital, mas estes costumam ser pedidos." />
        <ul className="space-y-1.5">
          {DOCS.filter((d) => d.so !== "particular" || p.escola.startsWith("privada-bolsa")).map((d) => (
            <li key={d.id}>
              <Checkbox checked={docs.has(d.id)} riscado label={d.texto} onChange={(v) => atualizar((s) => { const a = new Set(s.docsProuni ?? []); if (v) a.add(d.id); else a.delete(d.id); s.docsProuni = [...a]; })} />
              {d.obs && <p className="ml-[1.75rem] text-[12px] leading-snug text-ink-3">{d.obs}</p>}
            </li>
          ))}
        </ul>
      </Card>
      <p className="mt-6 text-[12px] leading-relaxed text-ink-3">
        Cortes do ProUni {EDICAO_PROUNI} no site <a href={FONTE_PROUNI} target="_blank" rel="noopener noreferrer" className="underline">Notas de Corte</a>, que não é oficial, mas diz usar dados do MEC. Quando em 2026 só achamos o corte de cota, usamos o da ampla de 2025/1 (Notas de Corte e <a href="https://querobolsa.com.br/prouni/notas-de-corte" target="_blank" rel="noopener noreferrer" className="underline">Quero Bolsa</a>) e, como os cortes subiram cerca de {SUBIDA_DESDE_2025} pontos desde então, a chance desses cursos já desconta essa subida. Só entram cursos presenciais das particulares do site. Corte passado não garante o próximo. O top 50 é a posição entre todas as universidades no <a href={FONTE_RUF} target="_blank" rel="noopener noreferrer" className="underline">RUF 2025</a>. FEI, FIAP, Ibmec e Mauá não são universidades e, por isso, não entram nesse ranking.
      </p>
    </>
  );
}
