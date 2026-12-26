import type { PetListing } from "@/app/components/pet/data";
import type {
  SessionUser,
  StoredConversation,
  StoredMeetGreet,
  StoredPet,
  StoredReview,
  StoredTrip,
} from "@/lib/pet-types";
import {
  HOST_COLUMNS,
  REVIEW_COLUMNS,
  supabaseCatalogConfig,
  toPetListing,
  type SupabaseCatalogConfig,
  type SupabaseListingRow,
} from "@/lib/supabase-catalog";
import {
  paymentExpiresAt,
  paymentIdempotencyKey,
  quotePayment,
} from "@/lib/payments";

/**
 * Login e escrita real no Supabase, direto do navegador:
 * - Auth (e-mail + senha) pela API pública do Supabase Auth;
 * - dados pela API REST (PostgREST) com o JWT do usuário, protegidos
 *   por RLS por dono (docs/supabase-auth-rls.sql).
 * A chave anon/publishable é pública por desenho. Nunca use a
 * service_role nem a senha do banco aqui.
 */

export interface SupabaseSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  userId: string;
  email: string | null;
}

const SESSION_KEY = "hospedapet-supabase-session";

export const NETWORK_ERROR_MESSAGE =
  "Sem conexão agora. Confira a internet e tente de novo — nada foi perdido.";

/**
 * Mensagem segura para mostrar ao usuário: falha de rede do navegador
 * ("Failed to fetch" e afins) nunca vaza crua/em inglês.
 */
export function friendlyErrorMessage(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : "";
  const text = raw.toLowerCase();
  if (
    text.includes("failed to fetch") ||
    text.includes("network") ||
    text.includes("load failed") ||
    text.includes("fetch")
  ) {
    return NETWORK_ERROR_MESSAGE;
  }
  return raw || fallback;
}

export function supabaseConfig(): SupabaseCatalogConfig | null {
  return supabaseCatalogConfig({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}

function requireConfig(): SupabaseCatalogConfig {
  const config = supabaseConfig();
  if (!config) {
    throw new Error("Supabase não configurado nesta versão.");
  }
  return config;
}

export function loadSession(): SupabaseSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SupabaseSession;
    return parsed.accessToken && parsed.refreshToken ? parsed : null;
  } catch {
    return null;
  }
}

function saveSession(session: SupabaseSession | null) {
  try {
    if (session) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Sem armazenamento: a sessão vive só nesta visita.
  }
}

interface AuthResponse {
  access_token?: string;
  refresh_token?: string;
  expires_at?: number;
  expires_in?: number;
  user?: { id: string; email?: string };
  msg?: string;
  message?: string;
  error_description?: string;
}

function toSession(data: AuthResponse): SupabaseSession {
  if (!data.access_token || !data.refresh_token || !data.user) {
    throw new Error(
      "Conta criada. Confirme o e-mail para entrar pela primeira vez.",
    );
  }
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt:
      data.expires_at ??
      Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
    userId: data.user.id,
    email: data.user.email ?? null,
  };
}

