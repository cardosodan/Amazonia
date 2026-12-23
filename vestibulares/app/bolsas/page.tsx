import type { Metadata } from "next";
import { BolsasPagina } from "@/components/pages/Bolsas";

export const metadata: Metadata = { title: "Bolsas" };

export default function Page() {
  return <BolsasPagina />;
}
