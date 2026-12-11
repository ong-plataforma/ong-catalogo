"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { House } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

// Figma C02 "Não encontrado" (404): mesmo card e copy do 404 da ONG; "início" é o catálogo da ONG.
export default function AnimalNotFound() {
  const params = useParams<{ slug?: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
      <EmptyState
        id="animal-not-found-title"
        headingLevel="h1"
        title="Não encontrado"
        description="Esta página não existe ou saiu do ar."
        actions={
          <Button asChild variant="secondary">
            <Link href={slug ? `/${slug}` : "/"}>
              <House className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Voltar ao início</span>
            </Link>
          </Button>
        }
      />
    </div>
  );
}
