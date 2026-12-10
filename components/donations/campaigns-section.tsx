import type { Campaign } from "@/lib/contracts/schemas";
import { CampaignCard } from "@/components/donations/campaign-card";

export interface CampaignsSectionProps {
  campaigns: Campaign[];
}

export function CampaignsSection({ campaigns }: CampaignsSectionProps) {
  const activeCampaigns = campaigns.filter((campaign) => campaign.active);

  if (activeCampaigns.length === 0) {
    return (
      <section
        aria-labelledby="no-camp-heading"
        className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] sm:p-6"
      >
        <h2
          id="no-camp-heading"
          className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
        >
          Campanhas ativas
        </h2>
        <p className="mt-2 text-base text-[var(--muted)]">
          Não há campanhas específicas em andamento no momento. Qualquer doação pela chave Pix acima
          ajuda nas despesas diárias do abrigo.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="camp-heading">
      <div className="mb-4 flex flex-col gap-1">
        <h2
          id="camp-heading"
          className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
        >
          Campanhas ativas
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Os valores arrecadados são atualizados manualmente pela equipe financeira da ONG.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {activeCampaigns.map((campaign) => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>
    </section>
  );
}
