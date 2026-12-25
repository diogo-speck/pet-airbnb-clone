import type {
  ExoticSpeciesId,
  Host,
  PetListing,
  PetSizeId,
  ServiceId,
  SpeciesId,
  SpecialtyId,
} from "@/app/components/pet/data";

/**
 * Catálogo público lido direto do Supabase (API REST/PostgREST) com a
 * chave anon/publishable — pública por desenho, protegida por RLS de
 * leitura apenas nas tabelas de catálogo (Listing, Review do seed e
 * colunas públicas dos anfitriões). Nunca use a chave service_role
 * aqui: ela ignora o RLS e não pode ir para o navegador.
 *
 * Configuração (build público):
 *   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY=<chave anon/publishable>
 *
 * Sem configuração ou com a API fora do ar, retorna null e quem chama
 * mantém os dados locais/servidor como fallback. Escrita do usuário
 * (reserva, favorito, pet, mensagem) não passa por aqui.
 */

export interface SupabaseCatalogConfig {
  url: string;
  anonKey: string;
}

/**
 * Normaliza a chave anon/publishable vinda do build. Aceita a chave
 * pura e também o JSON {"name":"anon","api_key":"..."} que a
 * Management API/helper devolve — embutir esse JSON inteiro como
 * chave faz o Supabase responder "Invalid API key" (23/12/2026).
 */
export function normalizeSupabaseAnonKey(
  raw: string | undefined,
): string | null {
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim().replace(/^["']|["']$/g, "");
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as { api_key?: unknown };
      return typeof parsed.api_key === "string" && parsed.api_key.trim()
        ? parsed.api_key.trim()
        : null;
    } catch {
      return null;
    }
  }
  return trimmed;
}

