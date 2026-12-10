import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedPublicOng } from "@/lib/api/cached";
import { getPublicCampaigns } from "@/lib/api/client";
import { Alert } from "@/components/ui/alert";
import { PixCard } from "@/components/donations/pix-card";
import { CampaignsSection } from "@/components/donations/campaigns-section";

export const dynamic = "force-dynamic";

export interface DonatePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: DonatePageProps): Promise<Metadata> {
  const { slug } = await params;
  const ong = await getCachedPublicOng(slug);

  if (!ong) {
    return { title: "Doar — Plataforma de Adoção" };
  }

  return {
    title: `Apoiar com Pix — ${ong.name}`,
    description: `Faça uma doação direta por Pix para ${ong.name} e acompanhe as campanhas ativas.`,
  };
}

export default async function DonatePage({ params }: DonatePageProps) {
  const { slug } = await params;
  const ong = await getCachedPublicOng(slug);

  if (!ong) {
    notFound();
  }

  const campaigns = await getPublicCampaigns(slug);

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-7">
        <div>
          <h1 className="text-[clamp(1.5rem,2.5vw,1.875rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
            Apoie com Pix
          </h1>
          <p className="mt-2 max-w-[64ch] text-base text-[var(--muted)]">
            Sua contribuição ajuda nos resgates, ração e cuidados veterinários de {ong.name}.
          </p>
        </div>

        <Alert variant="info" role="note" title="Doação direta para a ONG">
          O dinheiro vai direto para a conta de {ong.name}. A Plataforma de Adoção não recebe, não
          intermedia valores e não registra dados de doadores.
        </Alert>

        <PixCard slug={ong.slug} ongName={ong.name} pix={ong.pix} />

        <CampaignsSection campaigns={campaigns} />
      </div>
    </div>
  );
}
