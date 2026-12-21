import type { Metadata } from "next";
import { Prouni } from "@/components/pages/Prouni";

export const metadata: Metadata = { title: "ProUni & Fies" };

export default function Page() {
  return <Prouni />;
}
