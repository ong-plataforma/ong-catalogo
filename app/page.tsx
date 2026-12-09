import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Plataforma de Adoção — Catálogo público",
  description:
    "Vitrine pública individual por ONG para adoção responsável e doações diretas via Pix.",
};

export default function HomePage() {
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

      <main id="conteudo" tabIndex={-1} className="flex flex-1 items-center py-12">
        <div className="mx-auto w-full max-w-[760px] px-4 sm:px-6 lg:px-8">
          <section className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-1)] sm:p-8">
            <h1 className="text-[clamp(1.5rem,2.5vw,1.875rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
              Catálogo público por ONG
            </h1>
            <p className="mt-3 max-w-[62ch] text-base text-[var(--muted)]">
              Cada organização participante possui um endereço próprio para divulgar seus animais
              disponíveis para adoção e receber doações diretas via Pix, com identidade visual e
              dados totalmente isolados.
            </p>
            <p className="mt-4 text-sm text-[var(--muted)]">
              Para acessar o catálogo de uma instituição, abra o link compartilhado pela ONG no
              formato{" "}
              <code className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[0.8125rem] text-[var(--foreground)]">
                /nome-da-ong
              </code>
              .
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)] py-6 text-sm text-[var(--muted)]">
        <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <span>Plataforma de Adoção</span>
          <span>Adoção responsável e transparente</span>
        </div>
      </footer>
    </>
  );
}
