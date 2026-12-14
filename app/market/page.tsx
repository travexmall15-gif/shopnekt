import type { Metadata } from "next";
import { UnderConstruction } from "@/components/layout/under-construction";

export const metadata: Metadata = { title: "Market" };

export default function Page() {
  return (
    <UnderConstruction
      title="Market"
      description="This section is part of the ShopNekt architecture. Data-backed features arrive in the implementation phases."
    />
  );
}
