"use client";

import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface DonateErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DonateError({ reset }: DonateErrorProps) {
  return (
    <div className="mx-auto w-full max-w-[768px] px-4 sm:px-6 lg:max-w-[1280px] lg:px-16">
      <div className="flex flex-col items-start gap-4 lg:max-w-[480px]">
        <h1 className="text-2xl font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)] sm:text-[2rem]">
          Doar por Pix
        </h1>
        <Alert variant="danger" role="alert" title="Não deu para carregar o Pix" className="w-full">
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
