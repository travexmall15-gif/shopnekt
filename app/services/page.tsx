import type { Metadata } from "next";
import { UnderConstruction } from "@/components/layout/under-construction";

export const metadata: Metadata = {
  title: "Find Services Near You",
  description: "Discover vetted service providers near you — cleaning, repair, delivery and more.",
};

export default function Page() {
  return (
    <UnderConstruction
      title="Find Services Near You"
      description="Practical services and professionals around you — vetted, reviewed and near you."
      icon="location"
    />
  );
}
