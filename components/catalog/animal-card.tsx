import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PublicAnimal } from "@/lib/contracts/schemas";
import { buildAnimalPhotoAlt, formatAnimalMetaLine, isSafeHttpUrl } from "@/lib/format/animal";
import { StatusBadge } from "@/components/ui/status-badge";

export interface AnimalCardProps {
  slug: string;
  animal: PublicAnimal;
}

export function AnimalCard({ slug, animal }: AnimalCardProps) {
  const firstPhoto = animal.photos[0];
  const photoUrl = firstPhoto && isSafeHttpUrl(firstPhoto.url) ? firstPhoto.url : null;
  const metaLine = formatAnimalMetaLine(animal);
  const ctaLabel = animal.status === "treatment" ? "Ver história" : "Ver história e adotar";

  return (
    <li className="flex flex-col overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-1)] transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--border-input)] hover:shadow-[var(--shadow-2)]">
      <Link
        href={`/${slug}/animais/${animal.id}`}
        className="flex h-full flex-col text-inherit no-underline"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-subtle)]">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={buildAnimalPhotoAlt(animal, 0, animal.photos.length)}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-sm text-[var(--muted)]">
              <img
                src="/brand/illustrations/empty-animals.svg"
                alt=""
                width={120}
                height={80}
                className="h-20 w-[120px]"
              />
              <span>Sem foto cadastrada</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[1.0625rem] font-semibold leading-[1.35] tracking-[-0.01em] text-[var(--foreground)]">
              {animal.name}
            </h2>
            <StatusBadge status={animal.status} />
          </div>

          <p className="text-sm text-[var(--muted)]">{metaLine}</p>

          <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-[var(--ong-accent-text)]">
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </li>
  );
}
