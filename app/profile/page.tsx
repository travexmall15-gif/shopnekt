import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { ProfileView } from "@/components/profile/profile-view";
import { Icon } from "@/components/ui/icon";
import { getCurrentUser } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your ShopNekt profile — shop, communications and account.",
};

// The profile is session-dependent — it must render per request, otherwise
// the build would bake a signed-out state for every visitor. Other routes
// stay statically prerendered.
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <ProfileView
        user={user}
        signOutForm={
          user ? (
            <form action={signOut}>
              <button
                type="submit"
                className="flex min-h-[52px] w-full items-center gap-3 px-5 py-3 text-left text-sm font-medium text-danger transition-colors hover:bg-bg-subtle"
              >
                <Icon name="close" size={19} className="shrink-0" />
                Sign out
              </button>
            </form>
          ) : undefined
        }
      />
    </AppShell>
  );
}
