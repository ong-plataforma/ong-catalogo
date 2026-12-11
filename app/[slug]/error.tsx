"use client";

import { AlertCircle } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export interface OngErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function OngError({ reset }: OngErrorProps) {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
      <EmptyState
        id="ong-error-title"
        headingLevel="h1"
        role="alert"
        title="Não foi possível carregar o catálogo"
        description="Ocorreu uma falha de conexão ao consultar as informações da ONG. Tente novamente em instantes."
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
