"use client";

import { usePathname } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface RootErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Erro de layout de /{slug} (ex.: API da ONG fora do ar) não passa pelos error.tsx
// de segmento; este boundary da raiz pega esse caso e escolhe o copy pelo caminho.
const COPY_BY_SECTION = {
  privacidade: {
    heading: "Aviso de privacidade",
    title: "Não deu para carregar o aviso",
  },
  doar: {
    heading: "Doar por Pix",
    title: "Não deu para carregar o Pix",
  },
  animais: {
    heading: "Animais para adoção",
    title: "Não deu para carregar os animais",
  },
} as const;

type Section = keyof typeof COPY_BY_SECTION;

function sectionFromPath(pathname: string | null): Section {
  const segments = (pathname ?? "").split("/").filter(Boolean);
  const section = segments[1];
  if (section === "privacidade" || section === "doar") {
    return section;
  }
  return "animais";
}

export default function RootError({ reset }: RootErrorProps) {
  const copy = COPY_BY_SECTION[sectionFromPath(usePathname())];

  return (
    <div className="mx-auto w-full max-w-[768px] px-4 py-6 sm:px-6 sm:py-10 lg:max-w-[1280px] lg:px-16">
      <div className="flex flex-col items-start gap-4 lg:max-w-[480px]">
        <h1 className="text-2xl font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)] sm:text-[2rem]">
          {copy.heading}
        </h1>
        <Alert variant="danger" role="alert" title={copy.title} className="w-full">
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
