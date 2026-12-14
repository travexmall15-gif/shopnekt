import type { Metadata } from "next";
import { UnderConstruction } from "@/components/layout/under-construction";

export const metadata: Metadata = { title: "Flash-deals" };

export default function Page() {
  return (
    <UnderConstruction
      title="Flash-deals"
      description="This section is part of the ShopNekt architecture. Data-backed features arrive in the implementation phases."
    />
  );
}
