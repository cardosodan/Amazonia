import type { Metadata } from "next";
import { PlanoSisu } from "@/components/pages/PlanoSisu";

export const metadata: Metadata = { title: "Plano Sisu" };

export default function Page() {
  return <PlanoSisu />;
}
