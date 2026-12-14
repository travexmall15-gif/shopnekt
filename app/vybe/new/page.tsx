import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { PendingBackend } from "@/components/layout/pending-backend";
import { Icon } from "@/components/ui/icon";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Create Post",
  description: "Create a Vybe post — brands and sellers only.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Create-post foundation (PRD §6 K). Honest: no post is fabricated or published
 * without the backend and an authenticated author. Post creation requires
 * backend integration + seller approval.
 */
export default async function NewVybePostPage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-6">
        <div className="flex items-center gap-2">
          <Icon name="vybe" size={22} className="text-brand-purple" />
          <h1 className="text-2xl font-bold tracking-tight text-text">Create a Post</h1>
        </div>

        {!user ? (
          <PendingBackend
            title="Sign in to create a post"
            description="Vybe posts require an authenticated account. Sign in, then create a post linking to your product or store."
            icon="vybe"
            ctaLabel="Sign in"
            ctaHref="/login"
          />
        ) : (
          <PendingBackend
            title="Post composer awaits the backend"
            description="Post creation is wired to the backend. Once connected, write your caption, add media and link an active product or store."
            icon="plus"
            ctaLabel="Back to Vybe"
            ctaHref="/vybe"
          />
        )}
      </div>
    </AppShell>
  );
}
