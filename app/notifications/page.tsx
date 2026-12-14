import type { Metadata } from "next";
import { UnderConstruction } from "@/components/layout/under-construction";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Order updates, group-buy invites and deal alerts.",
};

export default function Page() {
  return (
    <UnderConstruction
      title="Notifications"
      description="Order updates, group-buy invites and deal alerts — delivered only after you sign in and set your preferences."
      icon="bell"
    />
  );
}
