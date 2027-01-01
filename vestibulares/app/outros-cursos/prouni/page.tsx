import type { Metadata } from "next";
import { Suspense } from "react";
import { OutrosProuni } from "@/components/pages/OutrosCursos";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "ProUni nos outros cursos" };

/** Modo azul, ProUni. */
export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <OutrosProuni />
    </Suspense>
  );
}
