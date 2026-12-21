import type { Metadata } from "next";
import { Suspense } from "react";
import { Inscricoes } from "@/components/pages/Inscricoes";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Inscrições" };

export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <Inscricoes />
    </Suspense>
  );
}
