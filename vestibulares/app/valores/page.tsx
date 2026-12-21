import type { Metadata } from "next";
import { Valores } from "@/components/pages/Valores";

export const metadata: Metadata = { title: "Valores das inscrições" };

export default function Page() {
  return <Valores />;
}
