import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCachedPublicOng } from "@/lib/api/cached";

export const dynamic = "force-dynamic";

const DEFAULT_OPERATOR_PRIVACY_EMAIL = "privacidade@plataformadeadocao.exemplo";

const HEADING = "text-lg font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)]";
const BODY = "leading-normal text-[var(--muted)]";

export interface PrivacyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const ong = await getCachedPublicOng(slug);

  if (!ong) {
    return { title: "Aviso de privacidade — Plataforma de Adoção" };
  }

  return {
    title: `Aviso de privacidade — ${ong.name}`,
    description: `Como ${ong.name} e a Plataforma de Adoção tratam os dados enviados pelo catálogo de adoção conforme a LGPD.`,
  };
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { slug } = await params;
  const ong = await getCachedPublicOng(slug);

  if (!ong) {
    notFound();
  }

  const operatorEmail =
    process.env.NEXT_PUBLIC_PRIVACY_EMAIL?.trim() || DEFAULT_OPERATOR_PRIVACY_EMAIL;

  return (
    <div className="mx-auto w-full max-w-[768px] px-4 sm:px-6">
      <Link
        href={`/${ong.slug}`}
        className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-[8px] px-4 text-sm font-medium text-[var(--ong-accent-text)] no-underline hover:underline"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>Voltar</span>
      </Link>

      <article className="flex flex-col gap-3 [overflow-wrap:anywhere]">
        <h1 className="text-2xl font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)] sm:text-[2rem]">
          Aviso de privacidade
        </h1>

        <h2 className={HEADING}>Quem cuida dos seus dados</h2>
        <p className={BODY}>
          A ONG {ong.name} é a controladora. A Plataforma de Adoção é a operadora: guarda os dados
          em nome da ONG.
        </p>

        <h2 className={HEADING}>O que coletamos e para quê</h2>
        <p className={BODY}>
          Seu nome, seu telefone, a confirmação de que tem 18 anos ou mais e a data em que leu este
          aviso. Usamos só para responder ao seu pedido de adoção.
        </p>

        <h2 className={HEADING}>Base legal</h2>
        <p className={BODY}>
          Procedimentos preliminares a um contrato, a seu pedido (LGPD, art. 7º, V).
        </p>

        <h2 className={HEADING}>Por quanto tempo</h2>
        <p className={BODY}>
          12 meses sem nenhuma atualização do pedido. Depois, os dados são apagados.
        </p>

        <h2 className={HEADING}>Seus direitos</h2>
        <p className={BODY}>
          Você pode pedir acesso, correção ou exclusão dos seus dados e saber com quem foram
          compartilhados (LGPD, art. 18).
        </p>

        <h2 className={HEADING}>Como falar com a ONG</h2>
        <p className={BODY}>
          {ong.privacy_email ? (
            <a
              href={`mailto:${ong.privacy_email}`}
              className="text-[var(--ong-accent-text)] underline underline-offset-[3px]"
            >
              {ong.privacy_email}
            </a>
          ) : (
            "E-mail de privacidade ainda não informado pela ONG."
          )}
        </p>
        {/* fora do desenho: lgpd.md §7 pede que a plataforma publique o e-mail dela */}
        <p className={BODY}>
          Privacidade na Plataforma de Adoção:{" "}
          <a
            href={`mailto:${operatorEmail}`}
            className="text-[var(--ong-accent-text)] underline underline-offset-[3px]"
          >
            {operatorEmail}
          </a>
        </p>

        <p className="text-xs leading-normal text-[var(--muted)]">
          Versão {ong.privacy_notice_version} do aviso
        </p>
      </article>
    </div>
  );
}
