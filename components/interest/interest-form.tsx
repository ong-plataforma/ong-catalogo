"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, PawPrint, Send } from "lucide-react";
import { InterestFormSchema } from "@/lib/contracts/schemas";
import { ApiError, submitAdoptionInterest } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckboxField } from "@/components/ui/checkbox";
import { Alert } from "@/components/ui/alert";

export interface InterestFormProps {
  slug: string;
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
  | { kind: "validation"; title: string; summary: string }
  | { kind: "rate_limited" }
  | { kind: "unavailable" }
  | { kind: "error" };

const FIELD_NAMES: Record<FieldKey, string> = {
  name: "nome",
  phone: "telefone",
  is_adult: "confirmação de idade",
  privacy_notice_accepted: "aviso de privacidade",
};

function validationStatus(errors: FieldErrors, fallback?: string): FormStatus {
  const names = (Object.keys(FIELD_NAMES) as FieldKey[])
    .filter((key) => errors[key])
    .map((key) => FIELD_NAMES[key]);
  if (names.length === 0) {
    return {
      kind: "validation",
      title: "Confira os dados",
      summary: fallback ?? "Revise o formulário e envie de novo.",
    };
  }
  const list = new Intl.ListFormat("pt-BR").format(names);
  return {
    kind: "validation",
    title: `Confira ${names.length} ${names.length === 1 ? "campo" : "campos"}`,
    summary: `${list.charAt(0).toUpperCase()}${list.slice(1)}.`,
  };
}

export function InterestForm({
  slug,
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
  const successRef = useRef<HTMLDivElement>(null);
  const rateLimitRef = useRef<HTMLDivElement>(null);
  const errorAlertRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (status.kind === "success") successRef.current?.focus();
    // o aviso fica no topo do formulário e o envio no fim: traz o título para a tela
    if (status.kind === "rate_limited") {
      rateLimitRef.current?.scrollIntoView?.({ block: "nearest" });
    }
    if (status.kind === "error") {
      errorAlertRef.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [status.kind]);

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
      setStatus(validationStatus(nextErrors));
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
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.isRateLimited) {
          setStatus({ kind: "rate_limited" });
          return;
        }
        if (error.isNotFound) {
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
          setStatus(validationStatus(mapped, error.problem?.detail));
          focusFirstInvalid(mapped);
          return;
        }
      }

      setStatus({ kind: "error" });
    }
  }

  const isSubmitting = status.kind === "submitting";

  if (status.kind === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="flex flex-col gap-4">
        <Alert variant="success" title="Pedido enviado">
          {status.whatsappUrl
            ? "A ONG recebeu seu contato. Continue a conversa no WhatsApp."
            : "A ONG recebeu seu contato e vai falar com você pelo telefone informado."}
        </Alert>
        {status.whatsappUrl ? (
          <Button asChild variant="accent" size="lg" fullWidth>
            <a href={status.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Send className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Abrir conversa no WhatsApp</span>
            </a>
          </Button>
        ) : null}
      </div>
    );
  }

  if (status.kind === "unavailable") {
    return (
      <div className="flex flex-col items-start gap-4">
        <Alert
          variant="danger"
          role="alert"
          title={`${animalName} não está mais disponível`}
          className="self-stretch"
        >
          Veja outros animais da ONG.
        </Alert>
        <Button asChild variant="secondary" size="sm">
          <Link href={`/${slug}`}>
            <PawPrint className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Todos os animais</span>
          </Link>
        </Button>
      </div>
    );
  }

  return (
    // method="post": um envio antes da hidratação nunca põe nome e telefone na URL.
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting || undefined}
      className="flex flex-col gap-4"
    >
      {status.kind === "validation" ? (
        <Alert variant="danger" role="alert" title={status.title}>
          {status.summary}
        </Alert>
      ) : null}

      {status.kind === "rate_limited" ? (
        <div ref={rateLimitRef}>
          <Alert variant="warning" role="alert" title="Muitos envios agora">
            Aguarde 10 minutos. Seus dados continuam preenchidos.
          </Alert>
        </div>
      ) : null}

      {status.kind === "error" ? (
        <div ref={errorAlertRef}>
          <Alert variant="danger" role="alert" title="Não deu para enviar">
            Confira sua conexão. Seus dados continuam preenchidos.
          </Alert>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="interest-name"
          className="text-[0.9375rem] font-medium text-[var(--foreground)]"
        >
          Nome
        </label>
        <Input
          ref={nameRef}
          id="interest-name"
          name="name"
          type="text"
          maxLength={120}
          autoComplete="name"
          placeholder="Seu nome"
          required
          disabled={isSubmitting}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearFieldError("name");
          }}
          aria-invalid={fieldErrors.name ? true : undefined}
          aria-describedby={fieldErrors.name ? "interest-name-error" : "interest-name-hint"}
        />
        {fieldErrors.name ? (
          <span id="interest-name-error" className="text-sm font-medium text-[var(--danger)]">
            Erro: {fieldErrors.name}
          </span>
        ) : (
          <span id="interest-name-hint" className="text-sm text-[var(--muted)]">
            Como a ONG vai chamar você.
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="interest-phone"
          className="text-[0.9375rem] font-medium text-[var(--foreground)]"
        >
          Telefone com WhatsApp
        </label>
        <Input
          ref={phoneRef}
          id="interest-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="(00) 00000-0000"
          required
          disabled={isSubmitting}
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            clearFieldError("phone");
          }}
          aria-invalid={fieldErrors.phone ? true : undefined}
          aria-describedby={fieldErrors.phone ? "interest-phone-error" : "interest-phone-hint"}
        />
        {fieldErrors.phone ? (
          <span id="interest-phone-error" className="text-sm font-medium text-[var(--danger)]">
            Erro: {fieldErrors.phone}
          </span>
        ) : (
          <span id="interest-phone-hint" className="text-sm text-[var(--muted)]">
            Com DDD.
          </span>
        )}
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
          error={fieldErrors.is_adult && `Erro: ${fieldErrors.is_adult}`}
          errorId="interest-is-adult-error"
          label="Tenho 18 anos ou mais"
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
          error={
            fieldErrors.privacy_notice_accepted && `Erro: ${fieldErrors.privacy_notice_accepted}`
          }
          errorId="interest-privacy-notice-error"
          label="Li o aviso de privacidade"
        />
      </div>

      <Link
        href={`/${slug}/privacidade`}
        className="inline-flex min-h-11 items-center self-start px-4 text-[0.9375rem] font-medium text-[var(--ong-accent-text)] underline-offset-[3px] hover:underline"
      >
        Ler o aviso de privacidade
      </Link>

      <Button type="submit" variant="accent" size="lg" fullWidth loading={isSubmitting}>
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" />
        ) : (
          <Send className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>{isSubmitting ? "Enviando..." : "Enviar interesse"}</span>
      </Button>
    </form>
  );
}
