"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import type {
  ChatMessage,
  SessionUser,
  StoredConversation,
  StoredMeetGreet,
  StoredPet,
  StoredReview,
  StoredTrip,
  TripMood,
} from "@/lib/pet-types";
import {
  fetchCatalogFallback,
  fetchSupabaseCatalog,
} from "@/lib/supabase-catalog";
import {
  account,
  ensureProfile,
  fetchAccountState,
  freshSession,
  signIn as supabaseSignIn,
  signOut as supabaseSignOut,
  signUp as supabaseSignUp,
  supabaseConfig,
  type HostReservation,
  type SupabaseSession,
} from "@/lib/supabase-account";

export type { HostReservation } from "@/lib/supabase-account";
import {
  deletePhoto,
  uploadPhoto,
  type PhotoKind,
} from "@/lib/supabase-photos";

import type { DateBlock, PetListing } from "./data";
import { datesOverlap } from "./format";
import { refundQuote } from "@/lib/payments";

export type {
  ChatMessage,
  SessionUser,
  StoredConversation,
  StoredMeetGreet,
  StoredPet,
  StoredReview,
  StoredTrip,
  TripMood,
} from "@/lib/pet-types";

interface DemoState {
  favorites: string[];
  trips: StoredTrip[];
  listings: PetListing[];
  blocks: DateBlock[];
  pets: StoredPet[];
  conversations: StoredConversation[];
  meetGreets: StoredMeetGreet[];
  userReviews: StoredReview[];
}

interface WireState {
  user: SessionUser | null;
  favorites: string[];
  trips: StoredTrip[];
  listings: PetListing[];
  blocks: { listingId: string; startDate: string; endDate: string }[];
  pets: StoredPet[];
  conversations: StoredConversation[];
  meetGreets: StoredMeetGreet[];
  userReviews: StoredReview[];
}

