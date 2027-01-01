"use client";

import "./globals.css";

const CHAVE = "rumo-vestibulares:v1";

/** Última proteção: se os dados salvos impedirem o site de abrir, dá para baixá-los e recomeçar. */
export default function ErroGeral() {
  const baixar = () => {
    const url = URL.createObjectURL(new Blob([localStorage.getItem(CHAVE) ?? "{}"], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "rumo-2027-dados.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const recomecar = () => {
    if (!confirm("Apagar os dados deste aparelho e recomeçar? Baixe uma cópia antes, se ainda não baixou.")) return;
    localStorage.removeItem(CHAVE);
    window.location.reload();
  };
  const botao = "inline-flex min-h-11 items-center rounded-full border border-line-strong bg-surface px-4 text-[14px] font-medium text-ink";
  return (
    <html lang="pt-BR">
      <body className="grid min-h-dvh place-items-center p-5">
        <main className="w-full max-w-md rounded-[24px] bg-bg p-6">
          <title>Algo deu errado · Rumo 2027</title>
          <h1 className="text-[24px] font-bold leading-tight text-ink">O site não conseguiu abrir.</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Tente de novo. Se continuar, baixe uma cópia dos seus dados e recomece.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-[14px] font-semibold text-accent-ink">Tentar de novo</button>
            <button type="button" onClick={baixar} className={botao}>Baixar meus dados</button>
            <button type="button" onClick={recomecar} className={`${botao} !text-danger`}>Recomeçar do zero</button>
          </div>
        </main>
      </body>
    </html>
  );
}
