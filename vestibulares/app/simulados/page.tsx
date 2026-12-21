import type { Metadata } from "next";
import { Simulados } from "@/components/pages/Simulados";

export const metadata: Metadata = { title: "Simulados" };

export default function Page() {
  return <Simulados />;
}
