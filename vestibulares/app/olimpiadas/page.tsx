import type { Metadata } from "next";
import { Suspense } from "react";
import { Olimpiadas } from "@/components/pages/Olimpiadas";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Olimpíadas" };

export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <Olimpiadas />
    </Suspense>
  );
}
