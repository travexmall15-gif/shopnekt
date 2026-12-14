"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface WizardStep {
  id: string;
  title: string;
  description: string;
}

/**
 * Honest, multi-step onboarding wizard.
 * - No fake persistence: submission shows an honest "backend required" state.
 * - Legal acceptance is a hard gate before the final step.
 * - Inputs validate locally; the real write requires the Supabase integration phase.
 */
export function OnboardingWizard({
  kind,
  title,
  subtitle,
  steps,
  introLabel,
}: {
  kind: "products" | "services";
  title: string;
  subtitle: string;
  steps: WizardStep[];
  introLabel: string;
}) {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [accepted, setAccepted] = React.useState(false);
  const [fields, setFields] = React.useState<Record<string, string>>({});
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitted, setSubmitted] = React.useState(false);

  const current = steps[step]!;

  const set = (key: string, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateStep = (): boolean => {
    const next: Record<string, string> = {};
    if (kind === "products") {
      if (step === 0) {
        if (!fields.shopName?.trim()) next.shopName = "Shop name is required";
        if (!fields.contactEmail?.trim()) next.contactEmail = "Contact email is required";
      }
      if (step === 1) {
        if (!fields.location?.trim()) next.location = "Location is required";
      }
    } else {
      if (step === 0) {
        if (!fields.businessName?.trim()) next.businessName = "Business name is required";
        if (!fields.category?.trim()) next.category = "Service category is required";
      }
      if (step === 1) {
        if (!fields.contactEmail?.trim()) next.contactEmail = "Contact email is required";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    if (step < steps.length - 1) {
      setStep(step + 1);
      return;
    }
    if (!accepted) return;
    setSubmitted(true);
  };

  const backStep = () => setStep(Math.max(0, step - 1));

  if (submitted) {
    return (
      <AppShell>
        <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-10">
          <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-white p-8 text-center shadow-card">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
              <Icon name="check" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-text">Ready to submit</h1>
            <p className="max-w-md text-sm text-text-muted">
              Your {kind === "products" ? "shop" : "service provider"} details have been collected.
              Production submission requires the Supabase backend to be connected — sign in once
              it is live and your application will enter the admin approval queue.
            </p>
            <p className="rounded-lg border border-warning bg-warning/10 p-3 text-xs text-text">
              Nothing was saved to the database. This screen is an honest preview of the flow.
            </p>
            <Button onClick={() => router.push("/start-selling")}>Return to Start Selling</Button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-purple">{introLabel}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text">{title}</h1>
          <p className="mt-1 max-w-xl text-sm text-text-muted">{subtitle}</p>
        </div>

        {/* Step indicator */}
        <ol className="flex flex-wrap gap-2" aria-label="Registration steps">
          {steps.map((s, i) => (
            <li
              key={s.id}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold",
                i < step ? "bg-success/10 text-success" : i === step ? "bg-gradient-brand text-white" : "bg-bg-subtle text-text-muted",
              )}
            >
              {i < step ? <Icon name="check" size={14} /> : <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/20">{i + 1}</span>}
              {s.title}
            </li>
          ))}
        </ol>

        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-text">{current.title}</h2>
            <p className="mt-0.5 text-sm text-text-muted">{current.description}</p>
          </div>

          <div className="flex flex-col gap-4">
            {kind === "products" ? (
              step === 0 ? (
                <>
                  <Input label="Shop name" name="shopName" value={fields.shopName ?? ""} onChange={(e) => set("shopName", e.target.value)} error={errors.shopName} placeholder="e.g. Green Grocers" required />
                  <Input label="Contact email" name="contactEmail" type="email" value={fields.contactEmail ?? ""} onChange={(e) => set("contactEmail", e.target.value)} error={errors.contactEmail} placeholder="you@example.com" required />
                </>
              ) : step === 1 ? (
                <>
                  <Input label="Town / city and area" name="location" value={fields.location ?? ""} onChange={(e) => set("location", e.target.value)} error={errors.location} placeholder="e.g. Dar es Salaam — Mbezi" required />
                  <Input label="Store template" name="template" value={fields.template ?? ""} onChange={(e) => set("template", e.target.value)} hint="Templates become selectable when the store templates library is connected." />
                </>
              ) : (
                <div>
                  <Input label="Categories" name="categories" value={fields.categories ?? ""} onChange={(e) => set("categories", e.target.value)} placeholder="e.g. Fashion, Electronics — comma separated" />
                  <p className="mt-2 text-xs text-text-muted">Categories will be saved to your shop when the backend is connected.</p>
                </div>
              )
            ) : step === 0 ? (
              <>
                <Input label="Business name" name="businessName" value={fields.businessName ?? ""} onChange={(e) => set("businessName", e.target.value)} error={errors.businessName} placeholder="e.g. Kwambi Cleaning Services" required />
                <Input label="Service category" name="category" value={fields.category ?? ""} onChange={(e) => set("category", e.target.value)} error={errors.category} placeholder="e.g. Cleaning, Repair, Delivery" required />
              </>
            ) : step === 1 ? (
              <>
                <Input label="Contact email" name="contactEmail" type="email" value={fields.contactEmail ?? ""} onChange={(e) => set("contactEmail", e.target.value)} error={errors.contactEmail} placeholder="you@example.com" required />
                <Input label="WhatsApp / phone" name="whatsapp" value={fields.whatsapp ?? ""} onChange={(e) => set("whatsapp", e.target.value)} placeholder="+255 7XX XXX XXX" />
              </>
            ) : (
              <div>
                <Input label="Working days / hours" name="hours" value={fields.hours ?? ""} onChange={(e) => set("hours", e.target.value)} placeholder="e.g. Mon–Sat, 9:00–17:00" />
                <Input label="Pricing notes" name="pricing" value={fields.pricing ?? ""} onChange={(e) => set("pricing", e.target.value)} placeholder="e.g. From TZS 20,000" hint="Free-form — exact pricing lives in the backend." />
              </div>
            )}
          </div>
        </div>

        {step === steps.length - 1 && (
          <label className="flex items-start gap-3 rounded-xl border border-border bg-bg-subtle p-4 text-sm text-text">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-brand-pink"
            />
            <span>
              I accept the <a href="/terms" target="_blank" rel="noreferrer" className="font-semibold text-brand-purple hover:underline">Terms</a> and{" "}
              <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-brand-purple hover:underline">Privacy Policy</a>, and I understand my registration must be approved by ShopNekt before anything goes live.
            </span>
          </label>
        )}

        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={backStep} disabled={step === 0}>Back</Button>
          <Button onClick={nextStep}>
            {step === steps.length - 1 ? "Submit for review" : "Continue"}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
