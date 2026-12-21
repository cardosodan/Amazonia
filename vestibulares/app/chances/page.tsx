import type { Metadata } from "next";
import { Suspense } from "react";
import { Chances } from "@/components/pages/Chances";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Onde eu passo" };

export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <Chances />
    </Suspense>
  );
}
