import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
  error?: string;
  errorId?: string;
}

export const CheckboxField = React.forwardRef<HTMLInputElement, CheckboxFieldProps>(
  ({ id, label, error, errorId, className, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        <label
          htmlFor={id}
          className={cn(
            "flex min-h-11 cursor-pointer items-start gap-3 py-1.5 select-none",
            props.disabled && "cursor-not-allowed opacity-70",
            className,
          )}
        >
          <input
            ref={ref}
            id={id}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={error && errorId ? errorId : props["aria-describedby"]}
            className="mt-0.5 h-[22px] w-[22px] shrink-0 cursor-pointer rounded-[4px] border border-[var(--border-input)] accent-[var(--ong-accent)] aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[var(--danger)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:cursor-not-allowed"
            {...props}
          />
          <span className="text-[0.9375rem] leading-[1.45] text-[var(--foreground)]">{label}</span>
        </label>
        {error ? (
          <span id={errorId} className="text-sm font-medium text-[var(--danger)]">
            {error}
          </span>
        ) : null}
      </div>
    );
  },
);
CheckboxField.displayName = "CheckboxField";
