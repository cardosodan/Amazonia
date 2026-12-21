import type { Metadata } from "next";
import { Faculdades } from "@/components/pages/Faculdades";

export const metadata: Metadata = { title: "Faculdades" };

export default function Page() {
  return <Faculdades />;
}
