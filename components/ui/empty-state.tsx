import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title: string;
  description: ReactNode;
  illustration?: ReactNode;
  actions?: ReactNode;
  headingLevel?: "h1" | "h2";
  role?: "alert" | "status";
  id?: string;
  className?: string;
}

export function EmptyState({
  title,
  description,
  illustration,
  actions,
  headingLevel = "h2",
  role,
  id,
  className,
}: EmptyStateProps) {
  const Heading = headingLevel;
  return (
    <section
      role={role}
      aria-labelledby={id}
      className={cn(
        "mx-auto my-6 flex max-w-[560px] flex-col items-center gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center shadow-[var(--shadow-1)]",
        className,
      )}
    >
      {illustration}
      <Heading
        id={id}
        className="text-xl font-semibold tracking-[-0.015em] text-[var(--foreground)]"
      >
        {title}
      </Heading>
      <p className="max-w-[44ch] text-[var(--muted)]">{description}</p>
      {actions ? <div className="mt-2 flex flex-wrap justify-center gap-3">{actions}</div> : null}
    </section>
  );
}
