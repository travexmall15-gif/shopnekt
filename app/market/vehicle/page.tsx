import type { Metadata } from "next";
import { UnderConstruction } from "@/components/layout/under-construction";

export const metadata: Metadata = { title: "Vehicle" };

export default function Page() {
  return (
    <UnderConstruction
      title="Vehicle Market"
      description="Products listed by real, approved shops. Arrival in the data-backed implementation phase."
    />
  );
}
