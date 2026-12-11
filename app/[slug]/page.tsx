import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedPublicOng } from "@/lib/api/cached";
import { getPublicAnimals, getPublicApiBaseUrl } from "@/lib/api/client";
import { AnimalList } from "@/components/catalog/animal-list";

export const dynamic = "force-dynamic";

export interface OngCatalogPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: OngCatalogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const ong = await getCachedPublicOng(slug);

  if (!ong) {
    return { title: "Catálogo não encontrado — Plataforma de Adoção" };
  }

  return {
    title: `${ong.name} — Animais para adoção`,
    description: `Conheça os animais disponíveis para adoção em ${ong.name}.`,
  };
}

export default async function OngCatalogPage({ params }: OngCatalogPageProps) {
  const { slug } = await params;
  const ong = await getCachedPublicOng(slug);

  if (!ong) {
    notFound();
  }

  const animalsPage = await getPublicAnimals(slug);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
      <AnimalList
        slug={ong.slug}
        ongName={ong.name}
        initialAnimals={animalsPage.data}
        initialNextCursor={animalsPage.next_cursor}
        apiBaseUrl={getPublicApiBaseUrl()}
      />
    </div>
  );
}
