import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `${SITE_NAME} Privacy Policy — what data we collect, why, and how it stays private.`,
  robots: { index: false, follow: true },
};

const SECTIONS = [
  { title: "Data we collect", body: "Account data (email, name) and behavior needed to operate the marketplace. Personal data is stored separately from public business data." },
  { title: "Profile privacy", body: "Personal profiles are private. Public pages expose only explicit business information (logo, cover, name, description, coarse location, hours, pricing) — never exact addresses, exact geo, phone numbers or personal data." },
  { title: "Location", body: "Location is used for discovery only. Discovery shows coarse location (city/country); exact addresses and geo coordinates are never shown in public lists or SSR pages." },
  { title: "Payments", body: "ShopNekt does not process buyer purchase payments in V1. Sellers manage their own payment details; these are associated with the correct seller/store and never shared beyond checkout display." },
  { title: "Communications", body: "Messages are between you and the seller/provider you choose to contact. We do not read or share message content." },
  { title: "Data retention", body: "Data is retained while your account is active. Deleting your account revokes access; orders are retained for legal and audit purposes." },
  { title: "Your choices", body: "You may request access, correction or deletion of your personal data. We must comply with applicable law." },
];

export default function PrivacyPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl w-full px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight text-text">Privacy Policy</h1>
        <p className="mt-2 text-sm text-text-muted">Last updated: 2026-12-14 · {SITE_NAME} — from QNEX360</p>
        <p className="mt-4 rounded-lg border border-warning bg-warning/10 p-4 text-sm text-text">
          These are draft V1 privacy terms pending owner review. They are not legal advice.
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
