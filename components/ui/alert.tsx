import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Clock, Info } from "lucide-react";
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

const ICON_COLORS: Record<NonNullable<VariantProps<typeof alertVariants>["variant"]>, string> = {
  info: "text-[var(--info)]",
  success: "text-[var(--success)]",
  warning: "text-[var(--warning)]",
  danger: "text-[var(--danger)]",
};

export interface AlertProps extends VariantProps<typeof alertVariants> {
  title?: string;
  children: ReactNode;
  role?: "alert" | "status" | "note";
  icon?: "default" | "clock";
  className?: string;
}

export function Alert({
  variant = "info",
  title,
  children,
  role,
  icon = "default",
  className,
}: AlertProps) {
  const safeVariant = variant ?? "info";
  const IconComp =
    icon === "clock"
      ? Clock
      : safeVariant === "success"
        ? CheckCircle2
        : safeVariant === "info"
          ? Info
          : AlertCircle;

  return (
    <div role={role} className={cn(alertVariants({ variant: safeVariant }), className)}>
      <IconComp
        className={cn("mt-0.5 h-5 w-5 shrink-0", ICON_COLORS[safeVariant])}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-col gap-1">
        {title ? <span className="font-semibold text-[var(--foreground)]">{title}</span> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
