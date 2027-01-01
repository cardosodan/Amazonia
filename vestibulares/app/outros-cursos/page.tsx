import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosCursos } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Outros cursos" };

/** Modo azul: não está no menu nem na busca, só no botão do topo (components/Shell.tsx). */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosCursos />
    </Suspense>
  );
}
