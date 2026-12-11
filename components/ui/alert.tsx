import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "flex items-start gap-3 rounded-[12px] border p-4 text-[0.9375rem] leading-normal text-[var(--foreground)]",
  {
    variants: {
      variant: {
        info: "bg-[var(--info-surface)] border-[var(--info-border)]",
        success: "bg-[var(--success-surface)] border-[var(--success-border)]",
        warning: "bg-[var(--warning-surface)] border-[var(--warning-border)]",
        danger: "bg-[var(--danger-surface)] border-[var(--danger-border)]",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  },
);

type AlertVariant = NonNullable<VariantProps<typeof alertVariants>["variant"]>;

// Figma (C01, C03, C05): ícone é um círculo preenchido com glifo claro, não contorno.
const ICON_BADGE: Record<AlertVariant, { bg: string; glyph: string }> = {
  info: { bg: "bg-[var(--info)]", glyph: "i" },
  success: { bg: "bg-[var(--success)]", glyph: "✓" },
  warning: { bg: "bg-[var(--warning)]", glyph: "!" },
  danger: { bg: "bg-[var(--danger)]", glyph: "×" },
};

export interface AlertProps extends VariantProps<typeof alertVariants> {
  title?: string;
  children: ReactNode;
  role?: "alert" | "status" | "note";
  className?: string;
}

export function Alert({ variant = "info", title, children, role, className }: AlertProps) {
  const safeVariant = variant ?? "info";
  const badge = ICON_BADGE[safeVariant];

  return (
    <div role={role} className={cn(alertVariants({ variant: safeVariant }), className)}>
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold leading-none text-[var(--surface)]",
          badge.bg,
        )}
      >
        {badge.glyph}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        {title ? <span className="font-semibold text-[var(--foreground)]">{title}</span> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