async function authRequest(
  path: string,
  body: Record<string, unknown>,
): Promise<AuthResponse> {
  const config = requireConfig();
  let response: Response;
  try {
    response = await fetch(`${config.url}/auth/v1/${path}`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    // Sem status: freshSession mantém a sessão em falha de rede.
    throw new Error(NETWORK_ERROR_MESSAGE);
  }
  const data = (await response.json().catch(() => ({}))) as AuthResponse;
  if (!response.ok) {
    const raw = data.msg ?? data.message ?? data.error_description ?? "";
    const error = new Error(translateAuthError(raw)) as Error & {
      status?: number;
    };
    error.status = response.status;
    throw error;
  }
  return data;
}

export function translateAuthError(raw: string): string {
  const text = raw.toLowerCase();
  if (text.includes("already registered") || text.includes("already exists")) {
    return "Este e-mail já tem conta. Tente entrar.";
  }
  if (text.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos.";
  }
  if (text.includes("email not confirmed")) {
    return "Confirme o e-mail para entrar pela primeira vez.";
  }
  if (text.includes("password")) {
    return "A senha precisa ter pelo menos 8 caracteres.";
  }
  if (text.includes("rate limit") || text.includes("too many")) {
    return "Muitas tentativas. Aguarde um pouco e tente de novo.";
  }
  if (text.includes("invalid format") || text.includes("validate email")) {
    return "Confira o e-mail digitado.";
  }
  if (text.includes("fetch") || text.includes("network")) {
    return "Sem conexão agora. Confira a internet e tente de novo.";
  }
  // Nunca mostrar erro técnico/em inglês para o usuário.
  if (raw) console.warn("auth error:", raw);
  return "Não foi possível continuar. Tente de novo.";
}

/** Traduz erro do banco (PostgREST) para uma frase em pt-BR. */
export function translateDbError(raw: string, status?: number): string {
  const text = raw.toLowerCase();
  if (status === 401 || text.includes("jwt")) {
    return "Sua sessão expirou. Entre de novo para continuar.";
  }
  if (text.includes("row-level security") || status === 403) {
    return "Você não tem permissão para fazer isso nesta conta.";
  }
  if (text.includes("duplicate key") || text.includes("unique constraint")) {
    return "Isso já estava salvo na sua conta.";
  }
  if (text.includes("reserva_futura")) {
    return "Este espaço tem reserva futura e não pode ser excluído agora. Pause o espaço ou aguarde a reserva terminar.";
  }
  if (text.includes("espaco_nao_encontrado")) {
    return "Espaço não encontrado nesta conta.";
  }
  if (text.includes("reserva_nao_encontrada")) {
    return "Esta reserva não foi encontrada na sua conta. Atualize a página e tente de novo.";
  }
  if (text.includes("pagamento_nao_encontrado")) {
    return "Não achamos o pagamento desta reserva, então ela não foi cancelada. Tente de novo; se continuar, fale com o suporte.";
  }
  if (text.includes("pagamento_real_sem_provedor")) {
    return "Esta reserva tem pagamento real e o cancelamento com reembolso ainda depende do provedor configurado. Ela não foi cancelada.";
  }
  if (text.includes("foreign key")) {
    return "Esse registro aponta para algo que não existe mais.";
  }
  if (text.includes("fetch") || text.includes("network")) {
    return "Sem conexão agora. Confira a internet e tente de novo.";
  }
  if (raw) console.warn("db error:", status, raw);
  return "Não foi possível salvar agora. Tente de novo.";
}

export async function signUp(
  email: string,
  password: string,
): Promise<SupabaseSession> {
  const session = toSession(
    await authRequest("signup", { email, password }),
  );
  saveSession(session);
  return session;
}

export async function signIn(
  email: string,
  password: string,
): Promise<SupabaseSession> {
  const session = toSession(
    await authRequest("token?grant_type=password", { email, password }),
  );
  saveSession(session);
  return session;
}

export async function signOut(session: SupabaseSession | null) {
  saveSession(null);
  if (!session) return;
  const config = supabaseConfig();
  if (!config) return;
  await fetch(`${config.url}/auth/v1/logout`, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${session.accessToken}`,
    },
  }).catch(() => undefined);
}

/** Devolve uma sessão válida, renovando o token se estiver vencendo. */
export async function freshSession(): Promise<SupabaseSession | null> {
  const session = loadSession();
  if (!session) return null;
  if (session.expiresAt > Math.floor(Date.now() / 1000) + 60) {
    return session;
  }
  try {
    const renewed = toSession(
      await authRequest("token?grant_type=refresh_token", {
        refresh_token: session.refreshToken,
      }),
    );
    saveSession(renewed);
    return renewed;
  } catch (error) {
    // Só desloga se o refresh token foi recusado de verdade; falha de
    // rede mantém a sessão para tentar de novo (senão parece perda de dados).
    const status = (error as { status?: number })?.status;
    if (status === 400 || status === 401) {
      saveSession(null);
      return null;
    }
    return session;
  }
}

async function rest<T>(
  session: SupabaseSession,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const config = requireConfig();
  let response: Response;
  try {
    response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (data as { message?: string } | null)?.message ??
      "Não foi possível salvar no banco.";
    throw new Error(translateDbError(message, response.status));
  }
  return data as T;
}

const eq = (value: string) => encodeURIComponent(value);

export async function ensureProfile(
  session: SupabaseSession,
  name?: string,
  phone?: string,
): Promise<SessionUser> {
  return rest<SessionUser>(session, "rpc/ensure_my_profile", {
    method: "POST",
    body: JSON.stringify({ p_name: name ?? null, p_phone: phone ?? null }),
  });
}

export interface AccountState {
  favorites: string[];
  trips: StoredTrip[];
  pets: StoredPet[];
  conversations: StoredConversation[];
  meetGreets: StoredMeetGreet[];
  userReviews: StoredReview[];
  blocks: { listingId: string; startDate: string; endDate: string }[];
  /** Espaços do próprio usuário, incluindo pausados (fora do catálogo). */
  myListings: PetListing[];
}

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : 0);
const parseJson = <T,>(v: unknown): T | undefined => {
  if (typeof v !== "string" || !v) return undefined;
  try {
    return JSON.parse(v) as T;
  } catch {
    return undefined;
  }
};

export function rowToTrip(row: Row): StoredTrip {
  return {
    id: str(row.id),
    listingId: str(row.listingId),
    startDate: str(row.startDate),
    endDate: str(row.endDate),
    totalPrice: num(row.totalPrice),
    pets: num(row.pets) || 1,
    nights: num(row.nights) || 1,
    createdAt: str(row.createdAt),
    service: (row.service as StoredTrip["service"]) ?? undefined,
    payment:
      row.payment === "cartao" || row.payment === "pix"
        ? row.payment
        : undefined,
    petIds: parseJson<string[]>(row.petIds),
    careNotes: (row.careNotes as string) ?? undefined,
    backupListingId: (row.backupListingId as string) ?? undefined,
    failoverAt: (row.failoverAt as string) ?? undefined,
    shareToken: (row.shareToken as string) ?? undefined,
    reportNotes: (row.reportNotes as string) ?? undefined,
    checkins: parseJson<StoredTrip["checkins"]>(row.checkins),
    status: (row.status as StoredTrip["status"]) ?? "confirmada",
    paymentStatus:
      (row.paymentStatus as StoredTrip["paymentStatus"]) ?? "pago",
    paymentExpiresAt: (row.paymentExpiresAt as string) ?? undefined,
  };
}

export async function fetchAccountState(
  session: SupabaseSession,
): Promise<AccountState> {
  const uid = session.userId;
  const [
    favorites,
    trips,
    pets,
    conversations,
    meetGreets,
    reviews,
    blocks,
    myListings,
  ] = await Promise.all([
      rest<Row[]>(session, `Favorite?select=listingId&userId=eq.${eq(uid)}&order=createdAt.desc`),
      rest<Row[]>(session, `Reservation?select=*&userId=eq.${eq(uid)}&order=createdAt.desc`),
      rest<Row[]>(session, `Pet?select=*&userId=eq.${eq(uid)}&order=createdAt.asc`),
      rest<Row[]>(
        session,
        `Conversation?select=*,messages:Message(*)&or=(tutorId.eq.${eq(uid)},hostId.eq.${eq(uid)})&order=updatedAt.desc`,
      ),
      rest<Row[]>(session, `MeetGreet?select=*&userId=eq.${eq(uid)}&order=createdAt.desc`),
      rest<Row[]>(session, `Review?select=*&userId=eq.${eq(uid)}&order=createdAt.desc`),
      rest<AccountState["blocks"]>(session, "rpc/reservation_blocks", {
        method: "POST",
        body: "{}",
      }).catch(() => []),
      rest<SupabaseListingRow[]>(
        session,
        `Listing?select=${encodeURIComponent(
          `*,host:User(${HOST_COLUMNS}),reviews:Review(${REVIEW_COLUMNS})`,
        )}&userId=eq.${eq(uid)}&order=createdAt.desc`,
      ).catch(() => [] as SupabaseListingRow[]),
    ]);

  return {
    favorites: favorites.map((row) => str(row.listingId)),
    trips: trips.map(rowToTrip),
    pets: pets.map((row) => ({
      id: str(row.id),
      name: str(row.name),
      species: row.species as StoredPet["species"],
      size: row.size as StoredPet["size"],
      age: str(row.age),
      breed: (row.breed as string) ?? undefined,
      notes: (row.notes as string) ?? undefined,
      image: (row.image as string) ?? null,
    })),
    conversations: conversations.map((row) => {
      const messages = ((row.messages as Row[]) ?? [])
        .slice()
        .sort((a, b) => str(a.createdAt).localeCompare(str(b.createdAt)));
      return {
        id: str(row.id),
        listingId: str(row.listingId),
        hostName: str(row.hostName),
        blocked: Boolean(row.blocked),
        unread: messages.filter(
          (m) => m.senderId !== uid && !m.readAt,
        ).length,
        messages: messages.map((m) => ({
          id: str(m.id),
          from: m.senderId === uid ? ("tutor" as const) : ("host" as const),
          text: str(m.text),
          at: str(m.createdAt),
        })),
      };
    }),
    meetGreets: meetGreets.map((row) => ({
      id: str(row.id),
      listingId: str(row.listingId),
      date: str(row.date),
      time: str(row.time),
      note: str(row.note),
      status: row.status as StoredMeetGreet["status"],
      createdAt: str(row.createdAt),
    })),
    userReviews: reviews.map((row) => ({
      id: str(row.id),
      listingId: str(row.listingId),
      author: str(row.author),
      pet: str(row.pet),
      rating: num(row.rating),
      date: str(row.date),
      text: str(row.text),
      createdAt: str(row.createdAt),
    })),
    blocks,
    myListings: myListings.map(toPetListing),
  };
}

export const account = {
  async setFavorite(session: SupabaseSession, listingId: string, on: boolean) {
    if (on) {
      await rest(session, "Favorite?on_conflict=userId,listingId", {
        method: "POST",
        headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
        body: JSON.stringify({
          id: `fav-${crypto.randomUUID()}`,
          userId: session.userId,
          listingId,
        }),
      });
    } else {
      await rest(
        session,
        `Favorite?userId=eq.${eq(session.userId)}&listingId=eq.${eq(listingId)}`,
        { method: "DELETE", headers: { Prefer: "return=minimal" } },
      );
    }
  },

  async addTrip(session: SupabaseSession, trip: StoredTrip) {
    const rows = await rest<Row[]>(session, "Reservation?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
      body: JSON.stringify({
        id: trip.id,
        userId: session.userId,
        listingId: trip.listingId,
        service: trip.service ?? null,
        startDate: trip.startDate,
        endDate: trip.endDate,
        totalPrice: trip.totalPrice,
        pets: trip.pets,
        nights: trip.nights,
        payment: trip.payment ?? null,
        petIds: trip.petIds ? JSON.stringify(trip.petIds) : null,
        careNotes: trip.careNotes ?? null,
        backupListingId: trip.backupListingId ?? null,
        shareToken: trip.shareToken ?? null,
        status: trip.status ?? "confirmada",
        paymentStatus: trip.paymentStatus ?? "pago",
        paymentExpiresAt: trip.paymentExpiresAt ?? null,
      }),
    });
    const saved = rows[0] ? rowToTrip(rows[0]) : trip;
    if (trip.status === "aguardando_pagamento") {
      // Cobrança pendente registrada com split; confirmação só pelo
      // provedor (webhook) ou RPC de sandbox — nunca pelo cliente.
      // Idempotência: mesma chave no retry, sem duplicar.
      const subtotal =
        trip.subtotalPrice ?? Math.round(trip.totalPrice / 1.1);
      const quote = quotePayment(subtotal);
      await rest(session, "Payment?on_conflict=idempotencyKey", {
        method: "POST",
        headers: {
          Prefer: "resolution=ignore-duplicates,return=minimal",
        },
        body: JSON.stringify({
          id: `pay-${trip.id}`,
          reservationId: trip.id,
          payerId: session.userId,
          hostId: trip.hostId ?? session.userId,
          provider: "simulado",
          providerChargeId: `sim-${paymentIdempotencyKey(trip.id)}`,
          method: trip.payment ?? "pix",
          status: "pendente",
          subtotalCents: quote.subtotalCents,
          platformFeeCents: quote.platformFeeCents,
          hostPayoutCents: quote.hostPayoutCents,
          totalCents: quote.totalCents,
          idempotencyKey: paymentIdempotencyKey(trip.id),
          expiresAt:
            trip.paymentExpiresAt ??
            paymentExpiresAt(new Date()).toISOString(),
        }),
      });
    }
    return { ...saved, hostId: trip.hostId, subtotalPrice: trip.subtotalPrice };
  },

  /** Confirmação simulada (sandbox) via RPC; em produção é o webhook. */
  async confirmSimulatedPayment(session: SupabaseSession, tripId: string) {
    await rest(session, "rpc/confirm_simulated_payment", {
      method: "POST",
      body: JSON.stringify({ p_payment_id: `pay-${tripId}` }),
    });
  },

  /** Cancelamento de reserva paga com reembolso simulado registrado. */
  async cancelPaidTrip(
    session: SupabaseSession,
    tripId: string,
    refundCents: number,
  ) {
    await rest(session, "rpc/cancel_paid_reservation", {
      method: "POST",
      body: JSON.stringify({
        p_reservation_id: tripId,
        p_refund_cents: refundCents,
      }),
    });
  },

  /** Denúncia real registrada para moderação. */
  async reportConversation(
    session: SupabaseSession,
    input: {
      conversationId: string;
      listingId?: string;
      reason: string;
      details?: string;
    },
  ) {
    await rest(session, "Report", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        id: `rep-${crypto.randomUUID()}`,
        reporterId: session.userId,
        conversationId: input.conversationId,
        listingId: input.listingId ?? null,
        reason: input.reason,
        details: input.details ?? null,
        status: "aberta",
      }),
    });
  },

  /** Exclui os dados do usuário (LGPD) via RPC; sessão é encerrada fora. */
  async deleteMyData(session: SupabaseSession) {
    await rest(session, "rpc/delete_my_data", {
      method: "POST",
      body: "{}",
    });
  },

  async patchTrip(
    session: SupabaseSession,
    tripId: string,
    patch: Partial<StoredTrip>,
  ) {
    const body: Row = {};
    if (patch.failoverAt !== undefined) body.failoverAt = patch.failoverAt;
    if (patch.reportNotes !== undefined) body.reportNotes = patch.reportNotes;
    if (patch.checkins !== undefined)
      body.checkins = JSON.stringify(patch.checkins);
    if (patch.listingId !== undefined) body.listingId = patch.listingId;
    const rows = await rest<Row[]>(
      session,
      `Reservation?id=eq.${eq(tripId)}&userId=eq.${eq(session.userId)}`,
      { method: "PATCH", body: JSON.stringify(body) },
    );
    if (!rows[0]) throw new Error("Reserva não encontrada.");
    return rowToTrip(rows[0]);
  },

  async cancelTrip(session: SupabaseSession, tripId: string) {
    await rest(
      session,
      `Reservation?id=eq.${eq(tripId)}&userId=eq.${eq(session.userId)}`,
      { method: "DELETE", headers: { Prefer: "return=minimal" } },
    );
  },

  async addPet(session: SupabaseSession, pet: StoredPet) {
    await rest(session, "Pet?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify({ ...pet, userId: session.userId }),
    });
  },

  async updatePet(
    session: SupabaseSession,
    petId: string,
    patch: Partial<StoredPet>,
  ) {
    await rest(session, `Pet?id=eq.${eq(petId)}&userId=eq.${eq(session.userId)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify(patch),
    });
  },

  async removePet(session: SupabaseSession, petId: string) {
    await rest(session, `Pet?id=eq.${eq(petId)}&userId=eq.${eq(session.userId)}`, {
      method: "DELETE",
      headers: { Prefer: "return=minimal" },
    });
  },

  async setProfileImage(session: SupabaseSession, image: string | null) {
    return rest<SessionUser>(session, "rpc/set_my_profile_image", {
      method: "POST",
      body: JSON.stringify({ p_image: image }),
    });
  },

  async updateListingImages(
    session: SupabaseSession,
    listingId: string,
    images: string[],
  ) {
    const rows = await rest<Row[]>(
      session,
      `Listing?id=eq.${eq(listingId)}&userId=eq.${eq(session.userId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ images: JSON.stringify(images) }),
      },
    );
    if (!rows[0]) throw new Error("Espaço não encontrado.");
  },

  async addListing(session: SupabaseSession, listing: PetListing) {
    await rest(session, "Listing?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify(listingToRow(session.userId, listing)),
    });
  },

  async ensureConversation(session: SupabaseSession, listingId: string) {
    return rest<string>(session, "rpc/ensure_conversation", {
      method: "POST",
      body: JSON.stringify({ p_listing_id: listingId }),
    });
  },

  async sendMessage(
    session: SupabaseSession,
    conversationId: string,
    text: string,
  ) {
    await rest(session, "rpc/send_message", {
      method: "POST",
      body: JSON.stringify({ p_conversation_id: conversationId, p_text: text }),
    });
  },

  async markConversationRead(
    session: SupabaseSession,
    conversationId: string,
  ) {
    await rest(
      session,
      `Message?conversationId=eq.${eq(conversationId)}&senderId=neq.${eq(session.userId)}&readAt=is.null`,
      {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ readAt: new Date().toISOString() }),
      },
    );
  },

  async setConversationBlocked(
    session: SupabaseSession,
    conversationId: string,
    blocked: boolean,
  ) {
    await rest(session, `Conversation?id=eq.${eq(conversationId)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ blocked, updatedAt: new Date().toISOString() }),
    });
  },

  async scheduleMeetGreet(session: SupabaseSession, meetGreet: StoredMeetGreet) {
    await rest(session, "MeetGreet?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify({ ...meetGreet, userId: session.userId }),
    });
  },

  async cancelMeetGreet(session: SupabaseSession, meetGreetId: string) {
    await rest(
      session,
      `MeetGreet?id=eq.${eq(meetGreetId)}&userId=eq.${eq(session.userId)}`,
      { method: "DELETE", headers: { Prefer: "return=minimal" } },
    );
  },

  async addReview(session: SupabaseSession, review: StoredReview) {
    await rest(session, "Review?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify({ ...review, userId: session.userId }),
    });
  },

  /** Edita os campos principais do próprio espaço (RLS: só o dono). */
  async updateListing(
    session: SupabaseSession,
    listingId: string,
    patch: Partial<
      Pick<
        PetListing,
        | "title"
        | "description"
        | "city"
        | "state"
        | "neighborhood"
        | "price"
        | "capacity"
        | "yard"
        | "images"
      >
    >,
  ) {
    const body: Row = { ...patch };
    if (patch.images) body.images = JSON.stringify(patch.images);
    const rows = await rest<Row[]>(
      session,
      `Listing?id=eq.${eq(listingId)}&userId=eq.${eq(session.userId)}`,
      { method: "PATCH", body: JSON.stringify(body) },
    );
    if (!rows[0]) throw new Error("Espaço não encontrado nesta conta.");
  },

  async setListingPaused(
    session: SupabaseSession,
    listingId: string,
    paused: boolean,
  ) {
    const rows = await rest<Row[]>(
      session,
      `Listing?id=eq.${eq(listingId)}&userId=eq.${eq(session.userId)}`,
      { method: "PATCH", body: JSON.stringify({ paused }) },
    );
    if (!rows[0]) throw new Error("Espaço não encontrado nesta conta.");
  },

  /**
   * Exclui o próprio espaço via RPC: com reserva futura o banco recusa
   * (reserva_futura) em vez de apagar a reserva do hóspede em silêncio.
   */
  async deleteListing(session: SupabaseSession, listingId: string) {
    await rest(session, "rpc/delete_my_listing", {
      method: "POST",
      body: JSON.stringify({ p_listing_id: listingId }),
    });
  },

  /** Reservas recebidas nos espaços do usuário (RPC sem e-mail/telefone). */
  async hostReservations(
    session: SupabaseSession,
  ): Promise<HostReservation[]> {
    const data = await rest<unknown>(session, "rpc/host_reservations", {
      method: "POST",
      body: "{}",
    });
    return Array.isArray(data) ? (data as HostReservation[]) : [];
  },
};

