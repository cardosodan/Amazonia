import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosCursos } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Outros cursos por faculdade" };

/** Modo azul, por faculdade. */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosCursos key="ies" por="ies" />
    </Suspense>
  );
}
