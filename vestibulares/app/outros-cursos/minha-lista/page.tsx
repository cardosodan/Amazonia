import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosLista } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Minha lista de outros cursos" };

/** Modo azul, cursos salvos. */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosLista />
    </Suspense>
  );
}
