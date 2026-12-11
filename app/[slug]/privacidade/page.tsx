import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCachedPublicOng } from "@/lib/api/cached";

export const dynamic = "force-dynamic";

const DEFAULT_OPERATOR_PRIVACY_EMAIL = "privacidade@plataformadeadocao.exemplo";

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
    <div className="mx-auto w-full max-w-[760px] px-4 sm:px-6 lg:px-8">
      <Link
        href={`/${ong.slug}`}
        className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-[8px] px-4 text-sm font-medium text-[var(--ong-accent-text)] no-underline hover:underline"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>Voltar para o catálogo</span>
      </Link>

      <article>
        <header className="mb-7 flex flex-col gap-2.5 border-b border-[var(--border)] pb-6">
          <h1 className="text-[clamp(1.5rem,2.5vw,1.875rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
            Aviso de privacidade
          </h1>
          <p className="max-w-[64ch] text-base text-[var(--muted)]">
            Como {ong.name} trata os dados enviados pelo catálogo de adoção, em conformidade com a
            LGPD (Lei nº 13.709/2018).
          </p>
          <span className="font-mono text-[0.8125rem] text-[var(--muted)]">
            Versão do aviso: {ong.privacy_notice_version}
          </span>
        </header>

        <div className="flex max-w-[68ch] flex-col gap-7">
          <section aria-labelledby="sec-quem" className="flex flex-col gap-2.5">
            <h2
              id="sec-quem"
              className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
            >
              Quem é responsável pelos seus dados
            </h2>
            <p className="leading-[1.68] text-[var(--foreground)]">
              <strong>{ong.name}</strong> atua como <strong>controladora</strong> dos dados pessoais
              enviados no formulário de interesse em adoção. A <strong>Plataforma de Adoção</strong>{" "}
              atua como <strong>operadora</strong>, fornecendo a infraestrutura técnica do catálogo
              e do painel da ONG.
            </p>
          </section>

          <section aria-labelledby="sec-dados" className="flex flex-col gap-2.5">
            <h2
              id="sec-dados"
              className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
            >
              Quais dados coletamos e para quê
            </h2>
            <ul className="mt-1 flex list-disc flex-col gap-2 pl-5 leading-[1.68] text-[var(--foreground)]">
              <li>
                <strong>Nome e telefone:</strong> coletados somente quando você preenche o
                formulário de interesse em um animal, para que a equipe de coordenação ou cuidado e
                saúde da ONG responda ao seu pedido de adoção e continue o atendimento pelo
                WhatsApp.
              </li>
              <li>
                <strong>Registros técnicos de acesso (IP, data e hora):</strong> mantidos
                exclusivamente para segurança do sistema e prevenção a envios abusivos.
              </li>
              <li>
                <strong>Navegação e doações:</strong> você não precisa criar conta para ver o
                catálogo. Nas doações por Pix, o pagamento vai direto para a conta da ONG — a
                plataforma não recebe nem registra dados de doadores.
              </li>
            </ul>
          </section>

          <section aria-labelledby="sec-base" className="flex flex-col gap-2.5">
            <h2
              id="sec-base"
              className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
            >
              Base legal e limites de uso
            </h2>
            <p className="leading-[1.68] text-[var(--foreground)]">
              O tratamento dos dados do formulário de interesse fundamenta-se em procedimentos
              preliminares relacionados à adoção a pedido do titular (LGPD, art. 7º, V). Seus dados{" "}
              <strong>não</strong> são publicados no catálogo, não são compartilhados com outras
              ONGs e não são usados para divulgação ou campanhas promocionais.
            </p>
            <p className="leading-[1.68] text-[var(--foreground)]">
              A adoção é restrita a maiores de 18 anos. Por isso pedimos apenas a confirmação de
              maioridade, sem coletar sua data de nascimento.
            </p>
          </section>

          <section aria-labelledby="sec-prazo" className="flex flex-col gap-2.5">
            <h2
              id="sec-prazo"
              className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
            >
              Por quanto tempo guardamos os dados
            </h2>
            <ul className="mt-1 flex list-disc flex-col gap-2 pl-5 leading-[1.68] text-[var(--foreground)]">
              <li>
                <strong>Pedidos de interesse em adoção:</strong> eliminados automaticamente após 12
                meses sem nenhuma atualização do pedido, ou antes caso você solicite a exclusão.
              </li>
              <li>
                <strong>Registros de acesso:</strong> mantidos por 6 meses para fins de segurança.
              </li>
            </ul>
          </section>

          <section aria-labelledby="sec-direitos" className="flex flex-col gap-2.5">
            <h2
              id="sec-direitos"
              className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
            >
              Seus direitos como titular
            </h2>
            <p className="leading-[1.68] text-[var(--foreground)]">
              Nos termos do art. 18 da LGPD, você pode solicitar a qualquer momento a confirmação do
              tratamento, o acesso, a exportação, a correção ou a eliminação dos seus dados
              pessoais. A coordenação da ONG responde às solicitações em até 15 dias.
            </p>
          </section>

          <section aria-labelledby="sec-contato" className="flex flex-col gap-2.5">
            <h2
              id="sec-contato"
              className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
            >
              Canais de contato
            </h2>
            <p className="leading-[1.68] text-[var(--foreground)]">
              Para exercer seus direitos ou tirar dúvidas sobre privacidade, fale diretamente com a
              ONG controladora ou com o canal de privacidade da operadora:
            </p>

            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4">
                <span className="text-[0.8125rem] font-medium text-[var(--muted)]">
                  Controladora (ONG)
                </span>
                <span className="font-semibold text-[var(--foreground)]">{ong.name}</span>
                {ong.privacy_email ? (
                  <a
                    href={`mailto:${ong.privacy_email}`}
                    className="break-all font-mono text-[0.8125rem] text-[var(--ong-accent-text)] underline decoration-[1.5px] underline-offset-[3px]"
                  >
                    {ong.privacy_email}
                  </a>
                ) : (
                  <span className="text-sm text-[var(--muted)]">
                    E-mail de privacidade ainda não informado pela ONG.
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-4">
                <span className="text-[0.8125rem] font-medium text-[var(--muted)]">
                  Operadora técnica
                </span>
                <span className="font-semibold text-[var(--foreground)]">Plataforma de Adoção</span>
                <a
                  href={`mailto:${operatorEmail}`}
                  className="break-all font-mono text-[0.8125rem] text-[var(--ong-accent-text)] underline decoration-[1.5px] underline-offset-[3px]"
                >
                  {operatorEmail}
                </a>
              </div>
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}
