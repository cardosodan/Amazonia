import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosCursos } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Outros cursos" };

/** Modo azul: só no botão do topo (components/Shell.tsx), fora do menu e da busca do modo verde. */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosCursos key="curso" por="curso" />
    </Suspense>
  );
}
