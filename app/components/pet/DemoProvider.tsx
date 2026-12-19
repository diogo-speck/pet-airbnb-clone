"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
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
import { fetchSupabaseCatalog } from "@/lib/supabase-catalog";

import type { DateBlock, PetListing } from "./data";
import { datesOverlap } from "./format";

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
  logout: () => Promise<void>;
  isFavorite: (listingId: string) => boolean;
  toggleFavorite: (listingId: string) => boolean;
  addTrip: (trip: Omit<StoredTrip, "id" | "createdAt">) => StoredTrip;
  cancelTrip: (tripId: string) => void;
  failoverTrip: (tripId: string) => Promise<void>;
  saveTripReport: (tripId: string, reportNotes: string) => Promise<void>;
  addTripCheckin: (
    tripId: string,
    input: { water: boolean; food: boolean; mood: TripMood; note?: string },
  ) => Promise<void>;
  addListing: (listing: PetListing) => void;
  findListing: (listingId: string) => PetListing | undefined;
  addPet: (pet: Omit<StoredPet, "id">) => StoredPet;
  updatePet: (petId: string, pet: Partial<Omit<StoredPet, "id">>) => void;
  removePet: (petId: string) => void;
  ensureConversation: (listingId: string) => string;
  sendMessage: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;
  toggleBlockConversation: (conversationId: string) => void;
  scheduleMeetGreet: (
    input: Omit<StoredMeetGreet, "id" | "createdAt" | "status">,
  ) => StoredMeetGreet;
  cancelMeetGreet: (meetGreetId: string) => void;
  addReview: (
    listingId: string,
    review: Omit<StoredReview, "id" | "createdAt" | "listingId">,
  ) => void;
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

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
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
  const [state, setState] = useState<DemoState>(EMPTY_STATE);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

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

  const refresh = useCallback(async () => {
    let serverListings = 0;

    try {
      const wire = await api<WireState>("/api/state", { cache: "no-store" });
      serverListings = wire.listings.length;
      applyWire(wire);
    } catch {
      // Sem servidor (ex.: versão estática): catálogo vem do Supabase
      // abaixo e o restante segue local.
    }

    if (serverListings === 0) {
      // Catálogo real do Supabase via chave pública + RLS de leitura.
      // Se não estiver configurado ou a API falhar, mantém o fallback.
      const catalog = await fetchSupabaseCatalog().catch(() => null);

      if (catalog && catalog.length > 0) {
        setState((previous) => ({ ...previous, listings: catalog }));
      }
    }

    setReady(true);
  }, [applyWire]);

  useEffect(() => {
    // Loads the account state from the server after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {
      // Even if the request fails, reload the state below.
    }
    await refresh();
  }, [refresh]);

  const allListings = state.listings;

  const isFavorite = useCallback(
    (listingId: string) => state.favorites.includes(listingId),
    [state.favorites],
  );

  const toggleFavorite = useCallback(
    (listingId: string) => {
      const willFavorite = !state.favorites.includes(listingId);

      setState((previous) => ({
        ...previous,
        favorites: willFavorite
          ? [listingId, ...previous.favorites.filter((id) => id !== listingId)]
          : previous.favorites.filter((id) => id !== listingId),
      }));

      void api<{ favorites: string[] }>("/api/favorites", {
        method: "POST",
        body: JSON.stringify({ listingId }),
      })
        .then((data) =>
          setState((previous) => ({
            ...previous,
            favorites: data.favorites,
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          void refresh();
        });

      return willFavorite;
    },
    [refresh, state.favorites],
  );

  const addTrip = useCallback(
    (input: Omit<StoredTrip, "id" | "createdAt">) => {
      const trip: StoredTrip = {
        ...input,
        id: newId("trip"),
        createdAt: new Date().toISOString(),
      };

      setState((previous) => ({
        ...previous,
        trips: [trip, ...previous.trips],
      }));

      void api<{ trip: StoredTrip }>("/api/trips", {
        method: "POST",
        body: JSON.stringify(trip),
      })
        .then((data) =>
          setState((previous) => ({
            ...previous,
            trips: previous.trips.map((item) =>
              item.id === trip.id ? data.trip : item,
            ),
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          void refresh();
        });

      return trip;
    },
    [refresh],
  );

  const cancelTrip = useCallback(
    (tripId: string) => {
      setState((previous) => ({
        ...previous,
        trips: previous.trips.filter((trip) => trip.id !== tripId),
      }));

      void api(`/api/trips/${tripId}`, { method: "DELETE" }).catch(
        (error: Error) => {
          toast.error(error.message);
          void refresh();
        },
      );
    },
    [refresh],
  );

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
      }
    },
    [refresh],
  );

  const addListing = useCallback(
    (listing: PetListing) => {
      setState((previous) => ({
        ...previous,
        listings: [listing, ...previous.listings],
      }));

      void api<{ listing: PetListing }>("/api/spaces", {
        method: "POST",
        body: JSON.stringify(listing),
      })
        .then((data) =>
          setState((previous) => ({
            ...previous,
            listings: previous.listings.map((item) =>
              item.id === listing.id ? data.listing : item,
            ),
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          void refresh();
        });
    },
    [refresh],
  );

  const findListing = useCallback(
    (listingId: string) => allListings.find((item) => item.id === listingId),
    [allListings],
  );

  const addPet = useCallback(
    (input: Omit<StoredPet, "id">) => {
      const pet: StoredPet = { ...input, id: newId("pet") };

      setState((previous) => ({
        ...previous,
        pets: [...previous.pets, pet],
      }));

      void api<{ pet: StoredPet }>("/api/pets", {
        method: "POST",
        body: JSON.stringify(pet),
      })
        .then((data) =>
          setState((previous) => ({
            ...previous,
            pets: previous.pets.map((item) =>
              item.id === pet.id ? data.pet : item,
            ),
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          void refresh();
        });

      return pet;
    },
    [refresh],
  );

  const updatePet = useCallback(
    (petId: string, input: Partial<Omit<StoredPet, "id">>) => {
      setState((previous) => ({
        ...previous,
        pets: previous.pets.map((pet) =>
          pet.id === petId ? { ...pet, ...input } : pet,
        ),
      }));

      void api(`/api/pets/${petId}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }).catch((error: Error) => {
        toast.error(error.message);
        void refresh();
      });
    },
    [refresh],
  );

  const removePet = useCallback(
    (petId: string) => {
      setState((previous) => ({
        ...previous,
        pets: previous.pets.filter((pet) => pet.id !== petId),
      }));

      void api(`/api/pets/${petId}`, { method: "DELETE" }).catch(
        (error: Error) => {
          toast.error(error.message);
          void refresh();
        },
      );
    },
    [refresh],
  );

  const ensureConversation = useCallback(
    (listingId: string) => {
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

      void api<{ conversationId: string; conversation?: StoredConversation }>(
        "/api/conversations",
        {
          method: "POST",
          body: JSON.stringify({ id: conversationId, listingId }),
        },
      )
        .then((data) =>
          setState((previous) => ({
            ...previous,
            conversations: previous.conversations.map((item) =>
              item.id === conversationId
                ? (data.conversation ?? { ...item, id: data.conversationId })
                : item,
            ),
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          setState((previous) => ({
            ...previous,
            conversations: previous.conversations.filter(
              (item) => item.id !== conversationId,
            ),
          }));
        });

      return conversationId;
    },
    [state.conversations, state.listings, user],
  );

  const sendMessage = useCallback(
    (conversationId: string, text: string) => {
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

      void api<{ conversation: StoredConversation }>(
        `/api/conversations/${conversationId}`,
        {
          method: "POST",
          body: JSON.stringify({ action: "send", text: clean }),
        },
      )
        .then((data) =>
          setState((previous) => ({
            ...previous,
            conversations: previous.conversations.map((conversation) =>
              conversation.id === conversationId
                ? data.conversation
                : conversation,
            ),
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          void refresh();
        });
    },
    [refresh],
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
    (conversationId: string) => {
      setState((previous) => ({
        ...previous,
        conversations: previous.conversations.map((conversation) =>
          conversation.id === conversationId
            ? { ...conversation, blocked: !conversation.blocked }
            : conversation,
        ),
      }));

      void api<{ conversation: StoredConversation }>(
        `/api/conversations/${conversationId}`,
        {
          method: "POST",
          body: JSON.stringify({ action: "block" }),
        },
      )
        .then((data) =>
          setState((previous) => ({
            ...previous,
            conversations: previous.conversations.map((conversation) =>
              conversation.id === conversationId
                ? data.conversation
                : conversation,
            ),
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          void refresh();
        });
    },
    [refresh],
  );

  const scheduleMeetGreet = useCallback(
    (input: Omit<StoredMeetGreet, "id" | "createdAt" | "status">) => {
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

      void api<{ meetGreet: StoredMeetGreet }>("/api/meet-greets", {
        method: "POST",
        body: JSON.stringify(meetGreet),
      })
        .then((data) =>
          setState((previous) => ({
            ...previous,
            meetGreets: previous.meetGreets.map((item) =>
              item.id === meetGreet.id ? data.meetGreet : item,
            ),
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          void refresh();
        });

      return meetGreet;
    },
    [refresh],
  );

  const cancelMeetGreet = useCallback(
    (meetGreetId: string) => {
      setState((previous) => ({
        ...previous,
        meetGreets: previous.meetGreets.filter(
          (item) => item.id !== meetGreetId,
        ),
      }));

      void api(`/api/meet-greets/${meetGreetId}`, {
        method: "DELETE",
      }).catch((error: Error) => {
        toast.error(error.message);
        void refresh();
      });
    },
    [refresh],
  );

  const addReview = useCallback(
    (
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

      void api<{
        review: StoredReview;
        listing: { id: string; rating: number; reviewCount: number };
      }>("/api/reviews", {
        method: "POST",
        body: JSON.stringify(review),
      })
        .then((data) =>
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
          })),
        )
        .catch((error: Error) => {
          toast.error(error.message);
          void refresh();
        });
    },
    [refresh],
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
      logout,
      isFavorite,
      toggleFavorite,
      addTrip,
      cancelTrip,
      failoverTrip,
      saveTripReport,
      addTripCheckin,
      addListing,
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
      logout,
      isFavorite,
      toggleFavorite,
      addTrip,
      cancelTrip,
      failoverTrip,
      saveTripReport,
      addTripCheckin,
      addListing,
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

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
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
