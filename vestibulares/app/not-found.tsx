import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Página não encontrada" };

const ATALHOS = [
  { href: "/", rotulo: "Painel" },
  { href: "/chances/", rotulo: "Onde eu passo" },
  { href: "/sisu/", rotulo: "Sisu & notas de corte" },
  { href: "/inscricoes/", rotulo: "Inscrições" },
];

export default function NaoEncontrada() {
  return (
    <section className="flex min-h-[60vh] flex-col items-start justify-center">
      <p className="font-display text-[clamp(5rem,22vw,11rem)] font-extrabold leading-none tracking-[-0.06em] text-ink">
        4<span className="text-accent">0</span>4
      </p>
      <h1 className="font-display mt-2 text-[28px] font-bold tracking-[-0.03em] text-ink md:text-[34px]">Essa página saiu do mapa.</h1>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-2">
        O endereço pode ter mudado ou ter sido digitado errado. Seus dados continuam salvos. Escolha um caminho:
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {ATALHOS.map((a, i) => (
          <Link
            key={a.href}
            href={a.href}
            className={
              i === 0
                ? "inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-surface transition active:scale-[0.97]"
                : "inline-flex h-10 items-center rounded-full border border-line-strong bg-surface px-4 text-[14px] font-medium text-ink transition hover:bg-surface-2 active:scale-[0.97]"
            }
          >
            {a.rotulo}
          </Link>
        ))}
      </div>
    </section>
  );
}
