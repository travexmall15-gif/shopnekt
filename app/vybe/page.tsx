import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { PostCard } from "@/components/ui/post-card";
import { listVybePosts } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Vybe",
  description: "Social commerce — real posts with links to products and stores.",
};

export const dynamic = "force-dynamic";

/**
 * Vybe social-commerce feed (PRD §6 K).
 * V1: Create Post, Like, Share, Visit Store, View Product, Save — no comments, no follows.
 * Honest: posts render only real data; empty state otherwise.
 */
export default async function VybePage() {
  const result = await listVybePosts();
  const posts = result.status === "ok" ? result.data : [];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">Vybe</h1>
            <p className="text-sm text-text-muted">Posts from brands and sellers — no comments, no follows in V1.</p>
          </div>
          <Link href="/vybe/new" className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-gradient-brand px-4 text-sm font-bold text-white shadow-card transition-all hover:brightness-110">
            <Icon name="plus" size={16} /> Post
          </Link>
        </div>

        {posts.length === 0 ? (
          <EmptyState
            icon={<Icon name="vybe" size={32} />}
            title="No posts yet"
            description="Vybe activates once brands and sellers publish posts. Real content appears here."
            actionLabel="Back to home"
            href="/"
          />
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={{
                  id: post.id,
                  brandName: "ShopNekt",
                  timeAgo: new Date(post.created_at).toLocaleDateString("en-TZ"),
                  caption: post.body,
                  images: post.media.map((m) => ({ url: m, alt: "" })),
                  likes: 0,
                  views: 0,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
