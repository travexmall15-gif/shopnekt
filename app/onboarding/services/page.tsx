import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/onboarding/wizard";

export const metadata: Metadata = {
  title: "Offer Services — Registration",
  description: "Register a service provider profile — category, hours, pricing and contacts.",
  robots: { index: false, follow: false },
};

export default function OfferServicesPage() {
  return (
    <OnboardingWizard
      kind="services"
      title="Offer Services"
      subtitle="Register your service provider profile. It goes live only after ShopNekt approval and subscription provisioning."
      introLabel="Seller onboarding"
      steps={[
        { id: "business", title: "Business", description: "Your business name and service category." },
        { id: "contacts", title: "Contacts", description: "How buyers can reach you." },
        { id: "schedule", title: "Schedule", description: "Working hours, pricing and photos." },
      ]}
    />
  );
}
