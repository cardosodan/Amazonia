import type { Metadata } from "next";
import { Documentos } from "@/components/pages/Documentos";

export const metadata: Metadata = { title: "Documentos" };

export default function Page() {
  return <Documentos />;
}
