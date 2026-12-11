import type { Campaign } from "@/lib/contracts/schemas";
import { calculateCampaignProgress, formatBrlFromCents } from "@/lib/format/currency";

export interface CampaignCardProps {
  campaign: Campaign;
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  const { percent, clampedPercent } = calculateCampaignProgress(
    campaign.raised_cents,
    campaign.goal_cents,
  );
  const raisedFormatted = formatBrlFromCents(campaign.raised_cents);
  const goalFormatted = formatBrlFromCents(campaign.goal_cents);

  return (
    <article className="flex flex-col gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5 [overflow-wrap:anywhere]">
      <h3 className="text-lg font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)]">
        {campaign.title}
      </h3>

      {campaign.description?.trim() ? (
        <p className="text-sm leading-normal text-[var(--muted)]">{campaign.description}</p>
      ) : null}

      <div
        role="progressbar"
        aria-label={`Progresso da campanha ${campaign.title}`}
        aria-valuenow={clampedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${percent}% da meta alcançada (${raisedFormatted} de ${goalFormatted})`}
        className="h-2 overflow-hidden rounded-[4px] bg-[var(--border)]"
      >
        <div
          className="h-full rounded-[4px] bg-[var(--ong-accent)] transition-[width] duration-300 ease-out"
          style={{ width: `${clampedPercent}%` }}
        />
      </div>

      <p className="text-sm leading-normal tabular-nums text-[var(--muted)]">
        {raisedFormatted} de {goalFormatted} ({percent}%)
      </p>
    </article>
  );
}
