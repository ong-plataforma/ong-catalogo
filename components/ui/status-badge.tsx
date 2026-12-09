import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { formatStatus } from "@/lib/format/animal";

const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.8125rem] font-medium leading-[1.25]",
  {
    variants: {
      variant: {
        disponivel:
          "bg-[var(--success-surface)] text-[var(--success)] border-[var(--success-border)]",
        tratamento:
          "bg-[var(--warning-surface)] text-[var(--warning)] border-[var(--warning-border)]",
        neutral: "bg-[var(--surface-subtle)] text-[var(--foreground)] border-[var(--border)]",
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
    (status === "disponivel" ? "disponivel" : status === "tratamento" ? "tratamento" : "neutral");
  const text = label ?? (status ? formatStatus(status) : "");

  return (
    <span className={cn(statusBadgeVariants({ variant: resolvedVariant }), className)}>
      {showDot ? (
        <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-current" aria-hidden="true" />
      ) : null}
      <span>{text}</span>
    </span>
  );
}
