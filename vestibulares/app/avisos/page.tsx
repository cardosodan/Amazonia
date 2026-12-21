import type { Metadata } from "next";
import { Avisos } from "@/components/pages/Avisos";

export const metadata: Metadata = { title: "Avisos" };

export default function Page() {
  return <Avisos />;
}
