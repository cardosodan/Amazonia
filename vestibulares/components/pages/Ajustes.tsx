"use client";

import { useEffect, useRef, useState } from "react";
import { atualizar, exportarEstado, resetarEstado, substituirEstado, useEstado } from "@/lib/store";
import { fazerBackup } from "@/lib/backup";
import { diasAte, hojeISO } from "@/lib/format";
import { lerSituacao } from "@/lib/sync";
import { gerarLinkTransferencia, lerLinkTransferencia, suportaTransferencia } from "@/lib/transferencia";
import { IconDownload, IconUpload } from "../icons";
import { SeletorTema } from "../Shell";
import { InstalarAjustes } from "../InstalarApp";
import { Sincronizacao } from "../Sincronizacao";
import { Aviso, Button, Card, CardHeader, Carregando, Field, Input, NumberInput, PageHeader } from "../ui";

export function Ajustes() {
  const estado = useEstado();
  const arquivo = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ tom: "sucesso" | "perigo"; texto: string } | null>(null);
  const [link, setLink] = useState<string | null>(null);

  // Abriu um link de transferência: oferece importar e limpa o endereço.
  useEffect(() => {
    if (!window.location.hash.includes("importar=")) return;
    lerLinkTransferencia(window.location.hash)
      .then((dados) => {
        history.replaceState(null, "", window.location.pathname);
        if (!dados || typeof dados !== "object" || !("acompanhamentos" in dados)) throw new Error("formato");
        if (!confirm("Este link traz dados do Rumo 2027 de outro aparelho. Importar? Os dados atuais deste navegador serão substituídos.")) return;
        substituirEstado(dados as Parameters<typeof substituirEstado>[0]);
        setMsg({ tom: "sucesso", texto: "Dados importados do outro aparelho." });
      })
      .catch(() => setMsg({ tom: "perigo", texto: "Esse link de transferência está incompleto ou corrompido. Gere outro." }));
  }, []);

  if (!estado) return <Carregando />;
  const diasBackup = estado.ultimoBackup ? -diasAte(estado.ultimoBackup) : null;
  const marcarBackup = () => atualizar((s) => { s.ultimoBackup = hojeISO(); });

  const criarLink = async () => {
    const l = await gerarLinkTransferencia(exportarEstado(), `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}`);
    setLink(l);
    marcarBackup();
    try {
      await navigator.clipboard.writeText(l);
      setMsg({ tom: "sucesso", texto: "Link copiado. Abra no outro aparelho (mande para você mesmo no WhatsApp ou e-mail)." });
    } catch {
      setMsg({ tom: "sucesso", texto: "Link pronto. Copie o endereço abaixo e abra no outro aparelho." });
    }
  };
  const p = estado.perfil;

  return (
    <>
      <PageHeader kicker="Configurar" titulo="Ajustes" sub="Seu perfil, backup e informações sobre os dados." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Sincronizacao estado={estado} />
        <Card>
          <CardHeader titulo="Perfil" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Seu nome"><Input value={p.nome} onChange={(e) => atualizar((s) => { s.perfil.nome = e.target.value; })} placeholder="Como quer ser chamado" /></Field>
            <Field label="Cidade de origem"><Input value={p.cidadeOrigem} onChange={(e) => atualizar((s) => { s.perfil.cidadeOrigem = e.target.value; })} /></Field>
            <Field label="Ano de ingresso na faculdade"><NumberInput value={p.anoIngresso} step={1} onChange={(v) => atualizar((s) => { s.perfil.anoIngresso = v ?? 2028; })} /></Field>
            <Field label="Cursos de interesse" hint="Separe por vírgula">
              <Input value={p.cursosInteresse.join(", ")} onChange={(e) => atualizar((s) => { s.perfil.cursosInteresse = e.target.value.split(",").map((x) => x.trim()).filter(Boolean); })} />
            </Field>
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-[13.5px] font-medium text-ink-3">Aparência</p>
            <p className="mb-2 text-[13px] text-ink-2">Automático segue o modo claro/escuro do seu aparelho.</p>
            <div className="max-w-sm"><SeletorTema escuro={false} /></div>
          </div>
        </Card>

        <Card>
          <CardHeader
            titulo="Backup"
            sub={<>Uma cópia em arquivo, para guardar. {diasBackup == null ? <strong className="text-warn">Você ainda não fez nenhum backup.</strong> : <>Último backup: {diasBackup === 0 ? "hoje" : `há ${diasBackup} dia${diasBackup > 1 ? "s" : ""}`}.</>}</>}
          />
          {msg && <div className="mb-3"><Aviso tom={msg.tom}>{msg.texto}</Aviso></div>}
          <div className="mb-4"><InstalarAjustes /></div>
          {suportaTransferencia() && (
            <div className="mb-4 rounded-2xl bg-surface-2 p-4">
              <p className="text-[14px] font-semibold">Passar os dados uma vez só</p>
              <p className="mt-0.5 text-[13px] text-ink-2">Gera um link com todos os seus dados dentro. Os aparelhos não ficam ligados depois. Mande só para você: quem tiver o link vê seus dados.</p>
              <Button className="mt-3" onClick={criarLink}>Gerar link de transferência</Button>
              {link && <Input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="mt-2 text-[12px]" aria-label="Link de transferência" />}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button onClick={fazerBackup}>
              <IconDownload size={16} /> Baixar arquivo de backup
            </Button>
            <Button onClick={() => arquivo.current?.click()}><IconUpload size={16} /> Restaurar de um arquivo</Button>
            <input
              ref={arquivo}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const dados = JSON.parse(await f.text());
                  if (!dados || typeof dados !== "object" || !("acompanhamentos" in dados)) throw new Error("formato");
                  if (!confirm(`Importar este backup? Os dados atuais deste navegador serão substituídos.${lerSituacao().ligado ? " Como a sincronização está ligada, os do outro aparelho também." : ""}`)) return;
                  substituirEstado(dados);
                  setMsg({ tom: "sucesso", texto: "Backup importado." });
                } catch {
                  setMsg({ tom: "perigo", texto: "Arquivo inválido. Use um backup exportado por esta plataforma." });
                }
              }}
            />
          </div>
          <div className="mt-6 border-t border-line pt-4">
            <p className="text-[13.5px] text-ink-2">Recomeçar do zero apaga tudo: vestibulares, datas, simulados e anotações.</p>
            <Button variante="perigo" className="mt-2" onClick={() => { if (confirm(`Apagar todos os dados e recomeçar? Isso não pode ser desfeito.${lerSituacao().ligado ? " Como a sincronização está ligada, apaga também no outro aparelho." : ""}`)) { resetarEstado(); setMsg({ tom: "sucesso", texto: "Dados reiniciados." }); } }}>
              Recomeçar do zero
            </Button>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader titulo="De onde vêm os dados" />
        <ul className="space-y-2 text-[14px] text-ink-2">
          <li><strong className="text-ink">Sisu (oficial):</strong> relatórios &quot;Inscrições e notas de corte&quot; e &quot;Vagas ofertadas&quot; do Portal Sisu/MEC, de 2019 a 2026, filtrados para engenharias e tecnologia. Pesos, notas mínimas, vagas, inscrições e cortes de cada modalidade. Para atualizar, rode <code className="rounded bg-surface-2 px-1">scripts/baixar_sisu.py</code> e <code className="rounded bg-surface-2 px-1">scripts/gerar_sisu.py</code>.</li>
          <li><strong className="text-ink">Ranking (RUF 2025):</strong> as 50 universidades públicas mais bem colocadas no Ranking Universitário Folha 2025 (arquivo do ranking principal) estão no site, com a posição entre as públicas (&quot;RUF #n&quot;) e todos os campi, inclusive os do interior. Nas particulares, a posição é a geral. As outras aparecem como &quot;Fora do top 50&quot; e, se não são universidades, como &quot;Não entra no RUF&quot;. Ficam de fora só a UFCSPA, que não tem nenhum dos cursos do site.</li>
          <li><strong className="text-ink">Calendários:</strong> datas oficiais quando já publicadas (Sisu 2026, Enem 2026). O resto é estimado pelo padrão dos ciclos anteriores e aparece como &quot;estimada&quot; até você confirmar. As particulares (Insper, Inteli, FGV, FAAP, FIAP, Mackenzie, PUC-SP, PUC-Rio, ESPM, FEI, Mauá, Ibmec) foram conferidas em 21/12/2026 com os editais e notícias do ciclo 2027; as datas de 2027/2028 seguem o mesmo calendário.</li>
          <li><strong className="text-ink">Taxas e regras:</strong> valores de referência de ciclos anteriores. Sempre confira o edital vigente.</li>
          <li><strong className="text-ink">Privacidade:</strong> seus dados ficam neste navegador. Não há conta, login, cookies nem rastreamento. Se você conectar o celular e o computador, o servidor guarda uma cópia cifrada para passar de um para o outro: a chave fica só nos seus aparelhos, e o servidor não consegue abrir. Ao desligar em todos, a cópia é apagada. Quem abre o site em outro aparelho começa do zero: ninguém vê os seus dados, e você não vê os de ninguém. Só se você ligar as notificações em Avisos, o servidor guarda a lista de avisos (título e data), sem nome nem e-mail, para conseguir mandar no horário. Ao desligar, ela é apagada.</li>
        </ul>
      </Card>
    </>
  );
}
