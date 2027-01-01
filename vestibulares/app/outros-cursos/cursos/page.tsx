import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosExplorar } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Todos os outros cursos" };

/** Modo azul: busca geral, com Sisu, USP e ProUni juntos. */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosExplorar key="curso" como="curso" />
    </Suspense>
  );
}