export function supabaseCatalogConfig(
  env?: Record<string, string | undefined>,
): SupabaseCatalogConfig | null {
  // Acesso direto a process.env.NEXT_PUBLIC_*: é o que o Next embute
  // no bundle do navegador em tempo de build (process.env inteiro não).
  const url = (env
    ? env.NEXT_PUBLIC_SUPABASE_URL
    : process.env.NEXT_PUBLIC_SUPABASE_URL
  )?.trim().replace(/\/$/, "");
  const anonKey = normalizeSupabaseAnonKey(
    env
      ? env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

type Json = string | null | undefined;

function parseJson<T>(value: Json, fallback: T): T {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export interface SupabaseHostRow {
  id: string;
  name: string;
  image: string | null;
  bio: string | null;
  since: number | null;
  superhost: boolean;
  responseTime: string | null;
  backgroundCheck: string | null;
  repeatClientsPct: number | null;
  responseRate: number | null;
  createdAt: string;
}

export interface SupabaseReviewRow {
  id: string;
  author: string;
  pet: string;
  rating: number;
  date: string;
  text: string;
  userId: string | null;
}

export interface SupabaseListingRow {
  id: string;
  title: string;
  description: string;
  city: string;
  state: string;
  neighborhood: string;
  latitude: number | null;
  longitude: number | null;
  service: string;
  services: string;
  price: number;
  priceUnit: string;
  serviceRates: string | null;
  rating: number;
  reviewCount: number;
  isNew: boolean;
  paused?: boolean;
  images: string;
  capacity: number;
  species: string;
  petSizes: string;
  onlyCats: boolean;
  yard: boolean;
  amenities: string;
  typicalDay: string | null;
  experience: string | null;
  acceptsPuppies: boolean;
  acceptsSeniors: boolean;
  offersMedication: boolean;
  specialties: string;
  exoticSpecies: string;
  accessible: boolean;
  nonSlip: boolean;
  ramps: boolean;
  nightLight: boolean;
  insulinSupport: boolean;
  catification: boolean;
  highWalls: boolean;
  quietSpace: boolean;
  offPeakWalks: boolean;
  terrariumPower: boolean;
  humidityControl: boolean;
  liveFood: boolean;
  vetStudent: boolean;
  exclusiveOnly: boolean;
  host: SupabaseHostRow | null;
  reviews: SupabaseReviewRow[] | null;
}

/** Mesmo mapeamento de `toListing` (lib/serializers.ts), sem Prisma. */
export function toPetListing(row: SupabaseListingRow): PetListing {
  const hostRow = row.host;
  const host: Host = {
    id: hostRow?.id,
    name: hostRow?.name ?? "Anfitrião HospedaPet",
    avatar: hostRow?.image ?? null,
    since:
      hostRow?.since ??
      (hostRow ? new Date(hostRow.createdAt).getFullYear() : 2024),
    superhost: Boolean(hostRow?.superhost),
    bio: hostRow?.bio ?? "Anfitrião no HospedaPet.",
    responseTime: hostRow?.responseTime ?? "Responde em até 1 hora",
    backgroundCheck:
      hostRow?.backgroundCheck === "avancado"
        ? "avancado"
        : hostRow?.backgroundCheck === "basico"
          ? "basico"
          : undefined,
    repeatClientsPct: hostRow?.repeatClientsPct ?? undefined,
    responseRate: hostRow?.responseRate ?? undefined,
  };

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    city: row.city,
    state: row.state,
    neighborhood: row.neighborhood,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    service: row.service as ServiceId,
    services: parseJson<ServiceId[]>(row.services, []),
    price: row.price,
    priceUnit: row.priceUnit,
    serviceRates: parseJson<Partial<Record<ServiceId, number>> | undefined>(
      row.serviceRates,
      undefined,
    ),
    rating: row.rating,
    reviewCount: row.reviewCount,
    isNew: row.isNew || undefined,
    paused: row.paused || undefined,
    images: parseJson<string[]>(row.images, []),
    capacity: row.capacity,
    species: parseJson<SpeciesId[]>(row.species, []),
    petSizes: parseJson<PetSizeId[]>(row.petSizes, []),
    onlyCats: row.onlyCats,
    yard: row.yard,
    amenities: parseJson<string[]>(row.amenities, []),
    host,
    reviews: (row.reviews ?? [])
      .map((review) => ({
        id: review.id,
        author: review.author,
        pet: review.pet,
        rating: review.rating,
        date: review.date,
        text: review.text,
      })),
    typicalDay: row.typicalDay ?? undefined,
    experience: row.experience ?? undefined,
    acceptsPuppies: row.acceptsPuppies || undefined,
    acceptsSeniors: row.acceptsSeniors || undefined,
    offersMedication: row.offersMedication || undefined,
    specialties: parseJson<SpecialtyId[]>(row.specialties, []),
    exoticSpecies: parseJson<ExoticSpeciesId[]>(row.exoticSpecies, []),
    accessible: row.accessible || undefined,
    nonSlip: row.nonSlip || undefined,
    ramps: row.ramps || undefined,
    nightLight: row.nightLight || undefined,
    insulinSupport: row.insulinSupport || undefined,
    catification: row.catification || undefined,
    highWalls: row.highWalls || undefined,
    quietSpace: row.quietSpace || undefined,
    offPeakWalks: row.offPeakWalks || undefined,
    terrariumPower: row.terrariumPower || undefined,
    humidityControl: row.humidityControl || undefined,
    liveFood: row.liveFood || undefined,
    vetStudent: row.vetStudent || undefined,
    exclusiveOnly: row.exclusiveOnly || undefined,
  };
}

export const HOST_COLUMNS =
  "id,name,image,bio,since,superhost,responseTime,backgroundCheck,repeatClientsPct,responseRate,createdAt";
export const REVIEW_COLUMNS = "id,author,pet,rating,date,text,userId";

/**
 * Busca o catálogo no Supabase. Retorna null quando não configurado,
 * quando a API falha ou quando vem vazio — o chamador usa o fallback.
 */
export async function fetchSupabaseCatalog(
  config: SupabaseCatalogConfig | null = supabaseCatalogConfig(),
  fetchImpl: typeof fetch = fetch,
): Promise<PetListing[] | null> {
  if (!config) {
    return null;
  }

  const select =
    `*,host:User(${HOST_COLUMNS}),reviews:Review(${REVIEW_COLUMNS})`;
  const url =
    `${config.url}/rest/v1/Listing?select=${encodeURIComponent(select)}` +
    // Pausado pelo anfitrião fica fora do catálogo público (RLS também barra).
    "&paused=eq.false&order=createdAt.asc";

  try {
    const response = await fetchImpl(url, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
      },
    });

    if (!response.ok) {
      return null;
    }

    const rows = (await response.json()) as SupabaseListingRow[];

    if (!Array.isArray(rows) || rows.length === 0) {
      return null;
    }

    return rows.filter((row) => !row.paused).map(toPetListing);
  } catch {
    return null;
  }
}

/**
 * Cópia local do catálogo (public/catalog-fallback.json), usada quando
 * o banco não responde: a vitrine continua de pé e o aviso de conexão
 * não promete uma cópia que não aparece.
 */
export async function fetchCatalogFallback(
  fetchImpl: typeof fetch = fetch,
): Promise<PetListing[] | null> {
  try {
    const response = await fetchImpl("catalog-fallback.json");
    if (!response.ok) return null;
    const rows = (await response.json()) as SupabaseListingRow[];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.filter((row) => !row.paused).map(toPetListing);
  } catch {
    return null;
  }
}
