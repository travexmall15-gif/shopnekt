import { AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-6" aria-busy="true">
        <Skeleton variant="text" className="h-10 w-2/3" />
        <Skeleton variant="card" className="h-24" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Skeleton variant="card" className="h-32" />
          <Skeleton variant="card" className="h-32" />
          <Skeleton variant="card" className="h-32" />
          <Skeleton variant="card" className="h-32" />
        </div>
      </div>
    </AppShell>
  );
}
