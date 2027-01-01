import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosCursos } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Outros cursos" };

/** Página escondida: não está no menu nem na busca, só no fim de "Onde eu passo". */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosCursos />
    </Suspense>
  );
}
