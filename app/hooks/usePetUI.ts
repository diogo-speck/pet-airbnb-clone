import { create } from "zustand";

interface PetSearchState {
  isOpen: boolean;
  step: number;
  open: (step?: number) => void;
  close: () => void;
  setStep: (step: number) => void;
}

export const usePetSearch = create<PetSearchState>((set) => ({
  isOpen: false,
  step: 0,
  open: (step = 0) => set({ isOpen: true, step }),
  close: () => set({ isOpen: false }),
  setStep: (step) => set({ step }),
}));

interface HostModalState {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const useHostModal = create<HostModalState>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));

interface AuthModalState {
  isOpen: boolean;
  mode: "login" | "register";
  open: (mode?: "login" | "register") => void;
  close: () => void;
}

export const useAuthModal = create<AuthModalState>((set) => ({
  isOpen: false,
  mode: "login",
  open: (mode = "login") => set({ isOpen: true, mode }),
  close: () => set({ isOpen: false }),
}));

interface ListingSheetState {
  listingId: string | null;
  open: (listingId: string) => void;
  close: () => void;
}

/**
 * Detalhe do anúncio como folha sobreposta à lista: abrir um card não
 * troca de página nem perde a rolagem/busca. A rota /listings/<slug>
 * continua existindo para link compartilhado e abertura direta.
 */
export const useListingSheet = create<ListingSheetState>((set) => ({
  listingId: null,
  open: (listingId) => set({ listingId }),
  close: () => set({ listingId: null }),
}));

interface TutorialState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

export const useTutorial = create<TutorialState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
