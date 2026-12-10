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
  ongName: string;
  privacyNoticeVersion: string;
  animalId: string;
  animalName: string;
  apiBaseUrl: string;
}

type FieldKey = "name" | "phone" | "is_adult" | "privacy_notice_accepted";
type FieldErrors = Partial<Record<FieldKey, string>>;

type FormStatus =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; whatsappUrl: string | null }
  | { kind: "validation"; summary: string }
  | { kind: "rate_limited" }
  | { kind: "unavailable" }
  | { kind: "error"; message: string };

export function InterestForm({
  slug,
  ongName,
  privacyNoticeVersion,
  animalId,
  animalName,
  apiBaseUrl,
}: InterestFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isAdult, setIsAdult] = useState(false);
  const [privacyNoticeAccepted, setPrivacyNoticeAccepted] = useState(false);
  const [website, setWebsite] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });
  const [focusRequest, setFocusRequest] = useState<{ field: FieldKey; seq: number } | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const isAdultRef = useRef<HTMLInputElement>(null);
  const privacyNoticeRef = useRef<HTMLInputElement>(null);
  const successActionRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!focusRequest || status.kind === "submitting") return;
    const refMap: Record<FieldKey, React.RefObject<HTMLInputElement | null>> = {
      name: nameRef,
      phone: phoneRef,
      is_adult: isAdultRef,
      privacy_notice_accepted: privacyNoticeRef,
    };
    refMap[focusRequest.field].current?.focus();
  }, [focusRequest, status.kind]);

  function focusFirstInvalid(errors: FieldErrors) {
    const firstField: FieldKey | undefined = errors.name
      ? "name"
      : errors.phone
        ? "phone"
        : errors.is_adult
          ? "is_adult"
          : errors.privacy_notice_accepted
            ? "privacy_notice_accepted"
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
      name,
      phone,
      is_adult: isAdult,
      privacy_notice_accepted: privacyNoticeAccepted,
      privacy_notice_version: privacyNoticeVersion,
      website,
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
          name: validation.data.name,
          phone: validation.data.phone,
          is_adult: true,
          privacy_notice_version: privacyNoticeVersion,
          website: validation.data.website,
        },
        { baseUrl: apiBaseUrl },
      );

      // Clear personal data from memory immediately after confirmed submission
      setName("");
      setPhone("");
      setIsAdult(false);
      setPrivacyNoticeAccepted(false);
      setWebsite("");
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
          if (serverErrors.name?.[0]) mapped.name = serverErrors.name[0];
          if (serverErrors.phone?.[0]) mapped.phone = serverErrors.phone[0];
          if (serverErrors.is_adult?.[0]) {
            mapped.is_adult = serverErrors.is_adult[0];
          }
          if (serverErrors.privacy_notice_version?.[0]) {
            mapped.privacy_notice_accepted = serverErrors.privacy_notice_version[0];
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
          Demonstrar interesse em adotar {animalName}
        </h2>
        <p className="mt-2 text-base text-[var(--muted)]">
          Preencha seus dados para entrar na fila de adoção de {ongName} e abrir a conversa no
          WhatsApp.
        </p>

        <div className="mt-5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] sm:p-6">
          {status.kind === "success" ? (
            <div role="status" aria-live="polite" className="flex flex-col gap-4">
              {status.whatsappUrl ? (
                <>
                  <Alert variant="success" title="Interesse registrado na fila de adoção">
                    Seu pedido por {animalName} já foi encaminhado para {ongName}. Continue pelo
                    botão abaixo para iniciar a conversa no WhatsApp.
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
                </>
              ) : (
                <Alert variant="success" title="Interesse registrado na fila de adoção">
                  Seu pedido por {animalName} já foi encaminhado para {ongName}. A equipe da ONG
                  entrará em contato pelo telefone informado.
                </Alert>
              )}

              <Button asChild variant="secondary" fullWidth>
                <Link ref={status.whatsappUrl ? undefined : successActionRef} href={`/${slug}`}>
                  Voltar para o catálogo
                </Link>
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
                  htmlFor="interest-name"
                  className="text-[0.9375rem] font-medium text-[var(--foreground)]"
                >
                  Nome completo
                </label>
                <Input
                  ref={nameRef}
                  id="interest-name"
                  name="name"
                  type="text"
                  maxLength={120}
                  autoComplete="name"
                  placeholder="Ex.: Mariana Souza"
                  required
                  disabled={isSubmitting}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearFieldError("name");
                  }}
                  aria-invalid={fieldErrors.name ? true : undefined}
                  aria-describedby={fieldErrors.name ? "interest-name-error" : undefined}
                />
                {fieldErrors.name ? (
                  <span
                    id="interest-name-error"
                    className="text-sm font-medium text-[var(--danger)]"
                  >
                    {fieldErrors.name}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="interest-phone"
                  className="text-[0.9375rem] font-medium text-[var(--foreground)]"
                >
                  Telefone com DDD (WhatsApp)
                </label>
                <Input
                  ref={phoneRef}
                  id="interest-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(41) 99999-9999"
                  required
                  disabled={isSubmitting}
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    clearFieldError("phone");
                  }}
                  aria-invalid={fieldErrors.phone ? true : undefined}
                  aria-describedby={
                    fieldErrors.phone
                      ? "interest-phone-error interest-phone-hint"
                      : "interest-phone-hint"
                  }
                />
                {fieldErrors.phone ? (
                  <span
                    id="interest-phone-error"
                    className="text-sm font-medium text-[var(--danger)]"
                  >
                    {fieldErrors.phone}
                  </span>
                ) : null}
                <span id="interest-phone-hint" className="text-sm text-[var(--muted)]">
                  Guardamos apenas os dígitos para a equipe da ONG entrar em contato.
                </span>
              </div>

              {/* Campo isca contra envios automatizados (openapi: website deve ficar vazio) */}
              <div className="sr-honeypot" aria-hidden="true">
                <label htmlFor="interest-website">Site</label>
                <input
                  id="interest-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5 pt-1">
                <CheckboxField
                  ref={isAdultRef}
                  id="interest-is-adult"
                  name="is_adult"
                  required
                  disabled={isSubmitting}
                  checked={isAdult}
                  onChange={(event) => {
                    setIsAdult(event.target.checked);
                    clearFieldError("is_adult");
                  }}
                  error={fieldErrors.is_adult}
                  errorId="interest-is-adult-error"
                  label="Confirmo que tenho 18 anos ou mais."
                />

                <CheckboxField
                  ref={privacyNoticeRef}
                  id="interest-privacy-notice"
                  name="privacy_notice_accepted"
                  required
                  disabled={isSubmitting}
                  checked={privacyNoticeAccepted}
                  onChange={(event) => {
                    setPrivacyNoticeAccepted(event.target.checked);
                    clearFieldError("privacy_notice_accepted");
                  }}
                  error={fieldErrors.privacy_notice_accepted}
                  errorId="interest-privacy-notice-error"
                  label={
                    <>
                      Li e estou ciente do{" "}
                      <Link
                        href={`/${slug}/privacidade`}
                        className="font-medium text-[var(--ong-accent-text)] underline decoration-[1.5px] underline-offset-[3px]"
                      >
                        Aviso de privacidade
                      </Link>{" "}
                      de {ongName} (versão {privacyNoticeVersion}).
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
