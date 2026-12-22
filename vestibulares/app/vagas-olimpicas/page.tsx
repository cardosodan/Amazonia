import type { Metadata } from "next";
import { VagasOlimpicas } from "@/components/pages/VagasOlimpicas";

export const metadata: Metadata = { title: "Vagas olímpicas" };

export default function Page() {
  return <VagasOlimpicas />;
}
