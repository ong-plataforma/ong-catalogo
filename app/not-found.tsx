import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export default function GlobalNotFound() {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex min-h-[68px] w-full max-w-[1120px] items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <img src="/brand/logo-mark.svg" alt="" width={32} height={32} className="h-8 w-8" />
          <span className="text-base font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            Plataforma de Adoção
          </span>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1} className="flex-1 py-10">
        <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8">
          <EmptyState
            id="global-not-found-title"
            headingLevel="h1"
            title="Página não encontrada"
            description="O catálogo ou animal informado não foi encontrado. Confira o endereço compartilhado pela ONG."
            illustration={
              <img
                src="/brand/illustrations/empty-animals.svg"
                alt=""
                width={180}
                height={120}
                className="h-[120px] w-[180px]"
              />
            }
            actions={
              <Button asChild variant="secondary">
                <Link href="/">Voltar para o início</Link>
              </Button>
            }
          />
        </div>
      </main>
    </>
  );
}
