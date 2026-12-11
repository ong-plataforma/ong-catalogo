import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[12px] border border-transparent font-medium leading-[1.3] text-center no-underline cursor-pointer transition-[transform,opacity,background-color,border-color] duration-150 ease-out active:enabled:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:cursor-not-allowed aria-disabled:bg-[var(--disabled-bg)] aria-disabled:text-[var(--disabled-fg)] aria-disabled:border-[var(--border)]",
  {
    variants: {
      variant: {
        accent:
          "bg-[var(--ong-accent)] text-[var(--ong-accent-foreground)] hover:bg-[var(--ong-accent-hover)] active:enabled:bg-[var(--ong-accent-pressed)]",
        outline:
          "bg-transparent text-[var(--ong-accent-text)] border-[var(--ong-accent-border)] hover:bg-[var(--ong-accent-soft)]",
        primary:
          "bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]",
        secondary:
          "bg-[var(--surface)] text-[var(--foreground)] border-[var(--border-input)] hover:bg-[var(--surface-subtle)]",
        ghost:
          "bg-transparent text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--foreground)]",
      },
      size: {
        sm: "min-h-11 px-4 py-2 text-sm rounded-[8px]",
        md: "min-h-11 px-5 py-2.5 text-[0.9375rem]",
        lg: "min-h-12 px-6 py-3 text-base",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      asChild = false,
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          buttonVariants({ variant, size, fullWidth }),
          loading
            ? "disabled:cursor-wait disabled:opacity-100"
            : "disabled:cursor-not-allowed disabled:border-[var(--border)] disabled:bg-[var(--disabled-bg)] disabled:text-[var(--disabled-fg)] disabled:opacity-100",
          className,
        )}
        disabled={!asChild ? disabled || loading : undefined}
        aria-busy={loading || undefined}
        {...props}
      >
        {children}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
