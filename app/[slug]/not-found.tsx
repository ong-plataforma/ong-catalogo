import Link from "next/link";
import { House } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

// Figma (C01, C02, C04 "Não encontrado"): sem ilustração, botão secundário com ícone de início.
export default function OngNotFound() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
      <EmptyState
        id="ong-not-found-title"
        headingLevel="h1"
        title="Não encontrado"
        description="Esta página não existe ou saiu do ar."
        actions={
          <Button asChild variant="secondary">
            <Link href="/">
              <House className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Voltar ao início</span>
            </Link>
          </Button>
        }
      />
    </div>
  );
}
