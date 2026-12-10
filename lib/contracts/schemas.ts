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
  key: z.string().min(1),
  payload: z.string().min(1),
});

export type PixData = z.infer<typeof PixDataSchema>;

export const PublicOngSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  color: z.string().min(1),
  logo_url: z.string().nullable(),
  whatsapp: z.string().nullable().optional(),
  privacy_email: z.string().nullable(),
  privacy_notice_version: z.string().min(1),
  pix: PixDataSchema.nullable(),
});

export type PublicOng = z.infer<typeof PublicOngSchema>;

export const PublicOngResponseSchema = z.object({
  data: PublicOngSchema,
});

export const PhotoSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  thumbnail_url: z.string().min(1).optional(),
  alt: z.string().nullable().optional(),
  is_cover: z.boolean().optional(),
});

export type Photo = z.infer<typeof PhotoSchema>;

export const AnimalStatusSchema = z.enum(["available", "treatment", "adopted"]);
export type AnimalStatus = z.infer<typeof AnimalStatusSchema>;

export const AnimalSpeciesSchema = z.enum(["dog", "cat", "other"]);
export type AnimalSpecies = z.infer<typeof AnimalSpeciesSchema>;

export const AnimalSexSchema = z.enum(["male", "female"]);
export type AnimalSex = z.infer<typeof AnimalSexSchema>;

export const AnimalSizeSchema = z.enum(["small", "medium", "large"]);
export type AnimalSize = z.infer<typeof AnimalSizeSchema>;

/**
 * Mirrors openapi.yaml PublicAnimal with additionalProperties: false (.strict())
 * to guarantee no internal panel/moderation field leaks into the public catalog.
 */
export const PublicAnimalSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    species: AnimalSpeciesSchema,
    sex: AnimalSexSchema,
    size: AnimalSizeSchema,
    approximate_age: z.string().nullable(),
    story: z.string().nullable(),
    neutered: z.boolean().nullable().optional(),
    vaccinated: z.boolean().nullable().optional(),
    special_needs: z.string().nullable().optional(),
    temperament: z.string().nullable().optional(),
    status: AnimalStatusSchema,
    photos: z.array(PhotoSchema),
  })
  .strict();

export type PublicAnimal = z.infer<typeof PublicAnimalSchema>;

export const AnimalListResponseSchema = z.object({
  data: z.array(PublicAnimalSchema),
  next_cursor: z.string().nullable(),
});

export type AnimalListResponse = z.infer<typeof AnimalListResponseSchema>;

export const AnimalDetailResponseSchema = z.object({
  data: PublicAnimalSchema,
});

export const InterestFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo.")
    .max(120, "O nome pode ter no máximo 120 caracteres."),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => {
        const digits = extractDigits(value);
        return digits.length >= 10 && digits.length <= 13;
      },
      { message: "Informe um telefone válido com DDD (ex.: 41 99999-9999)." },
    ),
  is_adult: z.literal(true, {
    error: "É necessário confirmar que você tem 18 anos ou mais para adotar.",
  }),
  privacy_notice_accepted: z.literal(true, {
    error: "É necessário confirmar que leu e está ciente do aviso de privacidade.",
  }),
  privacy_notice_version: z.string().min(1),
  website: z.string().default(""),
});

export type InterestFormValues = z.infer<typeof InterestFormSchema>;

export interface InterestPayload {
  name: string;
  phone: string;
  is_adult: true;
  privacy_notice_version: string;
  website: string;
}

export const InterestResponseSchema = z.object({
  data: z.object({
    whatsapp_url: z
      .string()
      .min(1)
      .refine((url) => isSafeHttpUrl(url), {
        message: "URL do WhatsApp inválida.",
      })
      .nullable(),
  }),
});

export type InterestResponse = z.infer<typeof InterestResponseSchema>;

export const CampaignSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().nullable(),
  goal_cents: z.number().int().nonnegative(),
  raised_cents: z.number().int().nonnegative(),
  active: z.boolean(),
});

export type Campaign = z.infer<typeof CampaignSchema>;

export const CampaignsResponseSchema = z.object({
  data: z.array(CampaignSchema),
});

// Static contract checks ensuring Zod schemas remain assignable to generated openapi.yaml types
export type _ContractChecks = [
  AssertAssignable<PublicOng, components["schemas"]["PublicOng"]>,
  AssertAssignable<PublicAnimal, components["schemas"]["PublicAnimal"]>,
  AssertAssignable<Campaign, components["schemas"]["Campaign"]>,
  AssertAssignable<Problem, components["schemas"]["Problem"]>,
];
