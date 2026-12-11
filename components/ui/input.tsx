import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "w-full min-h-11 rounded-[8px] border border-[var(--border-input)] bg-[var(--surface)] px-3.5 py-2.5 text-base leading-[1.4] text-[var(--foreground)] placeholder:text-[var(--muted)] placeholder:opacity-90 focus:border-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] aria-[invalid=true]:border-2 aria-[invalid=true]:border-[var(--danger)] aria-[invalid=true]:focus:ring-[var(--danger)] disabled:cursor-not-allowed disabled:bg-[var(--disabled-bg)] disabled:text-[var(--disabled-fg)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";