export interface HostReservation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPaused: boolean;
  guestName: string;
  guestImage: string | null;
  petNames: string[];
  pets: number;
  service: string | null;
  startDate: string;
  endDate: string;
  nights: number;
  totalPrice: number;
  careNotes: string | null;
  createdAt: string;
}

export function listingToRow(userId: string, listing: PetListing): Row {
  return {
    id: listing.id,
    userId,
    title: listing.title,
    description: listing.description,
    city: listing.city,
    state: listing.state,
    neighborhood: listing.neighborhood,
    latitude: listing.latitude ?? null,
    longitude: listing.longitude ?? null,
    service: listing.service,
    services: JSON.stringify(listing.services),
    price: listing.price,
    priceUnit: listing.priceUnit,
    serviceRates: listing.serviceRates
      ? JSON.stringify(listing.serviceRates)
      : null,
    rating: listing.rating,
    reviewCount: listing.reviewCount,
    isNew: Boolean(listing.isNew),
    paused: Boolean(listing.paused),
    images: JSON.stringify(listing.images),
    capacity: listing.capacity,
    species: JSON.stringify(listing.species),
    petSizes: JSON.stringify(listing.petSizes),
    onlyCats: listing.onlyCats,
    yard: listing.yard,
    amenities: JSON.stringify(listing.amenities),
    typicalDay: listing.typicalDay ?? null,
    experience: listing.experience ?? null,
    acceptsPuppies: Boolean(listing.acceptsPuppies),
    acceptsSeniors: Boolean(listing.acceptsSeniors),
    offersMedication: Boolean(listing.offersMedication),
    specialties: JSON.stringify(listing.specialties ?? []),
    exoticSpecies: JSON.stringify(listing.exoticSpecies ?? []),
    accessible: Boolean(listing.accessible),
    nonSlip: Boolean(listing.nonSlip),
    ramps: Boolean(listing.ramps),
    nightLight: Boolean(listing.nightLight),
    insulinSupport: Boolean(listing.insulinSupport),
    catification: Boolean(listing.catification),
    highWalls: Boolean(listing.highWalls),
    quietSpace: Boolean(listing.quietSpace),
    offPeakWalks: Boolean(listing.offPeakWalks),
    terrariumPower: Boolean(listing.terrariumPower),
    humidityControl: Boolean(listing.humidityControl),
    liveFood: Boolean(listing.liveFood),
    vetStudent: Boolean(listing.vetStudent),
    exclusiveOnly: Boolean(listing.exclusiveOnly),
  };
}

