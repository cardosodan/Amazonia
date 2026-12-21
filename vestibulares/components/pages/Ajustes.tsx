"use client";

import { useRef, useState } from "react";
import { atualizar, exportarEstado, resetarEstado, substituirEstado, useEstado } from "@/lib/store";
import { baixarArquivo } from "@/lib/ics";
import { hojeISO } from "@/lib/format";
import { IconDownload, IconUpload } from "../icons";
import { Aviso, Button, Card, CardHeader, Carregando, Field, Input, NumberInput, PageHeader } from "../ui";

export function Ajustes() {
  const estado = useEstado();
  const arquivo = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ tom: "sucesso" | "perigo"; texto: string } | null>(null);
  if (!estado) return <Carregando />;
  const p = estado.perfil;

  return (
    <>
      <PageHeader kicker="Configurar" titulo="Ajustes" sub="Seu perfil, backup e informações sobre os dados." />
      <div className="grid gap-4 lg:grid-cols-2">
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
        </Card>

        <Card>
          <CardHeader titulo="Backup" sub="Seus dados ficam só neste navegador. Exporte um backup de vez em quando ou para passar para outro aparelho." />
          {msg && <div className="mb-3"><Aviso tom={msg.tom}>{msg.texto}</Aviso></div>}
          <div className="flex flex-wrap gap-2">
            <Button variante="primario" onClick={() => baixarArquivo(`rumo-2027-backup-${hojeISO()}.json`, exportarEstado(), "application/json")}>
              <IconDownload size={16} /> Exportar backup
            </Button>
            <Button onClick={() => arquivo.current?.click()}><IconUpload size={16} /> Importar backup</Button>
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
                  if (!confirm("Importar este backup? Os dados atuais deste navegador serão substituídos.")) return;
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
            <Button variante="perigo" className="mt-2" onClick={() => { if (confirm("Apagar todos os dados e recomeçar? Isso não pode ser desfeito.")) { resetarEstado(); setMsg({ tom: "sucesso", texto: "Dados reiniciados." }); } }}>
              Recomeçar do zero
            </Button>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader titulo="De onde vêm os dados" />
        <ul className="space-y-2 text-[14px] text-ink-2">
          <li><strong className="text-ink">Sisu (oficial):</strong> relatórios &quot;Inscrições e notas de corte&quot; e &quot;Vagas ofertadas&quot; do Portal Sisu/MEC, de 2019 a 2026, filtrados para engenharias e tecnologia. Pesos, notas mínimas, vagas, inscrições e cortes de cada modalidade. Para atualizar, rode <code className="rounded bg-surface-2 px-1">scripts/baixar_sisu.py</code> e <code className="rounded bg-surface-2 px-1">scripts/gerar_sisu.py</code>.</li>
          <li><strong className="text-ink">Calendários:</strong> datas oficiais quando já publicadas (Sisu 2026, Enem 2026). O resto é estimado pelo padrão dos ciclos anteriores e aparece como &quot;estimada&quot; até você confirmar.</li>
          <li><strong className="text-ink">Taxas e regras:</strong> valores de referência de ciclos anteriores. Sempre confira o edital vigente.</li>
          <li><strong className="text-ink">Privacidade:</strong> nada é enviado para servidores. Tudo fica no localStorage deste navegador.</li>
        </ul>
      </Card>
    </>
  );
}
