import { z } from "zod";
import { extractDigits, isSafeHttpUrl } from "@/lib/format/animal";
import type { components } from "@/lib/contracts/openapi";

type AssertAssignable<A extends B, B> = [A, B];

export const ProblemSchema = z.object({
  type: z.string().optional(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
});

export type Problem = z.infer<typeof ProblemSchema>;

export const PixDataSchema = z.object({
  chave: z.string().min(1),
  copia_e_cola: z.string().min(1),
});

export type PixData = z.infer<typeof PixDataSchema>;

export const OngPublicaSchema = z.object({
  slug: z.string().min(1),
  nome: z.string().min(1),
  cor: z.string().min(1),
  logo_url: z.string().nullable(),
  email_privacidade: z.string().nullable(),
  aviso_versao: z.string().min(1),
  pix: PixDataSchema.nullable(),
});

export type OngPublica = z.infer<typeof OngPublicaSchema>;

export const OngPublicaResponseSchema = z.object({
  data: OngPublicaSchema,
});

export const FotoSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
});

export type Foto = z.infer<typeof FotoSchema>;

export const AnimalStatusSchema = z.enum(["disponivel", "tratamento", "adotado"]);
export type AnimalStatus = z.infer<typeof AnimalStatusSchema>;

/**
 * Mirrors openapi.yaml AnimalPublico with additionalProperties: false (.strict())
 * to guarantee no internal panel/moderation field leaks into the public catalog.
 */
export const AnimalPublicoSchema = z
  .object({
    id: z.string().min(1),
    nome: z.string().min(1),
    especie: z.string().min(1),
    sexo: z.string().min(1),
    porte: z.string().min(1),
    idade_aproximada: z.string().nullable(),
    historia: z.string().nullable(),
    status: AnimalStatusSchema,
    fotos: z.array(FotoSchema),
  })
  .strict();

export type AnimalPublico = z.infer<typeof AnimalPublicoSchema>;

export const AnimalListResponseSchema = z.object({
  data: z.array(AnimalPublicoSchema),
  next_cursor: z.string().nullable(),
});

export type AnimalListResponse = z.infer<typeof AnimalListResponseSchema>;

export const AnimalDetailResponseSchema = z.object({
  data: AnimalPublicoSchema,
});

export const InterestFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo.")
    .max(120, "O nome pode ter no máximo 120 caracteres."),
  telefone: z
    .string()
    .trim()
    .refine(
      (value) => {
        const digits = extractDigits(value);
        return digits.length >= 10 && digits.length <= 13;
      },
      { message: "Informe um telefone válido com DDD (ex.: 41 99999-9999)." },
    ),
  maior_de_idade: z.literal(true, {
    error: "É necessário confirmar que você tem 18 anos ou mais para adotar.",
  }),
  ciencia_aviso: z.literal(true, {
    error: "É necessário confirmar que leu e está ciente do aviso de privacidade.",
  }),
  aviso_versao: z.string().min(1),
  site: z.string().default(""),
});

export type InterestFormValues = z.infer<typeof InterestFormSchema>;

export interface InterestPayload {
  nome: string;
  telefone: string;
  maior_de_idade: true;
  aviso_versao: string;
  site: string;
}

export const InterestResponseSchema = z.object({
  data: z.object({
    whatsapp_url: z
      .string()
      .min(1)
      .refine((url) => isSafeHttpUrl(url), {
        message: "URL do WhatsApp inválida.",
      }),
  }),
});

export type InterestResponse = z.infer<typeof InterestResponseSchema>;

export const CampanhaSchema = z.object({
  id: z.string().min(1),
  titulo: z.string().min(1),
  descricao: z.string().nullable(),
  meta_centavos: z.number().int().nonnegative(),
  arrecadado_centavos: z.number().int().nonnegative(),
  ativa: z.boolean(),
});

export type Campanha = z.infer<typeof CampanhaSchema>;

export const CampanhasResponseSchema = z.object({
  data: z.array(CampanhaSchema),
});

// Static contract checks ensuring Zod schemas remain assignable to generated openapi.yaml types
export type _ContractChecks = [
  AssertAssignable<OngPublica, components["schemas"]["OngPublica"]>,
  AssertAssignable<AnimalPublico, components["schemas"]["AnimalPublico"]>,
  AssertAssignable<Campanha, components["schemas"]["Campanha"]>,
  AssertAssignable<Problem, components["schemas"]["Problem"]>,
];
