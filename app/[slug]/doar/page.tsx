import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedPublicOng } from "@/lib/api/cached";
import { getPublicCampaigns } from "@/lib/api/client";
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
    title: `Doar por Pix — ${ong.name}`,
    description: `Faça uma doação direta por Pix para ${ong.name} e acompanhe as campanhas ativas.`,
  };
}

export default async function DonatePage({ params }: DonatePageProps) {
  const { slug } = await params;
  const ong = await getCachedPublicOng(slug);

  if (!ong) {
    notFound();
  }

  // falha só das campanhas não pode derrubar o Pix (UC023 E1)
  const campaigns = await getPublicCampaigns(slug).catch(() => null);

  return (
    <div className="mx-auto w-full max-w-[768px] px-4 sm:px-6 lg:max-w-[1280px] lg:px-16">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[480px_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <h1 className="text-2xl font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)] sm:text-[2rem]">
            Doar por Pix
          </h1>
          <p className="leading-normal text-[var(--muted)]">
            A doação vai direto para a {ong.name}. A plataforma não recebe dinheiro nem registra
            quem doou.
          </p>
          <PixCard ongName={ong.name} pix={ong.pix} hasWhatsapp={Boolean(ong.whatsapp)} />
        </div>

        <CampaignsSection campaigns={campaigns} />
      </div>
    </div>
  );
}
