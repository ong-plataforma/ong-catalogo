import type { Campaign } from "@/lib/contracts/schemas";
import { calculateCampaignProgress, formatBrlFromCents } from "@/lib/format/currency";
import { StatusBadge } from "@/components/ui/status-badge";

export interface CampaignCardProps {
  campaign: Campaign;
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  const { percent, clampedPercent, reachedGoal } = calculateCampaignProgress(
    campaign.raised_cents,
    campaign.goal_cents,
  );
  const raisedFormatted = formatBrlFromCents(campaign.raised_cents);
  const goalFormatted = formatBrlFromCents(campaign.goal_cents);

  return (
    <article className="flex flex-col gap-3.5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[1.0625rem] font-semibold leading-[1.35] tracking-[-0.01em] text-[var(--foreground)]">
          {campaign.title}
        </h3>
        <StatusBadge
          variant={reachedGoal ? "available" : "neutral"}
          label={`${percent}%`}
          showDot={false}
          className="shrink-0 tabular-nums"
        />
      </div>

      {campaign.description?.trim() ? (
        <p className="text-[0.9375rem] leading-[1.55] text-[var(--muted)]">
          {campaign.description}
        </p>
      ) : null}

      <div className="mt-auto flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm tabular-nums">
          <span className="font-semibold text-[var(--foreground)]">
            {raisedFormatted} arrecadados
          </span>
          <span className="text-[var(--muted)]">Meta: {goalFormatted}</span>
        </div>

        <div
          role="progressbar"
          aria-label={`Progresso da campanha ${campaign.title}`}
          aria-valuenow={clampedPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${percent}% da meta alcançada (${raisedFormatted} de ${goalFormatted})`}
          className="h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
        >
          <div
            className="h-full rounded-full bg-[var(--ong-accent)] transition-[width] duration-300 ease-out"
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
      </div>
    </article>
  );
}
