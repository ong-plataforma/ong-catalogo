"use client";

import { useState, useRef } from "react";
import type { PublicAnimal } from "@/lib/contracts/schemas";
import { buildAnimalPhotoAlt, isSafeHttpUrl } from "@/lib/format/animal";
import { cn } from "@/lib/utils";

export interface AnimalGalleryProps {
  animal: Pick<PublicAnimal, "name" | "species" | "sex" | "size" | "photos">;
}

export function AnimalGallery({ animal }: AnimalGalleryProps) {
  const validPhotos = animal.photos.filter((photo) => isSafeHttpUrl(photo.url)).slice(0, 6);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeIndex = selectedIndex < validPhotos.length ? selectedIndex : 0;
  const activePhoto = validPhotos[safeIndex];

  function handleThumbKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (validPhotos.length <= 1) return;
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
      setSelectedIndex(nextIndex);
      thumbRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div>
      <div className="aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)]">
        {activePhoto ? (
          <img
            src={activePhoto.url}
            alt={buildAnimalPhotoAlt(animal, safeIndex, validPhotos.length)}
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
      </div>

      {validPhotos.length > 1 ? (
        <div
          role="group"
          aria-label={`Fotos de ${animal.name}`}
          className="mt-3 flex flex-wrap gap-3"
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
                onClick={() => setSelectedIndex(index)}
                onKeyDown={(event) => handleThumbKeyDown(event, index)}
                className={cn(
                  "h-16 w-[84px] cursor-pointer overflow-hidden rounded-[8px] border-2 bg-[var(--surface-subtle)] p-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]",
                  isSelected
                    ? "border-[var(--ong-accent-border)]"
                    : "border-[var(--border)] hover:border-[var(--border-input)]",
                )}
              >
                <img src={photo.url} alt="" className="h-full w-full object-cover" />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
