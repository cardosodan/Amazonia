import type { Metadata } from "next";
import { Concursos } from "@/components/pages/Concursos";

export const metadata: Metadata = { title: "Concursos" };

export default function Page() {
  return <Concursos />;
}
