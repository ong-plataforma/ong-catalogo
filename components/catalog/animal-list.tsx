"use client";

import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import type { PublicAnimal } from "@/lib/contracts/schemas";
import { getPublicAnimals } from "@/lib/api/client";
import { AnimalCard } from "@/components/catalog/animal-card";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export interface AnimalListProps {
  slug: string;
  initialAnimals: PublicAnimal[];
  initialNextCursor: string | null;
  apiBaseUrl: string;
}

export function AnimalList({
  slug,
  initialAnimals,
  initialNextCursor,
  apiBaseUrl,
}: AnimalListProps) {
  const [animals, setAnimals] = useState<PublicAnimal[]>(initialAnimals);
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  async function handleLoadMore() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const page = await getPublicAnimals(slug, { cursor: nextCursor, baseUrl: apiBaseUrl });
      setAnimals((current) => {
        const seen = new Set(current.map((item) => item.id));
        const additions = page.data.filter((item) => !seen.has(item.id));
        return [...current, ...additions];
      });
      setNextCursor(page.next_cursor);
    } catch {
      setLoadMoreError("Não foi possível carregar mais animais. Tente novamente em instantes.");
    } finally {
      setLoadingMore(false);
    }
  }

  const countLabel =
    animals.length === 1 ? "1 animal publicado" : `${animals.length} animais publicados`;

  return (
    <>
      <h1 className="mb-6 text-[clamp(1.5rem,2.5vw,1.875rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
        Animais para adoção
      </h1>
      {/* fora do desenho: só para leitor de tela, anuncia o total depois de carregar mais */}
      <p role="status" className="sr-only">
        {animals.length > 0 ? countLabel : null}
      </p>

      {animals.length === 0 ? (
        <Alert variant="info" title="Nenhum animal para adoção agora">
          Volte em alguns dias.
        </Alert>
      ) : (
        <>
          <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {animals.map((animal) => (
              <AnimalCard key={animal.id} slug={slug} animal={animal} />
            ))}
          </ul>

          {loadMoreError ? (
            <div className="mx-auto mt-6 max-w-[560px]">
              <Alert variant="danger" role="alert" title="Falha ao carregar mais animais">
                {loadMoreError}
              </Alert>
            </div>
          ) : null}

          {nextCursor ? (
            <div className="mt-6 flex justify-center">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full border-[var(--border)] bg-[var(--surface-subtle)] sm:w-auto"
                loading={loadingMore}
                onClick={handleLoadMore}
              >
                {loadingMore ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin motion-reduce:hidden"
                      aria-hidden="true"
                    />
                    <span>Carregando...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      Carregar mais<span className="sr-only"> animais</span>
                    </span>
                  </>
                )}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}
