"use client";

import { useState, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PublicAnimal } from "@/lib/contracts/schemas";
import { isSafeHttpUrl } from "@/lib/format/animal";
import { cn } from "@/lib/utils";

export interface AnimalGalleryProps {
  animal: Pick<PublicAnimal, "name" | "photos">;
}

const ARROW_CLASS =
  "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[var(--surface)]/90 text-[var(--ong-accent-text)] shadow-[var(--shadow-1)] hover:bg-[var(--surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]";

export function AnimalGallery({ animal }: AnimalGalleryProps) {
  const validPhotos = animal.photos
    .filter((photo) => isSafeHttpUrl(photo.url))
    .sort((a, b) => Number(b.is_cover) - Number(a.is_cover))
    .slice(0, 10);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeIndex = selectedIndex < validPhotos.length ? selectedIndex : 0;
  const activePhoto = validPhotos[safeIndex];
  const hasSlider = validPhotos.length > 1;

  function select(index: number) {
    const next = (index + validPhotos.length) % validPhotos.length;
    setSelectedIndex(next);
    // block "nearest": rola só a faixa de miniaturas, sem pular a página
    thumbRefs.current[next]?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }

  function handleThumbKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % validPhotos.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + validPhotos.length) % validPhotos.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = validPhotos.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      thumbRefs.current[nextIndex]?.focus({ preventScroll: true });
      select(nextIndex);
    }
  }

  return (
    <div className="min-w-0">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)]">
        {activePhoto ? (
          <img
            src={activePhoto.url}
            alt={activePhoto.alt?.trim() || animal.name}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 px-4 text-center text-[0.9375rem] text-[var(--muted)]">
            <img
              src="/brand/illustrations/empty-animals.svg"
              alt=""
              width={160}
              height={106}
              className="h-[106px] w-[160px]"
            />
            <span>Sem foto cadastrada pela ONG</span>
          </div>
        )}

        {hasSlider ? (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={() => select(safeIndex - 1)}
              className={cn(ARROW_CLASS, "left-3")}
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Próxima foto"
              onClick={() => select(safeIndex + 1)}
              className={cn(ARROW_CLASS, "right-3")}
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <p aria-live="polite" className="sr-only">
              Foto {safeIndex + 1} de {validPhotos.length}
            </p>
          </>
        ) : null}
      </div>

      {hasSlider ? (
        <div
          role="group"
          aria-label={`Fotos de ${animal.name}`}
          className="mt-1 flex gap-2 overflow-x-auto py-1"
        >
          {validPhotos.map((photo, index) => {
            const isSelected = index === safeIndex;
            return (
              <button
                key={photo.id}
                ref={(el) => {
                  thumbRefs.current[index] = el;
                }}
                type="button"
                aria-pressed={isSelected}
                aria-label={`Ver foto ${index + 1} de ${validPhotos.length} de ${animal.name}`}
                onClick={() => select(index)}
                onKeyDown={(event) => handleThumbKeyDown(event, index)}
                className={cn(
                  "h-[54px] w-[72px] shrink-0 cursor-pointer overflow-hidden md:h-[114px] md:w-[152px] lg:h-[101px] lg:w-[134px] rounded-[8px] border-2 bg-[var(--surface-subtle)] p-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--focus-ring)]",
                  isSelected
                    ? "border-[var(--ong-accent-border)]"
                    : "border-[var(--border)] hover:border-[var(--border-input)]",
                )}
              >
                <img
                  src={isSafeHttpUrl(photo.thumbnail_url) ? photo.thumbnail_url : photo.url}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
