import type { Metadata } from "next";
import { UnderConstruction } from "@/components/layout/under-construction";

export const metadata: Metadata = {
  title: "Chat with 360 AI",
  description: "Ask 360 AI — AI finds the right store for what you want.",
};

export default function Page() {
  return (
    <UnderConstruction
      title="Chat with 360 AI"
      description="You tell me what you want — AI helps find the right store, the right product and the right deal."
      icon="ai"
    />
  );
}
