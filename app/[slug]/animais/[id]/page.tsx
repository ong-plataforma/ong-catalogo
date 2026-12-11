import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Heart } from "lucide-react";
import { getCachedPublicAnimal, getCachedPublicOng } from "@/lib/api/cached";
import {
  formatAnimalMetaLine,
  formatSex,
  formatSize,
  formatSpecies,
  splitParagraphs,
} from "@/lib/format/animal";
import { AnimalGallery } from "@/components/catalog/animal-gallery";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export interface AnimalDetailPageProps {
  params: Promise<{ slug: string; id: string }>;
}

export async function generateMetadata({ params }: AnimalDetailPageProps): Promise<Metadata> {
  const { slug, id } = await params;
  const ong = await getCachedPublicOng(slug);
  if (!ong) {
    return { title: "Animal não encontrado — Plataforma de Adoção" };
  }
  const animal = await getCachedPublicAnimal(slug, id);
  if (!animal) {
    return { title: `Animal não encontrado — ${ong.name}` };
  }

  return {
    title: `${animal.name} — ${ong.name}`,
    description: `Conheça ${animal.name} (${formatSpecies(animal.species, animal.sex)}, ${formatSex(animal.sex)}, porte ${formatSize(animal.size).toLowerCase()}) para adoção em ${ong.name}.`,
  };
}

export default async function AnimalDetailPage({ params }: AnimalDetailPageProps) {
  const { slug, id } = await params;
  const ong = await getCachedPublicOng(slug);
  if (!ong) {
    notFound();
  }

  const animal = await getCachedPublicAnimal(slug, id);
  if (!animal) {
    notFound();
  }

  const storyParagraphs = splitParagraphs(animal.story);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
      <Link
        href={`/${ong.slug}`}
        className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-[8px] px-4 text-sm font-medium text-[var(--ong-accent-text)] no-underline hover:underline"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>Todos os animais</span>
      </Link>

      <article className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,3fr)] lg:gap-8">
        <AnimalGallery animal={animal} />

        <div className="flex min-w-0 flex-col items-start gap-4">
          <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.2px] text-[var(--foreground)] [overflow-wrap:anywhere]">
            {animal.name}
          </h1>
          <StatusBadge status={animal.status} />
          <p className="text-sm text-[var(--muted)]">
            {formatAnimalMetaLine(animal, { withSex: true })}
          </p>

          {storyParagraphs.length > 0 ? (
            <>
              <h2 className="text-lg font-semibold leading-7 tracking-[-0.2px] text-[var(--foreground)]">
                História
              </h2>
              {storyParagraphs.map((paragraph, index) => (
                <p key={index} className="[text-wrap:wrap] leading-[1.5] text-[var(--muted)]">
                  {paragraph}
                </p>
              ))}
            </>
          ) : null}

          <Button asChild variant="accent" size="sm" fullWidth>
            <Link href={`/${ong.slug}/animais/${animal.id}/interesse`}>
              <Heart className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Quero adotar</span>
            </Link>
          </Button>
        </div>
      </article>
    </div>
  );
}
