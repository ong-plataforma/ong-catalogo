import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedPublicOng } from "@/lib/api/cached";
import { ApiError, getPublicAnimals, getPublicApiBaseUrl } from "@/lib/api/client";
import { AnimalList } from "@/components/catalog/animal-list";
import { Alert } from "@/components/ui/alert";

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

  let animalsPage;
  try {
    animalsPage = await getPublicAnimals(slug);
  } catch (error) {
    if (error instanceof ApiError && error.isRateLimited) {
      return (
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
          <h1 className="mb-6 text-[clamp(1.5rem,2.5vw,1.875rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
            Animais para adoção
          </h1>
          <Alert variant="warning" role="alert" title="Muitos acessos agora">
            Aguarde 1 minuto e recarregue a página.
          </Alert>
        </div>
      );
    }
    throw error;
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
      <AnimalList
        slug={ong.slug}
        initialAnimals={animalsPage.data}
        initialNextCursor={animalsPage.next_cursor}
        apiBaseUrl={getPublicApiBaseUrl()}
      />
    </div>
  );
}
