"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getOngInitials } from "@/lib/theme/contrast";
import { isSafeHttpUrl } from "@/lib/format/animal";
import { cn } from "@/lib/utils";

export interface OngHeaderProps {
  slug: string;
  name: string;
  logoUrl: string | null;
}

export function OngHeader({ slug, name, logoUrl }: OngHeaderProps) {
  const pathname = usePathname() ?? "";
  const basePath = `/${slug}`;
  const isDonate = pathname === `${basePath}/doar` || pathname.startsWith(`${basePath}/doar/`);
  const isPrivacy =
    pathname === `${basePath}/privacidade` || pathname.startsWith(`${basePath}/privacidade/`);
  const isAnimals =
    !isDonate &&
    !isPrivacy &&
    (pathname === basePath || pathname.startsWith(`${basePath}/animais`));

  const initials = getOngInitials(name);
  const validLogo = isSafeHttpUrl(logoUrl) ? logoUrl : null;

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="h-1 bg-[var(--ong-accent)]" aria-hidden="true" />
      <div className="mx-auto flex min-h-[68px] w-full max-w-[1120px] items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <Link
          href={basePath}
          className="inline-flex min-h-11 min-w-0 items-center gap-3 text-[var(--foreground)] no-underline hover:opacity-90"
        >
          {validLogo ? (
            <img
              src={validLogo}
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--ong-accent)] text-[0.9375rem] font-semibold tracking-[-0.02em] text-[var(--ong-accent-foreground)]"
            >
              {initials}
            </span>
          )}
          <span className="truncate text-base font-semibold leading-[1.25] tracking-[-0.015em]">
            {name}
          </span>
        </Link>

        <nav aria-label="Navegação principal" className="flex shrink-0 items-center gap-1">
          <Link
            href={basePath}
            aria-current={isAnimals ? "page" : undefined}
            className={cn(
              "hidden min-h-11 items-center justify-center rounded-[8px] px-3 text-[0.9375rem] font-medium no-underline transition-colors duration-150 ease-out lg:inline-flex",
              isAnimals
                ? "bg-[var(--surface-subtle)] text-[var(--foreground)] shadow-[inset_0_-2px_0_var(--ong-accent)]"
                : "text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--foreground)]",
            )}
          >
            Animais
          </Link>
          <Link
            href={`${basePath}/doar`}
            aria-current={isDonate ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center justify-center rounded-[8px] px-3 text-[0.9375rem] font-medium no-underline transition-colors duration-150 ease-out",
              isDonate
                ? "bg-[var(--surface-subtle)] text-[var(--foreground)] shadow-[inset_0_-2px_0_var(--ong-accent)]"
                : "text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--foreground)]",
            )}
          >
            Doar
          </Link>
        </nav>
      </div>
    </header>
  );
}
