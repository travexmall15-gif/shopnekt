import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/onboarding/wizard";

export const metadata: Metadata = {
  title: "Sell Products — Registration",
  description: "Open a ShopNekt product shop — business details, template, categories and location.",
  robots: { index: false, follow: false },
};

export default function SellProductsPage() {
  return (
    <OnboardingWizard
      kind="products"
      title="Sell Products"
      subtitle="Set up your product shop. It goes live only after ShopNekt approval and subscription provisioning."
      introLabel="Seller onboarding"
      steps={[
        { id: "business", title: "Business", description: "Your shop name and contact email." },
        { id: "location", title: "Location & template", description: "Where you are, and the store template you want." },
        { id: "categories", title: "Categories", description: "Which markets and categories your products belong to." },
      ]}
    />
  );
}