/* ------------------------------------------------------------------ */
/* Esqueci minha senha (Supabase Auth)                                 */
/* ------------------------------------------------------------------ */

/**
 * Para onde o link do e-mail volta: a página /redefinir-senha da
 * própria origem. O deep link nativo foi removido: isolado em fatias,
 * ele quebrava a abertura do app no aparelho (25/12/2026). Por
 * enquanto o link não abre o app automaticamente.
 */
export function passwordRecoveryRedirect(): string {
  return `${window.location.origin}/redefinir-senha`;
}

/**
 * Pede o e-mail de recuperação. Só resolve quando a API aceita o pedido;
 * erro de rede/limite vira exceção pt-BR (nada de sucesso falso). A
 * resposta do Supabase é a mesma exista ou não a conta, e a tela usa
 * mensagem genérica — não revela se o e-mail está cadastrado.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const config = requireConfig();
  const redirectTo = passwordRecoveryRedirect();
  let response: Response;
  try {
    response = await fetch(
      `${config.url}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`,
      {
        method: "POST",
        headers: {
          apikey: config.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      },
    );
  } catch {
    throw new Error(
      "Sem conexão agora. Confira a internet e tente de novo.",
    );
  }
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as AuthResponse;
    const raw = data.msg ?? data.message ?? data.error_description ?? "";
    throw new Error(translateAuthError(raw));
  }
}

export interface RecoveryTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Extrai os tokens de recuperação de uma URL de retorno (fragmento do
 * fluxo implícito do Supabase, ou query). Devolve também o erro quando
 * o link expirou/já foi usado (error_code=otp_expired etc.).
 */
