import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `${SITE_NAME} Terms of Service — the rules for buying, selling and using the marketplace.`,
  robots: { index: false, follow: true },
};

const SECTIONS = [
  { title: "What ShopNekt is", body: "ShopNekt is an integrated social-commerce and business marketplace for Tanzania — buyers, product sellers and service providers discover each other here. ShopNekt does NOT process buyer purchase payments in V1." },
  { title: "External payments", body: "Buyer purchases are paid directly between buyer and seller outside ShopNekt (e.g. Lipa Namba, M-Pesa, bank transfer). ShopNekt displays seller payment instructions but never holds, escrows or gates funds." },
  { title: "Accounts", body: "You are responsible for keeping your account credentials secure. Personal data in your profile is private and is never published on public business pages." },
  { title: "Sellers and service providers", body: "Seller registration requires admin approval and a provisioned subscription. Store/service profiles go public only after approval and provisioning. Sellers are responsible for their listings, pricing and fulfilment." },
  { title: "Content and intellectual property", body: "You retain ownership of the content you post. By using ShopNekt you grant ShopNekt a limited license to display your content as part of the marketplace." },
  { title: "Liability", body: "ShopNekt is provided as-is for V1. We do not guarantee uptime, or that any transaction will succeed. Buyer-seller transactions are the responsibility of the parties involved." },
  { title: "Changes", body: "These terms may be updated. Continued use after an update constitutes acceptance of the revised terms." },
];

export default function TermsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl w-full px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight text-text">Terms of Service</h1>
        <p className="mt-2 text-sm text-text-muted">Last updated: 2026-12-14 · {SITE_NAME} — from QNEX360</p>
        <p className="mt-4 rounded-lg border border-warning bg-warning/10 p-4 text-sm text-text">
          These are draft V1 terms pending owner review and legal sign-off. They are not a substitute for legal advice.
        </p>
        <ol className="mt-6 flex flex-col gap-6">
          {SECTIONS.map((s, i) => (
            <li key={s.title}>
              <h2 className="text-lg font-semibold text-text">{i + 1}. {s.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <Link href="/" className="text-sm font-semibold text-brand-purple hover:underline">Back to homepage</Link>
        </div>
      </div>
    </AppShell>
  );
}
