import type { Metadata } from "next";
import { Suspense } from "react";
import { Sisu } from "@/components/pages/Sisu";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Sisu & notas de corte" };

export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <Sisu />
    </Suspense>
  );
}
