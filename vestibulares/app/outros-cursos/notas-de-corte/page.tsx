import type { Metadata } from "next";
import { Suspense } from "react";
import { Sisu } from "@/components/pages/Sisu";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Notas de corte dos outros cursos" };

/** Modo azul: a mesma página do Sisu, com os outros cursos. */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <Sisu outros />
    </Suspense>
  );
}
