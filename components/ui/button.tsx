import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

/**
 * ShopNekt primary CTA — brand gradient fill, white text (never dark-blue).
 * Secondary = white surface + purple border + purple text.
 * Respects disabled state (40% opacity, no gradient) and loading state.
 * Touch target ≥ 48px height on mobile per design system.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className,
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      "bg-gradient-brand text-white hover:brightness-110 active:brightness-95 disabled:opacity-40 disabled:saturate-50",
    secondary:
      "bg-white text-brand-purple border border-brand-purple hover:bg-bg-subtle disabled:opacity-40",
    ghost: "bg-transparent text-text hover:bg-bg-subtle",
    danger:
      "bg-danger text-white hover:brightness-110 disabled:opacity-40",
  };

  const sizeClasses: Record<ButtonSize, string> = {
    sm: "h-10 px-4 text-sm rounded-md",
    md: "h-12 px-6 text-base rounded-lg",
    lg: "h-14 px-8 text-lg rounded-lg",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {loading && (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      <span>{children}</span>
    </button>
  );
}
