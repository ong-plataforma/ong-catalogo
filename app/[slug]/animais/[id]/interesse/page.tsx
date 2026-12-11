import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCachedPublicAnimal, getCachedPublicOng } from "@/lib/api/cached";
import { getPublicApiBaseUrl } from "@/lib/api/client";
import { getArticle } from "@/lib/format/animal";
import { InterestForm } from "@/components/interest/interest-form";

export const dynamic = "force-dynamic";

export interface InterestPageProps {
  params: Promise<{ slug: string; id: string }>;
}

export async function generateMetadata({ params }: InterestPageProps): Promise<Metadata> {
  const { slug, id } = await params;
  const ong = await getCachedPublicOng(slug);
  const animal = ong ? await getCachedPublicAnimal(slug, id) : null;
  if (!ong || !animal) {
    return { title: "Animal não encontrado — Plataforma de Adoção" };
  }
  return { title: `Quero adotar ${getArticle(animal.sex)} ${animal.name} — ${ong.name}` };
}

export default async function InterestPage({ params }: InterestPageProps) {
  const { slug, id } = await params;
  const ong = await getCachedPublicOng(slug);
  if (!ong) {
    notFound();
  }

  const animal = await getCachedPublicAnimal(slug, id);
  if (!animal) {
    notFound();
  }

  const article = getArticle(animal.sex);

  return (
    <div className="mx-auto w-full max-w-[512px] px-4 min-[390px]:max-sm:px-8">
      <Link
        href={`/${ong.slug}/animais/${animal.id}`}
        className="mb-4 inline-flex min-h-11 items-center gap-2 px-4 text-[0.9375rem] font-medium text-[var(--ong-accent-text)] no-underline hover:underline"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>
          Voltar para {article} {animal.name}
        </span>
      </Link>

      <h1 className="mb-4 text-2xl font-semibold leading-[1.25] tracking-[-0.015em] text-[var(--foreground)]">
        Quero adotar {article} {animal.name}
      </h1>

      <InterestForm
        slug={ong.slug}
        privacyNoticeVersion={ong.privacy_notice_version}
        animalId={animal.id}
        animalName={animal.name}
        apiBaseUrl={getPublicApiBaseUrl()}
      />
    </div>
  );
}
