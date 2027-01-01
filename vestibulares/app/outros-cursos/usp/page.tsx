import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosUsp } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "USP nos outros cursos" };

/** Modo azul, Enem-USP. */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosUsp />
    </Suspense>
  );
}
