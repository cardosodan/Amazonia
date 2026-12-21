import type { Metadata } from "next";
import { Calendario } from "@/components/pages/Calendario";

export const metadata: Metadata = { title: "Calendário" };

export default function Page() {
  return <Calendario />;
}
