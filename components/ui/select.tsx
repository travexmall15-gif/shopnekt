import * as React from "react";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

/** Styled native select — same visual language as Input. */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, id, className, name, children, ...props },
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
      <select
        ref={ref}
        id={inputId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "h-12 w-full rounded-lg border bg-white px-4 text-base text-text",
          "transition-colors duration-150 focus-visible:outline-none",
          "disabled:bg-bg-subtle disabled:text-text-muted disabled:cursor-not-allowed",
          error ? "border-danger" : "border-border",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {hint && !error && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  );
});
