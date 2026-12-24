import type { Metadata } from "next";
import { Resultados } from "@/components/pages/Resultados";

export const metadata: Metadata = { title: "Resultados" };

export default function Page() {
  return <Resultados />;
}
