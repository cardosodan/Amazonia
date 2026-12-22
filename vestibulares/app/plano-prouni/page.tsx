import type { Metadata } from "next";
import { PlanoProuni } from "@/components/pages/PlanoProuni";

export const metadata: Metadata = { title: "Plano ProUni" };

export default function Page() {
  return <PlanoProuni />;
}
