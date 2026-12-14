"use client";

import * as React from "react";
import { Icon } from "./icon";
import { cn } from "@/lib/utils";

export interface PostImage {
  url: string;
  alt: string;
}

export interface PostCardData {
  id: string;
  brandName: string;
  timeAgo: string;
  caption: string;
  images: PostImage[];
  likes: number;
  views: number;
}

/**
 * Vybe post card — brand avatar, caption, photo strip, like/view counts.
 * Real data only — never invents interactions.
 */
export function PostCard({ post, className }: { post: PostCardData; className?: string }) {
  const [liked, setLiked] = React.useState(false);

  return (
    <article
      className={cn("overflow-hidden rounded-xl border border-border bg-white shadow-card", className)}
    >
      <div className="flex items-center gap-3 px-4 pt-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-purple/10 text-sm font-bold text-brand-purple">
          {post.brandName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-text">{post.brandName}</p>
          <p className="text-xs text-text-muted">{post.timeAgo}</p>
        </div>
        <button
          type="button"
          aria-label="Post options"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-bg-subtle"
        >
          <Icon name="chevronDown" size={18} />
        </button>
      </div>

      <p className="px-4 pt-2 text-sm text-text">{post.caption}</p>

      <div className="mt-3 flex gap-2 px-4">
        {post.images.slice(0, 3).map((img, i) => (
          <span
            key={i}
            className="flex h-28 flex-1 items-center justify-center overflow-hidden rounded-lg bg-bg-subtle"
          >
            {img.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
            ) : (
              <Icon name="package" size={24} className="text-text-muted" />
            )}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-4 px-4 py-3">
        <button
          type="button"
          aria-pressed={liked}
          aria-label={liked ? "Unlike post" : "Like post"}
          onClick={() => setLiked((v) => !v)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-brand-pink"
        >
          <Icon name="heart" size={17} className={liked ? "fill-brand-pink text-brand-pink" : ""} />
          {post.likes + (liked ? 1 : 0)}
        </button>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted">
          <Icon name="package" size={15} />
          {post.views}
        </span>
        <a
          href="/market"
          className="ml-auto inline-flex h-9 items-center rounded-full border border-brand-purple px-4 text-xs font-bold text-brand-purple transition-colors hover:bg-brand-purple/10"
        >
          Visit Store
        </a>
        <a
          href="/market"
          className="inline-flex h-9 items-center rounded-full bg-gradient-brand px-4 text-xs font-bold text-white"
        >
          View Product
        </a>
      </div>
    </article>
  );
}
