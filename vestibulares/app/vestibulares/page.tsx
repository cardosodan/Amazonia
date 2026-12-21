import type { Metadata } from "next";
import { Suspense } from "react";
import { Vestibulares } from "@/components/pages/Vestibulares";
import { Carregando } from "@/components/ui";

export const metadata: Metadata = { title: "Vestibulares" };

export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <Vestibulares />
    </Suspense>
  );
}
