import type { Metadata } from "next";
import { Sisu } from "@/components/pages/Sisu";

export const metadata: Metadata = { title: "Sisu & notas de corte" };

export default function Page() {
  return <Sisu />;
}
