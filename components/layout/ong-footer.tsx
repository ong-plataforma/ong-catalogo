"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface OngFooterProps {
  slug: string;
}

export function OngFooter({ slug }: OngFooterProps) {
  const pathname = usePathname() ?? "";
  const privacyHref = `/${slug}/privacidade`;
  const donateHref = `/${slug}/doar`;

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] py-6 text-sm text-[var(--muted)]">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={privacyHref}
            aria-current={pathname === privacyHref ? "page" : undefined}
            className="inline-flex min-h-11 items-center text-[var(--muted)] underline decoration-[1.5px] underline-offset-[3px] hover:text-[var(--foreground)]"
          >
            Aviso de privacidade
          </Link>
          <Link
            href={donateHref}
            aria-current={pathname === donateHref ? "page" : undefined}
            className="inline-flex min-h-11 items-center text-[var(--muted)] underline decoration-[1.5px] underline-offset-[3px] hover:text-[var(--foreground)]"
          >
            Apoiar com Pix
          </Link>
        </div>

        <div className="inline-flex items-center gap-2 text-[0.8125rem] text-[var(--muted)]">
          <img src="/brand/logo-mark.svg" alt="" width={20} height={20} className="h-5 w-5" />
          <span>
            Catálogo operado por{" "}
            <strong className="font-semibold text-[var(--foreground)]">Plataforma de Adoção</strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
