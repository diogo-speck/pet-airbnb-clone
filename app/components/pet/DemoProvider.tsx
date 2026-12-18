"use client";

import { addDays } from "date-fns";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  PET_LISTINGS,
  getStaticBlocks,
  stayTotal,
  type DateBlock,
  type PetListing,
  type PetSizeId,
  type ServiceId,
  type SpeciesId,
} from "./data";
import { datesOverlap } from "./format";

export interface StoredTrip {
  id: string;
  listingId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  pets: number;
  nights: number;
  createdAt: string;
  demo?: boolean;
  service?: ServiceId;
  payment?: "pix" | "cartao";
  petIds?: string[];
}

export interface StoredPet {
  id: string;
  name: string;
  species: SpeciesId;
  size: PetSizeId;
  age: string;
  breed?: string;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  from: "tutor" | "host";
  text: string;
  at: string;
}

export interface StoredConversation {
  id: string;
  listingId: string;
  hostName: string;
  messages: ChatMessage[];
  unread: number;
  blocked?: boolean;
}

export interface StoredMeetGreet {
  id: string;
  listingId: string;
  date: string;
  time: string;
  note: string;
  status: "pendente" | "confirmado" | "cancelado";
  createdAt: string;
}

export interface StoredReview {
  id: string;
  listingId: string;
  author: string;
  pet: string;
  rating: number;
  date: string;
  text: string;
  createdAt: string;
}

interface DemoState {
  favorites: string[];
  trips: StoredTrip[];
  customListings: PetListing[];
  pets: StoredPet[];
  conversations: StoredConversation[];
  meetGreets: StoredMeetGreet[];
  userReviews: StoredReview[];
}

interface DemoContextValue {
  ready: boolean;
  favorites: string[];
  trips: StoredTrip[];
  allListings: PetListing[];
  blocks: DateBlock[];
  pets: StoredPet[];
  conversations: StoredConversation[];
  meetGreets: StoredMeetGreet[];
  userReviews: StoredReview[];
  isFavorite: (listingId: string) => boolean;
  toggleFavorite: (listingId: string) => boolean;
  addTrip: (trip: Omit<StoredTrip, "id" | "createdAt">) => StoredTrip;
  cancelTrip: (tripId: string) => void;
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

const STORAGE_KEY = "colo-demo-v1";

const EMPTY_STATE: DemoState = {
  favorites: [],
  trips: [],
  customListings: [],
  pets: [],
  conversations: [],
  meetGreets: [],
  userReviews: [],
};

const DemoContext = createContext<DemoContextValue | null>(null);

const HOST_REPLIES = [
  "Oi! Que bom falar com você. Pode me contar um pouco da rotina do seu pet?",
  "Claro, sem problema! Eu mando fotos e recadinhos todos os dias.",
  "Consigo sim. O ideal é marcarmos um Meet & Greet antes, sem custo, para todos ficarem à vontade.",
  "Perfeito! Assim que você confirmar as datas, eu bloqueio a agenda e já organizo o cantinho dele.",
];

function createSeedState(): DemoState {
  const base = new Date();
  base.setHours(12, 0, 0, 0);

  const start = addDays(base, 18);
  const end = addDays(base, 21);
  const nights = 3;
  const now = new Date();

  return {
    favorites: ["refugio-gatos-pinheiros", "casa-praia-florianopolis"],
    trips: [
      {
        id: "demo-floripa",
        listingId: "casa-praia-florianopolis",
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        totalPrice: stayTotal(189, nights).total,
        pets: 1,
        nights,
        service: "hospedagem",
        createdAt: now.toISOString(),
        demo: true,
      },
    ],
    customListings: [],
    pets: [
      {
        id: "pet-luna",
        name: "Luna",
        species: "gatos",
        size: "pequeno",
        age: "4 anos",
        breed: "SRD",
        notes:
          "Gata calma e curiosa. Toma remédio para a tireoide às 8h e adora um arranhador perto da janela.",
      },
    ],
    conversations: [
      {
        id: "conv-casa-vila-madalena",
        listingId: "casa-vila-madalena",
        hostName: "Marina Costa",
        unread: 1,
        messages: [
          {
            id: "seed-msg-1",
            from: "tutor",
            text: "Oi, Marina! A Luna é bem calminha e passa o dia no sofá. Você consegue aplicar o remédio dela às 8h?",
            at: addDays(now, -1).toISOString(),
          },
          {
            id: "seed-msg-2",
            from: "host",
            text: "Oi! Consigo sim. Na adaptação os gatos ficam em um cantinho separado e eu mando foto do remédio todos os dias. Podemos marcar um Meet & Greet esta semana?",
            at: now.toISOString(),
          },
        ],
      },
    ],
    meetGreets: [],
    userReviews: [],
  };
}

function readState(): DemoState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<DemoState>;

