import type { Campaign } from "@/lib/contracts/schemas";
import { CampaignCard } from "@/components/donations/campaign-card";
import { Alert } from "@/components/ui/alert";

export interface CampaignsSectionProps {
  /** `null` quando a API de campanhas falhou; o bloco de Pix continua na página (UC023 E1). */
  campaigns: Campaign[] | null;
}

export function CampaignsSection({ campaigns }: CampaignsSectionProps) {
  const activeCampaigns = campaigns?.filter((campaign) => campaign.active);

  return (
    <section aria-labelledby="camp-heading" className="flex min-w-0 flex-col gap-4">
      <h2
        id="camp-heading"
        className="text-2xl font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)]"
      >
        Campanhas
      </h2>

      {!activeCampaigns ? (
        <Alert variant="danger" role="alert" title="Não deu para carregar as campanhas">
          O Pix continua funcionando.
        </Alert>
      ) : activeCampaigns.length === 0 ? (
        <Alert variant="info" title="Nenhuma campanha agora">
          Você ainda pode doar por Pix.
        </Alert>
      ) : (
        activeCampaigns.map((campaign) => <CampaignCard key={campaign.id} campaign={campaign} />)
      )}
    </section>
  );
}
