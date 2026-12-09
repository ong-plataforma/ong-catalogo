"use client";

import { AlertCircle } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export interface DonateErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DonateError({ reset }: DonateErrorProps) {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8">
      <EmptyState
        id="donate-error-title"
        headingLevel="h1"
        role="alert"
        title="Não foi possível carregar os dados de doação"
        description="Ocorreu uma falha ao buscar a chave Pix e as campanhas desta ONG. Tente novamente em instantes."
        illustration={
          <AlertCircle
            className="h-9 w-9 text-[var(--danger)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        }
        actions={
          <Button type="button" variant="primary" onClick={() => reset()}>
            Tentar novamente
          </Button>
        }
      />
    </div>
  );
}