    return {
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((id): id is string => typeof id === "string")
        : [],
      trips: Array.isArray(parsed.trips) ? parsed.trips : [],
      customListings: Array.isArray(parsed.customListings)
        ? parsed.customListings
        : [],
      pets: Array.isArray(parsed.pets) ? parsed.pets : [],
      conversations: Array.isArray(parsed.conversations)
        ? parsed.conversations
        : [],
      meetGreets: Array.isArray(parsed.meetGreets) ? parsed.meetGreets : [],
      userReviews: Array.isArray(parsed.userReviews) ? parsed.userReviews : [],
    };
  } catch {
    return null;
  }
}

function writeState(state: DemoState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the demo keeps working in memory.
  }
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readState();
    const initial = stored ?? createSeedState();

    if (!stored) {
      writeState(initial);
    }

    // Hydration guard: localStorage is only available after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(initial);
    setReady(true);
  }, []);

  const commit = useCallback((updater: (previous: DemoState) => DemoState) => {
    setState((previous) => {
      const next = updater(previous);
      writeState(next);
      return next;
    });
  }, []);

  const allListings = useMemo(
    () => [...state.customListings, ...PET_LISTINGS],
    [state.customListings],
  );

  const isFavorite = useCallback(
    (listingId: string) => state.favorites.includes(listingId),
    [state.favorites],
  );

  const toggleFavorite = useCallback(
    (listingId: string) => {
      const willFavorite = !state.favorites.includes(listingId);

      commit((previous) => ({
        ...previous,
        favorites: willFavorite
          ? [listingId, ...previous.favorites.filter((id) => id !== listingId)]
          : previous.favorites.filter((id) => id !== listingId),
      }));

      return willFavorite;
    },
    [commit, state.favorites],
  );

  const addTrip = useCallback(
    (input: Omit<StoredTrip, "id" | "createdAt">) => {
      const trip: StoredTrip = {
        ...input,
        id: `colo-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      commit((previous) => ({ ...previous, trips: [...previous.trips, trip] }));
      return trip;
    },
    [commit],
  );

  const cancelTrip = useCallback(
    (tripId: string) => {
      commit((previous) => ({
        ...previous,
        trips: previous.trips.filter((trip) => trip.id !== tripId),
      }));
    },
    [commit],
  );

  const addListing = useCallback(
    (listing: PetListing) => {
      commit((previous) => ({
        ...previous,
        customListings: [listing, ...previous.customListings],
      }));
    },
    [commit],
  );

  const findListing = useCallback(
    (listingId: string) => allListings.find((item) => item.id === listingId),
    [allListings],
  );

  const addPet = useCallback(
    (input: Omit<StoredPet, "id">) => {
      const pet: StoredPet = { ...input, id: `pet-${Date.now()}` };
      commit((previous) => ({ ...previous, pets: [...previous.pets, pet] }));
      return pet;
    },
    [commit],
  );

  const updatePet = useCallback(
    (petId: string, input: Partial<Omit<StoredPet, "id">>) => {
      commit((previous) => ({
        ...previous,
        pets: previous.pets.map((pet) =>
          pet.id === petId ? { ...pet, ...input } : pet,
        ),
      }));
    },
    [commit],
  );

  const removePet = useCallback(
    (petId: string) => {
      commit((previous) => ({
        ...previous,
        pets: previous.pets.filter((pet) => pet.id !== petId),
      }));
    },
    [commit],
  );

  const ensureConversation = useCallback(
    (listingId: string) => {
      const conversationId = `conv-${listingId}`;

      if (!state.conversations.some((item) => item.id === conversationId)) {
        const listing = allListings.find((item) => item.id === listingId);
        const next: DemoState = {
          ...state,
          conversations: [
            {
              id: conversationId,
              listingId,
              hostName: listing?.host.name ?? "Anfitrião",
              unread: 0,
              messages: [],
            },
            ...state.conversations,
          ],
        };

        // Persist right away so the next page already finds the conversation.
        writeState(next);
        setState(next);
      }

      return conversationId;
    },
    [allListings, state],
  );

  const sendMessage = useCallback(
    (conversationId: string, text: string) => {
      const clean = text.trim();

      if (!clean) {
        return;
      }

      const now = new Date();
      const tutorMessage: ChatMessage = {
        id: `msg-t-${now.getTime()}`,
        from: "tutor",
        text: clean,
        at: now.toISOString(),
      };

      commit((previous) => ({
        ...previous,
        conversations: previous.conversations.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [...conversation.messages, tutorMessage],
              }
            : conversation,
        ),
      }));

      window.setTimeout(() => {
        const replyAt = new Date();
        const reply: ChatMessage = {
          id: `msg-h-${replyAt.getTime()}`,
          from: "host",
          text: HOST_REPLIES[Math.floor(Math.random() * HOST_REPLIES.length)],
          at: replyAt.toISOString(),
        };

        commit((previous) => ({
          ...previous,
          conversations: previous.conversations.map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  messages: [...conversation.messages, reply],
                  unread: conversation.unread + 1,
                }
              : conversation,
          ),
        }));
      }, 1400);
    },
    [commit],
  );

  const markConversationRead = useCallback(
    (conversationId: string) => {
      commit((previous) => {
        const target = previous.conversations.find(
          (conversation) => conversation.id === conversationId,
        );

        if (!target || target.unread === 0) {
          return previous;
        }

        return {
          ...previous,
          conversations: previous.conversations.map((conversation) =>
            conversation.id === conversationId
              ? { ...conversation, unread: 0 }
              : conversation,
          ),
        };
      });
    },
    [commit],
  );

  const toggleBlockConversation = useCallback(
    (conversationId: string) => {
      commit((previous) => ({
        ...previous,
        conversations: previous.conversations.map((conversation) =>
          conversation.id === conversationId
            ? { ...conversation, blocked: !conversation.blocked }
            : conversation,
        ),
      }));
    },
    [commit],
  );

  const scheduleMeetGreet = useCallback(
    (input: Omit<StoredMeetGreet, "id" | "createdAt" | "status">) => {
      const meetGreet: StoredMeetGreet = {
        ...input,
        id: `mg-${Date.now()}`,
        status: "confirmado",
        createdAt: new Date().toISOString(),
      };

      commit((previous) => ({
        ...previous,
        meetGreets: [meetGreet, ...previous.meetGreets],
      }));

      return meetGreet;
    },
    [commit],
  );

  const cancelMeetGreet = useCallback(
    (meetGreetId: string) => {
      commit((previous) => ({
        ...previous,
        meetGreets: previous.meetGreets.filter(
          (item) => item.id !== meetGreetId,
        ),
      }));
    },
    [commit],
  );

  const addReview = useCallback(
    (
      listingId: string,
      input: Omit<StoredReview, "id" | "createdAt" | "listingId">,
    ) => {
      const review: StoredReview = {
        ...input,
        listingId,
        id: `rev-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      commit((previous) => ({
        ...previous,
        userReviews: [review, ...previous.userReviews],
      }));
    },
    [commit],
  );

  const blocks = useMemo<DateBlock[]>(() => {
    const staticBlocks = getStaticBlocks();

    const tripBlocks = state.trips.map((trip) => ({
      listingId: trip.listingId,
      startDate: new Date(trip.startDate),
      endDate: new Date(trip.endDate),
    }));

    return [...staticBlocks, ...tripBlocks];
  }, [state.trips]);

  const value = useMemo<DemoContextValue>(
    () => ({
      ready,
      favorites: state.favorites,
      trips: state.trips,
      allListings,
      blocks,
      pets: state.pets,
      conversations: state.conversations,
      meetGreets: state.meetGreets,
      userReviews: state.userReviews,
      isFavorite,
      toggleFavorite,
      addTrip,
      cancelTrip,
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
      state.favorites,
      state.trips,
      state.pets,
      state.conversations,
      state.meetGreets,
      state.userReviews,
      allListings,
      blocks,
      isFavorite,
      toggleFavorite,
      addTrip,
      cancelTrip,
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
