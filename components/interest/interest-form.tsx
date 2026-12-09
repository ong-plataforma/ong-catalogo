"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2 } from "lucide-react";
import { InterestFormSchema } from "@/lib/contracts/schemas";
import { ApiError, submitAdoptionInterest } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckboxField } from "@/components/ui/checkbox";
import { Alert } from "@/components/ui/alert";

export interface InterestFormProps {
  slug: string;
  ongNome: string;
  avisoVersao: string;
  animalId: string;
  animalNome: string;
  apiBaseUrl: string;
}

type FieldKey = "nome" | "telefone" | "maior_de_idade" | "ciencia_aviso";
type FieldErrors = Partial<Record<FieldKey, string>>;

type FormStatus =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; whatsappUrl: string }
  | { kind: "validation"; summary: string }
  | { kind: "rate_limited" }
  | { kind: "unavailable" }
  | { kind: "error"; message: string };

export function InterestForm({
  slug,
  ongNome,
  avisoVersao,
  animalId,
  animalNome,
  apiBaseUrl,
}: InterestFormProps) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [maiorDeIdade, setMaiorDeIdade] = useState(false);
  const [cienciaAviso, setCienciaAviso] = useState(false);
  const [site, setSite] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });
  const [focusRequest, setFocusRequest] = useState<{ field: FieldKey; seq: number } | null>(null);

  const nomeRef = useRef<HTMLInputElement>(null);
  const telefoneRef = useRef<HTMLInputElement>(null);
  const maiorRef = useRef<HTMLInputElement>(null);
  const cienciaRef = useRef<HTMLInputElement>(null);
  const successActionRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!focusRequest || status.kind === "submitting") return;
    const refMap: Record<FieldKey, React.RefObject<HTMLInputElement | null>> = {
      nome: nomeRef,
      telefone: telefoneRef,
      maior_de_idade: maiorRef,
      ciencia_aviso: cienciaRef,
    };
    refMap[focusRequest.field].current?.focus();
  }, [focusRequest, status.kind]);

  function focusFirstInvalid(errors: FieldErrors) {
    const firstField: FieldKey | undefined = errors.nome
      ? "nome"
      : errors.telefone
        ? "telefone"
        : errors.maior_de_idade
          ? "maior_de_idade"
          : errors.ciencia_aviso
            ? "ciencia_aviso"
            : undefined;
    if (firstField) {
      setFocusRequest((prev) => ({ field: firstField, seq: (prev?.seq ?? 0) + 1 }));
    }
  }

  function clearFieldError(field: FieldKey) {
    if (!fieldErrors[field]) return;
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "submitting") return;

    const validation = InterestFormSchema.safeParse({
      nome,
      telefone,
      maior_de_idade: maiorDeIdade,
      ciencia_aviso: cienciaAviso,
      aviso_versao: avisoVersao,
      site,
    });

    if (!validation.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of validation.error.issues) {
        const key = issue.path[0] as FieldKey | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setStatus({
        kind: "validation",
        summary: "Corrija os dados pendentes para enviar seu interesse.",
      });
      focusFirstInvalid(nextErrors);
      return;
    }

    setFieldErrors({});
    setStatus({ kind: "submitting" });

    try {
      const result = await submitAdoptionInterest(
        slug,
        animalId,
        {
          nome: validation.data.nome,
          telefone: validation.data.telefone,
          maior_de_idade: true,
          aviso_versao: avisoVersao,
          site: validation.data.site,
        },
        { baseUrl: apiBaseUrl },
      );

      // Clear personal data from memory immediately after confirmed submission
      setNome("");
      setTelefone("");
      setMaiorDeIdade(false);
      setCienciaAviso(false);
      setSite("");
      setStatus({ kind: "success", whatsappUrl: result.whatsapp_url });
      requestAnimationFrame(() => {
        successActionRef.current?.focus();
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.isRateLimited) {
          setStatus({ kind: "rate_limited" });
          return;
        }
        if (error.isNotFound || error.status === 409) {
          setStatus({ kind: "unavailable" });
          return;
        }
        if (error.isValidation) {
          const serverErrors = error.fieldErrors;
          const mapped: FieldErrors = {};
          if (serverErrors.nome?.[0]) mapped.nome = serverErrors.nome[0];
          if (serverErrors.telefone?.[0]) mapped.telefone = serverErrors.telefone[0];
          if (serverErrors.maior_de_idade?.[0]) {
            mapped.maior_de_idade = serverErrors.maior_de_idade[0];
          }
          if (serverErrors.aviso_versao?.[0]) {
            mapped.ciencia_aviso = serverErrors.aviso_versao[0];
          }
          setFieldErrors(mapped);
          setStatus({
            kind: "validation",
            summary:
              error.problem?.detail || "Corrija os campos destacados para enviar seu interesse.",
          });
          focusFirstInvalid(mapped);
          return;
        }
      }

      setStatus({
        kind: "error",
        message:
          "Não foi possível registrar seu interesse agora. Seus dados continuam preenchidos — tente novamente em instantes.",
      });
    }
  }

  const isSubmitting = status.kind === "submitting";

  return (
    <section
      id="interesse"
      aria-labelledby="interest-section-title"
      className="mt-10 scroll-mt-24 border-t border-[var(--border)] pt-8"
    >
      <div className="max-w-[560px]">
        <h2
          id="interest-section-title"
          className="text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
        >
          Demonstrar interesse em adotar {animalNome}
        </h2>
        <p className="mt-2 text-base text-[var(--muted)]">
          Preencha seus dados para entrar na fila de adoção de {ongNome} e abrir a conversa no
          WhatsApp.
        </p>

        <div className="mt-5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] sm:p-6">
          {status.kind === "success" ? (
            <div role="status" aria-live="polite" className="flex flex-col gap-4">
              <Alert variant="success" title="Interesse registrado na fila de adoção">
                Seu pedido por {animalNome} já foi encaminhado para {ongNome}. Continue pelo botão
                abaixo para iniciar a conversa no WhatsApp.
              </Alert>

              <Button asChild variant="accent" size="lg" fullWidth>
                <a
                  ref={successActionRef}
                  href={status.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Abrir conversa no WhatsApp da ONG</span>
                  <ExternalLink
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              </Button>

              <Button asChild variant="secondary" fullWidth>
                <Link href={`/${slug}`}>Voltar para o catálogo</Link>
              </Button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit}
              aria-busy={isSubmitting || undefined}
              className="flex flex-col gap-4"
            >
              {status.kind === "validation" ? (
                <Alert variant="danger" role="alert" title="Confira os campos destacados abaixo">
                  {status.summary}
                </Alert>
              ) : null}

              {status.kind === "rate_limited" ? (
                <Alert
                  variant="warning"
                  role="alert"
                  icon="clock"
                  title="Muitos envios em pouco tempo"
                >
                  Para proteger a fila da ONG, permitimos até 5 pedidos a cada 10 minutos. Seus
                  dados continuam preenchidos — aguarde alguns minutos e tente novamente.
                </Alert>
              ) : null}

              {status.kind === "unavailable" ? (
                <Alert variant="danger" role="alert" title="Animal indisponível para novos pedidos">
                  Este animal pode já ter sido adotado ou retirado do catálogo.{" "}
                  <Link
                    href={`/${slug}`}
                    className="font-medium text-[var(--ong-accent-text)] underline underline-offset-[3px]"
                  >
                    Ver outros animais disponíveis
                  </Link>
                  .
                </Alert>
              ) : null}

              {status.kind === "error" ? (
                <Alert variant="danger" role="alert" title="Falha ao enviar interesse">
                  {status.message}
                </Alert>
              ) : null}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="interest-nome"
                  className="text-[0.9375rem] font-medium text-[var(--foreground)]"
                >
                  Nome completo
                </label>
                <Input
                  ref={nomeRef}
                  id="interest-nome"
                  name="nome"
                  type="text"
                  maxLength={120}
                  autoComplete="name"
                  placeholder="Ex.: Mariana Souza"
                  required
                  disabled={isSubmitting}
                  value={nome}
                  onChange={(event) => {
                    setNome(event.target.value);
                    clearFieldError("nome");
                  }}
                  aria-invalid={fieldErrors.nome ? true : undefined}
                  aria-describedby={fieldErrors.nome ? "interest-nome-error" : undefined}
                />
                {fieldErrors.nome ? (
                  <span
                    id="interest-nome-error"
                    className="text-sm font-medium text-[var(--danger)]"
                  >
                    {fieldErrors.nome}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="interest-telefone"
                  className="text-[0.9375rem] font-medium text-[var(--foreground)]"
                >
                  Telefone com DDD (WhatsApp)
                </label>
                <Input
                  ref={telefoneRef}
                  id="interest-telefone"
                  name="telefone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(41) 99999-9999"
                  required
                  disabled={isSubmitting}
                  value={telefone}
                  onChange={(event) => {
                    setTelefone(event.target.value);
                    clearFieldError("telefone");
                  }}
                  aria-invalid={fieldErrors.telefone ? true : undefined}
                  aria-describedby={
                    fieldErrors.telefone
                      ? "interest-telefone-error interest-telefone-hint"
                      : "interest-telefone-hint"
                  }
                />
                {fieldErrors.telefone ? (
                  <span
                    id="interest-telefone-error"
                    className="text-sm font-medium text-[var(--danger)]"
                  >
                    {fieldErrors.telefone}
                  </span>
                ) : null}
                <span id="interest-telefone-hint" className="text-sm text-[var(--muted)]">
                  Guardamos apenas os dígitos para a equipe da ONG entrar em contato.
                </span>
              </div>

              {/* Campo isca contra envios automatizados (openapi: site deve ficar vazio) */}
              <div className="sr-honeypot" aria-hidden="true">
                <label htmlFor="interest-site">Site</label>
                <input
                  id="interest-site"
                  name="site"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={site}
                  onChange={(event) => setSite(event.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5 pt-1">
                <CheckboxField
                  ref={maiorRef}
                  id="interest-maior-de-idade"
                  name="maior_de_idade"
                  required
                  disabled={isSubmitting}
                  checked={maiorDeIdade}
                  onChange={(event) => {
                    setMaiorDeIdade(event.target.checked);
                    clearFieldError("maior_de_idade");
                  }}
                  error={fieldErrors.maior_de_idade}
                  errorId="interest-maior-de-idade-error"
                  label="Confirmo que tenho 18 anos ou mais."
                />

                <CheckboxField
                  ref={cienciaRef}
                  id="interest-ciencia-aviso"
                  name="ciencia_aviso"
                  required
                  disabled={isSubmitting}
                  checked={cienciaAviso}
                  onChange={(event) => {
                    setCienciaAviso(event.target.checked);
                    clearFieldError("ciencia_aviso");
                  }}
                  error={fieldErrors.ciencia_aviso}
                  errorId="interest-ciencia-aviso-error"
                  label={
                    <>
                      Li e estou ciente do{" "}
                      <Link
                        href={`/${slug}/privacidade`}
                        className="font-medium text-[var(--ong-accent-text)] underline decoration-[1.5px] underline-offset-[3px]"
                      >
                        Aviso de privacidade
                      </Link>{" "}
                      de {ongNome} (versão {avisoVersao}).
                    </>
                  }
                />
              </div>

              <Button
                type="submit"
                variant={status.kind === "rate_limited" ? "primary" : "accent"}
                size="lg"
                fullWidth
                loading={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    <span>Registrando interesse...</span>
                  </>
                ) : status.kind === "rate_limited" ? (
                  "Tentar enviar novamente"
                ) : (
                  "Enviar interesse e ir para o WhatsApp"
                )}
              </Button>

              <p className="border-t border-[var(--border)] pt-3 text-sm text-[var(--muted)]">
                Seus dados são enviados apenas para a fila interna da ONG controladora e não
                aparecem em nenhuma página pública.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
