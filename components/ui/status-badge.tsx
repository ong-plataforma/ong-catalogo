import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { formatStatus } from "@/lib/format/animal";

const statusBadgeVariants = cva(
  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs leading-4 text-[var(--foreground)]",
  {
    variants: {
      variant: {
        available:
          "bg-[var(--success-surface)] border-[var(--success)] [&>[aria-hidden]]:bg-[var(--success)]",
        treatment:
          "bg-[var(--warning-surface)] border-[var(--warning)] [&>[aria-hidden]]:bg-[var(--warning)]",
        neutral: "bg-[var(--surface-subtle)] border-[var(--border)]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface StatusBadgeProps extends VariantProps<typeof statusBadgeVariants> {
  status?: string;
  label?: string;
  showDot?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  label,
  variant,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const resolvedVariant =
    variant ??
    (status === "available" ? "available" : status === "treatment" ? "treatment" : "neutral");
  const text = label ?? (status ? formatStatus(status) : "");

  return (
    <span className={cn(statusBadgeVariants({ variant: resolvedVariant }), className)}>
      {showDot ? (
        <span className="h-2 w-2 shrink-0 rounded-full bg-current" aria-hidden="true" />
      ) : null}
      <span>{text}</span>
    </span>
  );
}
