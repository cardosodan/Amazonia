import type { Metadata } from "next";
import { Resultados } from "@/components/pages/Resultados";
import { conferirResultados } from "@/lib/conferirResultados";

conferirResultados();

export const metadata: Metadata = { title: "Resultados" };

export default function Page() {
  return <Resultados />;
}
