import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

/**
 * Form input — white surface, 1px border, radius md, focus → brand ring.
 * Error state shows danger border + message. ARIA-invalid + error linkage.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, id, className, name, ...props },
  ref,
) {
  const inputId = id ?? (name ? `field-${name}` : undefined);
  const errorId = inputId ? `${inputId}-error` : undefined;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-text">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "h-12 w-full rounded-lg border bg-white px-4 text-base text-text placeholder:text-text-muted",
          "transition-colors duration-150 focus-visible:outline-none",
          "disabled:bg-bg-subtle disabled:text-text-muted disabled:cursor-not-allowed",
          error ? "border-danger" : "border-border",
          className,
        )}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {hint && !error && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  );
});
