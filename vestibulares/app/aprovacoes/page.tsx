import type { Metadata } from "next";
import { Aprovacoes } from "@/components/pages/Aprovacoes";

export const metadata: Metadata = { title: "Aprovações" };

export default function Page() {
  return <Aprovacoes />;
}
