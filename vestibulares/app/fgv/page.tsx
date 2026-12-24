import type { Metadata } from "next";
import { Fgv } from "@/components/pages/Fgv";

export const metadata: Metadata = { title: "FGV pelo Enem" };

export default function Page() {
  return <Fgv />;
}
