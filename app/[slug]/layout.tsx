import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getCachedPublicOng } from "@/lib/api/cached";
import { buildOngThemeStyle } from "@/lib/theme/contrast";
import { OngHeader } from "@/components/layout/ong-header";
import { OngFooter } from "@/components/layout/ong-footer";

export const dynamic = "force-dynamic";

export interface OngLayoutProps {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function OngLayout({ children, params }: OngLayoutProps) {
  const { slug } = await params;
  const ong = await getCachedPublicOng(slug);

  if (!ong) {
    notFound();
  }

  const themeStyle = buildOngThemeStyle(ong.cor);

  return (
    <div style={themeStyle} className="flex min-h-screen flex-col bg-[var(--background)]">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <OngHeader slug={ong.slug} nome={ong.nome} logoUrl={ong.logo_url} />

      <main id="conteudo" tabIndex={-1} className="flex-1 py-7 pb-14 md:py-10 md:pb-16">
        {children}
      </main>

      <OngFooter slug={ong.slug} />
    </div>
  );
}