interface DemoContextValue {
  ready: boolean;
  user: SessionUser | null;
  favorites: string[];
  trips: StoredTrip[];
  allListings: PetListing[];
  blocks: DateBlock[];
  pets: StoredPet[];
  conversations: StoredConversation[];
  meetGreets: StoredMeetGreet[];
  userReviews: StoredReview[];
  refresh: () => Promise<void>;
  authMode: "server" | "supabase" | "local";
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: { name: string; phone?: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  isFavorite: (listingId: string) => boolean;
  toggleFavorite: (listingId: string) => Promise<boolean>;
  addTrip: (trip: Omit<StoredTrip, "id" | "createdAt">) => Promise<StoredTrip>;
  cancelTrip: (tripId: string) => Promise<void>;
  /** Confirmação simulada/sandbox; produção confirma pelo provedor. */
  payTripSimulated: (tripId: string) => Promise<void>;
  reportConversation: (input: {
    conversationId: string;
    listingId?: string;
    reason: string;
    details?: string;
  }) => Promise<void>;
  deleteMyData: () => Promise<void>;
  failoverTrip: (tripId: string) => Promise<void>;
  saveTripReport: (tripId: string, reportNotes: string) => Promise<void>;
  addTripCheckin: (
    tripId: string,
    input: { water: boolean; food: boolean; mood: TripMood; note?: string },
  ) => Promise<void>;
  addListing: (listing: PetListing) => Promise<void>;
  /** Espaços do usuário (inclui pausados e os criados neste aparelho). */
  myListings: PetListing[];
  updateListing: (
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
  ) => Promise<void>;
  setListingPaused: (listingId: string, paused: boolean) => Promise<void>;
  deleteListing: (listingId: string) => Promise<void>;
  hostReservations: () => Promise<HostReservation[]>;
  uploadPhoto: (kind: PhotoKind, file: File) => Promise<string>;
  setProfilePhoto: (file: File | null) => Promise<void>;
  setListingPhotos: (listingId: string, images: string[]) => Promise<void>;
  findListing: (listingId: string) => PetListing | undefined;
  addPet: (pet: Omit<StoredPet, "id">) => Promise<StoredPet>;
  updatePet: (petId: string, pet: Partial<Omit<StoredPet, "id">>) => Promise<void>;
  removePet: (petId: string) => Promise<void>;
  ensureConversation: (listingId: string) => Promise<string>;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  markConversationRead: (conversationId: string) => void;
  toggleBlockConversation: (conversationId: string) => Promise<void>;
  scheduleMeetGreet: (
    input: Omit<StoredMeetGreet, "id" | "createdAt" | "status">,
  ) => Promise<StoredMeetGreet>;
  cancelMeetGreet: (meetGreetId: string) => Promise<void>;
  addReview: (
    listingId: string,
    review: Omit<StoredReview, "id" | "createdAt" | "listingId">,
  ) => Promise<void>;
}

const EMPTY_STATE: DemoState = {
  favorites: [],
  trips: [],
  listings: [],
  blocks: [],
  pets: [],
  conversations: [],
  meetGreets: [],
  userReviews: [],
};

const DemoContext = createContext<DemoContextValue | null>(null);

function newId(prefix: string) {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${random}`;
}

type AuthMode = "server" | "supabase" | "local";
const runtime: {
  mode: AuthMode;
  session: SupabaseSession | null;
  state: DemoState;
} = { mode: "local", session: null, state: EMPTY_STATE };

let migrationInFlight: Promise<void> | null = null;

const LOCAL_KEY = "hospedapet-demo-v1";
const LEGACY_LOCAL_KEY = "colo-demo-v1";

interface LocalSnapshot {
  favorites: string[];
  trips: StoredTrip[];
  ownListings: PetListing[];
  pets: StoredPet[];
  conversations: StoredConversation[];
  meetGreets: StoredMeetGreet[];
  userReviews: StoredReview[];
}

function loadLocal(): LocalSnapshot | null {
  try {
    const raw =
      window.localStorage.getItem(LOCAL_KEY) ??
      window.localStorage.getItem(LEGACY_LOCAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const source = (parsed.state as Record<string, unknown>) ?? parsed;
    const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
    return {
      favorites: arr<string>(source.favorites),
      trips: arr<StoredTrip>(source.trips),
      ownListings: arr<PetListing>(
        (source as { ownListings?: unknown }).ownListings ??
          (source as { listings?: unknown }).listings,
      ),
      pets: arr<StoredPet>(source.pets),
      conversations: arr<StoredConversation>(source.conversations),
      meetGreets: arr<StoredMeetGreet>(source.meetGreets),
      userReviews: arr<StoredReview>(source.userReviews),
    };
  } catch {
    return null;
  }
}

function saveLocal(snapshot: LocalSnapshot | null) {
  try {
    if (snapshot) {
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify(snapshot));
    } else {
      window.localStorage.removeItem(LOCAL_KEY);
      window.localStorage.removeItem(LEGACY_LOCAL_KEY);
    }
  } catch {
    // Sem armazenamento: segue em memória.
  }
}

async function supabaseApi<T>(path: string, init?: RequestInit): Promise<T> {
  // Renova o token antes de escrever: app aberto além da validade não
  // pode falhar com "JWT expired" no meio de uma reserva.
  const session = (await freshSession()) ?? runtime.session;
  if (!session) {
    throw new Error("Entre na sua conta para salvar no banco.");
  }
  runtime.session = session;
  const method = init?.method ?? "GET";
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  const seg = path.split("/").filter(Boolean); // ["api", resource, id?]
  const resource = seg[1];
  const id = seg[2] ? decodeURIComponent(seg[2]) : "";

  if (resource === "favorites") {
    // A intenção vem explícita no corpo: ler runtime.state aqui pegava o
    // estado anterior ao toggle (o setState otimista só sincroniza no
    // efeito), invertendo favoritar/desfavoritar no banco.
    const on = body.on === true;
    await account.setFavorite(session, body.listingId, on);
    const fresh = await fetchAccountState(session);
    return { favorites: fresh.favorites } as T;
  }
  if (resource === "trips" && method === "POST") {
    return { trip: await account.addTrip(session, body) } as T;
  }
  if (resource === "trips" && method === "DELETE") {
    const trip = runtime.state.trips.find((t) => t.id === id);
    if (trip?.paymentStatus === "pago") {
      const refund = refundQuote(trip.totalPrice * 100, trip.startDate);
      await account.cancelPaidTrip(session, id, refund.refundCents);
      return {
        trip: {
          ...trip,
          status: "cancelada",
          paymentStatus:
            refund.refundRate >= 1
              ? "reembolsado"
              : refund.refundRate > 0
                ? "parcialmente_reembolsado"
                : trip.paymentStatus,
        },
      } as T;
    }
    await account.cancelTrip(session, id);
    return {} as T;
  }
  if (resource === "trips" && method === "PATCH") {
    const trip = runtime.state.trips.find((t) => t.id === id);
    if (!trip) throw new Error("Reserva não encontrada.");
    if (body.action === "pay-simulated") {
      await account.confirmSimulatedPayment(session, id);
      return {
        trip: { ...trip, status: "confirmada", paymentStatus: "pago" },
      } as T;
    }
    if (body.action === "failover") {
      if (!trip.backupListingId) throw new Error("Sem Plano B nesta reserva.");
      return {
        trip: await account.patchTrip(session, id, {
          listingId: trip.backupListingId,
          failoverAt: new Date().toISOString(),
        }),
      } as T;
    }
    if (body.action === "report") {
      return {
        trip: await account.patchTrip(session, id, {
          reportNotes: body.reportNotes,
        }),
      } as T;
    }
    if (body.action === "checkin") {
      const checkins = [
        ...(trip.checkins ?? []),
        {
          id: newId("checkin"),
          date: new Date().toISOString(),
          water: Boolean(body.water),
          food: Boolean(body.food),
          mood: body.mood,
          note: body.note,
        },
      ];
      return { trip: await account.patchTrip(session, id, { checkins }) } as T;
    }
  }
  if (resource === "spaces") {
    await account.addListing(session, body);
    return { listing: body } as T;
  }
  if (resource === "pets" && method === "POST") {
    await account.addPet(session, body);
    return { pet: body } as T;
  }
  if (resource === "pets" && method === "PATCH") {
    await account.updatePet(session, id, body);
    return {} as T;
  }
  if (resource === "pets" && method === "DELETE") {
    await account.removePet(session, id);
    return {} as T;
  }
  if (resource === "conversations" && method === "POST" && !id) {
    const conversationId = await account.ensureConversation(
      session,
      body.listingId,
    );
    const fresh = await fetchAccountState(session);
    return {
      conversationId,
      conversation: fresh.conversations.find((c) => c.id === conversationId),
    } as T;
  }
  if (resource === "conversations" && method === "POST" && id) {
    if (body.action === "send") {
      await account.sendMessage(session, id, body.text);
    } else if (body.action === "read") {
      await account.markConversationRead(session, id);
    } else if (body.action === "block") {
      await account.setConversationBlocked(session, id, body.blocked === true);
    }
    const fresh = await fetchAccountState(session);
    return {
      conversation: fresh.conversations.find((c) => c.id === id),
    } as T;
  }
  if (resource === "meet-greets" && method === "POST") {
    await account.scheduleMeetGreet(session, body);
    return { meetGreet: body } as T;
  }
  if (resource === "meet-greets" && method === "DELETE") {
    await account.cancelMeetGreet(session, id);
    return {} as T;
  }
  if (resource === "reviews") {
    await account.addReview(session, body);
    const listing = runtime.state.listings.find((l) => l.id === body.listingId);
    return {
      review: body,
      listing: {
        id: body.listingId,
        rating: listing?.rating ?? body.rating,
        reviewCount: (listing?.reviewCount ?? 0) + 1,
      },
    } as T;
  }
  if (resource === "reports") {
    await account.reportConversation(session, body);
    return {} as T;
  }
  if (resource === "account" && method === "DELETE") {
    await account.deleteMyData(session);
    return {} as T;
  }
  throw new Error("Ação não disponível nesta versão.");
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (runtime.mode === "supabase" && runtime.session) {
    return supabaseApi<T>(path, init);
  }
  if (runtime.mode !== "server" && path !== "/api/state") {
    // Visitante (com ou sem Supabase configurado): grava local neste
    // aparelho e migra para a conta ao entrar, como o cadastro promete.
    // Visitante sem conta: devolve o eco do estado otimista; o provider
    // persiste no navegador e migra para a conta ao entrar.
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    const resource = path.split("/").filter(Boolean)[1];
    if (resource === "favorites") {
      // Eco pela intenção explícita: runtime.state ainda é o anterior.
      const current = runtime.state.favorites.filter(
        (id) => id !== body.listingId,
      );
      return {
        favorites: body.on ? [body.listingId, ...current] : current,
      } as T;
    }
    if (resource === "trips") {
      const seg = path.split("/").filter(Boolean);
      const current = runtime.state.trips.find((t) => t.id === seg[2]);
      if (current && body.action === "pay-simulated") {
        return {
          trip: { ...current, status: "confirmada", paymentStatus: "pago" },
        } as T;
      }
      if (current && body.action === "failover" && current.backupListingId) {
        return {
          trip: { ...current, listingId: current.backupListingId, failoverAt: new Date().toISOString() },
        } as T;
      }
      if (current && body.action === "report") {
        return { trip: { ...current, reportNotes: body.reportNotes } } as T;
      }
      if (current && body.action === "checkin") {
        return {
          trip: {
            ...current,
            checkins: [
              ...(current.checkins ?? []),
              { id: newId("checkin"), date: new Date().toISOString(), water: Boolean(body.water), food: Boolean(body.food), mood: body.mood, note: body.note },
            ],
          },
        } as T;
      }
      return { trip: body } as T;
    }
    if (resource === "spaces") return { listing: body } as T;
    if (resource === "pets") return { pet: body } as T;
    if (resource === "meet-greets") return { meetGreet: body } as T;
    if (resource === "reviews")
      return {
        review: body,
        listing: { id: body.listingId, rating: body.rating, reviewCount: 0 },
      } as T;
    if (resource === "conversations") {
      const id = path.split("/").filter(Boolean)[2] ?? body.id;
      const current = runtime.state.conversations.find((c) => c.id === id);
      if (current && body.action === "send") {
        return {
          conversationId: id,
          conversation: {
            ...current,
            messages: [
              ...current.messages,
              { id: newId("msg"), from: "tutor", text: body.text, at: new Date().toISOString() },
            ],
          },
        } as T;
      }
      if (current && body.action === "block") {
        return {
          conversationId: id,
          conversation: { ...current, blocked: body.blocked === true },
        } as T;
      }
      return { conversationId: id, conversation: current } as T;
    }
    return {} as T;
  }
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new Error(
      "Sem conexão agora. Confira a internet e tente de novo — nada foi perdido.",
    );
  }
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data?.error === "string"
        ? data.error
        : "Não foi possível concluir a ação.",
    );
  }

  return data as T;
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<DemoState>(EMPTY_STATE);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);
  const [authMode, setAuthMode] = useState<"server" | "supabase" | "local">("local");
  const [syncError, setSyncError] = useState<string | null>(null);

  const applyWire = useCallback((wire: WireState) => {
    setUser(wire.user);
    setState({
      favorites: wire.favorites,
      trips: wire.trips,
      listings: wire.listings,
      blocks: wire.blocks.map((block) => ({
        listingId: block.listingId,
        startDate: new Date(block.startDate),
        endDate: new Date(block.endDate),
      })),
      pets: wire.pets,
      conversations: wire.conversations,
      meetGreets: wire.meetGreets,
      userReviews: wire.userReviews,
    });
  }, []);

  const setMode = useCallback((mode: AuthMode) => {
    runtime.mode = mode;
    setAuthMode(mode);
  }, []);

  const applyAccount = useCallback(
    async (session: SupabaseSession, catalog: PetListing[]) => {
      const [profile, accountState] = await Promise.all([
        ensureProfile(session),
        fetchAccountState(session),
      ]);
      setUser(profile);
      // Registros deste aparelho que ainda não chegaram ao banco
      // (migração parcial) continuam visíveis ao lado dos da conta —
      // nunca somem da tela só porque o login funcionou.
      const local = loadLocal();
      const mergeById = <T extends { id: string }>(remote: T[], extra?: T[]) => {
        const ids = new Set(remote.map((item) => item.id));
        return [...remote, ...(extra ?? []).filter((item) => !ids.has(item.id))];
      };
      setState({
        favorites: [
          ...new Set([
            ...accountState.favorites,
            ...(local?.favorites ?? []),
          ]),
        ],
        trips: mergeById(accountState.trips, local?.trips),
        listings: mergeById(
          mergeById(accountState.myListings, catalog),
          local?.ownListings,
        ),
        blocks: accountState.blocks.map((block) => ({
          listingId: block.listingId,
          startDate: new Date(block.startDate),
          endDate: new Date(block.endDate),
        })),
        pets: mergeById(accountState.pets, local?.pets),
        conversations: mergeById(
          accountState.conversations,
          local?.conversations,
        ),
        meetGreets: mergeById(accountState.meetGreets, local?.meetGreets),
        userReviews: mergeById(accountState.userReviews, local?.userReviews),
      });
    },
    [],
  );

  const migrateLocal = useCallback(
    (session: SupabaseSession, catalog?: PetListing[]) => {
      // Uma migração por vez: aberturas/cliques simultâneos não
      // duplicam mensagens nem disputam a cópia local.
      migrationInFlight ??= migrateLocalOnce(session, catalog).finally(() => {
        migrationInFlight = null;
      });
      return migrationInFlight;
    },
    [],
  );

  const migrateLocalOnce = useCallback(
    async (session: SupabaseSession, catalog?: PetListing[]) => {
    const local = loadLocal();
    if (!local) return;
    const catalogIds = new Set(
      (catalog ?? runtime.state.listings).map((l) => l.id),
    );
    // Só remove do aparelho o que realmente chegou ao banco. O que
    // falhar continua salvo localmente para tentar de novo no próximo
    // login — nunca apagar a única cópia em silêncio.
    const remaining: LocalSnapshot = {
      favorites: [],
      trips: [],
      ownListings: [],
      pets: [],
      conversations: [],
      meetGreets: [],
      userReviews: [],
    };
    let failures = 0;
    const attempt = async (run: () => Promise<unknown>, keep: () => void) => {
      try {
        await run();
      } catch {
        failures += 1;
        keep();
      }
    };
    for (const listing of local.ownListings) {
      if (!catalogIds.has(listing.id)) {
        await attempt(
          () => account.addListing(session, listing),
          () => remaining.ownListings.push(listing),
        );
      }
    }
    for (const pet of local.pets) {
      await attempt(
        () => account.addPet(session, pet),
        () => remaining.pets.push(pet),
      );
    }
    for (const listingId of local.favorites) {
      await attempt(
        () => account.setFavorite(session, listingId, true),
        () => remaining.favorites.push(listingId),
      );
    }
    for (const trip of local.trips) {
      await attempt(
        () => account.addTrip(session, trip),
        () => remaining.trips.push(trip),
      );
    }
    for (const meetGreet of local.meetGreets) {
      await attempt(
        () => account.scheduleMeetGreet(session, meetGreet),
        () => remaining.meetGreets.push(meetGreet),
      );
    }
    for (const review of local.userReviews) {
      await attempt(
        () => account.addReview(session, review),
        () => remaining.userReviews.push(review),
      );
    }
    for (const conversation of local.conversations) {
      const id = await account
        .ensureConversation(session, conversation.listingId)
        .catch(() => null);
      if (!id) {
        failures += 1;
        remaining.conversations.push(conversation);
        continue;
      }
      // Só as mensagens que falharam ficam no aparelho: reenviar as
      // que já chegaram duplicaria a conversa no banco.
      const unsent: ChatMessage[] = [];
      for (const message of conversation.messages) {
        if (message.from === "tutor") {
          await account.sendMessage(session, id, message.text).catch(() => {
            unsent.push(message);
          });
        }
      }
      if (unsent.length > 0) {
        failures += 1;
        remaining.conversations.push({ ...conversation, messages: unsent });
      }
    }
    const hasRemaining =
      remaining.favorites.length +
        remaining.trips.length +
        remaining.ownListings.length +
        remaining.pets.length +
        remaining.conversations.length +
        remaining.meetGreets.length +
        remaining.userReviews.length >
      0;
    saveLocal(hasRemaining ? remaining : null);
    if (failures > 0) {
      setSyncError(
        "Alguns registros deste aparelho ainda não foram para o banco. Eles continuam salvos aqui e serão tentados de novo ao entrar.",
      );
      toast.error(
        "Alguns registros locais não sincronizaram e foram mantidos neste aparelho.",
      );
    }
    },
    [],
  );

  const refresh = useCallback(async () => {
    // 1) Servidor próprio (dev/produção com Prisma): caminho original.
    // Com Supabase configurado (Space/APK) não há servidor: pular a
    // sonda evita uma requisição morta a cada abertura.
    if (!supabaseConfig()) try {
      const response = await fetch("/api/state", { cache: "no-store" });
      if (response.ok) {
        const wire = (await response.json()) as WireState;
        if (wire.listings.length > 0) {
          setMode("server");
          runtime.session = null;
          applyWire(wire);
          setReady(true);
          return;
        }
      }
    } catch {
      // Sem servidor: segue para Supabase/local abaixo.
    }

    const catalogResult = await fetchSupabaseCatalog().catch(() => null);
    const catalog =
      catalogResult ?? (await fetchCatalogFallback().catch(() => null)) ?? [];
    if (supabaseConfig() && !catalogResult) {
      setSyncError(
        "Sem conexão com o banco agora — mostrando a cópia local. Seus registros da conta não foram apagados.",
      );
    } else {
      setSyncError(null);
    }

    // 2) Supabase configurado: catálogo do banco + conta/escrita reais.
    if (supabaseConfig()) {
      setMode("supabase");
      const session = await freshSession();
      runtime.session = session;
      if (session) {
        try {
          // Registros locais que não migraram antes tentam de novo a
          // cada abertura com sessão — sem precisar sair e entrar.
          await migrateLocal(session, catalog);
          await applyAccount(session, catalog);
          setReady(true);
          return;
        } catch {
          // Não derruba a sessão nem finge conta vazia: mantém o usuário
          // reconhecido, mostra a cópia local e avisa que a leitura falhou.
          setSyncError(
            "Sua conta foi reconhecida, mas não consegui ler seus registros do banco agora. Nada foi apagado — toque em tentar de novo.",
          );
          const local = loadLocal();
          setUser((previous) =>
            previous ?? {
              id: session.userId,
              name: session.email?.split("@")[0] ?? "Tutor",
              email: session.email,
              phone: null,
              isGuest: false,
              image: null,
            },
          );
          setState({
            favorites: local?.favorites ?? [],
            trips: local?.trips ?? [],
            listings: [
              ...(local?.ownListings ?? []).filter(
                (own) => !catalog.some((item) => item.id === own.id),
              ),
              ...catalog,
            ],
            blocks: [],
            pets: local?.pets ?? [],
            conversations: local?.conversations ?? [],
            meetGreets: local?.meetGreets ?? [],
            userReviews: local?.userReviews ?? [],
          });
          setReady(true);
          return;
        }
      }
      // Visitante: catálogo do banco, dados dele no navegador.
      const local = loadLocal();
      setUser(null);
      setState({
        favorites: local?.favorites ?? [],
        trips: local?.trips ?? [],
        listings: [
          ...(local?.ownListings ?? []).filter(
            (own) => !catalog.some((item) => item.id === own.id),
          ),
          ...catalog,
        ],
        blocks: [],
        pets: local?.pets ?? [],
        conversations: local?.conversations ?? [],
        meetGreets: local?.meetGreets ?? [],
        userReviews: local?.userReviews ?? [],
      });
      setReady(true);
      return;
    }

    // 3) Sem servidor e sem Supabase: demo local.
    setMode("local");
    const local = loadLocal();
    setUser(null);
    setState({
      favorites: local?.favorites ?? [],
      trips: local?.trips ?? [],
      listings: local?.ownListings ?? [],
      blocks: [],
      pets: local?.pets ?? [],
      conversations: local?.conversations ?? [],
      meetGreets: local?.meetGreets ?? [],
      userReviews: local?.userReviews ?? [],
    });
    setReady(true);
  }, [applyAccount, applyWire, migrateLocal, setMode]);

  useEffect(() => {
    // Carrega o estado da conta após montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  // Mantém o runtime e a persistência local em sincronia.
  useEffect(() => {
    runtime.state = state;
    if (!ready || runtime.session) return;
    if (runtime.mode === "server") return;
    saveLocal({
      favorites: state.favorites,
      trips: state.trips,
      ownListings: state.listings.filter((listing) =>
        listing.id.startsWith("meu-espaco-"),
      ),
      pets: state.pets,
      conversations: state.conversations,
      meetGreets: state.meetGreets,
      userReviews: state.userReviews,
    });
  }, [ready, state]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const session = await supabaseSignIn(email, password);
      runtime.session = session;
      await ensureProfile(session);
      await refresh();
    },
    [refresh],
  );

  const signUp = useCallback(
    async (input: {
      name: string;
      phone?: string;
      email: string;
      password: string;
    }) => {
      const session = await supabaseSignUp(input.email, input.password);
      runtime.session = session;
      await ensureProfile(session, input.name, input.phone);
      await refresh();
    },
    [refresh],
  );

  const logout = useCallback(async () => {
    if (runtime.mode === "supabase") {
      await supabaseSignOut(runtime.session);
      runtime.session = null;
      await refresh();
      return;
    }
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Mesmo se falhar, recarrega o estado abaixo.
    }
    await refresh();
  }, [refresh]);

  const allListings = state.listings;

  const isFavorite = useCallback(
    (listingId: string) => state.favorites.includes(listingId),
    [state.favorites],
  );

  const toggleFavorite = useCallback(
    async (listingId: string) => {
      const willFavorite = !state.favorites.includes(listingId);
      const previousFavorites = state.favorites;

      setState((previous) => ({
        ...previous,
        favorites: willFavorite
          ? [listingId, ...previous.favorites.filter((id) => id !== listingId)]
          : previous.favorites.filter((id) => id !== listingId),
      }));

      try {
        const data = await api<{ favorites: string[] }>("/api/favorites", {
          method: "POST",
          body: JSON.stringify({ listingId, on: willFavorite }),
        });
        setState((previous) => ({
          ...previous,
          favorites: data.favorites,
        }));
        return willFavorite;
      } catch (error) {
        // Sem sucesso falso: reverte o otimista e avisa.
        setState((previous) => ({
          ...previous,
          favorites: previousFavorites,
        }));
        toast.error(
          error instanceof Error
            ? error.message
            : "Não foi possível atualizar os favoritos.",
        );
        void refresh();
        throw error;
      }
    },
    [refresh, state.favorites],
  );

  const addTrip = useCallback(
    async (input: Omit<StoredTrip, "id" | "createdAt">) => {
      const trip: StoredTrip = {
        ...input,
        id: newId("trip"),
        createdAt: new Date().toISOString(),
      };

      setState((previous) => ({
        ...previous,
        trips: [trip, ...previous.trips],
      }));

      try {
        const data = await api<{ trip: StoredTrip }>("/api/trips", {
          method: "POST",
          body: JSON.stringify(trip),
        });
        setState((previous) => ({
          ...previous,
          trips: previous.trips.map((item) =>
            item.id === trip.id ? data.trip : item,
          ),
        }));
        return data.trip;
      } catch (error) {
        setState((previous) => ({
          ...previous,
          trips: previous.trips.filter((item) => item.id !== trip.id),
        }));
        toast.error((error as Error).message);
        throw error;
      }
    },
    [],
  );

  const cancelTrip = useCallback(
    async (tripId: string) => {
      const removed = state.trips.find((trip) => trip.id === tripId);
      const wasPaid = removed?.paymentStatus === "pago";
      if (!wasPaid) {
        setState((previous) => ({
          ...previous,
          trips: previous.trips.filter((trip) => trip.id !== tripId),
        }));
      }
      try {
        const data = await api<{ trip?: StoredTrip }>(`/api/trips/${tripId}`, {
          method: "DELETE",
        });
        if (wasPaid) {
          const refund = removed
            ? refundQuote(removed.totalPrice * 100, removed.startDate)
            : null;
          setState((previous) => ({
            ...previous,
            trips: previous.trips.map((trip) =>
              trip.id === tripId
                ? (data.trip ?? {
                    ...trip,
                    status: "cancelada" as const,
                    paymentStatus:
                      refund && refund.refundRate >= 1
                        ? ("reembolsado" as const)
                        : refund && refund.refundRate > 0
                          ? ("parcialmente_reembolsado" as const)
                          : trip.paymentStatus,
                  })
                : trip,
            ),
          }));
        }
      } catch (error) {
        if (removed && !wasPaid) {
          setState((previous) => ({
            ...previous,
            trips: [removed, ...previous.trips],
          }));
        }
        toast.error((error as Error).message);
        throw error;
      }
    },
    [state.trips],
  );

  const payTripSimulated = useCallback(async (tripId: string) => {
    try {
      const data = await api<{ trip: StoredTrip }>(`/api/trips/${tripId}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "pay-simulated" }),
      });
      setState((previous) => ({
        ...previous,
        trips: previous.trips.map((trip) =>
          trip.id === tripId
            ? (data.trip ?? {
                ...trip,
                status: "confirmada" as const,
                paymentStatus: "pago" as const,
              })
            : trip,
        ),
      }));
    } catch (error) {
      toast.error((error as Error).message);
      throw error;
    }
  }, []);

  const reportConversation = useCallback(
    async (input: {
      conversationId: string;
      listingId?: string;
      reason: string;
      details?: string;
    }) => {
      try {
        await api("/api/reports", {
          method: "POST",
          body: JSON.stringify(input),
        });
      } catch (error) {
        toast.error((error as Error).message);
        throw error;
      }
    },
    [],
  );

  const deleteMyData = useCallback(async () => {
    if (runtime.mode === "supabase" && runtime.session) {
      await account.deleteMyData(runtime.session);
      await supabaseSignOut(runtime.session);
      runtime.session = null;
    }
    saveLocal(null);
    setState(EMPTY_STATE);
    setUser(null);
    await refresh();
  }, [refresh]);

  const failoverTrip = useCallback(
    async (tripId: string) => {
      try {
        const data = await api<{ trip: StoredTrip }>(`/api/trips/${tripId}`, {
          method: "PATCH",
          body: JSON.stringify({ action: "failover" }),
        });
        setState((previous) => ({
          ...previous,
          trips: previous.trips.map((trip) =>
            trip.id === tripId ? data.trip : trip,
          ),
        }));
        await refresh();
      } catch (error) {
        toast.error((error as Error).message);
        await refresh();
        throw error;
      }
    },
    [refresh],
  );

  const saveTripReport = useCallback(
    async (tripId: string, reportNotes: string) => {
      try {
        const data = await api<{ trip: StoredTrip }>(`/api/trips/${tripId}`, {
          method: "PATCH",
          body: JSON.stringify({ action: "report", reportNotes }),
        });
        setState((previous) => ({
          ...previous,
          trips: previous.trips.map((trip) =>
            trip.id === tripId ? data.trip : trip,
          ),
        }));
      } catch (error) {
        toast.error((error as Error).message);
        await refresh();
        throw error;
      }
    },
    [refresh],
  );

  const addTripCheckin = useCallback(
    async (
      tripId: string,
      input: { water: boolean; food: boolean; mood: TripMood; note?: string },
    ) => {
      try {
        const data = await api<{ trip: StoredTrip }>(`/api/trips/${tripId}`, {
          method: "PATCH",
          body: JSON.stringify({ action: "checkin", ...input }),
        });
        setState((previous) => ({
          ...previous,
          trips: previous.trips.map((trip) =>
            trip.id === tripId ? data.trip : trip,
          ),
        }));
      } catch (error) {
        toast.error((error as Error).message);
        await refresh();
        throw error;
      }
    },
    [refresh],
  );

  const addListing = useCallback(
    async (listing: PetListing) => {
      setState((previous) => ({
        ...previous,
        listings: [listing, ...previous.listings],
      }));

      try {
        const data = await api<{ listing: PetListing }>("/api/spaces", {
          method: "POST",
          body: JSON.stringify(listing),
        });
        setState((previous) => ({
          ...previous,
          listings: previous.listings.map((item) =>
            item.id === listing.id ? data.listing : item,
          ),
        }));
      } catch (error) {
        setState((previous) => ({
          ...previous,
          listings: previous.listings.filter((item) => item.id !== listing.id),
        }));
        toast.error((error as Error).message);
        throw error;
      }
    },
    [],
  );

  const uploadPhotoForAccount = useCallback(
    async (kind: PhotoKind, file: File) => {
      const session = runtime.session ?? (await freshSession());
      if (!session) throw new Error("Entre na sua conta para enviar fotos.");
      runtime.session = session;
      return uploadPhoto(session, kind, file);
    },
    [],
  );

  const setProfilePhoto = useCallback(
    async (file: File | null) => {
      const session = runtime.session ?? (await freshSession());
      if (!session) throw new Error("Entre na sua conta para enviar fotos.");
      runtime.session = session;
      const previous = user?.image ?? null;
      const url = file ? await uploadPhoto(session, "perfil", file) : null;
      try {
        const profile = await account.setProfileImage(session, url);
        setUser(profile);
      } catch (error) {
        if (url) await deletePhoto(session, url).catch(() => undefined);
        throw error;
      }
      if (previous && previous !== url) {
        await deletePhoto(session, previous).catch(() => undefined);
      }
    },
    [user?.image],
  );

  const setListingPhotos = useCallback(
    async (listingId: string, images: string[]) => {
      const session = runtime.session ?? (await freshSession());
      if (!session) throw new Error("Entre na sua conta para enviar fotos.");
      runtime.session = session;
      await account.updateListingImages(session, listingId, images);
      setState((previous) => ({
        ...previous,
        listings: previous.listings.map((item) =>
          item.id === listingId ? { ...item, images } : item,
        ),
      }));
    },
    [],
  );

  const myListings = useMemo(
    () =>
      state.listings.filter(
        (listing) =>
          (user && !user.isGuest && listing.host.id === user.id) ||
          // Criado neste aparelho como visitante, ainda sem dono no banco.
          (!listing.host.id && listing.id.startsWith("meu-espaco-")),
      ),
    [state.listings, user],
  );

  const updateListing = useCallback(
    async (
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
    ) => {
      const session =
        runtime.mode === "supabase"
          ? ((await freshSession()) ?? runtime.session)
          : null;
      if (session) {
        runtime.session = session;
        await account.updateListing(session, listingId, patch);
      } else if (runtime.mode === "server") {
        throw new Error(
          "Editar espaço está disponível no app com a sua conta.",
        );
      }
      // Visitante: fica neste aparelho e migra ao entrar.
      setState((previous) => ({
        ...previous,
        listings: previous.listings.map((item) =>
          item.id === listingId ? { ...item, ...patch } : item,
        ),
      }));
    },
    [],
  );

  const setListingPaused = useCallback(
    async (listingId: string, paused: boolean) => {
      const session =
        runtime.mode === "supabase"
          ? ((await freshSession()) ?? runtime.session)
          : null;
      if (session) {
        runtime.session = session;
        await account.setListingPaused(session, listingId, paused);
      } else if (runtime.mode === "server") {
        throw new Error(
          "Pausar espaço está disponível no app com a sua conta.",
        );
      }
      setState((previous) => ({
        ...previous,
        listings: previous.listings.map((item) =>
          item.id === listingId ? { ...item, paused } : item,
        ),
      }));
    },
    [],
  );

  const deleteListing = useCallback(async (listingId: string) => {
    const session =
      runtime.mode === "supabase"
        ? ((await freshSession()) ?? runtime.session)
        : null;
    if (session) {
      runtime.session = session;
      // RPC recusa com reserva futura: nada é apagado em silêncio.
      await account.deleteListing(session, listingId);
    } else if (runtime.mode === "server") {
      throw new Error(
        "Excluir espaço está disponível no app com a sua conta.",
      );
    }
    setState((previous) => ({
      ...previous,
      listings: previous.listings.filter((item) => item.id !== listingId),
      favorites: previous.favorites.filter((id) => id !== listingId),
    }));
  }, []);

  const hostReservations = useCallback(async () => {
    const session =
      runtime.mode === "supabase"
        ? ((await freshSession()) ?? runtime.session)
        : null;
    if (!session) return [];
    runtime.session = session;
    return account.hostReservations(session);
  }, []);

  const findListing = useCallback(
    (listingId: string) => allListings.find((item) => item.id === listingId),
    [allListings],
  );

  const addPet = useCallback(
    async (input: Omit<StoredPet, "id">) => {
      const pet: StoredPet = { ...input, id: newId("pet") };

      setState((previous) => ({
        ...previous,
        pets: [...previous.pets, pet],
      }));

      try {
        const data = await api<{ pet: StoredPet }>("/api/pets", {
          method: "POST",
          body: JSON.stringify(pet),
        });
        setState((previous) => ({
          ...previous,
          pets: previous.pets.map((item) =>
            item.id === pet.id ? data.pet : item,
          ),
        }));
        return data.pet;
      } catch (error) {
        setState((previous) => ({
          ...previous,
          pets: previous.pets.filter((item) => item.id !== pet.id),
        }));
        toast.error((error as Error).message);
        throw error;
      }
    },
    [],
  );

  const updatePet = useCallback(
    async (petId: string, input: Partial<Omit<StoredPet, "id">>) => {
      const before = state.pets.find((pet) => pet.id === petId);
      setState((previous) => ({
        ...previous,
        pets: previous.pets.map((pet) =>
          pet.id === petId ? { ...pet, ...input } : pet,
        ),
      }));
      try {
        await api(`/api/pets/${petId}`, {
          method: "PATCH",
          body: JSON.stringify(input),
        });
      } catch (error) {
        if (before) {
          setState((previous) => ({
            ...previous,
            pets: previous.pets.map((pet) => (pet.id === petId ? before : pet)),
          }));
        }
        toast.error((error as Error).message);
        throw error;
      }
    },
    [state.pets],
  );

  const removePet = useCallback(
    async (petId: string) => {
      const removed = state.pets.find((pet) => pet.id === petId);
      setState((previous) => ({
        ...previous,
        pets: previous.pets.filter((pet) => pet.id !== petId),
      }));
      try {
        await api(`/api/pets/${petId}`, { method: "DELETE" });
      } catch (error) {
        if (removed) {
          setState((previous) => ({
            ...previous,
            pets: [...previous.pets, removed],
          }));
        }
        toast.error((error as Error).message);
        throw error;
      }
    },
    [state.pets],
  );

  const ensureConversation = useCallback(
    async (listingId: string) => {
      const listing = state.listings.find((item) => item.id === listingId);
      const isOwnListing = Boolean(
        user && listing && listing.host.name === user.name,
      );
      const existing = state.conversations.find(
        (item) =>
          item.listingId === listingId &&
          (isOwnListing || item.hostName === listing?.host.name),
      );

      if (existing) {
        return existing.id;
      }

      const conversationId = newId("conv");
      const conversation: StoredConversation = {
        id: conversationId,
        listingId,
        hostName: listing?.host.name ?? "Anfitrião",
        messages: [],
        unread: 0,
      };

      setState((previous) => ({
        ...previous,
        conversations: [conversation, ...previous.conversations],
      }));

      try {
        const data = await api<{
          conversationId: string;
          conversation?: StoredConversation;
        }>("/api/conversations", {
          method: "POST",
          body: JSON.stringify({ id: conversationId, listingId }),
        });
        // Navega só com o id real do banco: o temporário viraria
        // "Conversa não encontrada" quando o estado trocasse o id.
        const realId = data.conversationId || conversationId;
        setState((previous) => ({
          ...previous,
          conversations: previous.conversations.map((item) =>
            item.id === conversationId
              ? (data.conversation ?? { ...item, id: realId })
              : item,
          ),
        }));
        return realId;
      } catch (error) {
        toast.error((error as Error).message);
        setState((previous) => ({
          ...previous,
          conversations: previous.conversations.filter(
            (item) => item.id !== conversationId,
          ),
        }));
        throw error;
      }
    },
    [state.conversations, state.listings, user],
  );

  const sendMessage = useCallback(
    async (conversationId: string, text: string) => {
      const clean = text.trim();

      if (!clean) {
        return;
      }

      const message: ChatMessage = {
        id: newId("msg"),
        from: "tutor",
        text: clean,
        at: new Date().toISOString(),
      };

      setState((previous) => ({
        ...previous,
        conversations: previous.conversations.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [...conversation.messages, message],
              }
            : conversation,
        ),
      }));

      try {
        const data = await api<{ conversation: StoredConversation }>(
          `/api/conversations/${conversationId}`,
          {
            method: "POST",
            body: JSON.stringify({ action: "send", text: clean }),
          },
        );
        if (data.conversation) {
          setState((previous) => ({
            ...previous,
            conversations: previous.conversations.map((conversation) =>
              conversation.id === conversationId
                ? data.conversation
                : conversation,
            ),
          }));
        }
      } catch (error) {
        setState((previous) => ({
          ...previous,
          conversations: previous.conversations.map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  messages: conversation.messages.filter(
                    (item) => item.id !== message.id,
                  ),
                }
              : conversation,
          ),
        }));
        toast.error((error as Error).message);
        throw error;
      }
    },
    [],
  );

  const markConversationRead = useCallback(
    (conversationId: string) => {
      const target = state.conversations.find(
        (conversation) => conversation.id === conversationId,
      );

      if (!target || target.unread === 0) {
        return;
      }

      setState((previous) => ({
        ...previous,
        conversations: previous.conversations.map((conversation) =>
          conversation.id === conversationId
            ? { ...conversation, unread: 0 }
            : conversation,
        ),
      }));

      void api(`/api/conversations/${conversationId}`, {
        method: "POST",
        body: JSON.stringify({ action: "read" }),
      }).catch(() => undefined);
    },
    [state.conversations],
  );

  const toggleBlockConversation = useCallback(
    async (conversationId: string) => {
      const current = state.conversations.find(
        (conversation) => conversation.id === conversationId,
      );
      const blocked = !current?.blocked;
      setState((previous) => ({
        ...previous,
        conversations: previous.conversations.map((conversation) =>
          conversation.id === conversationId
            ? { ...conversation, blocked }
            : conversation,
        ),
      }));
      try {
        const data = await api<{ conversation: StoredConversation }>(
          `/api/conversations/${conversationId}`,
          {
            method: "POST",
            body: JSON.stringify({ action: "block", blocked }),
          },
        );
        if (data.conversation) {
          setState((previous) => ({
            ...previous,
            conversations: previous.conversations.map((conversation) =>
              conversation.id === conversationId
                ? data.conversation
                : conversation,
            ),
          }));
        }
      } catch (error) {
        setState((previous) => ({
          ...previous,
          conversations: previous.conversations.map((conversation) =>
            conversation.id === conversationId
              ? { ...conversation, blocked: !blocked }
              : conversation,
          ),
        }));
        toast.error((error as Error).message);
        throw error;
      }
    },
    [state.conversations],
  );

  const scheduleMeetGreet = useCallback(
    async (input: Omit<StoredMeetGreet, "id" | "createdAt" | "status">) => {
      const meetGreet: StoredMeetGreet = {
        ...input,
        id: newId("mg"),
        status: "confirmado",
        createdAt: new Date().toISOString(),
      };

      setState((previous) => ({
        ...previous,
        meetGreets: [meetGreet, ...previous.meetGreets],
      }));

      try {
        const data = await api<{ meetGreet: StoredMeetGreet }>("/api/meet-greets", {
          method: "POST",
          body: JSON.stringify(meetGreet),
        });
        setState((previous) => ({
          ...previous,
          meetGreets: previous.meetGreets.map((item) =>
            item.id === meetGreet.id ? data.meetGreet : item,
          ),
        }));
        return data.meetGreet;
      } catch (error) {
        setState((previous) => ({
          ...previous,
          meetGreets: previous.meetGreets.filter(
            (item) => item.id !== meetGreet.id,
          ),
        }));
        toast.error((error as Error).message);
        throw error;
      }
    },
    [],
  );

  const cancelMeetGreet = useCallback(
    async (meetGreetId: string) => {
      const removed = state.meetGreets.find((item) => item.id === meetGreetId);
      setState((previous) => ({
        ...previous,
        meetGreets: previous.meetGreets.filter(
          (item) => item.id !== meetGreetId,
        ),
      }));
      try {
        await api(`/api/meet-greets/${meetGreetId}`, { method: "DELETE" });
      } catch (error) {
        if (removed) {
          setState((previous) => ({
            ...previous,
            meetGreets: [removed, ...previous.meetGreets],
          }));
        }
        toast.error((error as Error).message);
        throw error;
      }
    },
    [state.meetGreets],
  );

  const addReview = useCallback(
    async (
      listingId: string,
      input: Omit<StoredReview, "id" | "createdAt" | "listingId">,
    ) => {
      const review: StoredReview = {
        ...input,
        listingId,
        id: newId("rev"),
        createdAt: new Date().toISOString(),
      };

      setState((previous) => ({
        ...previous,
        userReviews: [review, ...previous.userReviews],
      }));

      try {
        const data = await api<{
          review: StoredReview;
          listing: { id: string; rating: number; reviewCount: number };
        }>("/api/reviews", {
          method: "POST",
          body: JSON.stringify(review),
        });
        setState((previous) => ({
          ...previous,
          userReviews: previous.userReviews.map((item) =>
            item.id === review.id ? data.review : item,
          ),
          listings: previous.listings.map((listing) =>
            listing.id === data.listing.id
              ? {
                  ...listing,
                  rating: data.listing.rating,
                  reviewCount: data.listing.reviewCount,
                }
              : listing,
          ),
        }));
      } catch (error) {
        setState((previous) => ({
          ...previous,
          userReviews: previous.userReviews.filter(
            (item) => item.id !== review.id,
          ),
        }));
        toast.error((error as Error).message);
        throw error;
      }
    },
    [],
  );

  const blocks = useMemo<DateBlock[]>(() => {
    const tripBlocks = state.trips.map((trip) => ({
      listingId: trip.listingId,
      startDate: new Date(trip.startDate),
      endDate: new Date(trip.endDate),
    }));

    return [...state.blocks, ...tripBlocks];
  }, [state.blocks, state.trips]);

  const value = useMemo<DemoContextValue>(
    () => ({
      ready,
      user,
      favorites: state.favorites,
      trips: state.trips,
      allListings,
      blocks,
      pets: state.pets,
      conversations: state.conversations,
      meetGreets: state.meetGreets,
      userReviews: state.userReviews,
      refresh,
      authMode,
      signIn,
      signUp,
      logout,
      isFavorite,
      toggleFavorite,
      addTrip,
      cancelTrip,
      payTripSimulated,
      reportConversation,
      deleteMyData,
      failoverTrip,
      saveTripReport,
      addTripCheckin,
      addListing,
      myListings,
      updateListing,
      setListingPaused,
      deleteListing,
      hostReservations,
      uploadPhoto: uploadPhotoForAccount,
      setProfilePhoto,
      setListingPhotos,
      findListing,
      addPet,
      updatePet,
      removePet,
      ensureConversation,
      sendMessage,
      markConversationRead,
      toggleBlockConversation,
      scheduleMeetGreet,
      cancelMeetGreet,
      addReview,
    }),
    [
      ready,
      user,
      state.favorites,
      state.trips,
      state.pets,
      state.conversations,
      state.meetGreets,
      state.userReviews,
      allListings,
      blocks,
      refresh,
      authMode,
      signIn,
      signUp,
      logout,
      isFavorite,
      toggleFavorite,
      addTrip,
      cancelTrip,
      payTripSimulated,
      reportConversation,
      deleteMyData,
      failoverTrip,
      saveTripReport,
      addTripCheckin,
      addListing,
      myListings,
      updateListing,
      setListingPaused,
      deleteListing,
      hostReservations,
      uploadPhotoForAccount,
      setProfilePhoto,
      setListingPhotos,
      findListing,
      addPet,
      updatePet,
      removePet,
      ensureConversation,
      sendMessage,
      markConversationRead,
      toggleBlockConversation,
      scheduleMeetGreet,
      cancelMeetGreet,
      addReview,
    ],
  );

  return (
    <DemoContext.Provider value={value}>
      {syncError ? (
        <div
          role="alert"
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            padding: "84px 16px 10px",
            background: "#fff3cd",
            color: "#664d03",
            fontSize: 14,
            textAlign: "center",
          }}
        >
          <span>{syncError}</span>
          <button
            type="button"
            onClick={() => void refresh()}
            style={{
              border: "1px solid #664d03",
              borderRadius: 999,
              padding: "4px 12px",
              fontWeight: 600,
              cursor: "pointer",
              background: "transparent",
              color: "inherit",
            }}
          >
            Tentar de novo
          </button>
        </div>
      ) : null}
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);

  if (!context) {
    throw new Error("useDemo must be used inside DemoProvider");
  }

  return context;
}

/** True when a listing has no confirmed stay or trip on those dates. */
export function isListingFree(
  listingId: string,
  start: Date,
  end: Date,
  blocks: DateBlock[],
) {
  return !blocks.some(
    (block) =>
      block.listingId === listingId &&
      datesOverlap(start, end, block.startDate, block.endDate),
  );
}
