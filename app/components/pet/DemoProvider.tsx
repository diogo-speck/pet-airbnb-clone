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
}

interface DemoState {
  favorites: string[];
  trips: StoredTrip[];
  customListings: PetListing[];
}

interface DemoContextValue {
  ready: boolean;
  favorites: string[];
  trips: StoredTrip[];
  allListings: PetListing[];
  blocks: DateBlock[];
  isFavorite: (listingId: string) => boolean;
  toggleFavorite: (listingId: string) => boolean;
  addTrip: (trip: Omit<StoredTrip, "id" | "createdAt">) => StoredTrip;
  cancelTrip: (tripId: string) => void;
  addListing: (listing: PetListing) => void;
  findListing: (listingId: string) => PetListing | undefined;
}

const STORAGE_KEY = "colo-demo-v1";

const EMPTY_STATE: DemoState = {
  favorites: [],
  trips: [],
  customListings: [],
};

const DemoContext = createContext<DemoContextValue | null>(null);

function createSeedState(): DemoState {
  const base = new Date();
  base.setHours(12, 0, 0, 0);

  const start = addDays(base, 18);
  const end = addDays(base, 21);
  const nights = 3;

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
        createdAt: new Date().toISOString(),
        demo: true,
      },
    ],
    customListings: [],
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

  const blocks = useMemo<DateBlock[]>(() => {
    const staticBlocks = getStaticBlocks();

    const tripBlocks = state.trips.map((trip) => ({
      listingId: trip.listingId,
      startDate: new Date(trip.startDate),
      endDate: new Date(trip.endDate),
    }));

    return [...staticBlocks, ...tripBlocks];
  }, [state.trips]);

  const findListing = useCallback(
    (listingId: string) => allListings.find((item) => item.id === listingId),
    [allListings],
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      ready,
      favorites: state.favorites,
      trips: state.trips,
      allListings,
      blocks,
      isFavorite,
      toggleFavorite,
      addTrip,
      cancelTrip,
      addListing,
      findListing,
    }),
    [
      ready,
      state.favorites,
      state.trips,
      allListings,
      blocks,
      isFavorite,
      toggleFavorite,
      addTrip,
      cancelTrip,
      addListing,
      findListing,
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