export function parseRecoveryUrl(url: string): {
  tokens: RecoveryTokens | null;
  error: string | null;
} {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { tokens: null, error: null };
  }
  const fragment = new URLSearchParams(parsed.hash.replace(/^#/, ""));
  const get = (key: string) =>
    fragment.get(key) ?? parsed.searchParams.get(key);

  const errorCode = get("error_code") ?? get("error");
  if (errorCode) {
    return {
      tokens: null,
      error:
        errorCode === "otp_expired"
          ? "Este link expirou ou já foi usado. Peça um novo e-mail de recuperação."
          : "Este link de recuperação não é válido. Peça um novo e-mail.",
    };
  }

  const accessToken = get("access_token");
  const refreshToken = get("refresh_token");
  const type = get("type");
  if (accessToken && refreshToken && (type === "recovery" || !type)) {
    return { tokens: { accessToken, refreshToken }, error: null };
  }
  return { tokens: null, error: null };
}

/**
 * Lê um link de recuperação colado pela pessoa no app (alternativa sem
 * deep link nativo e sem página web pública, escolhida em 25/12/2026):
 * ela toca no link do e-mail, copia o endereço da página que abrir
 * (mesmo se der erro/localhost) e cola aqui. Aceita a URL completa com
 * fragmento ou query, só o fragmento (#access_token=...), só os
 * parâmetros (access_token=...) e espaços/quebras de linha ao redor ou
 * no meio (cópia que quebrou a linha). Nunca guarda nem exibe os
 * tokens: devolve só o resultado para a tela de nova senha.
 */
export function parsePastedRecoveryLink(input: string): {
  tokens: RecoveryTokens | null;
  error: string | null;
} {
  const cleaned = (input ?? "").replace(/\s+/g, "").replace(/^["']|["']$/g, "");
  if (!cleaned) {
    return {
      tokens: null,
      error:
        "Cole o link de recuperação primeiro: abra o e-mail, toque no link e copie o endereço completo da página que abrir.",
    };
  }

  // Se colaram texto junto, aproveita a parte que parece o link.
  const urlMatch = cleaned.match(
    /(?:https?:\/\/|app\.hospedapet\.demo:\/\/)[^\s"']+/i,
  );
  let candidate = urlMatch ? urlMatch[0] : cleaned;
  if (candidate.startsWith("#")) {
    candidate = `https://localhost/redefinir-senha${candidate}`;
  } else if (/^(?:access_token|refresh_token|error|error_code)=/.test(candidate)) {
    candidate = `https://localhost/redefinir-senha#${candidate}`;
  } else if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  const { tokens, error } = parseRecoveryUrl(candidate);
  if (tokens || error) {
    return { tokens, error };
  }
  return {
    tokens: null,
    error:
      "Não achei os dados de recuperação nesse link. Toque no link do e-mail e copie o endereço completo da página que abrir, incluindo a parte depois do #.",
  };
}

/**
 * Troca a senha usando o token de recuperação do link e já deixa a
 * sessão salva (a pessoa entra direto com a senha nova).
 */
export async function completePasswordReset(
  tokens: RecoveryTokens,
  newPassword: string,
): Promise<SupabaseSession> {
  const config = requireConfig();
  let response: Response;
  try {
    response = await fetch(`${config.url}/auth/v1/user`, {
      method: "PUT",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${tokens.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: newPassword }),
    });
  } catch {
    throw new Error(
      "Sem conexão agora. Confira a internet e tente de novo.",
    );
  }
  const data = (await response.json().catch(() => ({}))) as AuthResponse & {
    id?: string;
    email?: string;
  };
  if (!response.ok) {
    const raw = data.msg ?? data.message ?? data.error_description ?? "";
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        "Este link expirou ou já foi usado. Peça um novo e-mail de recuperação.",
      );
    }
    throw new Error(translateAuthError(raw));
  }

  const session: SupabaseSession = {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    // O token do link tem a validade normal da sessão (1h); o refresh
    // renova a partir daí como em qualquer login.
    expiresAt: Math.floor(Date.now() / 1000) + 3600,
    userId: data.id ?? "",
    email: data.email ?? null,
  };
  saveSession(session);
  return session;
}
