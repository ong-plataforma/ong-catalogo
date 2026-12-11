"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export default function AnimalNotFound() {
  const params = useParams<{ slug?: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
      <EmptyState
        id="animal-not-found-title"
        headingLevel="h1"
        title="Animal não encontrado"
        description="Este animal pode já ter sido adotado ou não estar disponível neste catálogo."
        illustration={
          <img
            src="/brand/illustrations/empty-animals.svg"
            alt=""
            width={180}
            height={120}
            className="h-[120px] w-[180px]"
          />
        }
        actions={
          <Button asChild variant="accent">
            <Link href={slug ? `/${slug}` : "/"}>Ver animais disponíveis</Link>
          </Button>
        }
      />
    </div>
  );
}
