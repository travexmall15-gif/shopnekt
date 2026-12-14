import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";

export default function NotFound() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <EmptyState
          icon={<Icon name="search" size={32} />}
          title="Page not found"
          description="The page you're looking for doesn't exist or was moved."
        />
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-full bg-gradient-brand px-7 text-sm font-bold text-white shadow-card transition-all hover:brightness-110"
        >
          Back to Home
        </Link>
      </div>
    </AppShell>
  );
}
