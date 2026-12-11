"use client";

import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface OngErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function OngError({ reset }: OngErrorProps) {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-16">
      <div className="flex flex-col items-start gap-6">
        <h1 className="text-[clamp(1.5rem,2.5vw,1.875rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
          Animais para adoção
        </h1>
        <Alert
          variant="danger"
          role="alert"
          title="Não deu para carregar os animais"
          className="w-full"
        >
          Confira sua conexão.
        </Alert>
        <Button type="button" variant="secondary" size="sm" onClick={() => reset()}>
          <RefreshCw className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Tentar de novo</span>
        </Button>
      </div>
    </div>
  );
}
