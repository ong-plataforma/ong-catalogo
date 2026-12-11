"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, PawPrint, Send, Shield } from "lucide-react";
import { getOngInitials } from "@/lib/theme/contrast";
import { extractDigits, isSafeHttpUrl } from "@/lib/format/animal";

export interface OngFooterProps {
  slug: string;
  name: string;
  logoUrl: string | null;
  email: string | null;
  whatsapp: string | null;
}

const LINK_CLASS =
  "inline-flex min-h-11 items-center gap-2 rounded-[8px] px-4 text-sm font-medium text-[var(--ong-accent-text)] no-underline hover:underline";

export function OngFooter({ slug, name, logoUrl, email, whatsapp }: OngFooterProps) {
  const pathname = usePathname() ?? "";
  const validLogo = isSafeHttpUrl(logoUrl) ? logoUrl : null;
  const whatsappDigits = extractDigits(whatsapp ?? "");
  const links = [
    { href: `/${slug}`, label: "Animais", Icon: PawPrint },
    { href: `/${slug}/doar`, label: "Doar", Icon: Heart },
  ];
  const privacy = { href: `/${slug}/privacidade`, label: "Aviso de privacidade", Icon: Shield };

  const renderLink = ({ href, label, Icon }: (typeof links)[number]) => (
    <li key={href}>
      <Link
        href={href}
        aria-current={pathname === href ? "page" : undefined}
        className={LINK_CLASS}
      >
        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{label}</span>
      </Link>
    </li>
  );

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] pb-6 pt-8">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            {validLogo ? (
              <img
                src={validLogo}
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-[8px] object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--ong-accent)] text-[0.8125rem] font-semibold text-[var(--ong-accent-foreground)]"
              >
                {getOngInitials(name)}
              </span>
            )}
            <div className="flex min-w-0 flex-col gap-1 [overflow-wrap:anywhere]">
              <p className="text-lg font-semibold leading-[1.5] text-[var(--foreground)]">{name}</p>
              {email ? <p className="text-sm text-[var(--muted)]">{email}</p> : null}
            </div>
          </div>

          <nav aria-label="Rodapé">
            <ul className="m-0 flex list-none flex-col items-start gap-2 p-0 lg:flex-row">
              {links.map(renderLink)}
              {whatsappDigits ? (
                <li>
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK_CLASS}
                  >
                    <Send className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </li>
              ) : null}
              {renderLink(privacy)}
            </ul>
          </nav>
        </div>

        <p className="border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)]">
          Feito com a Plataforma de Adoção
        </p>
      </div>
    </footer>
  );
}
