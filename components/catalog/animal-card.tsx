import Link from "next/link";
import type { PublicAnimal } from "@/lib/contracts/schemas";
import { formatAnimalMetaLine, isSafeHttpUrl } from "@/lib/format/animal";
import { StatusBadge } from "@/components/ui/status-badge";

export interface AnimalCardProps {
  slug: string;
  animal: PublicAnimal;
}

export function AnimalCard({ slug, animal }: AnimalCardProps) {
  const firstPhoto = animal.photos[0];
  // a API devolve a capa primeiro
  const photoUrl =
    [firstPhoto?.thumbnail_url, firstPhoto?.url].find((url) => isSafeHttpUrl(url)) ?? null;
  const metaLine = formatAnimalMetaLine(animal);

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
              alt={firstPhoto?.alt?.trim() || animal.name}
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

        <div className="flex flex-1 flex-col items-start gap-2 p-4">
          <h2 className="text-lg font-semibold leading-7 tracking-[-0.2px] text-[var(--foreground)]">
            {animal.name}
          </h2>
          <p className="text-xs text-[var(--muted)]">{metaLine}</p>
          <StatusBadge status={animal.status} />
        </div>
      </Link>
    </li>
  );
}
