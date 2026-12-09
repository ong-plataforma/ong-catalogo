import { cache } from "react";
import { getPublicAnimal, getPublicOng } from "@/lib/api/client";

/**
 * Request-scoped memoization so generateMetadata, layout.tsx, and page.tsx
 * share a single GET /api/v1/public/{slug} call per render without caching across requests.
 */
export const getCachedPublicOng = cache(async (slug: string) => {
  return getPublicOng(slug);
});

export const getCachedPublicAnimal = cache(async (slug: string, id: string) => {
  return getPublicAnimal(slug, id);
});
