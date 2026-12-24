import type { Metadata } from "next";
import { MinhasInscricoes } from "@/components/pages/MinhasInscricoes";

export const metadata: Metadata = { title: "Minhas inscrições" };

export default function Page() {
  return <MinhasInscricoes />;
}
