import {
  AnimalDetailResponseSchema,
  AnimalListResponseSchema,
  CampaignsResponseSchema,
  InterestResponseSchema,
  ProblemSchema,
  PublicOngResponseSchema,
  type AnimalListResponse,
  type Campaign,
  type InterestPayload,
  type Problem,
  type PublicAnimal,
  type PublicOng,
} from "@/lib/contracts/schemas";

export const DEFAULT_API_BASE_URL = "http://localhost:8000";

// Leitura pública em cache curto: na Vercel todo o site sai por poucos IPs e o limite da API é por IP (ADR-0012).
export const PUBLIC_REVALIDATE_SECONDS = 60;

export class ApiError extends Error {
  readonly status: number;
  readonly problem?: Problem;

  constructor(message: string, status: number, problem?: Problem) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isValidation(): boolean {
    return this.status === 422;
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }

  get fieldErrors(): Record<string, string[]> {
    return this.problem?.errors ?? {};
  }
}

export function getServerApiBaseUrl(): string {
  return (
    process.env.API_INTERNAL_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    DEFAULT_API_BASE_URL
  );
}

export function getPublicApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL?.trim() || DEFAULT_API_BASE_URL;
}

function buildApiUrl(baseUrl: string, path: string, query?: Record<string, string>): string {
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${normalizedBase}${normalizedPath}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value) {
        url.searchParams.set(key, value);
      }
    }
  }
  return url.toString();
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let problem: Problem | undefined;
  try {
    const raw: unknown = await response.json();
    const parsed = ProblemSchema.safeParse(raw);
    if (parsed.success) {
      problem = parsed.data;
    }
  } catch {
    // Non-JSON error body
  }

  const message =
    problem?.detail || problem?.title || `Erro ao consultar a API (HTTP ${response.status}).`;
  return new ApiError(message, response.status, problem);
}

export interface ApiRequestOptions {
  baseUrl?: string;
  signal?: AbortSignal;
}

export async function getPublicOng(
  slug: string,
  options: ApiRequestOptions = {},
): Promise<PublicOng | null> {
  const baseUrl = options.baseUrl ?? getServerApiBaseUrl();
  const url = buildApiUrl(baseUrl, `/api/v1/public/${encodeURIComponent(slug)}`);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json, application/problem+json",
    },
    next: { revalidate: PUBLIC_REVALIDATE_SECONDS },
    credentials: "omit",
    signal: options.signal,
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const raw: unknown = await response.json();
  const parsed = PublicOngResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError("Resposta inválida da API para os dados da ONG.", 502);
  }

  return parsed.data.data;
}

export interface GetPublicAnimalsOptions extends ApiRequestOptions {
  cursor?: string | null;
}

export async function getPublicAnimals(
  slug: string,
  options: GetPublicAnimalsOptions = {},
): Promise<AnimalListResponse> {
  const baseUrl = options.baseUrl ?? getServerApiBaseUrl();
  const query = options.cursor ? { cursor: options.cursor } : undefined;
  const url = buildApiUrl(baseUrl, `/api/v1/public/${encodeURIComponent(slug)}/animals`, query);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json, application/problem+json",
    },
    next: { revalidate: PUBLIC_REVALIDATE_SECONDS },
    credentials: "omit",
    signal: options.signal,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const raw: unknown = await response.json();
  const parsed = AnimalListResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError("Resposta inválida da API para a lista de animais.", 502);
  }

  return parsed.data;
}

export async function getPublicAnimal(
  slug: string,
  id: string,
  options: ApiRequestOptions = {},
): Promise<PublicAnimal | null> {
  const baseUrl = options.baseUrl ?? getServerApiBaseUrl();
  const url = buildApiUrl(
    baseUrl,
    `/api/v1/public/${encodeURIComponent(slug)}/animals/${encodeURIComponent(id)}`,
  );

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json, application/problem+json",
    },
    // Sem cache: 404 não sobrescreve a entrada antiga, e um animal adotado não pode continuar na ficha.
    cache: "no-store",
    credentials: "omit",
    signal: options.signal,
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const raw: unknown = await response.json();
  const parsed = AnimalDetailResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError("Resposta inválida da API para a ficha do animal.", 502);
  }

  return parsed.data.data;
}

/**
 * Called directly from the browser (client component) to ong-api so the API's
 * IP-based rate limit (5 requests / 10 min per IP) applies per visitor rather than
 * to the Next.js server. Never logs payload or puts visitor data in the URL.
 */
export async function submitAdoptionInterest(
  slug: string,
  animalId: string,
  payload: InterestPayload,
  options: ApiRequestOptions = {},
): Promise<{ whatsapp_url: string | null }> {
  const baseUrl = options.baseUrl ?? getPublicApiBaseUrl();
  const url = buildApiUrl(
    baseUrl,
    `/api/v1/public/${encodeURIComponent(slug)}/animals/${encodeURIComponent(animalId)}/interest`,
  );

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, application/problem+json",
    },
    credentials: "omit",
    body: JSON.stringify(payload),
    signal: options.signal,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const raw: unknown = await response.json();
  const parsed = InterestResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError("Resposta inválida da API ao registrar interesse.", 502);
  }

  return parsed.data.data;
}

export async function getPublicCampaigns(
  slug: string,
  options: ApiRequestOptions = {},
): Promise<Campaign[]> {
  const baseUrl = options.baseUrl ?? getServerApiBaseUrl();
  const url = buildApiUrl(baseUrl, `/api/v1/public/${encodeURIComponent(slug)}/campaigns`);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json, application/problem+json",
    },
    next: { revalidate: PUBLIC_REVALIDATE_SECONDS },
    credentials: "omit",
    signal: options.signal,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const raw: unknown = await response.json();
  const parsed = CampaignsResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError("Resposta inválida da API para as campanhas da ONG.", 502);
  }

  return parsed.data.data;
}
