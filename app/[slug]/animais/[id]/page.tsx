import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCachedPublicAnimal, getCachedPublicOng } from "@/lib/api/cached";
import { getPublicApiBaseUrl } from "@/lib/api/client";
import { formatEspecie, formatPorte, formatSexo, splitParagraphs } from "@/lib/format/animal";
import { AnimalGallery } from "@/components/catalog/animal-gallery";
import { InterestForm } from "@/components/interest/interest-form";
import { StatusBadge } from "@/components/ui/status-badge";
import { Alert } from "@/components/ui/alert";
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
    return { title: `Animal não encontrado — ${ong.nome}` };
  }

  return {
    title: `${animal.nome} — ${ong.nome}`,
    description: `Conheça ${animal.nome} (${formatEspecie(animal.especie)}, ${formatSexo(animal.sexo)}, porte ${formatPorte(animal.porte).toLowerCase()}) para adoção em ${ong.nome}.`,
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

  const storyParagraphs = splitParagraphs(animal.historia);
  const isInTreatment = animal.status === "tratamento";
  const ctaText = isInTreatment
    ? `Demonstrar interesse em ${animal.nome}`
    : `Tenho interesse em adotar ${animal.nome}`;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8">
      <Link
        href={`/${ong.slug}`}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-[var(--muted)] no-underline hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>Voltar para a lista de animais</span>
      </Link>

      <article>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8">
          <AnimalGallery animal={animal} />

          <div className="flex flex-col gap-5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] sm:p-6">
            <div className="flex flex-col gap-2.5">
              <div>
                <StatusBadge status={animal.status} />
              </div>
              <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--foreground)]">
                {animal.nome}
              </h1>
            </div>

            {isInTreatment ? (
              <Alert variant="warning" role="status" title="Animal em cuidado veterinário">
                {animal.nome} ainda está finalizando o tratamento, mas você já pode registrar
                interesse para conversar com a equipe sobre a previsão de adoção.
              </Alert>
            ) : null}

            <dl className="m-0 grid grid-cols-2 gap-3">
              <div className="rounded-[8px] bg-[var(--surface-subtle)] p-3">
                <dt className="text-[0.8125rem] text-[var(--muted)]">Espécie</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-semibold text-[var(--foreground)]">
                  {formatEspecie(animal.especie)}
                </dd>
              </div>
              <div className="rounded-[8px] bg-[var(--surface-subtle)] p-3">
                <dt className="text-[0.8125rem] text-[var(--muted)]">Sexo</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-semibold text-[var(--foreground)]">
                  {formatSexo(animal.sexo)}
                </dd>
              </div>
              <div className="rounded-[8px] bg-[var(--surface-subtle)] p-3">
                <dt className="text-[0.8125rem] text-[var(--muted)]">Porte</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-semibold text-[var(--foreground)]">
                  {formatPorte(animal.porte)}
                </dd>
              </div>
              <div className="rounded-[8px] bg-[var(--surface-subtle)] p-3">
                <dt className="text-[0.8125rem] text-[var(--muted)]">Idade aproximada</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-semibold text-[var(--foreground)]">
                  {animal.idade_aproximada?.trim() || "Não informada"}
                </dd>
              </div>
            </dl>

            <Button asChild variant="accent" size="lg" fullWidth>
              <a href="#interesse">{ctaText}</a>
            </Button>

            <p className="text-sm leading-normal text-[var(--muted)]">
              Ao clicar, você informa nome e telefone, confirma maioridade e segue para a conversa
              no WhatsApp de {ong.nome}.
            </p>
          </div>
        </div>

        {storyParagraphs.length > 0 ? (
          <section
            aria-labelledby="story-title"
            className="mt-8 flex max-w-[68ch] flex-col gap-3 border-t border-[var(--border)] pt-7"
          >
            <h2
              id="story-title"
              className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
            >
              História de {animal.nome}
            </h2>
            {storyParagraphs.map((paragraph, index) => (
              <p key={index} className="leading-[1.68] text-[var(--foreground)]">
                {paragraph}
              </p>
            ))}
          </section>
        ) : null}

        <InterestForm
          slug={ong.slug}
          ongNome={ong.nome}
          avisoVersao={ong.aviso_versao}
          animalId={animal.id}
          animalNome={animal.nome}
          apiBaseUrl={getPublicApiBaseUrl()}
        />
      </article>
    </div>
  );
}
