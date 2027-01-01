import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosExplorar } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Outros cursos por faculdade" };

/** Modo azul, por faculdade. */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosExplorar key="fac" como="fac" />
    </Suspense>
  );
}
