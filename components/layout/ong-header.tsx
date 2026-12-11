"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, PawPrint } from "lucide-react";
import { getOngInitials } from "@/lib/theme/contrast";
import { isSafeHttpUrl } from "@/lib/format/animal";
import { Button } from "@/components/ui/button";

export interface OngHeaderProps {
  slug: string;
  name: string;
  logoUrl: string | null;
}

export function OngHeader({ slug, name, logoUrl }: OngHeaderProps) {
  const pathname = usePathname() ?? "";
  const basePath = `/${slug}`;
  const isDonate = pathname === `${basePath}/doar` || pathname.startsWith(`${basePath}/doar/`);
  const isAnimals = pathname === basePath || pathname.startsWith(`${basePath}/animais`);

  const initials = getOngInitials(name);
  const validLogo = isSafeHttpUrl(logoUrl) ? logoUrl : null;

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href={basePath}
          className="inline-flex min-h-11 min-w-0 items-center gap-3 text-[var(--foreground)] no-underline hover:opacity-90"
        >
          {validLogo ? (
            <img
              src={validLogo}
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--ong-accent)] text-[0.8125rem] font-semibold tracking-[-0.02em] text-[var(--ong-accent-foreground)]"
            >
              {initials}
            </span>
          )}
          <span className="truncate text-lg font-semibold leading-7 tracking-[-0.015em]">
            {name}
          </span>
        </Link>

        <nav aria-label="Navegação principal" className="flex shrink-0 items-center gap-3">
          <Link
            href={basePath}
            aria-current={isAnimals ? "page" : undefined}
            className="hidden min-h-11 items-center gap-2 rounded-[8px] px-4 text-sm font-medium text-[var(--ong-accent-text)] no-underline hover:underline lg:inline-flex"
          >
            <PawPrint className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Animais</span>
          </Link>
          <Button asChild variant="accent" size="sm">
            <Link href={`${basePath}/doar`} aria-current={isDonate ? "page" : undefined}>
              <Heart className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Doar</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
