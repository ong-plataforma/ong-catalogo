"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface PrivacyErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function PrivacyError({ reset }: PrivacyErrorProps) {
  const params = useParams<{ slug?: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  return (
    <div className="mx-auto w-full max-w-[768px] px-4 sm:px-6">
      <div className="flex flex-col items-start gap-3">
        <Link
          href={slug ? `/${slug}` : "/"}
          className="inline-flex min-h-11 items-center gap-2 rounded-[8px] px-4 text-sm font-medium text-[var(--ong-accent-text)] no-underline hover:underline"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Voltar</span>
        </Link>
        <h1 className="text-2xl font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)] sm:text-[2rem]">
          Aviso de privacidade
        </h1>
        <Alert
          variant="danger"
          role="alert"
          title="Não deu para carregar o aviso"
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
