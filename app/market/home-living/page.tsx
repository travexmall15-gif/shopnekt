import type { Metadata } from "next";
import { UnderConstruction } from "@/components/layout/under-construction";

export const metadata: Metadata = { title: "Home Living" };

export default function Page() {
  return (
    <UnderConstruction
      title="Home Living Market"
      description="Products listed by real, approved shops. Arrival in the data-backed implementation phase."
    />
  );
}
