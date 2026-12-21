import type { Metadata } from "next";
import { Custos } from "@/components/pages/Custos";

export const metadata: Metadata = { title: "Custos & viagens" };

export default function Page() {
  return <Custos />;
}
